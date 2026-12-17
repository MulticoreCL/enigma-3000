/**
 * Enigma 3000 · aplicación de interfaz.
 * Estado en memoria + localStorage opcional para «Mis grandes despistes».
 */
import {
  SLOGANS,
  LEVELS,
  BASE_STEPS,
  EXTRA_STEPS,
  TONES,
  BODY_SIGNALS,
  CLUES,
  QUESTIONS,
  GESTURES,
  analyzePhrase,
  resolveSelectedClues,
  computeComplexity,
  diagnose,
} from './engine.js';
import { escapeAttr, escapeHtml, formatDate, icon, toast, prefersReducedMotion } from './ui.js';
import { resultMarkup, gestureResultMarkup, wheelIdleMarkup } from './result-view.js';
import { historyMarkup } from './history-view.js';

const STORAGE_KEY = 'enigma3000.despistes.v1';
const MAX_HISTORY = 30;
const ALL_EXTRA_STEPS = [...EXTRA_STEPS.l2, ...EXTRA_STEPS.csi];

const $ = (id) => document.getElementById(id);

function emptyAnswers() {
  return {
    phrase: '',
    tone: null,
    body: null,
    clueOverrides: {},
    q2: null,
    q3: null,
    l2a: null,
    l2b: null,
    l2c: null,
    csi1: null,
    csi2: null,
    csi3: null,
    csi4: null,
  };
}

const state = {
  screen: 'home',
  phase: 'idle', // idle | quiz | result
  stepIndex: 0,
  extraKind: null, // null | 'l2' | 'csi'
  showUnlock: false,
  answers: emptyAnswers(),
  result: null,
  saved: false,
  history: [],
  confirmClear: false,
  sloganIndex: 0,
  meterLevel: 1,
  wheelRotation: 0,
  wheelIndex: null,
  wheelSpun: false,
  wheelSpinning: false,
  wheelTimer: null,
};

/* ------------------------------------------------------------------ */
/* Utilidades DOM                                                      */
/* ------------------------------------------------------------------ */

function jumpToTop() {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  root.style.scrollBehavior = previous;
}

function focusEl(el) {
  if (!el || typeof el.focus !== 'function') return;
  try {
    el.focus({ preventScroll: true });
  } catch {
    el.focus();
  }
}

/* ------------------------------------------------------------------ */
/* Historial local                                                     */
/* ------------------------------------------------------------------ */

function readHistory() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry) =>
          entry &&
          typeof entry === 'object' &&
          typeof entry.id === 'string' &&
          typeof entry.phrase === 'string',
      )
      .slice(0, MAX_HISTORY);
  } catch {
    return [];
  }
}

function persistHistory() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.history));
    return true;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Lema, navegación y pantallas                                        */
/* ------------------------------------------------------------------ */

function applySlogan({ animate = false } = {}) {
  const title = $('hero-title');
  const counter = $('slogan-counter');
  if (!title) return;
  const slogan = SLOGANS[state.sloganIndex] || SLOGANS[0];
  title.textContent = slogan;
  title.classList.toggle('is-short', slogan.length <= 52);
  if (counter) {
    counter.textContent = `Lema ${String(state.sloganIndex + 1).padStart(2, '0')} / ${String(SLOGANS.length).padStart(2, '0')}`;
  }
  if (animate) {
    title.classList.remove('is-switching');
    void title.offsetWidth;
    title.classList.add('is-switching');
  }
}

function nextSlogan() {
  state.sloganIndex = (state.sloganIndex + 1) % SLOGANS.length;
  applySlogan({ animate: true });
}

function updateNav() {
  const count = state.history.length;
  const countEl = $('nav-count');
  if (countEl) countEl.textContent = String(count);

  document.querySelectorAll('[data-nav]').forEach((btn) => {
    const key = btn.dataset.nav;
    const active =
      key === 'home'
        ? state.screen === 'home'
        : key === 'quiz'
          ? state.screen === 'quiz' || state.screen === 'result'
          : state.screen === 'history';
    btn.classList.toggle('is-active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');

    if (key === 'quiz') {
      btn.setAttribute(
        'aria-label',
        state.phase === 'idle'
          ? 'Decodificador'
          : state.phase === 'quiz'
            ? 'Decodificador, continuar el caso'
            : 'Decodificador, ver el diagnóstico',
      );
    } else if (key === 'history') {
      btn.setAttribute(
        'aria-label',
        `Mis despistes, ${count} ${count === 1 ? 'guardado' : 'guardados'} en este navegador`,
      );
    } else {
      btn.setAttribute('aria-label', 'Inicio');
    }
  });
}

function showScreen(name) {
  for (const key of ['home', 'quiz', 'result', 'history']) {
    const view = $(`view-${key}`);
    if (view) view.hidden = key !== name;
  }
  state.screen = name;
  updateNav();
}

function ctaLabels() {
  if (state.phase === 'quiz') return { hero: 'Continuar el caso', forecast: 'Continuar donde ibas' };
  if (state.phase === 'result') return { hero: 'Ver mi diagnóstico', forecast: 'Volver a mi diagnóstico' };
  return { hero: 'Abrir el decodificador', forecast: 'Empezar por la frase' };
}

function updateCtaLabels() {
  const labels = ctaLabels();
  const hero = $('hero-cta-label');
  const forecast = $('forecast-cta-label');
  if (hero) hero.textContent = labels.hero;
  if (forecast) forecast.textContent = labels.forecast;
}

function goHome() {
  showScreen('home');
  jumpToTop();
  updateCtaLabels();
  focusEl($('hero-title'));
}

function openDecoder() {
  if (state.phase === 'idle') {
    startCase();
    return;
  }
  if (state.phase === 'quiz') {
    showScreen('quiz');
    renderQuiz({ focus: true });
    return;
  }
  if (state.phase === 'result') {
    if (state.screen === 'result' && $('result-title')) {
      jumpToTop();
      focusEl($('result-title'));
      return;
    }
    openResult();
  }
}

/* ------------------------------------------------------------------ */
/* Cuestionario · datos derivados                                      */
/* ------------------------------------------------------------------ */

function extraCount() {
  if (state.extraKind === 'l2') return EXTRA_STEPS.l2.length;
  if (state.extraKind === 'csi') return EXTRA_STEPS.csi.length;
  return 0;
}

function totalSteps() {
  return BASE_STEPS.length + extraCount();
}

function activeSteps() {
  if (state.extraKind === 'l2') return [...BASE_STEPS, ...EXTRA_STEPS.l2];
  if (state.extraKind === 'csi') return [...BASE_STEPS, ...EXTRA_STEPS.csi];
  return [...BASE_STEPS];
}

function currentStepId() {
  return activeSteps()[state.stepIndex] ?? 'q1';
}

function resetExtraAnswers() {
  for (const step of ALL_EXTRA_STEPS) state.answers[step] = null;
}

function resetWheel() {
  if (state.wheelTimer) clearTimeout(state.wheelTimer);
  state.wheelTimer = null;
  state.wheelRotation = 0;
  state.wheelIndex = null;
  state.wheelSpun = false;
  state.wheelSpinning = false;
}

function startCase() {
  state.answers = emptyAnswers();
  state.stepIndex = 0;
  state.extraKind = null;
  state.showUnlock = false;
  state.result = null;
  state.saved = false;
  state.meterLevel = 1;
  state.phase = 'quiz';
  resetWheel();
  showScreen('quiz');
  updateCtaLabels();
  renderQuiz({ focus: true });
}

/* ------------------------------------------------------------------ */
/* Cuestionario · plantillas                                           */
/* ------------------------------------------------------------------ */

function trapAlertMarkup(traps) {
  const primary = traps.primary;
  if (!primary) return '';
  const others = traps.all.filter((trap) => trap.id !== primary.id);
  const more = others.length
    ? `<p class="trap-alert__more">También suena a: ${others
        .map((trap) => `«${escapeHtml(trap.phrase)}»`)
        .join(', ')}.</p>`
    : '';
  return `
    <div class="trap-alert" role="status">
      <div class="trap-alert__stripes" aria-hidden="true"></div>
      <div class="trap-alert__body">
        <span class="trap-alert__icon" aria-hidden="true">🚨</span>
        <div>
          <p class="trap-alert__title">Alerta de zona minada detectada.</p>
          <p class="trap-alert__score">Nivel de literalidad estimado: <strong>${primary.literalness}%</strong>.</p>
          <p class="trap-alert__detail">Coincide con <strong>«${escapeHtml(primary.phrase)}»</strong>. Traducción probable: «${escapeHtml(primary.subtext)}»</p>
          ${more}
        </div>
      </div>
    </div>
  `;
}

function radarReadoutMarkup(analysis) {
  if (!state.answers.phrase.trim()) {
    return '<span>🛰️ El radar espera tu primera pista…</span>';
  }
  const parts = [];
  if (analysis.traps.all.length) {
    parts.push('<strong>Radar:</strong>');
    for (const trap of analysis.traps.all.slice(0, 3)) {
      parts.push(`<span class="radar-pill radar-pill--trap">🚨 ${escapeHtml(trap.phrase)}</span>`);
    }
    const hidden = analysis.traps.all.length - 3;
    if (hidden > 0) parts.push(`<span class="radar-pill radar-pill--trap">+${hidden}</span>`);
  } else {
    parts.push('<strong>Radar:</strong> <span>sin frases trampa detectadas… todavía.</span>');
  }
  for (const match of analysis.clueMatches) {
    const clue = CLUES.find((item) => item.id === match.id);
    if (clue) parts.push(`<span class="radar-pill">${clue.emoji} ${escapeHtml(clue.label)}</span>`);
  }
  return parts.join(' ');
}

function choiceRadio({ name, value, checked, emoji, label, desc = '' }) {
  return `
    <label class="choice${desc ? ' choice--large' : ''}">
      <input type="radio" name="${name}" value="${escapeAttr(value)}"${checked ? ' checked' : ''} />
      <span class="choice__dot" aria-hidden="true"></span>
      <span class="choice__emoji" aria-hidden="true">${emoji}</span>
      <span class="choice__text">
        <span class="choice__label">${escapeHtml(label)}</span>
        ${desc ? `<span class="choice__desc">${escapeHtml(desc)}</span>` : ''}
      </span>
    </label>
  `;
}

function actionsMarkup({ back = false, nextLabel = 'Siguiente', nextIcon = 'arrow', nextId = 'quiz-next', hintId = 'form-hint' }) {
  return `
    <div class="quiz-actions">
      <p class="form-hint" id="${hintId}" role="alert" hidden></p>
      <div class="quiz-actions__right">
        ${
          back
            ? `<button class="btn btn--ghost btn--back" type="button" data-action="back">${icon('back')}<span>Atrás</span></button>`
            : ''
        }
        <button class="btn btn--primary btn--next" type="button" data-action="next" id="${nextId}">
          <span>${escapeHtml(nextLabel)}</span>${icon(nextIcon)}
        </button>
      </div>
    </div>
  `;
}

function q1Markup() {
  const answers = state.answers;
  const examples = ['No, tú haz lo que quieras', 'Tranquilo, yo entiendo', 'Haz como que no me importa', 'Tú sabrás'];
  return `
    <span class="step-badge"><span class="step-badge__dot" aria-hidden="true"></span>Paso 1 de 3 · La frase</span>
    <h2 class="question-title" id="step-title" tabindex="-1">¿Qué palabras te dijo exactamente?</h2>
    <p class="question-helper">Cópiala tal cual, sin editar ni resumir. El radar busca frases trampa y palabras clave; luego tú afinas el contexto con un clic.</p>
    <label class="sr-only" for="phrase-input">Lo que dijo exactamente</label>
    <textarea class="phrase-input" id="phrase-input" name="phrase" rows="3" maxlength="280" placeholder="Ej.: «No, tú haz lo que quieras»…" aria-describedby="phrase-help">${escapeHtml(answers.phrase)}</textarea>
    <p class="sr-only" id="phrase-help">Escribe las palabras exactas. Pulsa Enter para continuar o Mayús+Enter para una línea nueva.</p>
    <div class="example-row" aria-label="Frases de ejemplo">
      <span class="example-row__label">O prueba con:</span>
      ${examples
        .map((example) => `<button class="example-chip" type="button" data-example="${escapeAttr(example)}">«${escapeHtml(example)}»</button>`)
        .join('')}
    </div>
    <div class="radar-readout" id="radar-readout"></div>
    <div id="trap-alert-slot"></div>
    <fieldset class="field-group">
      <legend class="group-legend">¿Cómo lo dijo? <small>Tono · elige uno</small></legend>
      <div class="choice-grid choice-grid--signals">
        ${TONES.map((tone) =>
          choiceRadio({
            name: 'tone',
            value: tone.id,
            checked: answers.tone === tone.id,
            emoji: tone.emoji,
            label: tone.label,
          }),
        ).join('')}
      </div>
    </fieldset>
    <fieldset class="field-group">
      <legend class="group-legend">¿Qué hacía mientras tanto? <small>Lenguaje corporal · elige una</small></legend>
      <div class="choice-grid choice-grid--signals">
        ${BODY_SIGNALS.map((signal) =>
          choiceRadio({
            name: 'body',
            value: signal.id,
            checked: answers.body === signal.id,
            emoji: signal.emoji,
            label: signal.label,
          }),
        ).join('')}
      </div>
    </fieldset>
    <fieldset class="field-group field-group--clues">
      <legend class="group-legend">Pistas de contexto <small id="clue-hint"></small></legend>
      <div class="clue-chips" id="clue-chips">
        ${CLUES.map(
          (clue) => `<button class="clue-chip" type="button" data-clue="${clue.id}" aria-pressed="false">
            <span class="clue-chip__emoji" aria-hidden="true">${clue.emoji}</span>
            <span>${escapeHtml(clue.label)}</span>
            <span class="clue-chip__spark" aria-hidden="true">✦</span>
          </button>`,
        ).join('')}
      </div>
    </fieldset>
    ${actionsMarkup({ back: false, nextLabel: 'Analizar la frase' })}
  `;
}

function choiceStepMarkup(stepId) {
  const step = QUESTIONS[stepId];
  const isCsi = stepId.startsWith('csi');
  const isL2Extra = EXTRA_STEPS.l2.includes(stepId);
  const isLastExtra = isCsi ? stepId === EXTRA_STEPS.csi.at(-1) : isL2Extra ? stepId === EXTRA_STEPS.l2.at(-1) : false;

  let badge;
  if (isCsi) badge = `Sala de reconstrucción · Acta ${stepIndexInExtras() + 1} de ${EXTRA_STEPS.csi.length}`;
  else if (isL2Extra) badge = `Pregunta extra ${stepIndexInExtras() + 1} de ${EXTRA_STEPS.l2.length}`;
  else badge = `Pregunta ${state.stepIndex + 1} de ${BASE_STEPS.length} · ${step.eyebrow}`;

  const nextLabel = isLastExtra ? 'Ver el diagnóstico' : 'Siguiente';
  const nextIcon = isLastExtra ? 'spark' : 'arrow';

  return `
    <span class="step-badge"><span class="step-badge__dot" aria-hidden="true"></span>${escapeHtml(badge)}</span>
    <h2 class="question-title" id="step-title" tabindex="-1">${escapeHtml(step.title)}</h2>
    <p class="question-helper">${escapeHtml(step.helper)}</p>
    <div class="choice-grid choice-grid--stack" role="radiogroup" aria-labelledby="step-title">
      ${step.options
        .map((option) =>
          choiceRadio({
            name: 'answer',
            value: option.id,
            checked: state.answers[stepId] === option.id,
            emoji: option.emoji,
            label: option.title,
            desc: option.desc,
          }),
        )
        .join('')}
    </div>
    ${actionsMarkup({ back: true, nextLabel, nextIcon })}
  `;
}

function stepIndexInExtras() {
  return Math.max(0, state.stepIndex - BASE_STEPS.length);
}

/* ------------------------------------------------------------------ */
/* Cuestionario · desbloqueo, progreso y medidor                       */
/* ------------------------------------------------------------------ */

function unlockMarkup() {
  const level = state.extraKind === 'csi' ? 3 : 2;
  const info = LEVELS[level - 1];
  const isCsi = level === 3;
  const topics = isCsi
    ? [
        '🧠 ¿Lógica pura en plena emoción?',
        '💣 ¿Broma brillante… en tu cabeza?',
        '⏱️ Del «estoy bien» al «tenemos que hablar»',
        '📊 ¿«Pero técnicamente…» en el plan de reparación?',
      ]
    : [
        '🤡 ¿Qué hiciste cuando se puso serio?',
        '🎬 ¿Qué capítulo de serie sería esto?',
        '🧩 ¿Qué necesitas sacarte de encima?',
      ];
  const text = isCsi
    ? 'Las señales apuntan a algo más profundo que un despiste puntual. Se activó la <strong>Sala de Reconstrucción de Hechos (Modo CSI)</strong> con <strong>4 preguntas de investigación</strong>. Responde con honestidad: el tribunal del sofá valora la sinceridad, aunque luego la cite en tu contra.'
    : 'El caso pasó de «despiste tonto» a «aquí hay tela». Para afinar el diagnóstico se desbloquearon <strong>3 preguntas extra</strong> (Nivel 2: Nublado con probabilidad de tormenta). Son rápidas, algo absurdas y el fiscal ya está tomando notas.';

  return `
    <span class="step-badge"><span class="step-badge__dot" aria-hidden="true"></span>Nivel ${level} desbloqueado</span>
    <div class="unlock-icon-wrap" aria-hidden="true">${info.icon}</div>
    <p class="unlock-kicker">El medidor de complejidad ha hablado</p>
    <h2 id="unlock-title" tabindex="-1">${isCsi ? 'Se activó la Sala de Reconstrucción de Hechos' : 'Se desbloqueó el nivel 2: Nublado con probabilidad de tormenta'}</h2>
    <p class="unlock-text">${text}</p>
    <ul class="unlock-topics" aria-label="Temas de las preguntas extra">
      ${topics.map((topic) => `<li>${escapeHtml(topic)}</li>`).join('')}
    </ul>
    <div class="quiz-actions">
      <button class="btn btn--ghost btn--back" type="button" data-action="unlock-review">${icon('back')}<span>Revisar mis respuestas</span></button>
      <div class="quiz-actions__right">
        <button class="btn btn--primary btn--next" type="button" data-action="unlock-continue" id="unlock-continue">
          <span>${isCsi ? 'Abrir la Sala de Reconstrucción' : 'Continuar con las preguntas extra'}</span>${icon(isCsi ? 'spark' : 'arrow')}
        </button>
      </div>
    </div>
  `;
}

function focusQuizTitle() {
  jumpToTop();
  focusEl($('step-title') || $('unlock-title'));
}

function renderQuiz({ focus = true } = {}) {
  if (state.phase !== 'quiz') return;
  const card = $('quiz-card');
  if (!card) return;

  card.classList.remove('enter');

  if (state.showUnlock) {
    const level = state.extraKind === 'csi' ? 3 : 2;
    card.className = `question-card unlock-card${level === 3 ? ' unlock-card--csi' : ''}`;
    card.removeAttribute('data-accent');
    card.setAttribute('aria-labelledby', 'unlock-title');
    card.innerHTML = unlockMarkup();
    updateProgress();
    updateMeter();
    void card.offsetWidth;
    card.classList.add('enter');
    if (focus) focusQuizTitle();
    return;
  }

  const stepId = currentStepId();
  const isCsi = state.extraKind === 'csi' && stepId.startsWith('csi');
  const isL2Extra = state.extraKind === 'l2' && EXTRA_STEPS.l2.includes(stepId);
  card.className = `question-card${isCsi ? ' question-card--csi' : ''}`;
  if (stepId === 'q3') card.dataset.accent = 'coral';
  else if (isL2Extra) card.dataset.accent = 'blue';
  else card.removeAttribute('data-accent');
  card.setAttribute('aria-labelledby', 'step-title');
  card.innerHTML = stepId === 'q1' ? q1Markup() : choiceStepMarkup(stepId);

  updateProgress();
  updateMeter();
  if (stepId === 'q1') syncQ1Live({ allowShake: false });

  void card.offsetWidth;
  card.classList.add('enter');
  if (focus) focusQuizTitle();
}

const STEP_HINTS = { q1: 'La frase', q2: 'El detonante', q3: 'El clima' };

function stepHint(stepId) {
  if (STEP_HINTS[stepId]) return STEP_HINTS[stepId];
  if (stepId?.startsWith('csi')) {
    return `Modo CSI · Acta ${stepIndexInExtras() + 1} de ${EXTRA_STEPS.csi.length}`;
  }
  return `Extra ${stepIndexInExtras() + 1} de ${EXTRA_STEPS.l2.length}`;
}

function updateProgress() {
  const labelEl = $('progress-label');
  const hintEl = $('progress-hint');
  const track = $('progress-track');
  const fill = $('progress-fill');
  if (!labelEl || !track || !fill) return;

  const total = totalSteps();
  const isUnlock = state.showUnlock;
  const current = isUnlock ? BASE_STEPS.length : Math.min(state.stepIndex + 1, total);
  const stepId = isUnlock ? null : currentStepId();
  const levelNow = state.extraKind === 'csi' ? 3 : 2;
  const label = isUnlock ? `Nivel ${levelNow} desbloqueado` : `Pregunta ${current} de ${total}`;
  const hint = isUnlock
    ? state.extraKind === 'csi'
      ? 'Sala de reconstrucción'
      : 'Preguntas extra'
    : stepHint(stepId);

  labelEl.textContent = label;
  if (hintEl) hintEl.textContent = hint;
  track.setAttribute('aria-valuemin', '1');
  track.setAttribute('aria-valuemax', String(total));
  track.setAttribute('aria-valuenow', String(current));
  track.setAttribute('aria-valuetext', `${label}${hint ? ` · ${hint}` : ''}`);
  fill.style.width = `${(current / total) * 100}%`;
}

function ensureMeterShell(panel) {
  if (panel.dataset.ready === 'true') return;
  panel.innerHTML = `
    <div class="meter-head">
      <span class="mono meter-kicker">Medidor de complejidad</span>
      <span class="meter-live"><i aria-hidden="true"></i> En directo</span>
    </div>
    <div class="meter-readout" aria-live="polite" aria-atomic="true">
      <span class="meter-weather" aria-hidden="true">🌤️</span>
      <div>
        <p class="mono meter-level">Nivel 1 · 0–2 pts</p>
        <p class="meter-name">Brisa ligera</p>
      </div>
    </div>
    <div class="meter-score-row">
      <span class="mono">Índice de complicación</span>
      <strong><span id="meter-score">0</span>/10</strong>
    </div>
    <div class="meter-bars" aria-hidden="true">${'<span></span>'.repeat(10)}</div>
    <div class="meter-scale mono" aria-hidden="true"><span>Brisa</span><span>Tormenta</span><span>CSI</span></div>
    <p class="meter-summary"></p>
    <div class="meter-unlock">
      <span class="meter-unlock__icon" aria-hidden="true">🔓</span>
      <div>
        <span class="mono"></span>
        <p></p>
      </div>
    </div>
  `;
  panel.dataset.ready = 'true';
}

function updateMeter() {
  const panel = $('meter-panel');
  if (!panel) return;
  ensureMeterShell(panel);

  const complexity = computeComplexity(state.answers);
  const { level, score, levelInfo } = complexity;
  panel.dataset.level = String(level);

  const weather = panel.querySelector('.meter-weather');
  const levelEl = panel.querySelector('.meter-level');
  const nameEl = panel.querySelector('.meter-name');
  const scoreEl = panel.querySelector('#meter-score');
  if (weather) weather.textContent = levelInfo.icon;
  if (levelEl) levelEl.textContent = `Nivel ${level} · ${levelInfo.range} pts`;
  if (nameEl) nameEl.textContent = levelInfo.name;
  if (scoreEl) scoreEl.textContent = String(score);

  panel.querySelectorAll('.meter-bars span').forEach((bar, index) => {
    bar.classList.toggle('is-on', index < score);
  });

  const summary = panel.querySelector('.meter-summary');
  if (summary) summary.textContent = levelInfo.summary;

  const unlockIcon = panel.querySelector('.meter-unlock__icon');
  const unlockLabel = panel.querySelector('.meter-unlock .mono');
  const unlockText = panel.querySelector('.meter-unlock p');
  if (unlockIcon) unlockIcon.textContent = level === 3 ? '🚨' : level === 2 ? '⛈️' : '🔓';
  if (unlockLabel) {
    unlockLabel.textContent =
      level === 3 ? 'Modo CSI activado' : level === 2 ? 'Preguntas extra desbloqueadas' : 'Si el caso se complica';
  }
  if (unlockText) unlockText.textContent = levelInfo.unlock;

  if (level > state.meterLevel) {
    panel.classList.remove('level-up');
    void panel.offsetWidth;
    panel.classList.add('level-up');
  }
  state.meterLevel = level;
}

/* ------------------------------------------------------------------ */
/* Cuestionario · frase en vivo, validación y avance                   */
/* ------------------------------------------------------------------ */

function syncQ1Live({ allowShake = true } = {}) {
  const slot = $('trap-alert-slot');
  if (!slot) return;
  const analysis = analyzePhrase(state.answers.phrase);
  const signature = analysis.traps.all.map((trap) => trap.id).join('|');
  const previous = slot.dataset.signature ?? '';
  if (previous !== signature) {
    slot.innerHTML = analysis.traps.primary ? trapAlertMarkup(analysis.traps) : '';
    slot.dataset.signature = signature;
    if (allowShake && analysis.traps.primary) {
      const alertEl = slot.querySelector('.trap-alert');
      if (alertEl) {
        alertEl.classList.remove('shake');
        void alertEl.offsetWidth;
        alertEl.classList.add('shake');
      }
    }
  }
  const readout = $('radar-readout');
  if (readout) readout.innerHTML = radarReadoutMarkup(analysis);
  syncClueChips(analysis);
}

function syncClueChips(analysis = analyzePhrase(state.answers.phrase)) {
  const container = $('clue-chips');
  if (!container) return;
  const suggested = new Set(analysis.clueMatches.map((match) => match.id));
  const selected = new Set(resolveSelectedClues(state.answers.phrase, state.answers.clueOverrides));
  container.querySelectorAll('.clue-chip').forEach((chip) => {
    const id = chip.dataset.clue;
    const isSelected = selected.has(id);
    chip.classList.toggle('is-selected', isSelected);
    chip.classList.toggle('is-suggested', suggested.has(id));
    chip.setAttribute('aria-pressed', String(isSelected));
  });
  const hint = $('clue-hint');
  if (hint) {
    if (suggested.size === 0) {
      hint.textContent = 'El radar las marca solo si reconoce la pista; tú puedes añadir o quitar las que quieras.';
    } else if (suggested.size === 1) {
      hint.textContent = '1 pista detectada por el radar. Puedes quitar o añadir más.';
    } else {
      hint.textContent = `${suggested.size} pistas detectadas por el radar. Puedes quitar o añadir más.`;
    }
  }
}

function showHint(message, focusTarget) {
  const hint = $('form-hint');
  if (hint) {
    hint.textContent = message;
    hint.hidden = false;
  }
  if (focusTarget) focusEl(focusTarget);
}

function clearHint() {
  const hint = $('form-hint');
  if (hint) {
    hint.hidden = true;
    hint.textContent = '';
  }
}

function handleNext() {
  if (state.phase !== 'quiz' || state.showUnlock) return;
  const stepId = currentStepId();
  const answers = state.answers;

  if (stepId === 'q1') {
    answers.phrase = answers.phrase.trim();
    if (!answers.phrase) {
      showHint('Escribe al menos una palabra de lo que dijo. El radar no adivina (aún).', $('phrase-input'));
      return;
    }
    if (!answers.tone) {
      showHint('Elige un tono. Aunque sea «No lo noté / no aplica»: también cuenta.', $('quiz-card input[name="tone"]'));
      return;
    }
    if (!answers.body) {
      showHint('Elige una señal corporal. Si no viste ninguna, marca «No lo vi / no aplica».', $('quiz-card input[name="body"]'));
      return;
    }
    state.stepIndex = 1;
    renderQuiz({ focus: true });
    return;
  }

  if (stepId === 'q2' || stepId === 'q3') {
    if (!answers[stepId]) {
      showHint(
        stepId === 'q2'
          ? 'Elige qué detonó el incidente. El fiscal necesita un cargo concreto.'
          : 'Elige cómo está el clima en casa ahora mismo.',
        $('quiz-card input[name="answer"]'),
      );
      return;
    }
    if (stepId === 'q2') {
      state.stepIndex = 2;
      renderQuiz({ focus: true });
      return;
    }

    const complexity = computeComplexity(answers);
    if (complexity.level === 1) {
      finishCase();
      return;
    }
    state.extraKind = complexity.level === 2 ? 'l2' : 'csi';
    resetExtraAnswers();
    state.stepIndex = BASE_STEPS.length;
    state.showUnlock = true;
    renderQuiz({ focus: true });
    return;
  }

  if (!answers[stepId]) {
    showHint('Elige una opción para que el tribunal no tenga que rellenar el hueco.', $('quiz-card input[name="answer"]'));
    return;
  }
  const steps = activeSteps();
  if (state.stepIndex >= steps.length - 1) {
    finishCase();
    return;
  }
  state.stepIndex += 1;
  renderQuiz({ focus: true });
}

function handleBack() {
  if (state.phase !== 'quiz' || state.showUnlock) return;
  if (state.stepIndex <= 0) return;
  if (state.stepIndex === BASE_STEPS.length) {
    state.stepIndex = BASE_STEPS.length - 1;
    state.extraKind = null;
    resetExtraAnswers();
    renderQuiz({ focus: true });
    return;
  }
  state.stepIndex -= 1;
  renderQuiz({ focus: true });
}

function continueFromUnlock() {
  if (!state.extraKind) return;
  state.showUnlock = false;
  renderQuiz({ focus: true });
}

function reviewFromUnlock() {
  state.showUnlock = false;
  state.extraKind = null;
  resetExtraAnswers();
  state.stepIndex = BASE_STEPS.length - 1;
  renderQuiz({ focus: true });
}

function handleQuizInput(event) {
  const target = event.target;
  if (target?.id === 'phrase-input') {
    state.answers.phrase = target.value;
    clearHint();
    syncQ1Live();
    updateMeter();
  }
}

function handleQuizChange(event) {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || target.type !== 'radio') return;
  const stepId = currentStepId();
  if (target.name === 'tone') state.answers.tone = target.value;
  else if (target.name === 'body') state.answers.body = target.value;
  else if (target.name === 'answer' && stepId !== 'q1') state.answers[stepId] = target.value;
  clearHint();
  updateMeter();
}

function handleQuizClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const example = target.closest('[data-example]');
  if (example) {
    state.answers.phrase = example.dataset.example || '';
    state.answers.clueOverrides = {};
    const input = $('phrase-input');
    if (input) input.value = state.answers.phrase;
    clearHint();
    syncQ1Live({ allowShake: true });
    updateMeter();
    focusEl(input);
    return;
  }

  const clueBtn = target.closest('[data-clue]');
  if (clueBtn) {
    const id = clueBtn.dataset.clue;
    const selected = resolveSelectedClues(state.answers.phrase, state.answers.clueOverrides);
    state.answers.clueOverrides[id] = !selected.includes(id);
    clearHint();
    syncClueChips();
    updateMeter();
    return;
  }

  const actionBtn = target.closest('[data-action]');
  if (!actionBtn) return;
  const action = actionBtn.dataset.action;
  if (action === 'next') handleNext();
  else if (action === 'back') handleBack();
  else if (action === 'unlock-continue') continueFromUnlock();
  else if (action === 'unlock-review') reviewFromUnlock();
}

function handleQuizKeydown(event) {
  const target = event.target;
  if (target?.id !== 'phrase-input' || event.key !== 'Enter' || event.isComposing) return;
  if (event.shiftKey) return; // Mayús+Enter inserta salto de línea
  event.preventDefault();
  handleNext();
}

function createId() {
  try {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  } catch {
    /* seguimos con el id de emergencia */
  }
  return `caso-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function finishCase() {
  const answers = state.answers;
  const clues = resolveSelectedClues(answers.phrase, answers.clueOverrides);
  const result = diagnose({ ...answers, clues });
  result.id = createId();
  result.createdAt = new Date().toISOString();
  state.result = result;
  state.saved = false;
  state.phase = 'result';
  state.showUnlock = false;
  resetWheel();
  updateCtaLabels();
  openResult();
}

/* ------------------------------------------------------------------ */
/* Resultado · pantalla, simulador, copiar/guardar                     */
/* ------------------------------------------------------------------ */

function openResult() {
  if (!state.result) return;
  renderResultScreen();
  showScreen('result');
  jumpToTop();
  focusEl($('result-title'));
  updateCtaLabels();
}

function renderResultScreen() {
  const root = $('result-root');
  if (!root || !state.result) return;
  root.innerHTML = resultMarkup(state.result, {
    saved: state.saved,
    wheelRotation: state.wheelRotation,
    wheelIndex: state.wheelSpun ? state.wheelIndex : null,
  });
  const wheel = $('peace-wheel');
  if (wheel) wheel.style.transform = `rotate(${state.wheelRotation}deg)`;
  updateNav();
}

function markResultSaved() {
  const btn = $('save-result');
  const label = $('save-result-label');
  if (!btn) return;
  btn.disabled = true;
  btn.classList.add('is-saved');
  if (label) label.textContent = '✓ Guardado en mis despistes';
  const use = btn.querySelector('use');
  if (use) use.setAttribute('href', '#i-check');
}

function historyEntryFromResult(result) {
  return {
    id: result.id,
    createdAt: result.createdAt,
    level: result.level,
    icon: result.levelInfo?.icon || '🌤️',
    levelName: result.levelInfo?.name || 'Diagnóstico del sofá',
    phrase: result.phrase,
    literalness: result.literalness,
    subtextPct: result.subtextPct,
    breakdown: (result.breakdown || []).map(({ label, pct }) => ({ label, pct })),
    breakdownText: result.breakdownText,
    verdict: result.verdict,
    toneShort: result.tone?.short || 'Sin tono identificado',
    toneEmoji: result.tone?.emoji || '🤷',
    bodyShort: result.body?.short || 'Sin señal corporal',
    bodyEmoji: result.body?.emoji || '🙈',
    complexityScore: result.complexityScore,
  };
}

function saveCurrentResult() {
  const result = state.result;
  if (!result || state.saved) return;
  const entry = historyEntryFromResult(result);
  const previous = state.history;
  state.history = [entry, ...state.history.filter((item) => item.id !== entry.id)].slice(0, MAX_HISTORY);
  const ok = persistHistory();
  if (!ok) {
    state.history = previous;
    updateNav();
    toast('No se pudo guardar: este navegador no permite almacenamiento local. Prueba a copiar el resumen.');
    return;
  }
  state.saved = true;
  markResultSaved();
  updateNav();
  toast('Despiste guardado en este navegador. Solo tú lo ves.');
}

function legacyCopy(text) {
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    area.style.pointerEvents = 'none';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

async function copyCurrentResult() {
  const result = state.result;
  if (!result) return;
  const text = [
    'Enigma 3000 · Mi despiste del sofá',
    `Fecha: ${formatDate(result.createdAt)}`,
    `«${result.phrase}»`,
    `Nivel ${result.level}/3 · ${result.levelInfo?.name || ''} · Complejidad ${result.complexityScore}/10`,
    `Literal ${result.literalness}% / Subtexto ${result.subtextPct}%: ${result.breakdownText}.`,
    `Tono: ${result.tone?.short || 'sin tono'}. Cuerpo: ${result.body?.short || 'sin señal'}.`,
    `Veredicto: ${result.verdict}`,
    'Diagnóstico 100% hipotético y 0% científico. No lee mentes; conversar funciona mejor.',
  ].join('\n');
  try {
    if (!navigator.clipboard?.writeText) throw new Error('clipboard-no-disponible');
    await navigator.clipboard.writeText(text);
    toast('Resumen copiado al portapapeles.');
  } catch {
    const copied = legacyCopy(text);
    toast(
      copied
        ? 'Resumen copiado al portapapeles.'
        : 'No se pudo copiar automáticamente. Selecciona el texto y cópialo a mano.',
    );
  }
}

function toggleSimulation(button) {
  const outputId = button.getAttribute('aria-controls');
  const output = outputId ? $(outputId) : null;
  if (!output) return;
  const willOpen = output.hidden;
  output.hidden = !willOpen;
  button.setAttribute('aria-expanded', String(willOpen));
  button.classList.toggle('is-open', willOpen);
  const label = button.querySelector('.sim-btn__label');
  if (label) label.textContent = willOpen ? 'Ocultar reacción' : 'Simular reacción';
}

/* ------------------------------------------------------------------ */
/* Ruleta de gestos de paz                                             */
/* ------------------------------------------------------------------ */

function applyWheelResult(index) {
  const resultEl = $('wheel-result');
  if (resultEl) {
    resultEl.innerHTML = gestureResultMarkup(index);
    resultEl.classList.add('is-revealed');
  }
  document.querySelectorAll('.wheel-legend li').forEach((item) => {
    item.classList.toggle('is-active', Number(item.dataset.gestureIndex) === index);
  });
  const stage = $('wheel-stage');
  if (stage) stage.classList.remove('is-spinning');
  const btn = $('spin-wheel');
  const label = $('spin-wheel-label');
  if (btn) btn.disabled = false;
  if (label) label.textContent = 'Girar otra vez';
}

function spinWheel() {
  if (state.wheelSpinning || state.phase !== 'result') return;
  const btn = $('spin-wheel');
  const stage = $('wheel-stage');
  const wheel = $('peace-wheel');
  if (!stage || !wheel) return;

  state.wheelSpinning = true;
  if (btn) btn.disabled = true;

  const index = Math.floor(Math.random() * GESTURES.length);
  const delta = (360 - (index * 45 + 22.5) - (state.wheelRotation % 360) + 360) % 360;
  state.wheelRotation += delta + 5 * 360;
  state.wheelIndex = index;

  stage.classList.add('is-spinning');
  void wheel.offsetWidth;
  wheel.style.transform = `rotate(${state.wheelRotation}deg)`;

  if (state.wheelTimer) clearTimeout(state.wheelTimer);
  state.wheelTimer = setTimeout(
    () => {
      state.wheelTimer = null;
      state.wheelSpinning = false;
      state.wheelSpun = true;
      applyWheelResult(index);
    },
    prefersReducedMotion() ? 80 : 3780,
  );
}

function handleResultClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const simBtn = target.closest('[data-action="simulate"]');
  if (simBtn) {
    toggleSimulation(simBtn);
    return;
  }
  if (target.closest('#save-result')) {
    saveCurrentResult();
    return;
  }
  if (target.closest('#copy-result')) {
    copyCurrentResult();
    return;
  }
  if (target.closest('#spin-wheel')) {
    spinWheel();
    return;
  }
  if (target.closest('#new-result')) {
    startCase();
    return;
  }
  const actionBtn = target.closest('[data-action]');
  if (!actionBtn) return;
  if (actionBtn.dataset.action === 'new-case') startCase();
  else if (actionBtn.dataset.action === 'go-history') openHistory();
}

/* ------------------------------------------------------------------ */
/* Historial · pantalla y acciones                                     */
/* ------------------------------------------------------------------ */

function renderHistory() {
  const root = $('history-root');
  if (!root) return;
  root.innerHTML = historyMarkup(state.history, {
    confirmClear: state.confirmClear,
    ctaLabel: ctaLabels().hero,
  });
}

function openHistory() {
  state.confirmClear = false;
  renderHistory();
  showScreen('history');
  jumpToTop();
  focusEl($('history-title'));
}

function handleHistoryClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const actionBtn = target.closest('[data-action]');
  if (!actionBtn) return;
  const action = actionBtn.dataset.action;

  if (action === 'open-decoder') {
    openDecoder();
    return;
  }
  if (action === 'clear-all') {
    state.confirmClear = true;
    renderHistory();
    focusEl($('confirm-clear-btn'));
    return;
  }
  if (action === 'cancel-clear') {
    state.confirmClear = false;
    renderHistory();
    focusEl($('clear-all-btn'));
    return;
  }
  if (action === 'confirm-clear') {
    state.history = [];
    state.confirmClear = false;
    const ok = persistHistory();
    renderHistory();
    updateNav();
    focusEl($('history-title'));
    toast(
      ok
        ? 'Historial borrado. Como si nunca hubiera pasado (en este navegador).'
        : 'No se pudo borrar del almacenamiento del navegador.',
    );
    return;
  }
  if (action === 'delete-entry') {
    const id = actionBtn.dataset.id;
    const before = state.history.length;
    state.history = state.history.filter((entry) => entry.id !== id);
    if (state.history.length === before) return;
    if (state.history.length === 0) state.confirmClear = false;
    const ok = persistHistory();
    renderHistory();
    updateNav();
    focusEl($('history-title'));
    toast(
      ok
        ? 'Despiste borrado del archivo. (En tu memoria sigue, que es peor.)'
        : 'Lo quité de la lista, pero el navegador no dejó actualizar el almacenamiento.',
    );
  }
}

/* ------------------------------------------------------------------ */
/* Arranque                                                            */
/* ------------------------------------------------------------------ */

function bindEvents() {
  $('brand-home')?.addEventListener('click', goHome);
  $('slogan-next')?.addEventListener('click', nextSlogan);
  $('hero-cta')?.addEventListener('click', openDecoder);
  $('forecast-cta')?.addEventListener('click', openDecoder);
  $('quiz-exit')?.addEventListener('click', goHome);

  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.nav;
      if (key === 'home') goHome();
      else if (key === 'quiz') openDecoder();
      else if (key === 'history') openHistory();
    });
  });

  const quizCard = $('quiz-card');
  if (quizCard) {
    quizCard.addEventListener('click', handleQuizClick);
    quizCard.addEventListener('input', handleQuizInput);
    quizCard.addEventListener('change', handleQuizChange);
    quizCard.addEventListener('keydown', handleQuizKeydown);
  }
  $('result-root')?.addEventListener('click', handleResultClick);
  $('history-root')?.addEventListener('click', handleHistoryClick);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.confirmClear && state.screen === 'history') {
      state.confirmClear = false;
      renderHistory();
      focusEl($('clear-all-btn'));
    }
  });
}

function init() {
  state.history = readHistory();
  state.sloganIndex = Math.floor(Math.random() * SLOGANS.length);
  applySlogan({ animate: false });
  bindEvents();
  showScreen('home');
  updateCtaLabels();
  updateNav();
}

init();
