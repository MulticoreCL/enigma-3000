/**
 * Enigma 3000 · motor de diagnóstico (100 % hipotético, 0 % científico).
 * Módulo puro y sin dependencias para poder probarlo con `node --test`.
 */

export const SLOGANS = [
  'La mente de una mujer es el enigma más grande del universo, te ayudamos a intentar comprenderla.',
  'Decodificando señales, tonos y silencios desde tiempos inmemoriales.',
  'Porque «todo bien» rara vez significa «todo bien».',
  'Tu centro de control cuando la frase «tenemos que hablar» aparece de la nada.',
  'No respondas y hazte el muerto.',
  'Dale siempre la razón aunque no la tenga.',
  'No respires: es una trampa.',
];

export const LEVELS = [
  {
    level: 1,
    key: 'brisa',
    name: 'Brisa ligera',
    shortName: 'Brisa ligera',
    icon: '🌤️',
    summary: 'Malentendido tonto, despiste cotidiano. Resultado rápido.',
    unlock: 'Resultado rápido, sin preguntas extra.',
    range: '0–2',
  },
  {
    level: 2,
    key: 'tormenta',
    name: 'Nublado con probabilidad de tormenta',
    shortName: 'Nublado con probabilidad de tormenta',
    icon: '⛈️',
    summary: 'Se olvidó una fecha, un plan o un comentario desafortunado. Se desbloquean 3 preguntas extra.',
    unlock: '+3 preguntas extra antes del veredicto.',
    range: '3–5',
  },
  {
    level: 3,
    key: 'csi',
    name: 'Alerta meteorológica · Modo CSI',
    shortName: 'Alerta meteorológica · Modo CSI',
    icon: '🚨',
    summary: 'Respuestas cortas, el clásico «Tú sabrás» o algo que pasó hace días y recién salió a la luz. Se activa la Sala de Reconstrucción de Hechos.',
    unlock: 'Sala de Reconstrucción de Hechos: 4 preguntas de investigación.',
    range: '6–10',
  },
];

export const BASE_STEPS = ['q1', 'q2', 'q3'];
export const EXTRA_STEPS = {
  l2: ['l2a', 'l2b', 'l2c'],
  csi: ['csi1', 'csi2', 'csi3', 'csi4'],
};

/* ------------------------------------------------------------------ */
/* Señales                                                             */
/* ------------------------------------------------------------------ */

export const TONES = [
  {
    id: 'suspiro',
    emoji: '😮‍💨',
    label: 'Suspiro largo',
    short: 'Suspiro largo',
    risk: 1,
    weights: { cansancio: 1.4, limites: 0.7, procesando: 0.5, prueba: 0.4 },
  },
  {
    id: 'calmo',
    emoji: '😌',
    label: 'Tono «todo bien» sospechosamente calmo',
    short: '«Todo bien» sospechosamente calmo',
    risk: 2,
    weights: { prueba: 1.7, limites: 1.2, detalle: 0.7, procesando: 0.6 },
  },
  {
    id: 'risa',
    emoji: '😐',
    label: 'Risa seca',
    short: 'Risa seca',
    risk: 1,
    weights: { prueba: 1.0, procesando: 0.9, limites: 0.9, detalle: 0.5 },
  },
  {
    id: 'silencio',
    emoji: '🤫',
    label: 'Silencio que pesa 400 kilos',
    short: 'Silencio de 400 kilos',
    risk: 2,
    weights: { procesando: 1.8, limites: 1.2, prueba: 1.0, detalle: 0.8 },
  },
  {
    id: 'none',
    emoji: '🤷',
    label: 'No lo noté / no aplica',
    short: 'Sin tono identificado',
    risk: 0,
    weights: { carino: 0.6, detalle: 0.4 },
  },
];

export const BODY_SIGNALS = [
  {
    id: 'mirada',
    emoji: '👀',
    label: 'Mirada fija',
    short: 'Mirada fija',
    risk: 2,
    weights: { prueba: 1.8, procesando: 0.8, limites: 0.7, detalle: 0.6 },
  },
  {
    id: 'celular',
    emoji: '📱',
    label: 'Respondiendo con monosílabos mientras mira el celular',
    short: 'Monosílabos + celular',
    risk: 2,
    weights: { detalle: 1.6, prueba: 1.3, procesando: 0.8, cansancio: 0.5 },
  },
  {
    id: 'fuerza',
    emoji: '💪',
    label: 'Haciendo cosas con demasiada fuerza (lavar platos, doblar ropa…)',
    hint: 'Lavar platos, doblar ropa, cerrar cajones…',
    short: 'Cosas con demasiada fuerza',
    risk: 2,
    weights: { cansancio: 1.5, limites: 1.1, procesando: 0.8, detalle: 0.7 },
  },
  {
    id: 'none',
    emoji: '🙈',
    label: 'No lo vi / no aplica',
    short: 'Sin señal corporal',
    risk: 0,
    weights: { carino: 0.5, detalle: 0.4 },
  },
];

export const CLUES = [
  {
    id: 'cansancio',
    emoji: '🔋',
    label: 'Cansancio / carga mental',
    keywords: [
      'cansada', 'cansado', 'cansancio', 'agotada', 'agotado', 'estres', 'estresada', 'estresado',
      'sobrecarga', 'carga mental', 'sin fuerzas', 'tareas', 'nadie ayuda', 'todo yo', 'todo lo hago yo',
    ],
    weights: { cansancio: 2.0, detalle: 1.0, limites: 0.6 },
  },
  {
    id: 'fecha',
    emoji: '📅',
    label: 'Fecha o plan olvidado',
    keywords: [
      'aniversario', 'cumpleanos', 'cena', 'reserva', 'plan', 'planes', 'olvidaste', 'olvide', 'olvido',
      'fecha', 'salida', 'prometiste', 'no viniste', 'llegaste tarde', 'cancelaste',
    ],
    weights: { detalle: 2.4, prueba: 0.7, limites: 0.4, procesando: 0.4 },
  },
  {
    id: 'comentario',
    emoji: '💬',
    label: 'Comentario desafortunado',
    keywords: [
      'comentario', 'broma', 'chiste', 'soltaste', 'solte', 'quedaste', 'quede', 'gorda', 'gordita',
      'flaca', 'ropa', 'pelo', 'maquillaje', 'peso', 'edad', 'fea', 'loca', 'exagerada', 'dramatica',
    ],
    weights: { limites: 1.2, detalle: 0.8, procesando: 1.0, prueba: 0.6 },
  },
  {
    id: 'celular',
    emoji: '📱',
    label: 'Celular / pantallas',
    keywords: [
      'celular', 'telefono', 'movil', 'whatsapp', 'wsp', 'mensaje', 'mensajito', 'visto', 'pantalla',
      'instagram', 'tiktok', 'juego', 'jugando', 'scroll', 'no me contestas',
    ],
    weights: { detalle: 2.0, prueba: 1.1, procesando: 0.4 },
  },
  {
    id: 'trabajo',
    emoji: '💼',
    label: 'Trabajo / dinero / estrés externo',
    keywords: [
      'trabajo', 'jefe', 'jefa', 'oficina', 'reunion', 'proyecto', 'sueldo', 'plata', 'dinero',
      'arriendo', 'deuda', 'cuentas', 'pega', 'turno', 'horas extra', 'despidieron', 'preocupada',
    ],
    weights: { externo: 2.6, cansancio: 1.0, limites: 0.4 },
  },
  {
    id: 'familia',
    emoji: '👥',
    label: 'Familia / terceros',
    keywords: [
      'familia', 'mama', 'papa', 'suegra', 'suegro', 'hermano', 'hermana', 'cunada', 'cunado', 'amiga',
      'amigo', 'amigos', 'hijos', 'hijo', 'hija', 'nino', 'nina', 'visita', 'tus padres', 'tu madre',
    ],
    weights: { limites: 1.4, externo: 1.0, procesando: 0.8, prueba: 0.4 },
  },
];

/* ------------------------------------------------------------------ */
/* Detector de frases trampa                                           */
/* ------------------------------------------------------------------ */

export const TRAPS = [
  {
    id: 'no_tu_haz',
    phrase: 'No, tú haz lo que quieras',
    pattern: /\bno\s+(tu\s+)?haz\s+lo\s+que\s+(tu\s+)?quieras\b/,
    literalness: 3,
    subtext: 'Elige bien, porque estoy tomando nota mental de tu respuesta.',
    weights: { prueba: 2.6, detalle: 2.2, limites: 1.6, procesando: 1.0, cansancio: 0.6 },
  },
  {
    id: 'haz_lo_que_quieras',
    phrase: 'Haz lo que quieras',
    pattern: /\bhaz\s+lo\s+que\s+(tu\s+)?quieras\b/,
    literalness: 5,
    subtext: 'La libertad viene con examen sorpresa y sin temario.',
    weights: { prueba: 1.5, limites: 1.3, detalle: 0.9, procesando: 0.5 },
  },
  {
    id: 'tranquilo_yo_entiendo',
    phrase: 'Tranquilo, yo entiendo',
    pattern: /\btranqui(lo|la|li)?\s+(yo\s+)?(te\s+)?entiendo\b/,
    literalness: 7,
    subtext: 'Lo que acaba de pasar no está resuelto: solo quedó en pausa y con intereses.',
    weights: { procesando: 2.4, limites: 1.8, cansancio: 1.2, prueba: 1.0 },
  },
  {
    id: 'haz_como_que_no_me_importa',
    phrase: 'Haz como que no me importa',
    pattern: /\b(haz|haga|hagan)\s+como\s+que\s+no\s+(me\s+)?importa\b/,
    literalness: 4,
    subtext: 'Sí importa. Y mucho. Solo está probando si a ti te importa.',
    weights: { prueba: 2.2, detalle: 2.4, carino: 1.4, procesando: 0.9 },
  },
  {
    id: 'todo_bien',
    phrase: 'Todo bien',
    pattern: /\btodo\s+bien\b/,
    literalness: 9,
    subtext: '«Todo bien» es un código cifrado. Casi siempre significa «sigue preguntando».',
    weights: { prueba: 1.8, detalle: 1.2, procesando: 1.0, cansancio: 0.8, limites: 0.8 },
  },
  {
    id: 'tu_sabras',
    phrase: 'Tú sabrás',
    pattern: /\b(tu|usted)\s+sabras\b/,
    literalness: 2,
    subtext: 'No, no lo sabes. Y si actúas como si lo supieras, hay nota al pie.',
    weights: { procesando: 2.8, prueba: 2.0, limites: 1.4, detalle: 1.0 },
  },
  {
    id: 'como_quieras',
    phrase: 'Como quieras',
    pattern: /\bcomo\s+(tu\s+)?quieras\b/,
    literalness: 5,
    subtext: 'Hay un menú de opciones y una sola respuesta correcta. Adivina cuál.',
    weights: { prueba: 1.8, limites: 1.4, procesando: 0.8, detalle: 0.8 },
  },
  {
    id: 'me_da_igual',
    phrase: 'Me da igual',
    pattern: /\bme\s+da\s+igual\b/,
    literalness: 4,
    subtext: 'No le da igual. Es una prueba de estrés para tu radar.',
    weights: { detalle: 1.8, prueba: 1.8, carino: 0.9, limites: 0.8 },
  },
  {
    id: 'no_me_pasa_nada',
    phrase: 'No me pasa nada',
    pattern: /\bno\s+me\s+pasa\s+nada\b/,
    literalness: 6,
    subtext: 'Algo pasa. Probablemente no sea lo que crees, pero algo pasa.',
    weights: { procesando: 2.0, cansancio: 1.6, limites: 1.3, prueba: 0.9 },
  },
  {
    id: 'estoy_bien',
    phrase: 'Estoy bien',
    pattern: /(?<!no\s)\bestoy\s+bien\b/,
    literalness: 11,
    subtext: '«Estoy bien» es el titular. La letra pequeña viene en la próxima conversación.',
    weights: { procesando: 1.6, limites: 1.4, cansancio: 1.0, prueba: 0.8 },
  },
  {
    id: 'tenemos_que_hablar',
    phrase: 'Tenemos que hablar',
    pattern: /\btenemos\s+que\s+hablar\b/,
    literalness: 1,
    subtext: 'No es una invitación a tomar el té. Es una comparecencia con agenda abierta.',
    weights: { procesando: 2.6, limites: 2.2, prueba: 1.0, detalle: 0.8 },
  },
  {
    id: 'nada_nada',
    phrase: 'Nada, nada',
    pattern: /\bnada\s+nada\b/,
    literalness: 5,
    subtext: 'El doble «nada» es una alarma redundante: hay algo y está buscando las palabras.',
    weights: { limites: 1.8, procesando: 1.5, cansancio: 0.8, prueba: 0.7 },
  },
  {
    id: 'lo_que_tu_digas',
    phrase: 'Lo que tú digas',
    pattern: /\b(si\s+)?lo\s+que\s+(tu\s+)?digas\b/,
    literalness: 3,
    subtext: 'No está de acuerdo. Está archivando el tema como prueba documental.',
    weights: { prueba: 2.0, limites: 1.8, procesando: 1.2, cansancio: 0.5 },
  },
  {
    id: 'no_estoy_enojada',
    phrase: 'No estoy enojada',
    pattern: /\bno\s+estoy\s+(enojad[ao]|molest[ao]|enfadad[ao]|picad[ao])\b/,
    literalness: 8,
    subtext: '«Enojada» es una palabra demasiado pequeña para lo que siente. Busca un sinónimo más grande.',
    weights: { procesando: 2.0, prueba: 1.8, limites: 1.2, detalle: 0.8 },
  },
];

/* ------------------------------------------------------------------ */
/* Preguntas                                                           */
/* ------------------------------------------------------------------ */

export const QUESTIONS = {
  q2: {
    eyebrow: 'El detonante',
    title: '¿Qué detonó el incidente?',
    helper: 'Elige la opción que más se parezca. Sin exagerar… o exagerando un poco.',
    options: [
      {
        id: 'l1',
        emoji: '🔑',
        title: 'Un despiste tonto',
        desc: 'No encontré las llaves, dije «ah» en el momento equivocado, una confusión del día a día.',
      },
      {
        id: 'l2',
        emoji: '📅',
        title: 'Una fecha, un plan o un comentario',
        desc: 'Se me olvidó algo importante o solté una frase que cayó como bomba.',
      },
      {
        id: 'l3',
        emoji: '🕵️',
        title: 'Respuesta corta o algo de hace días',
        desc: 'Un «tú sabrás», un «ok» seco o un tema viejo que recién salió a la luz.',
      },
    ],
  },
  q3: {
    eyebrow: 'El clima',
    title: '¿Cómo está el clima en casa ahora mismo?',
    helper: 'Sé honesto/a: el medidor lo va a notar igual.',
    options: [
      {
        id: 'calm',
        emoji: '🌤️',
        title: 'Se ríe o lo comenta con tranquilidad',
        desc: 'El ambiente está bien; quizá solo necesitas confirmar que no metiste la pata.',
      },
      {
        id: 'tense',
        emoji: '🌫️',
        title: 'Hay un silencio incómodo',
        desc: 'Se puede hablar, pero mejor elige las palabras con pinzas.',
      },
      {
        id: 'polar',
        emoji: '🧊',
        title: 'Hielo polar',
        desc: 'Me respondió con un «ok» de una sola letra. Presiento que soy el único que no recibió el memo.',
      },
    ],
  },
  l2a: {
    eyebrow: 'Preguntas extra · 1 de 3',
    title: '¿Qué hiciste cuando viste que la cosa se ponía seria?',
    helper: 'No hay respuestas incorrectas. Hay respuestas que el fiscal usará en tu contra.',
    options: [
      { id: 'ya_fue', emoji: '🧘', title: 'Solté un «ya fue» y fingí que todo seguía normal', desc: 'Técnica de avestruz certificada.' },
      { id: 'cai_callado', emoji: '🤐', title: 'Me quedé callado/a y asentí con mucha convicción', desc: 'Modo buffering activado.' },
      { id: 'perdon_rapido', emoji: '🏃', title: 'Pedí perdón rápido y cambié de tema', desc: 'Como quien pide la cuenta antes del postre.' },
      { id: 'no_se', emoji: '🤡', title: 'Aún no sé qué hice mal, pero sé que fui yo', desc: 'La intuición nunca falla; el detalle es lo de menos.' },
    ],
  },
  l2b: {
    eyebrow: 'Preguntas extra · 2 de 3',
    title: 'Si esta situación fuera una serie, ¿qué capítulo sería?',
    helper: 'Datos aportados por el algoritmo más telenovelero del mercado.',
    options: [
      { id: 'flashback', emoji: '⏪', title: 'Flashback de hace dos semanas', desc: '«Mientras tanto, en el pasado…».' },
      { id: 'relleno', emoji: '🥱', title: 'El episodio de relleno que nadie pidió', desc: 'Podría durar cinco minutos y lleva tres días.' },
      { id: 'final', emoji: '💥', title: 'Final de temporada: todo explota', desc: 'Con cliffhanger y todo.' },
      { id: 'navidad', emoji: '🎄', title: 'Especial navideño con toda la familia', desc: 'El riesgo de daños colaterales se multiplica.' },
    ],
  },
  l2c: {
    eyebrow: 'Preguntas extra · 3 de 3',
    title: '¿Qué necesitas sacarte de esta app ahora mismo?',
    helper: 'Sin juicios. Bueno, un poquito de juicio cómico sí.',
    options: [
      { id: 'entender', emoji: '🧩', title: 'Entender qué demonios pasó', desc: 'Modo detective emocional.' },
      { id: 'guion', emoji: '📜', title: 'Un guion para hablar sin cavar más profundo', desc: 'Palabras precisas, cero «pero técnicamente».' },
      { id: 'snack', emoji: '🍫', title: 'Saber si llevo snack, flores o ambos', desc: 'Logística de paz nivel básico.' },
      { id: 'todo', emoji: '🎰', title: 'Todo lo anterior y una ruleta de gestos de paz', desc: 'El paquete completo, por favor.' },
    ],
  },
  csi1: {
    title: '¿Intentaste explicarte usando lógica pura en un momento de alta emoción?',
    helper: 'Sala de Reconstrucción de Hechos · Acta n.º 1. Responda con honestidad, detective.',
    options: [
      { id: 'si', emoji: '🧠', title: 'Sí, cometí ese error', desc: 'Aporté silogismos a una emoción.' },
      { id: 'no', emoji: '🕊️', title: 'Por suerte no', desc: 'El instinto de supervivencia funcionó.' },
    ],
  },
  csi2: {
    title: '¿Hiciste una broma que en tu cabeza era brillante?',
    helper: 'Acta n.º 2. El humor es un arma de doble filo; a veces se clava en el sofá.',
    options: [
      { id: 'bomba', emoji: '💣', title: 'Sí… y cayó como bomba', desc: 'En tu cabeza había aplausos; en la sala, solo silencio.' },
      { id: 'nada', emoji: '😇', title: 'No, esta vez aprendí', desc: 'Milagro documentado.' },
      { id: 'sonrei', emoji: '🙂', title: 'Solo sonreí, lo cual fue peor', desc: 'La sonrisa del que acaba de cavar más hondo.' },
    ],
  },
  csi3: {
    title: '¿Cuánto tiempo pasó entre el «estoy bien» y el «tenemos que hablar»?',
    helper: 'Acta n.º 3. Cronología oficial del crimen perfecto.',
    options: [
      { id: '0.4s', emoji: '⚡', title: '0,4 segundos', desc: 'Récord mundial de cambio de clima.' },
      { id: '2dias', emoji: '📆', title: 'Dos días exactos', desc: 'Tiempo suficiente para que te confiaras.' },
      { id: '2semanas', emoji: '🗓️', title: 'Dos semanas (dato aportado por la otra parte)', desc: 'Tú ni te acordabas. Ella ya tiene la línea temporal.' },
      { id: 'denuncia', emoji: '📨', title: 'Sigo esperando la denuncia formal', desc: 'Presiento que viene con anexos.' },
    ],
  },
  csi4: {
    title: '¿Tu plan de reparación incluía la frase «pero técnicamente…»?',
    helper: 'Acta n.º 4. Última pregunta, detective. El tribunal del sofá está deliberando.',
    options: [
      { id: 'powerpoint', emoji: '📊', title: 'Sí, y lo defendí con diapositivas', desc: 'Con gráficos de barras y todo.' },
      { id: 'escuche', emoji: '👂', title: 'No, esta vez solo escuché', desc: 'Increíble. Histórico.' },
      { id: 'pense', emoji: '😇', title: 'Lo pensé, pero mi ángel de la guarda intervino', desc: 'Gracias, ángel. Otra vez.' },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

export function normalizeText(text) {
  return String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function clip(value, max) {
  const text = String(value ?? '').trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function addWeights(target, additions, factor = 1) {
  if (!additions) return;
  for (const [key, value] of Object.entries(additions)) {
    if (typeof value === 'number') target[key] = (target[key] ?? 0) + value * factor;
  }
}

/* ------------------------------------------------------------------ */
/* Análisis de la frase                                                */
/* ------------------------------------------------------------------ */

export function detectTraps(phrase) {
  const text = normalizeText(phrase);
  const empty = { all: [], primary: null, literalness: null, matches: [] };
  if (!text) return empty;

  const raw = [];
  for (const trap of TRAPS) {
    const match = text.match(trap.pattern);
    if (match) {
      raw.push({
        id: trap.id,
        phrase: trap.phrase,
        literalness: trap.literalness,
        subtext: trap.subtext,
        weights: trap.weights,
        matchedText: match[0].trim(),
        index: match.index ?? 0,
      });
    }
  }

  // Primero las más graves; si una coincidencia contiene a otra, se descarta la contenida.
  raw.sort((a, b) => a.literalness - b.literalness || a.index - b.index);
  const kept = [];
  for (const item of raw) {
    const contained = kept.some(
      (other) => other.matchedText !== item.matchedText && other.matchedText.includes(item.matchedText),
    );
    if (!contained) kept.push(item);
  }

  const byIndex = [...kept].sort((a, b) => a.index - b.index);
  const bySeverity = [...kept].sort((a, b) => a.literalness - b.literalness || a.index - b.index);
  const primary = bySeverity[0] ?? null;

  return {
    all: byIndex.map(({ weights, matchedText, index, ...rest }) => rest),
    matches: byIndex,
    primary: primary
      ? {
          id: primary.id,
          phrase: primary.phrase,
          literalness: primary.literalness,
          subtext: primary.subtext,
        }
      : null,
    literalness: primary ? primary.literalness : null,
  };
}

export function matchClues(phrase) {
  const text = normalizeText(phrase);
  if (!text) return [];
  const padded = ` ${text} `;
  const matches = [];
  for (const clue of CLUES) {
    const matched = clue.keywords.filter((keyword) => padded.includes(` ${keyword} `));
    if (matched.length > 0) matches.push({ id: clue.id, matched });
  }
  return matches;
}

export function analyzePhrase(phrase) {
  const traps = detectTraps(phrase);
  const clueMatches = matchClues(phrase);
  return { traps, clueMatches, clueIds: clueMatches.map((clue) => clue.id) };
}

/**
 * Devuelve las pistas de contexto activas. Las detectadas por palabras clave
 * se activan solas, salvo que el usuario las haya cambiado a mano.
 */
export function resolveSelectedClues(phrase, overrides = {}) {
  const matched = new Set(matchClues(phrase).map((clue) => clue.id));
  return CLUES.filter((clue) => {
    if (Object.prototype.hasOwnProperty.call(overrides, clue.id)) return Boolean(overrides[clue.id]);
    return matched.has(clue.id);
  }).map((clue) => clue.id);
}

/* ------------------------------------------------------------------ */
/* Medidor de complejidad                                              */
/* ------------------------------------------------------------------ */

const TRIGGER_SCORE = { l1: 0, l2: 2, l3: 4 };
const CLIMATE_SCORE = { calm: 0, tense: 1, polar: 2 };

export function computeComplexity(answers = {}) {
  const trapInfo = detectTraps(answers.phrase);
  const tone = TONES.find((item) => item.id === answers.tone) ?? null;
  const body = BODY_SIGNALS.find((item) => item.id === answers.body) ?? null;

  const trigger = TRIGGER_SCORE[answers.q2] ?? 0;
  const climate = CLIMATE_SCORE[answers.q3] ?? 0;
  const trap = trapInfo.primary
    ? trapInfo.primary.literalness <= 3
      ? 2
      : trapInfo.primary.literalness <= 7
        ? 1
        : 0
    : 0;
  const signals = Math.min(2, Math.ceil(((tone?.risk ?? 0) + (body?.risk ?? 0)) / 2));
  const score = Math.min(10, trigger + climate + trap + signals);
  const level = score <= 2 ? 1 : score <= 5 ? 2 : 3;

  return {
    score,
    level,
    levelInfo: LEVELS[level - 1],
    breakdown: { trigger, climate, trap, signals },
    trapInfo,
    tone,
    body,
  };
}

/* ------------------------------------------------------------------ */
/* Diagnóstico                                                         */
/* ------------------------------------------------------------------ */

export const BUCKETS = {
  cansancio: 'cansancio real',
  detalle: 'quería que notaras el detalle',
  procesando: 'todavía está procesando lo de hace dos semanas',
  prueba: 'está midiendo si le prestas atención',
  limites: 'necesita un límite claro, dicho sin adivinar',
  externo: 'estrés externo que no tiene que ver contigo',
  carino: 'quiere cariño y no sabe cómo pedirlo',
};

const BASELINE_WEIGHTS = {
  cansancio: 1.2,
  detalle: 1.4,
  procesando: 0.6,
  prueba: 0.8,
  limites: 0.5,
  externo: 0.5,
  carino: 0.6,
};

const QUESTION_WEIGHTS = {
  q2: {
    l1: { carino: 0.8, detalle: 0.4 },
    l2: { detalle: 1.0, procesando: 0.9, limites: 0.5, cansancio: 0.4 },
    l3: { procesando: 2.2, prueba: 1.2, limites: 0.9, detalle: 0.5 },
  },
  q3: {
    calm: { carino: 0.9, detalle: 0.3, cansancio: 0.3 },
    tense: { procesando: 0.9, detalle: 0.7, limites: 0.6, cansancio: 0.4 },
    polar: { procesando: 1.5, limites: 1.2, prueba: 1.0, cansancio: 0.7 },
  },
  l2a: {
    ya_fue: { limites: 0.8, procesando: 0.5 },
    cai_callado: { procesando: 0.9, carino: 0.5 },
    perdon_rapido: { detalle: 0.5, limites: 0.4 },
    no_se: { carino: 0.6, detalle: 0.5 },
  },
  l2b: {
    flashback: { procesando: 1.4 },
    relleno: { cansancio: 0.8 },
    final: { limites: 0.9, prueba: 0.6 },
    navidad: { externo: 0.9, limites: 0.7 },
  },
  l2c: {
    entender: {},
    guion: {},
    snack: { carino: 0.6 },
    todo: { carino: 0.7, detalle: 0.4 },
  },
  csi1: {
    si: { limites: 0.6, procesando: 0.5 },
    no: { carino: 0.4 },
  },
  csi2: {
    bomba: { limites: 0.8, detalle: 0.4 },
    nada: { carino: 0.5 },
    sonrei: { procesando: 0.5, prueba: 0.6 },
  },
  csi3: {
    '0.4s': { prueba: 1.0, procesando: 0.8 },
    '2dias': { procesando: 1.2 },
    '2semanas': { procesando: 1.4, limites: 0.4 },
    denuncia: { limites: 0.7, prueba: 0.4 },
  },
  csi4: {
    powerpoint: { limites: 0.8, prueba: 0.5 },
    escuche: { carino: 0.5, detalle: 0.3 },
    pense: { carino: 0.5 },
  },
};

const FALLBACK_SUBTEXT = {
  1: 'Casi seguro lo dijo en serio. A veces un despiste es solo un despiste y el sofá sigue en paz.',
  2: 'No es solo la frase: es lo que quedó resonando después. Hay algo que quiere que notes y no encontró mejor embalaje.',
  3: 'La frase es la punta del iceberg; debajo hay una película completa, con flashbacks y todo.',
};

const LITERAL_CAPTION = {
  1: 'Tómatela bastante en serio: aquí no hay mucho doble fondo.',
  2: 'Hay subtexto moderado. Ni todo es literal ni todo es una emboscada.',
  3: 'Tómala como una sugerencia provisional: el contrato tiene letra pequeña.',
};

const VERDICTS = {
  1: 'Inocente de los cargos graves, culpable de overthinking. Se recomienda una disculpa ligera, seguir con el día y no convertir un despiste en miniserie.',
  2: 'Culpable de despiste agravado, con atenuantes de torpeza emocional. Se recomienda escuchar antes de explicar y cambiar «pero» por «tienes razón».',
  3: 'Culpable de meter la pata en varios cargos simultáneos. El tribunal no pide cadena perpetua: pide atención, hechos concretos y un snack.',
};

export function distributeSubtext(weights) {
  const top = Object.entries(weights)
    .filter(([, value]) => typeof value === 'number' && value > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([key, weight]) => ({ key, weight }));

  if (top.length === 0) {
    return [{ key: 'carino', label: BUCKETS.carino, pct: 100 }];
  }

  const total = top.reduce((sum, item) => sum + item.weight, 0);
  const raw = top.map((item) => ({ ...item, exact: (item.weight / total) * 100 }));
  const floors = raw.map((item) => Math.floor(item.exact));
  let remaining = 100 - floors.reduce((sum, value) => sum + value, 0);

  const order = raw
    .map((item, index) => ({ index, fraction: item.exact - floors[index] }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  for (let i = 0; remaining > 0; i += 1, remaining -= 1) {
    floors[order[i % order.length].index] += 1;
  }

  return raw
    .map((item, index) => ({
      key: item.key,
      label: BUCKETS[item.key] ?? item.key,
      pct: floors[index],
    }))
    .sort((a, b) => b.pct - a.pct);
}

export function formatBreakdown(breakdown) {
  const parts = breakdown.map((item) => `${item.pct}% ${item.label}`);
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}`;
}

const FISCAL_TRAP_LINES = {
  no_tu_haz: 'Te dijo «No, tú haz lo que quieras» y tú seguiste instrucciones. Eso, en cualquier tribunal, es allanarse.',
  haz_lo_que_quieras: 'Te dio a elegir y elegiste con la precisión de un GPS descalibrado.',
  tranquilo_yo_entiendo: '«Tranquilo, yo entiendo» era una tregua, no un cheque en blanco. Y tú lo cobraste.',
  haz_como_que_no_me_importa: '«Haz como que no me importa» era una actuación. Te la creíste tanto que ni aplaudiste.',
  todo_bien: 'Ella dijo «todo bien» y tú, en un acto de fe, decidiste creerle. Sin hacer ni una pregunta de seguimiento.',
  tu_sabras: 'Un «tú sabrás» no es una invitación a improvisar: es un examen oral sin temario previo.',
  como_quieras: '«Como quieras» venía con menú de una sola opción y tú pediste la contraria.',
  me_da_igual: '«Me da igual» nunca significa «me da igual». Significa «me importa y estoy esperando a ver si a ti también».',
  no_me_pasa_nada: '«No me pasa nada» es una frase de dos pisos: arriba dice calma, abajo hay una mudanza entera.',
  estoy_bien: '«Estoy bien» era el titular. Tú te quedaste en el titular y no leíste el cuerpo de la noticia.',
  tenemos_que_hablar: '«Tenemos que hablar» no es una invitación a tomar el té. Llegaste sin agenda y con las manos vacías.',
  nada_nada: 'Un «nada, nada» repetido es una alarma redundante. Tú la escuchaste como ruido de fondo.',
  lo_que_tu_digas: 'Ese «lo que tú digas» no era una delegación de poder. Era una manera educada de archivar el tema.',
  no_estoy_enojada: '«No estoy enojada» es técnicamente cierto: lo que sentía era más grande y no cabía en esa palabra.',
};

const DEFENDER_TRAP_LINES = {
  no_tu_haz: 'Te dio una instrucción con palabras. Tú, noblemente, la tomaste en serio. Eso no es un crimen: es exceso de literalidad.',
  haz_lo_que_quieras: 'Te dijo que hicieras lo que quisieras. Lo hiciste. En tu defensa, el enunciado no incluía letra pequeña.',
  tranquilo_yo_entiendo: '«Tranquilo, yo entiendo» suena a asunto resuelto. Cualquiera habría bajado la guardia.',
  haz_como_que_no_me_importa: '«Haz como que no me importa» es una instrucción paradójica. Cumplirla al pie de la letra era, técnicamente, obedecer.',
  todo_bien: 'Dijo «todo bien». En tu defensa, la palabra «bien» estaba ahí, en grande, sin tachaduras.',
  tu_sabras: '«Tú sabrás» suena a que confía en tu criterio. Tú aplicaste tu criterio. No hay delito en eso.',
  como_quieras: '«Como quieras» ofrece libertad. Tú la aceptaste. Que la libertad tuviera trampa es otra historia.',
  me_da_igual: 'Si de verdad le daba igual, no habría dicho nada. Tú tomaste las palabras en serio; ella tendrá que explicar el resto.',
  no_me_pasa_nada: 'Dijo que no le pasaba nada. Tú, criatura literal, le creíste. La comunicación tiene estas cosas.',
  estoy_bien: '«Estoy bien» es una afirmación en presente. Tú no tienes por qué ser detective de tonos sin aviso previo.',
  tenemos_que_hablar: 'Te avisó con tiempo y sin cámaras ocultas. Eso ya es más de lo que hace mucha gente.',
  nada_nada: 'Repitió «nada» dos veces, pero no explicó qué era ese nada. No se puede investigar sin pruebas.',
  lo_que_tu_digas: 'Te dio a elegir y elegiste estar de acuerdo. En tu defensa, parecía una señal de paz.',
  no_estoy_enojada: 'Dijo literalmente que no estaba enojada. Tú estabas siguiendo el parte oficial, no el radar interno.',
};

export function buildFiscal(answers, complexity) {
  const lines = [];
  const primary = complexity.trapInfo.primary;

  if (answers.q2 === 'l3') {
    lines.push('El problema no nació hoy: llevaba días cocinándose a fuego lento y hoy simplemente lo sirvieron a la mesa.');
  } else if (answers.q2 === 'l2') {
    lines.push('Un comentario desafortunado, una fecha olvidada o un plan que se cayó no se borran con un «jaja». Quedan en la nube.');
  } else {
    lines.push('El crimen empieza pequeño: un despiste tonto que alguien decidió convertir en caso federal.');
  }

  if (primary && FISCAL_TRAP_LINES[primary.id]) lines.push(FISCAL_TRAP_LINES[primary.id]);

  if (answers.tone === 'calmo' || answers.body === 'celular') {
    lines.push('El tono decía «todo bien» y el cuerpo hablaba otro idioma. El celular, además, tenía más líneas que tú.');
  } else if (answers.tone === 'silencio' || answers.body === 'fuerza') {
    lines.push('El silencio pesaba 400 kilos y los platos sonaban como tambores de guerra. Y aun así, seguiste como si nada.');
  } else if (answers.tone === 'suspiro') {
    lines.push('Ese suspiro largo era una nota al pie. Tú lo leíste como señal de que todo estaba en orden.');
  } else if (answers.tone === 'risa') {
    lines.push('La risa seca era el botón de «no insistas». Tú insististe.');
  }

  if (answers.q3 === 'polar') {
    lines.push('Ese «ok» de una sola letra tenía más autoridad que tu argumento completo.');
  } else if (answers.q3 === 'tense' && lines.length < 2) {
    lines.push('El silencio incómodo pedía a gritos una pregunta sincera; tú le ofreciste una explicación.');
  }

  if (answers.csi1 === 'si') {
    lines.push('Intentaste resolver con lógica aristotélica lo que pedía un abrazo. La lógica no abraza.');
  }
  if (answers.csi2 === 'bomba' || answers.csi2 === 'sonrei') {
    lines.push('La broma era brillante en tu cabeza. Lástima que nadie más tenía entrada para esa función.');
  }
  if (answers.csi3 === '2semanas') {
    lines.push('Dos semanas de investigación dignas de una serie true crime, y tú enterándote en el capítulo final.');
  }
  if (answers.csi4 === 'powerpoint') {
    lines.push('Meter «pero técnicamente…» en un plan de reparación es como echarle gasolina al bombero que viene a apagar el incendio.');
  }
  if (answers.l2a === 'ya_fue') {
    lines.push('Un «ya fue» a mitad de la conversación no cierra el tema: le pone fecha de caducidad a tu credibilidad.');
  }
  if (answers.l2a === 'perdon_rapido') {
    lines.push('Pediste perdón con la velocidad de quien pide la cuenta. Se notó.');
  }
  if (answers.l2b === 'navidad') {
    lines.push('Meter a toda la familia en la ecuación fue valiente. Temerario, incluso.');
  }
  if (answers.body === 'mirada' && lines.length < 3) {
    lines.push('Esa mirada fija era una pantalla gigante que decía «explícate». Y tú hablaste de horarios.');
  }

  if (lines.length < 2) {
    lines.push('El fiscal reconoce que no hay mucho caso, pero tenía que decir algo para justificar el sueldo.');
  }
  return lines.slice(0, 3);
}

export function buildDefender(answers, complexity) {
  const specific = [];
  const primary = complexity.trapInfo.primary;

  if (answers.csi1 === 'si') {
    specific.push('Tu neurona iba a 2 km/h en ese momento y, aun así, llegó a la reunión con gráficos. Esfuerzo hubo.');
  } else {
    specific.push('Tu neurona iba a 2 km/h en ese momento. No estaba en su mejor día, pero tampoco tenía malas intenciones.');
  }

  if (primary && DEFENDER_TRAP_LINES[primary.id]) specific.push(DEFENDER_TRAP_LINES[primary.id]);
  if (answers.csi2 === 'bomba') specific.push('La broma era brillante… en tu cabeza. El tribunal reconoce el esfuerzo creativo, no el timing.');
  if (answers.csi2 === 'sonrei') specific.push('Solo sonreíste. A veces el silencio es la única defensa disponible cuando el cerebro manda «no digas nada».');
  if (answers.csi4 === 'powerpoint' && specific.length < 3) specific.push('Preparar diapositivas demuestra que te lo tomaste en serio. El problema fue el formato, no la intención.');
  if (answers.l2a === 'cai_callado') specific.push('Te quedaste callado/a porque estabas procesando, no porque no te importara. A veces el buffering tarda.');
  if (answers.l2a === 'no_se') specific.push('Admitir «no sé qué hice mal» es el primer paso de la sabiduría. Y también el más honesto.');
  if (answers.body === 'fuerza') specific.push('Los platos no estaban enojados contigo: eran solo el altavoz de tu estrés.');

  if (answers.q2 === 'l2') {
    specific.push('Se te olvidó una fecha, no que te importe. Son dos cosas distintas, aunque el calendario opine lo contrario.');
  } else if (answers.q2 === 'l1') {
    specific.push('Fue un despiste tonto, de esos que le pasan a cualquier humano con la cabeza en otra parte. No hubo dolo, solo distracción.');
  } else {
    specific.push('No tienes por qué saber qué pasó hace dos semanas si nadie te lo dijo con palabras. La telepatía no venía en la licencia de pareja.');
  }

  if (answers.q3 === 'polar') specific.push('Ese «ok» no venía en el manual de fábrica. Nadie nace sabiendo traducirlo sin preguntar.');
  if (answers.q3 === 'calm' && !primary) specific.push('El ambiente está tranquilo y nadie presentó cargos formalmente. Quizá el único delito sea tu nivel de paranoia.');
  if (answers.tone === 'none' || answers.body === 'none') specific.push('Además, no naciste con detector de micro-señales incorporado. Si no lo notaste, no fue por falta de cariño.');
  if (specific.length < 3) specific.push('No eres adivino/a y esta app tampoco. La mejor prueba de cargo es preguntar en voz alta.');
  if (specific.length < 3) specific.push('Las intenciones contaban. La ejecución pidió taxi, pero las intenciones siguen ahí.');

  return specific.slice(0, 3);
}

export function buildSimulations(answers, complexity) {
  const level = complexity.level;

  const optionA = {
    id: 'A',
    key: 'perdon',
    title: 'Pedir perdón directo',
    phrase:
      level === 1
        ? '«Perdón por el despiste; no quería hacerte sentir mal. ¿Estamos bien?»'
        : '«Perdón, no te voy a discutir cómo te sientes. Cuéntame qué necesitas de mí ahora y lo tomo en serio.»',
    verdict: 'Efectividad: Alta, si viene acompañada de hechos.',
    effectiveness: level === 3 ? 88 : 93,
    risk: level === 3 ? 17 : 12,
    reply:
      level === 1
        ? 'Ella: «Ok… gracias. Igual lava los platos, que los dejaste ahí.»'
        : level === 2
          ? 'Ella: «Bien. Me gusta que preguntes en vez de suponer. Lo hablamos, pero en serio.»'
          : 'Ella: «Eso quería escuchar. No te estoy pidiendo que adivines; te estoy pidiendo que estés.»',
  };

  const optionB = {
    id: 'B',
    key: 'explicacion',
    title: 'Dar una explicación técnica de 12 minutos',
    phrase: '«Déjame explicarte con diapositivas por qué mi reacción fue técnicamente razonable…»',
    verdict: 'Riesgo de empeorar la situación: 94%.',
    effectiveness: 11,
    risk: 94,
    reply:
      level === 1
        ? 'Ella: «Ajá… ¿y eso qué tiene que ver con lo que te dije?»'
        : level === 2
          ? 'Ella: «O sea, que tu explicación es más importante que cómo me siento. Anotado.»'
          : 'Ella: «¿Terminaste? Porque yo ni siquiera había llegado a mi punto.»',
  };

  let optionC;
  if (level === 1) {
    optionC = {
      id: 'C',
      key: 'preguntar',
      title: 'Preguntar antes de suponer',
      phrase: '«¿Qué necesitas de mí ahora: que te escuche, que lo arregle o que te deje espacio?»',
      verdict: 'Efectividad: Muy alta. La pregunta desarma más que diez suposiciones.',
      effectiveness: 91,
      risk: 9,
      reply: 'Ella: «Que me escuches dos minutos. Nada más. No era tan difícil.»',
    };
  } else if (level === 2) {
    optionC = {
      id: 'C',
      key: 'prometer',
      title: 'Prometer que cambiarás (sin hechos)',
      phrase: '«Ya, perdón. De ahora en adelante voy a cambiar, te lo prometo.»',
      verdict: 'Riesgo de empeorar la situación: 61%. Las promesas sin hechos son cupones vencidos.',
      effectiveness: 34,
      risk: 61,
      reply: 'Ella: «Eso mismo dijiste la vez pasada. Esta vez quiero hechos, no PowerPoint.»',
    };
  } else {
    optionC = {
      id: 'C',
      key: 'contraatacar',
      title: 'Contraatacar con «ya, pero tú también…»',
      phrase: '«Ya, pero tú también hiciste eso el otro día, ¿o no te acuerdas?»',
      verdict: 'Riesgo de empeorar la situación: 99%. La única forma de ganar esta discusión es no jugarla.',
      effectiveness: 5,
      risk: 99,
      reply: 'Ella: «Increíble. Ahora resulta que la del problema soy yo. Gracias por confirmarlo.»',
    };
  }

  return [optionA, optionB, optionC];
}

/* ------------------------------------------------------------------ */
/* Diagnóstico completo                                                */
/* ------------------------------------------------------------------ */

export function diagnose(answers = {}) {
  const phrase = String(answers.phrase ?? '').trim();
  const complexity = computeComplexity(answers);
  const { level, score, levelInfo, trapInfo, tone, body } = complexity;

  const weights = { ...BASELINE_WEIGHTS };

  addWeights(weights, tone?.weights);
  addWeights(weights, body?.weights);
  addWeights(weights, QUESTION_WEIGHTS.q2[answers.q2]);
  addWeights(weights, QUESTION_WEIGHTS.q3[answers.q3]);

  for (const step of ['l2a', 'l2b', 'l2c', 'csi1', 'csi2', 'csi3', 'csi4']) {
    if (answers[step]) addWeights(weights, QUESTION_WEIGHTS[step]?.[answers[step]]);
  }

  const selectedClueIds = Array.isArray(answers.clues)
    ? answers.clues.filter((id) => CLUES.some((clue) => clue.id === id))
    : resolveSelectedClues(phrase);

  for (const clueId of selectedClueIds) {
    const clue = CLUES.find((item) => item.id === clueId);
    addWeights(weights, clue?.weights);
  }

  // La frase trampa principal pesa entera; si hay más, pesan la mitad.
  for (const match of trapInfo.matches) {
    addWeights(weights, match.weights, match.id === trapInfo.primary?.id ? 1 : 0.5);
  }

  const primary = trapInfo.primary;
  const literalness = primary
    ? primary.literalness
    : Math.max(18, Math.min(85, Math.round(78 - score * 6 - complexity.breakdown.signals * 2)));

  const breakdown = distributeSubtext(weights);
  const translationLiteral = primary ? primary.phrase : clip(phrase || 'Lo que dijo, tal cual', 110);
  const translationSubtext = primary ? primary.subtext : FALLBACK_SUBTEXT[level];

  return {
    phrase,
    level,
    levelInfo,
    complexityScore: score,
    complexityBreakdown: complexity.breakdown,
    literalness,
    subtextPct: 100 - literalness,
    literalCaption: LITERAL_CAPTION[level],
    breakdown,
    breakdownText: formatBreakdown(breakdown),
    translation: {
      literal: translationLiteral,
      subtext: translationSubtext,
    },
    trap: primary,
    otherTraps: trapInfo.all.filter((trap) => trap.id !== primary?.id),
    tone: {
      id: tone?.id ?? 'none',
      emoji: tone?.emoji ?? '🤷',
      label: tone?.label ?? 'Sin tono identificado',
      short: tone?.short ?? 'Sin tono identificado',
    },
    body: {
      id: body?.id ?? 'none',
      emoji: body?.emoji ?? '🙈',
      label: body?.label ?? 'Sin señal corporal',
      short: body?.short ?? 'Sin señal corporal',
    },
    clues: selectedClueIds.map((id) => {
      const clue = CLUES.find((item) => item.id === id);
      return { id, emoji: clue.emoji, label: clue.label };
    }),
    fiscal: buildFiscal(answers, complexity),
    defender: buildDefender(answers, complexity),
    verdict: VERDICTS[level],
    simulations: buildSimulations(answers, complexity),
  };
}

/* ------------------------------------------------------------------ */
/* Ruleta de gestos de paz                                             */
/* ------------------------------------------------------------------ */

export const GESTURES = [
  {
    emoji: '🙏',
    title: 'Pedir perdón claro y sin «peros»',
    short: 'Perdón sin «peros»',
    description: 'Una disculpa concreta, sin justificaciones adjuntas ni letra pequeña.',
    difficulty: 'Fácil',
  },
  {
    emoji: '🍫',
    title: 'Llevar su snack favorito sin que lo pida',
    short: 'Su snack favorito',
    description: 'Sin que lo pida, sin anunciarlo como hazaña nacional y sin esperar medalla.',
    difficulty: 'Fácil',
  },
  {
    emoji: '📵',
    title: 'Dejar el celular a un lado de verdad',
    short: 'Celular a un lado',
    description: 'Pantalla hacia abajo no cuenta. Fuera de la mesa y en silencio por un rato.',
    difficulty: 'Medio',
  },
  {
    emoji: '👂',
    title: 'Escuchar 5 minutos sin interrumpir',
    short: 'Escuchar sin interrumpir',
    description: 'Ni soluciones, ni «a mí me pasó igual», ni cara de abogado. Solo escuchar.',
    difficulty: 'Medio',
  },
  {
    emoji: '✅',
    title: 'Hacer esa tarea pendiente',
    short: 'Tarea pendiente',
    description: 'Esa que lleva semanas en la lista mental y que no hace falta recordarte.',
    difficulty: 'Medio',
  },
  {
    emoji: '🤗',
    title: 'Un abrazo de 20 segundos',
    short: 'Abrazo de 20 segundos',
    description: 'Sin palmaditas de «ya pasó» ni prisa. Veinte segundos de verdad.',
    difficulty: 'Fácil',
  },
  {
    emoji: '🍳',
    title: 'Cocinar y fregar los platos',
    short: 'Cocinar y fregar',
    description: 'Tú te encargas de la comida y de la cocina. Sin convertirlo en un anuncio.',
    difficulty: 'Épico',
  },
  {
    emoji: '💬',
    title: 'Preguntar: «¿escucho o resuelvo?»',
    short: '¿Escucho o resuelvo?',
    description: 'Antes de lanzar una solución no pedida, preguntar qué necesita ahora mismo.',
    difficulty: 'Fácil',
  },
];
