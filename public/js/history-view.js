/**
 * Enigma 3000 · render del historial local «Mis grandes despistes».
 */
import { escapeAttr, escapeHtml, formatDate, icon, clampPct } from './ui.js';

const LEVEL_LABELS = {
  1: 'Nivel 1 · Brisa ligera',
  2: 'Nivel 2 · Nublado con tormenta',
  3: 'Nivel 3 · Modo CSI',
};

const LEVEL_ICONS = { 1: '🌤️', 2: '⛈️', 3: '🚨' };

function safeLevel(value) {
  const number = Number(value);
  return number === 2 || number === 3 ? number : 1;
}

function entryCardMarkup(entry) {
  const level = safeLevel(entry.level);
  const literalness = Math.round(clampPct(entry.literalness));
  const subtextPct = Math.round(clampPct(entry.subtextPct, 100 - literalness));
  const score = Math.round(clampPct(entry.complexityScore));
  const breakdown = (Array.isArray(entry.breakdown) ? entry.breakdown : [])
    .slice(0, 3)
    .map((item) => ({
      label: String(item?.label ?? ''),
      pct: Math.round(clampPct(item?.pct)),
    }))
    .filter((item) => item.label.length > 0);
  const levelName = entry.levelName || LEVEL_LABELS[level] || 'Diagnóstico del sofá';
  const levelIcon = entry.icon || LEVEL_ICONS[level] || '🌤️';
  const toneText = `${entry.toneEmoji || '🎚️'} ${entry.toneShort || 'Sin tono'}`;
  const bodyText = `${entry.bodyEmoji || '👀'} ${entry.bodyShort || 'Sin señal'}`;
  const when = entry.createdAt || '';

  return `
    <article class="history-card" data-level="${level}">
      <div class="history-card__top">
        <span class="history-level"><span aria-hidden="true">${escapeHtml(levelIcon)}</span>${escapeHtml(levelName)}</span>
        <time datetime="${escapeAttr(when)}">${escapeHtml(formatDate(when))}</time>
      </div>
      <h2 class="history-quote">«${escapeHtml(entry.phrase || '')}»</h2>
      <div class="history-split" role="img" aria-label="${literalness}% literal y ${subtextPct}% de subtexto">
        <span style="width:${literalness}%"></span>
      </div>
      <p class="history-meta">Literal ${literalness}% · Subtexto ${subtextPct}% · Complejidad ${score}/10<br />${escapeHtml(toneText)} · ${escapeHtml(bodyText)}</p>
      <ul class="history-breakdown">
        ${breakdown.map((item) => `<li><span>${escapeHtml(item.label)}</span><strong>${item.pct}%</strong></li>`).join('')}
      </ul>
      <p class="history-verdict"><strong>Veredicto:</strong> ${escapeHtml(entry.verdict || 'Sin veredicto. El tribunal se quedó dormido.')}</p>
      <div class="history-card__foot">
        <button class="history-delete" type="button" data-action="delete-entry" data-id="${escapeAttr(entry.id || '')}">
          ${icon('trash')}<span>Borrar este despiste</span>
        </button>
      </div>
    </article>
  `;
}

function emptyStateMarkup(ctaLabel) {
  return `
    <div class="empty-state">
      <span class="empty-state__icon" aria-hidden="true">🗂️</span>
      <h2>Todavía no hay despistes archivados</h2>
      <p>Cuando cierres un caso, pulsa «Guardar en mis despistes» y aparecerá aquí para reírte de él cuando ya no escueza. Se guarda solo en este navegador: nadie más lo ve.</p>
      <button class="btn btn--primary" type="button" data-action="open-decoder">
        ${icon('arrow')}<span id="history-empty-cta-label">${escapeHtml(ctaLabel)}</span>
      </button>
    </div>
  `;
}

export function historyMarkup(entries, options = {}) {
  const list = Array.isArray(entries) ? entries : [];
  const count = list.length;
  const confirmClear = Boolean(options.confirmClear) && count > 0;
  const countLabel = count === 1 ? '1 caso guardado' : `${count} casos guardados`;
  const ctaLabel = options.ctaLabel || 'Abrir el decodificador';

  return `
    <header class="history-head">
      <div>
        <p class="eyebrow"><span class="eyebrow__dot" aria-hidden="true"></span>Archivo confidencial del sofá</p>
        <h1 id="history-title" tabindex="-1">Mis grandes despistes</h1>
        <p class="lead">Tu mural anónimo de casos pasados. Se guarda solo en este navegador (nada de servidores ni de terceros con memoria prodigiosa). Vuelve cuando ya puedas reírte.</p>
      </div>
      <div class="history-tools">
        <span class="history-count-pill">${countLabel}</span>
        ${
          count > 0
            ? `<button class="btn btn--sm btn--ghost" id="clear-all-btn" type="button" data-action="clear-all">${icon('trash')}<span>Borrar todo</span></button>`
            : ''
        }
      </div>
    </header>

    ${
      confirmClear
        ? `<div class="clear-confirm" role="alertdialog" aria-labelledby="clear-confirm-text">
            <p id="clear-confirm-text">¿Seguro que quieres borrar ${count === 1 ? 'el único despiste guardado' : `los ${count} despistes guardados`}? Esta vez no hay ruleta que lo deshaga.</p>
            <div class="clear-confirm__actions">
              <button class="btn btn--sm btn--ghost" type="button" data-action="cancel-clear">Mejor no</button>
              <button class="btn btn--sm btn--primary" id="confirm-clear-btn" type="button" data-action="confirm-clear">Sí, borrar todo</button>
            </div>
          </div>`
        : ''
    }

    <div class="history-grid">
      ${count > 0 ? list.map(entryCardMarkup).join('') : emptyStateMarkup(ctaLabel)}
    </div>
  `;
}
