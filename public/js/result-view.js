/**
 * Enigma 3000 · render del diagnóstico (plantillas HTML puras).
 */
import { GESTURES } from './engine.js';
import { escapeAttr, escapeHtml, formatDate, icon, clampPct } from './ui.js';

const WHEEL_COLORS = ['#FF8A70', '#FFD23F', '#A9C1FF', '#9FE3C2', '#FFB3C7', '#FFC27A', '#CDBDFF', '#FFE9A8'];
const WHEEL_SIZE = 220;
const WHEEL_CENTER = WHEEL_SIZE / 2;
const SEGMENT_ANGLE = 360 / GESTURES.length;

function f(value) {
  return (Math.round(value * 100) / 100).toString();
}

function polar(angleDeg, radius) {
  const rad = (angleDeg * Math.PI) / 180;
  return [WHEEL_CENTER + radius * Math.cos(rad), WHEEL_CENTER + radius * Math.sin(rad)];
}

function safeLevel(value) {
  const number = Number(value);
  return number === 2 || number === 3 ? number : 1;
}

export function symbolicEffectiveness(index) {
  const safe = ((Number(index) || 0) % GESTURES.length + GESTURES.length) % GESTURES.length;
  return 84 + ((safe * 7 + 5) % 13);
}

function wheelSvgMarkup() {
  return GESTURES.map((gesture, index) => {
    const start = -90 + index * SEGMENT_ANGLE;
    const end = start + SEGMENT_ANGLE;
    const mid = start + SEGMENT_ANGLE / 2;
    const [x1, y1] = polar(start, WHEEL_CENTER);
    const [x2, y2] = polar(end, WHEEL_CENTER);
    const [emojiX, emojiY] = polar(mid, 76);
    const [numX, numY] = polar(mid, 49);
    const color = WHEEL_COLORS[index % WHEEL_COLORS.length];
    return [
      `<path d="M${WHEEL_CENTER} ${WHEEL_CENTER} L ${f(x1)} ${f(y1)} A ${WHEEL_CENTER} ${WHEEL_CENTER} 0 0 1 ${f(x2)} ${f(y2)} Z" fill="${color}" stroke="#17213a" stroke-width="2" stroke-linejoin="round"/>`,
      `<text x="${f(emojiX)}" y="${f(emojiY)}" text-anchor="middle" dominant-baseline="central" font-size="23" aria-hidden="true">${gesture.emoji}</text>`,
      `<circle cx="${f(numX)}" cy="${f(numY)}" r="9.5" fill="#fffdf7" stroke="#17213a" stroke-width="1.6"/>`,
      `<text x="${f(numX)}" y="${f(numY + 0.5)}" text-anchor="middle" dominant-baseline="central" font-family="ui-monospace, Consolas, monospace" font-size="10" font-weight="700" fill="#17213a" aria-hidden="true">${index + 1}</text>`,
    ].join('');
  }).join('');
}

export function wheelIdleMarkup() {
  return `
    <p class="wheel-result__eyebrow">Gesto de paz pendiente</p>
    <p class="wheel-result__desc">Pulsa «Girar la ruleta» y el azar del sofá elegirá tu próxima misión de paz. Ocho gestos, cero excusas.</p>
  `;
}

export function gestureResultMarkup(index) {
  const safe = Math.min(GESTURES.length - 1, Math.max(0, Number(index) || 0));
  const gesture = GESTURES[safe];
  return `
    <p class="wheel-result__eyebrow">Tu gesto de paz · ${escapeHtml(gesture.difficulty)}</p>
    <h3 class="wheel-result__title"><span class="wheel-emoji" aria-hidden="true">${gesture.emoji}</span><span>${escapeHtml(gesture.title)}</span></h3>
    <p class="wheel-result__desc">${escapeHtml(gesture.description)}</p>
    <div class="wheel-result__meta">
      <span class="wheel-pill">🎯 Dificultad: ${escapeHtml(gesture.difficulty)}</span>
      <span class="wheel-pill">✨ Efectividad simbólica: ${symbolicEffectiveness(safe)}%</span>
    </div>
  `;
}

function breakdownOf(result) {
  const list = Array.isArray(result?.breakdown) ? result.breakdown.slice(0, 3) : [];
  return list
    .map((item) => ({
      label: String(item?.label ?? ''),
      pct: Math.round(clampPct(item?.pct)),
    }))
    .filter((item) => item.label.length > 0);
}

function tagsMarkup(result) {
  const tags = [];
  if (result.tone?.short) {
    tags.push(`<span class="result-tag">${escapeHtml(result.tone.emoji || '🎚️')} ${escapeHtml(result.tone.short)}</span>`);
  }
  if (result.body?.short) {
    tags.push(`<span class="result-tag">${escapeHtml(result.body.emoji || '👀')} ${escapeHtml(result.body.short)}</span>`);
  }
  for (const clue of Array.isArray(result.clues) ? result.clues : []) {
    tags.push(`<span class="result-tag">${escapeHtml(clue.emoji || '📌')} ${escapeHtml(clue.label || '')}</span>`);
  }
  return tags.join('');
}

function translatorMarkup(result) {
  const literalness = Math.round(clampPct(result.literalness));
  const subtextPct = 100 - literalness;
  const breakdown = breakdownOf(result);
  const breakdownText = String(result.breakdownText ?? '');
  return `
    <section class="result-section" id="traductor" aria-labelledby="traductor-title">
      <div class="section-heading">
        <span class="section-number" aria-hidden="true">01</span>
        <div>
          <p class="eyebrow">Traductor de literal vs. subtexto</p>
          <h2 id="traductor-title">Lo que dijo <em>vs.</em> lo que probablemente había detrás</h2>
        </div>
      </div>
      <div class="translator-card">
        <div class="literal-side">
          <span class="mono">Nivel de literalidad</span>
          <div class="literal-big">
            <strong>${literalness}%</strong>
            <span>de lo dicho iba en serio, en modo literal</span>
          </div>
          <div class="split-bar" role="img" aria-label="${literalness}% literal y ${subtextPct}% de subtexto probable">
            <span class="split-bar__literal" style="width:${literalness}%"></span>
            <span class="split-bar__subtext" style="width:${subtextPct}%"></span>
          </div>
          <div class="split-legend">
            <div class="split-legend__row">
              <span class="split-legend__key"><i class="split-legend__swatch swatch--literal" aria-hidden="true"></i>Literal</span>
              <span>${literalness}%</span>
            </div>
            <div class="split-legend__row">
              <span class="split-legend__key"><i class="split-legend__swatch swatch--subtext" aria-hidden="true"></i>Subtexto probable</span>
              <span>${subtextPct}%</span>
            </div>
          </div>
          <p class="literal-caption"><strong>Lectura rápida:</strong> ${escapeHtml(result.literalCaption || '')}</p>
        </div>
        <div class="subtext-side">
          <span class="mono-label mono">Traducción simultánea del sofá</span>
          <p class="translation-literal">Literal: <strong>«${escapeHtml(result.translation?.literal || result.phrase || '')}»</strong></p>
          <p class="translation-quote">«${escapeHtml(result.translation?.subtext || '')}»</p>
          <div class="subtext-breakdown">
            <p class="mono breakdown-title">Desglose hipotético (sobre el ${subtextPct}% no literal)</p>
            <ul class="breakdown-list">
              ${breakdown
                .map(
                  (item) => `
                <li class="breakdown-item">
                  <div class="breakdown-item__row">
                    <span>${escapeHtml(item.label)}</span>
                    <strong>${item.pct}%</strong>
                  </div>
                  <div class="breakdown-bar"><i style="width:${item.pct}%"></i></div>
                </li>`,
                )
                .join('')}
            </ul>
            <p class="breakdown-summary"><strong>En resumen:</strong> ${escapeHtml(breakdownText)}. Porcentajes 100% hipotéticos, 0% científicos.</p>
          </div>
        </div>
      </div>
    </section>
  `;
}

function duelMarkup(result) {
  const fiscal = Array.isArray(result.fiscal) ? result.fiscal : [];
  const defender = Array.isArray(result.defender) ? result.defender : [];
  const list = (lines) => lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('');
  return `
    <section class="result-section" id="duelo" aria-labelledby="duelo-title">
      <div class="section-heading">
        <span class="section-number" aria-hidden="true">02</span>
        <div>
          <p class="eyebrow">Fiscal interno vs. abogado defensor</p>
          <h2 id="duelo-title">El juicio del sofá</h2>
        </div>
      </div>
      <div class="duel-grid">
        <article class="duel-card duel-card--fiscal">
          <div class="duel-head">
            <span class="duel-icon" aria-hidden="true">🧑‍⚖️</span>
            <div>
              <p class="duel-role">El fiscal interno · Acusación</p>
              <h3>Aquí es donde la cagaste…</h3>
            </div>
          </div>
          <ul class="duel-list">${list(fiscal)}</ul>
        </article>
        <article class="duel-card duel-card--defensor">
          <div class="duel-head">
            <span class="duel-icon" aria-hidden="true">🛡️</span>
            <div>
              <p class="duel-role">El abogado defensor · Alegato</p>
              <h3>A ver, en tu defensa, tu neurona iba a 2 km/h en ese momento…</h3>
            </div>
          </div>
          <ul class="duel-list">${list(defender)}</ul>
        </article>
      </div>
      <div class="verdict-bar">
        <span class="verdict-bar__icon" aria-hidden="true">⚖️</span>
        <div>
          <span class="mono">Veredicto del tribunal del sofá</span>
          <p>${escapeHtml(result.verdict || '')}</p>
        </div>
      </div>
    </section>
  `;
}

function simulatorMarkup(result) {
  const options = Array.isArray(result.simulations) ? result.simulations : [];
  return `
    <section class="result-section" id="simulador" aria-labelledby="simulador-title">
      <div class="section-heading">
        <span class="section-number" aria-hidden="true">03</span>
        <div>
          <p class="eyebrow">Simulador de «qué pasa si digo esto»</p>
          <h2 id="simulador-title">Tres respuestas posibles. <em>Simula antes de enviar.</em></h2>
        </div>
      </div>
      <div class="sim-grid">
        ${options
          .map((option) => {
            const key = escapeAttr(option.key);
            const outputId = `sim-output-${key}`;
            const effectiveness = Math.round(clampPct(option.effectiveness));
            const risk = Math.round(clampPct(option.risk));
            return `
          <article class="sim-card" data-key="${key}">
            <div class="sim-card__top">
              <span class="sim-letter" aria-hidden="true">${escapeHtml(option.id)}</span>
              <h3>Opción ${escapeHtml(option.id)} · ${escapeHtml(option.title)}</h3>
            </div>
            <p class="sim-phrase">${escapeHtml(option.phrase)}</p>
            <button class="btn sim-btn" type="button" data-action="simulate" data-sim="${key}" aria-expanded="false" aria-controls="${outputId}">
              ${icon('play')}<span class="sim-btn__label">Simular reacción</span>
            </button>
            <div class="sim-output" id="${outputId}" hidden>
              <p class="sim-verdict">${escapeHtml(option.verdict)}</p>
              <div class="sim-meters">
                <div class="sim-meter">
                  <div class="sim-meter__head"><span>Efectividad</span><span>${effectiveness}%</span></div>
                  <div class="sim-meter__track"><i style="width:${effectiveness}%"></i></div>
                </div>
                <div class="sim-meter sim-meter--risk">
                  <div class="sim-meter__head"><span>Riesgo de empeorar</span><span>${risk}%</span></div>
                  <div class="sim-meter__track"><i style="width:${risk}%"></i></div>
                </div>
              </div>
              <div class="sim-reply"><span aria-hidden="true">💬</span><p>${escapeHtml(option.reply)}</p></div>
            </div>
          </article>`;
          })
          .join('')}
      </div>
      <p class="sim-note">Simulación 100% hipotética: las reacciones reales dependen del contexto, del hambre y de si durmió bien. Úsalo como guion para preguntar, no como profecía.</p>
    </section>
  `;
}

function wheelMarkup(result, options) {
  const wheelIndex =
    Number.isInteger(options.wheelIndex) && options.wheelIndex >= 0 && options.wheelIndex < GESTURES.length
      ? options.wheelIndex
      : null;
  const rotation = Number.isFinite(Number(options.wheelRotation)) ? Number(options.wheelRotation) : 0;
  return `
    <section class="result-section" id="ruleta" aria-labelledby="ruleta-title">
      <div class="section-heading">
        <span class="section-number" aria-hidden="true">04</span>
        <div>
          <p class="eyebrow">Ruleta de gestos de paz</p>
          <h2 id="ruleta-title">Gira. El sofá decide tu <em>reparación simbólica.</em></h2>
        </div>
      </div>
      <div class="wheel-grid">
        <div class="wheel-stage" id="wheel-stage">
          <div class="wheel-pointer" aria-hidden="true">TÚ</div>
          <div class="wheel" id="peace-wheel" style="transform: rotate(${rotation}deg)">
            <svg viewBox="0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}" role="img" aria-label="Ruleta de ocho gestos de paz">
              ${wheelSvgMarkup()}
            </svg>
          </div>
          <div class="wheel-hub" aria-hidden="true">${icon('spark', 'icon icon--fill')}</div>
        </div>
        <div class="wheel-side">
          <div class="wheel-result${wheelIndex !== null ? ' is-revealed' : ''}" id="wheel-result" aria-live="polite">
            ${wheelIndex !== null ? gestureResultMarkup(wheelIndex) : wheelIdleMarkup()}
          </div>
          <button class="btn btn--primary" id="spin-wheel" type="button">
            ${icon('refresh')}<span id="spin-wheel-label">${wheelIndex !== null ? 'Girar otra vez' : 'Girar la ruleta'}</span>
          </button>
          <p class="wheel-note">Gesto simbólico, sin valor legal ni terapéutico. Si el tema es serio, la ruleta no sustituye una conversación honesta (ni ayuda profesional, si hace falta).</p>
          <ul class="wheel-legend" aria-label="Los ocho gestos de paz">
            ${GESTURES.map(
              (gesture, index) => `
              <li data-gesture-index="${index}"${wheelIndex === index ? ' class="is-active"' : ''}>
                <span class="wheel-legend__num">${index + 1}</span>
                <span>${gesture.emoji} ${escapeHtml(gesture.short)}</span>
              </li>`,
            ).join('')}
          </ul>
        </div>
      </div>
    </section>
  `;
}

export function resultMarkup(result, options = {}) {
  const level = safeLevel(result.level);
  const levelInfo = result.levelInfo || {};
  const saved = Boolean(options.saved);
  const score = Math.round(clampPct(result.complexityScore));
  return `
    <div class="container result-shell">
      <div class="result-topline">
        <span class="mono">Expediente del sofá · ${escapeHtml(formatDate(result.createdAt))}</span>
        <button class="text-link" type="button" data-action="new-case">${icon('refresh', 'icon icon--sm')}Nuevo caso</button>
      </div>

      <header class="result-hero" data-level="${level}">
        <span class="result-hero__rings" aria-hidden="true"></span>
        <div class="result-hero__main">
          <p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>Diagnóstico emitido · 100% hipotético</p>
          <div class="result-level">
            <span class="result-weather" aria-hidden="true">${escapeHtml(levelInfo.icon || '🌤️')}</span>
            <div>
              <p class="mono result-level__tag">Nivel ${level} de 3 · Complejidad ${score}/10</p>
              <h1 class="result-title" id="result-title" tabindex="-1">${escapeHtml(levelInfo.name || 'Diagnóstico del sofá')}</h1>
            </div>
          </div>
          <p class="result-phrase">«${escapeHtml(result.phrase || '')}»</p>
          <div class="result-tags">${tagsMarkup(result)}</div>
        </div>
        <div class="result-hero__side">
          <div class="result-actions">
            <button class="btn btn--yellow${saved ? ' is-saved' : ''}" id="save-result" type="button"${saved ? ' disabled' : ''}>
              ${icon(saved ? 'check' : 'bookmark')}<span id="save-result-label">${saved ? '✓ Guardado en mis despistes' : 'Guardar en mis despistes'}</span>
            </button>
            <button class="btn btn--ghost-light" id="copy-result" type="button">
              ${icon('copy')}<span>Copiar resumen</span>
            </button>
            <button class="btn btn--ghost-light" id="new-result" type="button">
              ${icon('refresh')}<span>Analizar otro caso</span>
            </button>
          </div>
        </div>
      </header>

      ${translatorMarkup(result)}
      ${duelMarkup(result)}
      ${simulatorMarkup(result)}
      ${wheelMarkup(result, options)}

      <section class="result-cta" aria-labelledby="cta-title">
        <div>
          <h2 id="cta-title">¿Otro caso en el horizonte?</h2>
          <p>Vuelve cuando el sofá te dé material nuevo. Aquí seguimos, con el radar caliente y el humor intacto.</p>
        </div>
        <div class="result-cta__actions">
          <button class="btn btn--primary" type="button" data-action="new-case">${icon('refresh')}<span>Analizar otro caso</span></button>
          <button class="btn" type="button" data-action="go-history">${icon('bookmark')}<span>Ver mis despistes</span></button>
        </div>
      </section>
    </div>
  `;
}
