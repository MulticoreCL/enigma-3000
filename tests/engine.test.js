import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePhrase,
  computeComplexity,
  detectTraps,
  diagnose,
  distributeSubtext,
  formatBreakdown,
  GESTURES,
  LEVELS,
  normalizeText,
  QUESTIONS,
  resolveSelectedClues,
  SLOGANS,
  TONES,
  BODY_SIGNALS,
  TRAPS,
} from '../public/js/engine.js';

test('los siete lemas están disponibles y el primero es el lema base', () => {
  assert.equal(SLOGANS.length, 7);
  assert.match(SLOGANS[0], /La mente de una mujer es el enigma más grande del universo/);
  assert.ok(SLOGANS.some((s) => s.includes('todo bien')));
  assert.ok(SLOGANS.some((s) => s.includes('hazte el muerto')));
});

test('normaliza mayúsculas, tildes y signos', () => {
  assert.equal(normalizeText('  «No, TÚ haz lo que QUIERAS»… '), 'no tu haz lo que quieras');
  assert.equal(normalizeText('¿Tranquilo, yo entiendo?'), 'tranquilo yo entiendo');
});

test('detecta las frases trampa clásicas con su nivel de literalidad', () => {
  const cases = [
    ['No, tú haz lo que quieras', 'no_tu_haz', 3],
    ['No, tú haz lo que quieras.', 'no_tu_haz', 3],
    ['NO, TU HAZ LO QUE QUIERAS', 'no_tu_haz', 3],
    ['Tranquilo, yo entiendo', 'tranquilo_yo_entiendo', 7],
    ['Haz como que no me importa', 'haz_como_que_no_me_importa', 4],
    ['Tú sabrás', 'tu_sabras', 2],
    ['Tenemos que hablar', 'tenemos_que_hablar', 1],
    ['Todo bien', 'todo_bien', 9],
    ['Nada, nada', 'nada_nada', 5],
    ['Sí, sí, lo que tú digas', 'lo_que_tu_digas', 3],
    ['No estoy enojada', 'no_estoy_enojada', 8],
  ];
  for (const [phrase, id, literalness] of cases) {
    const result = detectTraps(phrase);
    assert.ok(result.primary, `debería detectar: ${phrase}`);
    assert.equal(result.primary.id, id, phrase);
    assert.equal(result.primary.literalness, literalness, phrase);
    assert.equal(result.literalness, literalness, phrase);
  }
});

test('no duplica la frase simple cuando ya coincide la compuesta', () => {
  const result = detectTraps('No, tú haz lo que quieras');
  assert.deepEqual(result.all.map((trap) => trap.id), ['no_tu_haz']);
});

test('detecta varias frases trampa en un mismo texto', () => {
  const result = detectTraps('Estoy bien, todo bien, tenemos que hablar');
  const ids = result.all.map((trap) => trap.id);
  assert.ok(ids.includes('estoy_bien'));
  assert.ok(ids.includes('todo_bien'));
  assert.ok(ids.includes('tenemos_que_hablar'));
  assert.equal(result.primary.id, 'tenemos_que_hablar');
  assert.equal(result.literalness, 1);
});

test('no confunde «no estoy bien» con la trampa «estoy bien»', () => {
  const result = detectTraps('No estoy bien');
  assert.equal(result.primary, null);
});

test('una frase normal no dispara trampas', () => {
  assert.equal(detectTraps('¿Viste mis llaves?').primary, null);
  assert.equal(detectTraps('').primary, null);
  assert.equal(detectTraps('    ').primary, null);
});

test('analiza palabras clave y sugiere pistas de contexto', () => {
  const analysis = analyzePhrase('Olvidé nuestro aniversario y estaba mirando el celular');
  assert.ok(analysis.clueIds.includes('fecha'));
  assert.ok(analysis.clueIds.includes('celular'));
  assert.equal(analysis.traps.primary, null);
});

test('las pistas automáticas respetan los cambios manuales', () => {
  assert.deepEqual(resolveSelectedClues('Olvidé el aniversario'), ['fecha']);
  assert.deepEqual(resolveSelectedClues('Olvidé el aniversario', { fecha: false, cansancio: true }), ['cansancio']);
  assert.deepEqual(resolveSelectedClues('Hola', { trabajo: true }), ['trabajo']);
});

test('el medidor de complejidad clasifica los tres niveles', () => {
  const l1 = computeComplexity({
    phrase: '¿Viste mis llaves?',
    tone: 'none',
    body: 'none',
    q2: 'l1',
    q3: 'calm',
  });
  assert.equal(l1.level, 1);
  assert.equal(l1.score, 0);

  const l2 = computeComplexity({
    phrase: 'Se me olvidó nuestro aniversario, perdón',
    tone: 'suspiro',
    body: 'celular',
    q2: 'l2',
    q3: 'tense',
  });
  assert.equal(l2.level, 2);
  assert.equal(l2.score, 5);

  const l3 = computeComplexity({
    phrase: 'No, tú haz lo que quieras',
    tone: 'calmo',
    body: 'celular',
    q2: 'l2',
    q3: 'polar',
  });
  assert.equal(l3.level, 3);
  assert.equal(l3.score, 8);
  assert.equal(l3.levelInfo.name, 'Alerta meteorológica · Modo CSI');
});

test('«Tú sabrás» con contexto de hace días entra en Modo CSI', () => {
  const result = computeComplexity({
    phrase: 'Tú sabrás',
    tone: 'none',
    body: 'none',
    q2: 'l3',
    q3: 'tense',
  });
  assert.equal(result.level, 3);
  assert.equal(result.score, 7);
  assert.equal(result.breakdown.trap, 2);
});

test('el nivel 2 se desbloquea con una fecha olvidada y tono calmado', () => {
  const result = computeComplexity({
    phrase: 'Todo bien',
    tone: 'calmo',
    body: 'none',
    q2: 'l2',
    q3: 'tense',
  });
  assert.equal(result.level, 2);
  assert.equal(result.breakdown.trap, 0);
});

test('el reparto de porcentajes siempre suma 100', () => {
  const samples = [
    { a: 1, b: 1, c: 1 },
    { a: 2.4, b: 1.1, c: 0.7, d: 9 },
    { a: 0.1, b: 0.1, c: 0.1 },
    { a: 5 },
  ];
  for (const sample of samples) {
    const result = distributeSubtext(sample);
    assert.equal(result.reduce((sum, item) => sum + item.pct, 0), 100);
    assert.ok(result.length >= 1 && result.length <= 3);
    assert.ok(result.every((item) => Number.isInteger(item.pct) && item.pct >= 0));
  }
});

test('el diagnóstico completo de un caso CSI es coherente', () => {
  const answers = {
    phrase: 'No, tú haz lo que quieras',
    tone: 'calmo',
    body: 'celular',
    q2: 'l2',
    q3: 'polar',
    clues: ['celular', 'comentario', 'cansancio'],
    csi1: 'si',
    csi2: 'bomba',
    csi3: '2semanas',
    csi4: 'powerpoint',
  };
  const result = diagnose(answers);

  assert.equal(result.level, 3);
  assert.equal(result.literalness, 3);
  assert.equal(result.subtextPct, 97);
  assert.equal(result.translation.literal, 'No, tú haz lo que quieras');
  assert.match(result.translation.subtext, /Elige bien/);
  assert.equal(result.breakdown.length, 3);
  assert.equal(result.breakdown.reduce((sum, item) => sum + item.pct, 0), 100);
  assert.match(result.breakdownText, /^\d+% .+, \d+% .+ y \d+% .+$/);
  assert.equal(result.trap.id, 'no_tu_haz');
  assert.equal(result.clues.length, 3);
  assert.ok(result.fiscal.length >= 2 && result.fiscal.length <= 3);
  assert.ok(result.defender.length >= 2 && result.defender.length <= 3);
  assert.match(result.verdict, /culpable/i);
  assert.ok(result.fiscal.some((line) => line.includes('allanarse')));

  assert.equal(result.simulations.length, 3);
  assert.deepEqual(result.simulations.map((sim) => sim.id), ['A', 'B', 'C']);
  assert.equal(result.simulations[0].verdict, 'Efectividad: Alta, si viene acompañada de hechos.');
  assert.equal(result.simulations[1].verdict, 'Riesgo de empeorar la situación: 94%.');
  assert.match(result.simulations[2].verdict, /99%/);
});

test('el diagnóstico de un caso leve no exagera el peligro', () => {
  const result = diagnose({
    phrase: '¿Viste mis llaves?',
    tone: 'none',
    body: 'none',
    q2: 'l1',
    q3: 'calm',
  });
  assert.equal(result.level, 1);
  assert.equal(result.trap, null);
  assert.ok(result.literalness >= 60);
  assert.match(result.simulations[0].verdict, /Efectividad: Alta/);
  assert.match(result.simulations[2].title, /Preguntar/);
  assert.equal(result.breakdown.reduce((sum, item) => sum + item.pct, 0), 100);
});

test('el diagnóstico de nivel 2 usa las preguntas extra y la opción C de promesas', () => {
  const result = diagnose({
    phrase: 'Se me olvidó nuestro aniversario',
    tone: 'suspiro',
    body: 'celular',
    q2: 'l2',
    q3: 'tense',
    clues: ['fecha', 'cansancio'],
    l2a: 'ya_fue',
    l2b: 'flashback',
    l2c: 'todo',
  });
  assert.equal(result.level, 2);
  assert.equal(result.trap, null);
  assert.equal(result.simulations.length, 3);
  assert.match(result.simulations[2].title, /Prometer/);
  assert.ok(result.fiscal.some((line) => line.includes('ya fue')));
  assert.equal(result.breakdown.reduce((sum, item) => sum + item.pct, 0), 100);
});

test('el desglose se formatea con comas y «y» final', () => {
  assert.equal(
    formatBreakdown([
      { pct: 45, label: 'cansancio real' },
      { pct: 35, label: 'quería que notaras el detalle' },
      { pct: 20, label: 'todavía está procesando lo de hace dos semanas' },
    ]),
    '45% cansancio real, 35% quería que notaras el detalle y 20% todavía está procesando lo de hace dos semanas',
  );
});

test('hay datos suficientes para todas las pantallas', () => {
  assert.equal(LEVELS.length, 3);
  assert.equal(TONES.length, 5);
  assert.equal(BODY_SIGNALS.length, 4);
  assert.equal(GESTURES.length, 8);
  assert.ok(TRAPS.length >= 10);
  for (const step of ['q2', 'q3', 'l2a', 'l2b', 'l2c', 'csi1', 'csi2', 'csi3', 'csi4']) {
    assert.ok(QUESTIONS[step], `falta la pregunta ${step}`);
    assert.ok(QUESTIONS[step].options.length >= 2, step);
    for (const option of QUESTIONS[step].options) {
      assert.ok(option.id && option.title && option.emoji, `${step} opción incompleta`);
    }
  }
  assert.match(QUESTIONS.csi1.title, /lógica pura/);
  assert.match(QUESTIONS.csi2.title, /broma/);
});
