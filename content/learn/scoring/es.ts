import type { ArticleText } from "@/lib/learn";

/**
 * "Cómo se cuentan los puntos en pickleball", the Spanish edition. Rewritten for Spanish
 * readers from the zh original (zh.ts) and the en edition, not translated line by line.
 * MDX: no backticks, dollar-brace or curly braces (see two-bounce-rule/zh.ts).
 */
export const SCORING_ES: ArticleText = {
  title: "Cómo se cuentan los puntos en pickleball: el 4-2-1 y el 0-0-2",
  description:
    "Puntos en pickleball: solo suma quien saca, a 11 ganando por 2, y en dobles se cantan tres números. En 3D y con la regla de 2027 si olvidas cantarlos.",
  body: `
Cómo se cuentan los puntos en pickleball: la mayoría de partidos usan la **puntuación de saque** (side-out), en la que **solo el equipo que saca puede sumar un punto**, y se juega **a 11, ganando por 2**. En dobles, el sacador canta **tres números** antes de cada saque, como 4-2-1: los puntos del equipo que saca, los del equipo que resta y si saca el sacador 1 o el sacador 2.

Si el primer día oíste a alguien cantar «4-2-1» y te quedaste igual, no eres el único. En cuanto sabes qué significa cada número y cómo rota el saque, llevar el marcador es mucho más sencillo de lo que parece. Y si vienes del pádel o del tenis, olvídate del 15-30-40: aquí los puntos se cuentan de uno en uno.

<Open3D title="Mira un partido simulado en la pista 3D" text="Tras cada punto, el marcador y la posición de los jugadores se actualizan, así ves cómo se mueven juntos los puntos, el sacador y los cambios de lado." />

## Cómo se canta el marcador en dobles

El orden de los tres números no cambia nunca:

| Posición | Qué significa | En «4-2-1» |
|---|---|---|
| Primer número | Los puntos del equipo que saca | El equipo que saca tiene 4 |
| Segundo número | Los puntos del equipo que resta | El equipo que resta tiene 2 |
| Tercer número | Qué sacador del equipo que saca | Saca el sacador 1 |

Así que «4-2-1» quiere decir que el equipo que saca tiene 4 puntos, el rival tiene 2 y saca el primer sacador. Los puntos del equipo que saca **siempre van primero**, de modo que cuando el saque cambia de manos, los dos primeros números se invierten: un 4-2 pasa a cantarse 2-4 cuando saca el otro equipo.

Cantar el marcador es cosa del sacador. Dilo en voz alta antes de cada saque y saca en los 10 segundos siguientes. Cómo tiene que ser el saque en sí está en [reglas del saque](/learn/serve-rules).

## Cómo rota el saque: sacador 1, sacador 2 y cambio de saque

En dobles sacan los dos jugadores de cada equipo. Cuando tu equipo recupera el saque, empieza quien está a la derecha: ese jugador es el **sacador 1** de este turno. A partir de ahí:

- El sacador 1 gana el punto: tu equipo suma 1 punto, el sacador 1 se cambia de lado con su compañero y sigue sacando.
- El sacador 1 pierde el punto: no se pierde ningún punto. Su compañero pasa a ser el **sacador 2** y saca desde donde esté.
- El sacador 2 gana el punto: tu equipo suma 1 punto, el sacador 2 se cambia de lado con su compañero y sigue sacando.
- El sacador 2 también pierde el punto: el saque pasa al otro equipo. Es el **cambio de saque** (side out).

Dicho de otro modo, un equipo sigue sacando mientras siga ganando puntos. El saque solo pasa al rival cuando los dos compañeros han perdido un punto.

<Compare>
  <Loop clip="score-point" caption="Gana el equipo que saca: suma 1 punto, los compañeros se cambian de lado y sigue sacando la misma persona." />
  <Loop clip="score-second-server" caption="Pierde el sacador 1: nadie se cambia de lado y su compañero, ahora sacador 2, saca desde donde está." />
</Compare>

## Por qué los dobles empiezan en 0-0-2

Con esa rotación, cada equipo tiene dos sacadores por turno. Si el equipo que saca primero también tuviera dos en su primer turno, saldría con algo de ventaja. Por eso, en el primer turno de cada partido, el equipo que saca primero tiene **un solo sacador**. Para que el canto siga la misma lógica, a ese jugador se le trata como sacador 2 y el partido empieza con «0-0-2». En cuanto pierde un punto hay cambio de saque, y desde ahí los dos equipos rotan con sacador 1 y sacador 2 como siempre.

<Loop clip="score-side-out" caption="El equipo que abre el partido pierde un punto. Como solo tiene un sacador, el saque pasa directamente al rival." />

Así se juega el inicio de un partido:

| Marcador antes del punto | Qué pasa | Siguiente marcador |
|---|---|---|
| 0-0-2 | Gana el equipo que saca, suma 1 y el sacador cambia de lado | 1-0-2 |
| 1-0-2 | Pierde el equipo que saca. Al inicio solo hay un sacador, así que cambio de saque | 0-1-1 |
| 0-1-1 | Gana el equipo que saca, suma 1 y el sacador cambia de lado | 1-1-1 |
| 1-1-1 | Pierde el equipo que saca y entra el sacador 2 | 1-1-2 |
| 1-1-2 | Pierde el equipo que saca, cambio de saque | 1-1-1 |

<CallPractice />

## Dónde colocarse: puntuación par a la derecha, impar a la izquierda

Como el sacador se cambia de lado con su compañero después de cada punto ganado, es fácil perder la cuenta de quién va dónde. Hay una comprobación sencilla: fíjate en el jugador que **empezó el partido a la derecha** en cada equipo. Cuando los puntos de su equipo son pares (0, 2, 4...), ese jugador debe estar a la derecha, en el cuadro par. Cuando son impares (1, 3, 5...), debe estar a la izquierda, en el cuadro impar.

El equipo que resta nunca se cambia de lado al ganar o perder puntos. Solo se cambia el equipo que saca, y solo cuando suma un punto. Si el marcador y las posiciones no cuadran, alguien está mal colocado: corrígelo antes del siguiente saque.

Si quien se equivoca es el rival, porque saca quien no debe o alguien está en el lado equivocado, desde el 1 de enero de 2027 tienes que parar el juego **antes de que se golpee el resto**. Si lo paras cuando el resto ya se ha golpeado, la falta es de quien lo paró. Así que, si tienes dudas, lo mejor es preguntar antes del saque.

## Cómo se cuentan los puntos en individuales

En individuales también se usa la puntuación de saque y se juega a 11 ganando por 2. Con un solo jugador por lado, cambian algunas cosas:

- Se cantan solo dos números, los puntos del sacador y los del restador. El partido empieza en «0-0».
- Cuando el sacador pierde un punto, hay cambio de saque directamente. No existe el sacador 2.
- Sacas desde la derecha cuando tu puntuación es par y desde la izquierda cuando es impar.

Tienes un ejemplo completo, con las posiciones, en [reglas de individuales](/learn/singles-rules).

## Puntuación por punto (rally scoring)

Algunos torneos y clubes usan la **puntuación por punto** (rally scoring). Se suma un punto en cada peloteo, saque quien saque, así que los partidos van más rápido y es más fácil cuadrar horarios.

En las reglas de USA Pickleball, la puntuación por punto sigue siendo una **opción provisional** en 2027, y cada competición decide si la usa. Lo habitual es jugar a 11, 15 o 21. Desde 2026, además, **el equipo que resta ya puede ganar el último punto**. Antes, el punto que cerraba el partido solo se podía ganar con tu propio saque. Ahora, quien gana ese peloteo gana el partido, aunque estuviera restando. El orden de saque y las posiciones cambian un poco respecto a la puntuación de saque: lo explicamos en [puntuación por punto](/learn/rally-scoring).

## Qué pasa si alguien canta mal el marcador

Cuando el marcador está mal cantado, todo depende de **si ya se ha golpeado el resto**:

- Si te das cuenta antes de que se golpee el resto, puedes parar el juego y el punto se repite con el marcador correcto.
- Si paras el juego para corregir el marcador pero en realidad estaba bien cantado, comete falta quien lo paró.
- Si paras el juego después de que se haya golpeado el resto, también comete falta quien lo paró.
- Si solo te das cuenta cuando el punto ya ha terminado, el resultado de ese punto se mantiene. Corrige el marcador antes del siguiente saque.

¿Y si el sacador **se olvida de cantar el marcador** y saca sin más? Las reglas de 2027 añaden este caso. Si alguien para el juego antes de que se golpee el resto, se canta el marcador y se repite el punto. Si lo para después, comete falta quien lo paró. Y si nadie lo para, el resultado del punto vale. El resto de novedades está en [cambios en las reglas de 2027](/learn/rule-changes).

Si prefieres no hacer cuentas de cabeza en la pista, prueba el [marcador de PickleFun](/score). Toca qué equipo ganó cada punto y él calcula el marcador, el sacador y las posiciones.

<Open3D demo="servers" clip="score-second-server" title="Te toca cantar el marcador" text="En la pista 3D, cambia entre el inicio del partido, el sacador 1 y el sacador 2. Después de cada punto, canta tú el marcador y compruébalo con el de la pantalla." />
`,
  faq: [
    {
      q: "¿Cuántos puntos hacen falta para ganar un partido de pickleball?",
      a: "Lo normal es jugar a 11 y ganar por 2. Un partido puede terminar 11-9, pero con 10-10 se sigue hasta que un equipo saque 2 de ventaja, por ejemplo 12-10. Algunas competiciones juegan a 15 o a 21.",
    },
    {
      q: "¿Puede puntuar el equipo que resta en pickleball?",
      a: "Con la puntuación de saque, la más habitual, no. Cuando el equipo que resta gana un punto, el saque pasa al otro sacador del rival o hay cambio de saque, pero nadie suma. Solo con la puntuación por punto (rally scoring) se suma un punto en cada peloteo.",
    },
    {
      q: "¿Por qué los dobles de pickleball empiezan en 0-0-2?",
      a: "Para que el equipo que saca primero no tenga ventaja. En el primer turno del partido ese equipo tiene un solo sacador en vez de dos, y se le llama sacador 2 para que el canto siga la misma lógica. Cuando pierde un punto, hay cambio de saque.",
    },
    {
      q: "¿Qué significa el tercer número del marcador en pickleball?",
      a: "En dobles, indica qué sacador del equipo que saca está sacando: 1 es el primero de este turno y 2 el segundo. Cuando el sacador 2 también pierde un punto, el saque pasa al otro equipo.",
    },
    {
      q: "¿Cómo se cuentan los puntos en pickleball individual?",
      a: "En individuales se cantan solo dos números, primero los del sacador y luego los del restador, empezando en 0-0. Sacas desde la derecha cuando tu puntuación es par y desde la izquierda cuando es impar, y si pierdes el punto el saque pasa directamente al rival.",
    },
  ],
};
