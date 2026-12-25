import type { ArticleText } from "@/lib/learn";

/**
 * "Regla del doble bote en pickleball", the Spanish edition. Rewritten for Spanish readers
 * from the zh original (zh.ts) and the en edition, not translated line by line; the facts,
 * clips and 3D links are the same.
 * The body is MDX: Markdown, plus <Loop>, <Compare> and <Open3D> (components/learn).
 * Keep backticks and dollar-brace out of it.
 */
export const TWO_BOUNCE_ES: ArticleText = {
  title: "Regla del doble bote en pickleball, explicada con animaciones 3D",
  description:
    "La regla del doble bote en pickleball: el saque y el resto tienen que botar antes de que nadie volee. Mira un punto legal y las dos faltas típicas en 3D.",
  body: `
La **regla del doble bote** en pickleball (también llamada regla de los dos botes) dice que la pelota tiene que botar una vez en cada lado antes de que nadie pueda volear. El equipo que resta tiene que dejar botar el saque antes de devolverlo, y el equipo que saca tiene que dejar botar el resto antes de jugar el tercer golpe. Después de esos dos botes, los dos equipos pueden volear o dejar botar la pelota, tanto en individuales como en dobles.

Dicho de otro modo, los dos primeros golpes de cada punto, el saque y el resto, siempre se golpean después de un bote. Cuando el tercer golpe pasa la red, cada equipo decide si espera al bote o golpea la pelota en el aire, es decir, si **volea**.

<Open3D title="Mira la regla del doble bote en una pista 3D" text="Bota el saque, bota el resto, y la primera volea solo llega después del tercer golpe. Puedes pausar, ir a cámara lenta o girar la pista." />

## Qué es la regla del doble bote

Si te quedas con una sola idea, que sea esta: **un bote en cada lado y luego ya puedes volear.** El clip de abajo es el inicio de punto de manual. El saque cae en el cuadro de saque en diagonal y bota. El resto vuelve y bota en el lado del equipo que saca. Solo después del tercer golpe llega la primera volea.

<Loop clip="two-bounce-legal" verdict="ok" caption="Bota el saque, bota el resto, y cuando llega el tercer golpe, el restador lo volea desde detrás de la línea de cocina (círculo verde)." />

Golpe a golpe, solo el segundo y el tercero están atados por la regla:

| Golpe | Quién lo juega | La regla |
|---|---|---|
| 1. Saque | Equipo que saca | Por debajo, al cuadro de saque en diagonal |
| 2. Resto | Equipo que resta | Tiene que dejar botar la pelota primero |
| 3. Tercer golpe | Equipo que saca | Tiene que dejar botar la pelota primero |
| 4 y siguientes | Los dos equipos | Volea o deja botar, como prefieras |

Los dos botes son **uno en cada lado**, no dos en el mismo lado. Si la pelota bota dos veces en tu lado antes de que la golpees, pierdes el punto igualmente, pero eso es otra regla distinta de la del doble bote.

## Las dos faltas de doble bote más comunes

Casi todas las faltas de doble bote vienen de lo mismo: alguien tiene prisa por ir hacia delante. Cada equipo queda atado durante exactamente un golpe, así que las faltas son de dos tipos. Para el resto de formas de perder un punto, mira [faltas en pickleball](/learn/faults).

### Equipo que resta: golpear el saque antes de que bote

Si el restador se coloca demasiado dentro de la pista, es fácil que por instinto estire la pala y bloquee el saque. Golpear el saque antes de que bote es falta del equipo que resta, que pierde el punto. Lo mismo pasa si el saque toca a un jugador del equipo que resta, o su pala, antes de botar.

<Loop clip="two-bounce-receiver-fault" verdict="fault" caption="El restador está dentro de la pista y devuelve el saque antes de que bote (círculo rojo). Pierde el punto." />

### Equipo que saca: volear el resto antes de que bote

Esta es la que más cometen los principiantes. Después de sacar, sientes que tienes que ir a la red y te lanzas hacia delante. El resto te llega justo delante y lo voleas sin pensar. Pero la pelota todavía no había botado, así que es falta del equipo que saca.

<Compare>
  <Loop clip="two-bounce-legal" verdict="ok" caption="El sacador se queda cerca de la línea de fondo y deja botar el resto antes de jugar el tercer golpe." />
  <Loop clip="two-bounce-fault" verdict="fault" caption="El sacador corre hacia delante y volea el resto antes de que bote (círculo rojo)." />
</Compare>

## Por qué existe la regla del doble bote

La pista de pickleball es pequeña y hay poco espacio delante de la red. Sin esta regla, el sacador podría sacar, correr directo a la red y volear lo que le devolvieran. Quien sacara tendría una gran ventaja, y la mayoría de puntos acabarían en dos o tres golpes. Si vienes del pádel o del tenis, donde sacar y subir a volear es una jugada clásica, esta regla es justo la que lo impide.

Con la regla, el equipo que saca tiene que quedarse atrás y esperar a que bote el resto, mientras el equipo que resta aprovecha ese tiempo para subir a la línea de cocina. Eso equilibra las cosas. También es la razón de que los peloteos de pickleball suelan durar más, y de que principiantes y jugadores con experiencia puedan disfrutar jugando juntos.

## Cómo jugar con la regla del doble bote

### Cuando sacas: quédate atrás después del saque

Después de sacar, un buen hábito es quedarte cerca de la línea de fondo, dejar botar el resto, jugar tu tercer golpe y luego ir avanzando. Muchos jugadores usan aquí un [tercer golpe de dejada](/learn/third-shot-drop) (third shot drop): un golpe suave que cae en la cocina rival y te da tiempo para llegar a la red. Es uno de los golpes más característicos del pickleball.

### Cuando restas: sube después del resto

El equipo que resta tiene que dejar botar el saque, pero en cuanto juega el resto ya no tiene más límites. Así que después de restar puedes subir directamente a la línea de cocina y esperar el siguiente golpe en la red. Solo recuerda que no puedes volear desde dentro de la [cocina](/learn/kitchen-rule), la zona de no volea (NVZ), y que pisar la línea de cocina cuenta como estar dentro.

<Open3D demo="receiverFault" clip="two-bounce-receiver-fault" title="Ahora mira las faltas de cerca" text="En la pista 3D, cambia entre el punto legal, la falta del restador y la falta del sacador. Pausa en el momento del golpe y comprueba desde cualquier ángulo si la pelota botó de verdad." />
`,
  faq: [
    {
      q: "¿La regla del doble bote se aplica en individuales?",
      a: "Sí. Tanto en individuales como en dobles, el restador tiene que dejar botar el saque antes de golpearlo, y el sacador tiene que dejar botar el resto. Cuando la pelota ya ha botado una vez en cada lado, cualquiera puede volear.",
    },
    {
      q: "¿Cuándo se puede empezar a volear en pickleball?",
      a: "Cuando la pelota ya ha botado una vez en cada lado, después del saque y después del resto, los dos equipos pueden volear. Aun así, no puedes volear desde dentro de la cocina, la zona de no volea de 2,13 m a cada lado de la red, y pisar la línea de cocina cuenta como estar dentro.",
    },
    {
      q: "¿Qué pasa si no respetas la regla del doble bote?",
      a: "Es falta, y el equipo que la comete pierde el punto. Si falla el equipo que resta, el equipo que saca suma un punto. Si falla el equipo que saca, con la puntuación de saque tradicional el rival no suma, pero el saque pasa al compañero del sacador o al otro equipo.",
    },
    {
      q: "¿Qué pasa si el saque golpea al restador antes de botar?",
      a: "Es falta del equipo que resta, y el equipo que saca suma un punto. Un saque que toca a un jugador del equipo que resta, su ropa o su pala antes de botar cuenta igual que golpear la pelota antes del bote.",
    },
    {
      q: "¿Doble bote significa que la pelota bota dos veces en el mismo lado?",
      a: "No. Los dos botes son uno en cada lado: uno después del saque y otro después del resto. Si la pelota bota dos veces en tu propio lado antes de que la golpees, simplemente pierdes el punto, y eso es otra regla distinta.",
    },
  ],
};
