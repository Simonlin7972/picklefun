import type { ArticleText } from "@/lib/learn";

/** "Rally scoring en pickleball" (puntuación por punto), the Spanish edition, rewritten from zh.ts. MDX: no backticks, dollar-brace or curly braces. */
export const RALLY_SCORING_ES: ArticleText = {
  title: "Rally scoring en pickleball: cómo se cuentan los puntos",
  description:
    "En el rally scoring, o puntuación por punto, suma quien gana el peloteo, saque quien saque. Diferencias con la puntuación de saque, orden de saque y un ejemplo.",
  body: `
La **puntuación por punto** (rally scoring) significa que **quien gana el peloteo suma 1 punto, saque quien saque**. Esa es la gran diferencia con la puntuación de saque, la que se usa normalmente: aquí el equipo que resta también puede sumar.

Como en cada peloteo alguien suma, es más fácil calcular cuánto va a durar un partido. Por eso la usan algunas competiciones y los grupos en los que hay mucha gente esperando pista (o cancha). Pero no solo cambia la forma de sumar. En dobles también son un poco distintos el marcador que se canta, el orden de saque y las posiciones, y es ahí donde más gente se confunde.

<Open3D title="Primero, la puntuación de saque" text="Mira en la pista 3D cómo suma el equipo que saca, cómo entra el sacador 2 y cuándo cambia el saque. Después te será mucho más fácil comparar." />

## Puntuación por punto y puntuación de saque: diferencias

| Tema | Puntuación de saque (side-out scoring) | Puntuación por punto (rally scoring) |
|---|---|---|
| Quién puede sumar | Solo el equipo que saca | Quien gana cada peloteo |
| Marcador en dobles | Tres números, por ejemplo «4-2-1» | Dos números, por ejemplo «4-2» |
| Marcador inicial en dobles | 0-0-2 | 0-0 |
| Sacadores por turno | Dos (solo uno en el primer turno del partido) | Uno. Si pierde el punto, cambio de saque |
| A cuántos puntos se juega | Normalmente a 11 | A 11, 15 o 21, según la competición |
| Cómo se gana | Con 2 de ventaja | Con 2 de ventaja |

Si vas a jugar a una pista y nadie dice nada, lo más probable es que se use la puntuación de saque. Cómo se canta y cómo rota está en [cómo se cuentan los puntos](/learn/scoring).

## El orden de saque en dobles

Con la puntuación por punto, en dobles **no hay sacador 2**. En cada turno saca una sola persona del equipo y, cuando pierde un punto, el saque pasa al rival. Funciona así:

- Gana el equipo que saca: suma 1 punto, los compañeros se cambian de lado y sigue sacando la misma persona.
- Gana el equipo que resta: **suma 1 punto** y además se queda con el saque.
- Tras el cambio de saque, el equipo se coloca según su nueva puntuación y saca **quien está a la derecha**.

### Cómo saber en qué lado te toca

Se hace igual que con la puntuación de saque. Cada equipo recuerda **quién empezó el partido a la derecha**. Si los puntos del equipo son pares, esa persona va a la derecha. Si son impares, a la izquierda. Su compañero ocupa el otro lado.

La diferencia es que el equipo que resta también suma al ganar. Es decir, justo cuando recuperas el saque cambia tu puntuación, y con ella las posiciones. Es lo que más se olvida la primera vez.

## Un ejemplo punto por punto

En el equipo rojo, Ana empieza a la derecha y su compañero es Luis. En el azul, Carlos empieza a la derecha y su compañera es Marta. Saca primero el equipo rojo:

| Marcador cantado | Quién saca | Qué pasa | Nuevo marcador y posiciones |
|---|---|---|---|
| 0-0 | Ana (rojo), derecha | Gana el rojo | Rojo 1, azul 0. El rojo se cambia de lado |
| 1-0 | Ana (rojo), izquierda | Gana el azul | Rojo 1, azul 1. El azul tiene impar: Carlos a la izquierda y Marta a la derecha |
| 1-1 | Marta (azul), derecha | Gana el azul | Rojo 1, azul 2. El azul se cambia de lado |
| 2-1 | Marta (azul), izquierda | Gana el rojo | Rojo 2, azul 2. El rojo tiene par: Ana vuelve a la derecha |
| 2-2 | Ana (rojo), derecha | Sigue el partido | |

La segunda fila es el caso que comentábamos. El azul recupera el saque y a la vez suma 1 punto, así que quien está a la derecha y saca primero es Marta, no Carlos, que era quien había empezado ahí.

## Cómo se gana el último punto

En las reglas de 2025, el punto decisivo solo se podía ganar con tu propio saque. Por eso era habitual ver partidos atascados en el último punto, con el saque yendo de un lado a otro. Desde 2026, **el equipo que resta también puede ganar el último punto**: si gana el peloteo y tiene 2 de ventaja, se acaba el partido.

Aun así, algunos grupos y ligas mantienen lo de que el último punto se gana sacando. Mejor preguntarlo antes de empezar.

## Cuándo se usa la puntuación por punto

En el reglamento de USA Pickleball sigue siendo una **opción provisional** en 2027, y cada organizador puede decidir si la usa. Pero en las pruebas de dobles con doble eliminación y en el campeonato nacional de Estados Unidos se usa la puntuación de saque.

Si juegas por afición, lo normal es encontrártela en casos como estos:

- Hay pocas pistas y mucha gente, y se busca que todos los partidos duren más o menos lo mismo.
- Es una competición por equipos o de todos contra todos, y hay que controlar el horario de todo el día.
- Hay gente que acaba de empezar y se confunde con el marcador de tres números.

Su punto débil es quizá que cuesta más remontar. Un saque fallado le regala directamente 1 punto al rival, así que tener un [saque](/learn/serve-rules) seguro pesa todavía más.

## La puntuación por punto en individuales

En individuales es más sencillo. Quien gana el peloteo suma 1 punto y hace el siguiente saque: desde la derecha si su puntuación es par y desde la izquierda si es impar. Es el mismo principio que en las [reglas de individuales](/learn/singles-rules).

Un aviso: el [marcador de PickleFun](/score) usa por ahora la puntuación de saque y todavía no se puede cambiar a la puntuación por punto. Si juegas así, tendrás que llevar la cuenta por tu lado.

<Open3D demo="servers" clip="score-second-server" title="Mira cómo se turnan los dos sacadores" text="En la puntuación de saque hay sacador 1 y sacador 2. En la puntuación por punto solo hay uno. Si lo ves una vez en la pista 3D, ya no los mezclarás." />
`,
  faq: [
    {
      q: "¿Qué diferencia hay entre el rally scoring y la puntuación de saque?",
      a: "Con la puntuación de saque solo suma el equipo que saca. Con el rally scoring, o puntuación por punto, suma quien gana cada peloteo, y en dobles se cantan solo dos números y saca una sola persona por turno.",
    },
    {
      q: "¿Cuántos números se cantan con el rally scoring?",
      a: "Dos: primero los puntos del equipo que saca y después los del equipo que resta. Como solo hay un sacador por turno, no hace falta el tercer número.",
    },
    {
      q: "¿A cuántos puntos se juega con el rally scoring?",
      a: "Depende de la competición. Lo habitual es a 11, 15 o 21, y normalmente hay que ganar por 2.",
    },
    {
      q: "¿Puede el equipo que resta ganar el último punto?",
      a: "Sí, según las reglas de USA Pickleball desde 2026: si gana ese peloteo, gana el partido. Pero algunas ligas y grupos siguen pidiendo que el último punto se gane con el propio saque.",
    },
    {
      q: "¿Qué puntuación se usa en un partido normal de pickleball?",
      a: "En la mayoría de pistas y grupos, la puntuación de saque. Si hay mucha gente y quieres controlar el tiempo, puedes acordarlo con todos antes de empezar y jugar con la puntuación por punto.",
    },
  ],
};
