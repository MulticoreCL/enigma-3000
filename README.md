# Enigma 3000 🔮

> «La mente de una mujer es el enigma más grande del universo, te ayudamos a intentar comprenderla.»

**Enigma 3000** es un decodificador humorístico del sofá: le cuentas qué te dijeron *exactamente*, cómo lo dijeron y qué hacían mientras tanto, y la app te devuelve un diagnóstico 100 % hipotético con nivel de literalidad, traducción probable del subtexto, fiscal vs. abogado defensor, simulador de respuestas y una ruleta de gestos de paz.

🚀 **Demo en vivo:** <https://enigma-3000.onrender.com> · (plan gratuito de Render: la primera visita tras un rato inactivo puede tardar unos segundos en despertar).

> [!IMPORTANT]
> **Es humor, no lectura de mentes.** Ninguna mujer es un monolito y ninguna frase resume a nadie. Los porcentajes son inventados, no hay ciencia aquí y la app no sustituye una conversación honesta. Si el tema es serio, hablen en serio (y si hace falta, busquen ayuda profesional). La app también incluye chistes sobre el fiscal y el defensor *internos* de quien la usa: el despiste suele ser de quien escucha.

<p align="center">
  <img src="docs/home.png" alt="Pantalla de inicio de Enigma 3000" width="820" />
</p>

## Qué hace

- **Lema rotativo**: al recargar se muestra uno de los 7 lemas aleatoriamente (y el botón «Otro lema» los va pasando). El H1 principal es el lema.
- **Detector de frases trampa en vivo**: escribe la frase tal cual y el radar avisa. Si detecta «No, tú haz lo que quieras», salta la alerta:
  > 🚨 ALERTA DE ZONA MINADA DETECTADA. Nivel de literalidad estimado: 3%.
- **Tono y micro-señales**: suspiro largo, tono «todo bien» sospechosamente calmo, risa seca, silencio de 400 kg, mirada fija, monosílabos + celular, fuerza excesiva… o «No lo noté / no aplica» si de verdad no viste nada.
- **Pistas de contexto**: el radar propone pistas según palabras clave (cansancio, fecha olvidada, comentario desafortunado, celular, trabajo/dinero, familia) y tú puedes añadir o quitar las que quieras.
- **Cuestionario que crece**: 3 preguntas base. El medidor de complejidad en directo decide si el caso se queda en **Nivel 1** o si desbloquea:
  - **Nivel 2** (3–5 pts): 3 preguntas extra (qué hiciste cuando se puso serio, qué capítulo de serie sería, qué necesitas sacarte de encima).
  - **Nivel 3** (6–10 pts): se activa la **Sala de Reconstrucción de Hechos (Modo CSI)** con 4 preguntas, incluida la lógica pura en plena emoción y la broma brillante… en tu cabeza.
- **Resultado**:
  - **01 · Traductor literal vs. subtexto**: porcentaje de literalidad y desglose hipotético del subtexto en 3 categorías que **siempre suman 100 %**.
  - **02 · Fiscal interno vs. abogado defensor**: «Aquí es donde la cagaste…» contra «A ver, en tu defensa, tu neurona iba a 2 km/h en ese momento…», con veredicto del tribunal del sofá.
  - **03 · Simulador de respuestas**: 3 opciones con «Simular reacción» (efectividad, riesgo de empeorar y réplica de vuelta). La opción A suele ser la más efectiva si viene acompañada de hechos; la B suele empeorar la situación (riesgo del 94 % en el caso estrella de la zona minada).
  - **04 · Ruleta de gestos de paz**: 8 gestos simbólicos (perdón sin «peros», snack, celular a un lado, escuchar sin interrumpir, tarea pendiente, abrazo de 20 segundos, cocinar y fregar, preguntar antes de suponer) con efectividad simbólica incluida.
- **Mis grandes despistes**: historial anónimo guardado **solo en tu navegador** (`localStorage`, clave `enigma3000.despistes.v1`, máximo 30 casos). Puedes copiar el resumen al portapapeles, borrar un caso o vaciarlos todos con confirmación.

## Stack

- **Frontend**: HTML, CSS y JavaScript vanilla con módulos ES. Sin frameworks, sin paso de build, sin recursos externos.
- **Servidor**: Node.js con `node:http` (sin dependencias de runtime). Sirve `public/` con cabeceras de seguridad (CSP `'self'`, `nosniff`, `X-Frame-Options: DENY`…), `/healthz` para health checks y caché básica.
- **Fuentes**: Fraunces (normal e itálica) y Space Grotesk, autoalojadas en `public/fonts/` (SIL Open Font License 1.1, vía Fontsource).
- **Tests**: `node --test` sobre el motor puro (`public/js/engine.js`).
- **Cero trackers, cero backend de datos**: lo que escribes no sale de tu navegador.

## Ejecutar en local

Requiere Node.js 20 o superior (probado con Node 22 y 26).

```bash
npm ci        # no hay dependencias, pero valida el lockfile
npm start     # http://localhost:3000
```

- `PORT=3100 npm start` cambia el puerto.
- `npm run dev` arranca con `node --watch`.
- `npm test` ejecuta la batería de tests del motor.
- `curl http://localhost:3000/healthz` debe devolver `{"status":"ok","service":"enigma-3000",...}`.

## Tests

```bash
npm test
```

18 tests cubren, entre otras cosas:

- que existan los 7 lemas y los 3 niveles;
- la detección de «No, tú haz lo que quieras» con literalidad del 3 % y su alerta;
- el reparto del subtexto en 3 categorías que suman 100 en todos los niveles;
- el desbloqueo de las preguntas extra de Nivel 2 y del Modo CSI;
- las plantillas de fiscal, defensor y simulaciones (opción A y B incluidas);
- la coherencia de los 8 gestos de la ruleta.

## Despliegue en Render

El repo incluye `render.yaml` (Blueprint) con:

- tipo `web`, runtime `node`, plan `free`, región `oregon`;
- build `npm ci`, arranque `npm start`, health check `/healthz`, `autoDeploy: true`.

Pasos:

1. Sube el repo a GitHub.
2. En Render: **New → Blueprint** y elige el repo (o crea un **Web Service** manual con los mismos valores).
3. Render detecta `render.yaml` y despliega. La URL pública queda lista cuando `/healthz` responde `ok`.
4. En el plan gratuito el servicio se duerme tras un rato sin visitas; la primera visita puede tardar unos segundos en despertar.

Estado actual: desplegado como Blueprint en Render (servicio `enigma-3000`, runtime Node, región `oregon`) desde el repo [`MulticoreCL/enigma-3000`](https://github.com/MulticoreCL/enigma-3000), con URL pública <https://enigma-3000.onrender.com> y health check en <https://enigma-3000.onrender.com/healthz>.

> Nota: el Blueprint se creó usando la URL pública del repo, así que Render no tiene instalada la GitHub App en la cuenta. Los cambios nuevos en `public/` se publican con **Manual Deploy** desde el panel de Render; si quieres auto-deploy en cada push, instala la GitHub App de Render con acceso solo a `enigma-3000` y vuelve a vincular el servicio.

## Estructura

```
enigma-3000/
├─ public/
│  ├─ index.html          # marcado, sprite de iconos y vistas
│  ├─ styles.css          # sistema visual completo (crema/tinta/coral/amarillo/azul/menta)
│  ├─ favicon.svg
│  ├─ robots.txt
│  ├─ fonts/              # Fraunces + Space Grotesk (woff2)
│  └─ js/
│     ├─ engine.js        # motor puro: frases trampa, pistas, niveles, diagnóstico
│     ├─ ui.js            # escape HTML, iconos, fechas, toast
│     ├─ result-view.js   # plantillas del diagnóstico y la ruleta
│     ├─ history-view.js  # plantillas del historial
│     └─ app.js           # estado, eventos, render y localStorage
├─ tests/engine.test.js   # 18 tests con node:test
├─ docs/                  # capturas usadas en este README
├─ server.js              # servidor estático + /healthz + cabeceras
├─ render.yaml            # blueprint de Render
├─ package.json
└─ LICENSE
```

## Capturas

| Frase trampa en vivo | Modo CSI (Nivel 3) |
| --- | --- |
| ![Pregunta 1 con alerta de zona minada](docs/quiz-frase-trampa.png) | ![Pregunta del Modo CSI](docs/quiz-modo-csi.png) |

| Diagnóstico | Traductor literal vs. subtexto |
| --- | --- |
| ![Cabecera del diagnóstico](docs/resultado-hero.png) | ![Traductor con desglose](docs/resultado-traductor.png) |

| Fiscal vs. defensor | Simulador de respuestas |
| --- | --- |
| ![Duelo entre fiscal y defensor](docs/resultado-duelo.png) | ![Simulador con reacción](docs/resultado-simulador.png) |

| Ruleta de gestos de paz | Historial local |
| --- | --- |
| ![Ruleta girada con gesto de paz](docs/resultado-ruleta.png) | ![Mis grandes despistes con dos casos](docs/historial.png) |

<p align="center">
  <img src="docs/movil-inicio.png" alt="Inicio en móvil" width="250" />
  <img src="docs/movil-alerta.png" alt="Alerta de trampa en móvil" width="250" />
  <img src="docs/movil-resultado.png" alt="Diagnóstico en móvil" width="250" />
</p>

## Créditos y licencia

- **Licencia:** [Creative Commons Atribución-SinDerivadas 4.0 Internacional (CC BY-ND 4.0)](LICENSE) · [resumen oficial en español](https://creativecommons.org/licenses/by-nd/4.0/deed.es). Proyecto protegido por Creative Commons Atribución-SinDerivadas 4.0 Internacional: puedes compartirlo tal cual y con atribución, sin versiones derivadas.
- **Desarrollado por** [Multicore.cl](https://multicore.cl). Proyecto hermano: [bano-libre](https://github.com/MulticoreCL/bano-libre).
- **Tipografías:** [Fraunces](https://fonts.google.com/specimen/Fraunces) y [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk), SIL Open Font License 1.1 (las fuentes mantienen su propia licencia).
- Hecho con humor de sofá y cariño. Ninguna lectura de mentes fue dañada (ni realizada) durante el desarrollo.
