import type { ArticleText } from "@/lib/learn";

/**
 * "Faltas en pickleball", the Spanish edition. Rewritten for Spanish readers from the zh
 * original (zh.ts) and the en edition, with the same clips and 3D links.
 * The body is MDX: keep backticks, dollar-brace and curly braces out of it.
 */
export const FAULTS_ES: ArticleText = {
  title: "Faltas en pickleball: líneas, dos botes y pelotas al cuerpo",
  description:
    "Faltas en pickleball: la línea es buena, pelotas al cuerpo, dos botes y la red. En 3D, con las reglas de 2027 sobre quién canta la falta y hasta cuándo.",
  body: `
Una **falta** en pickleball es cualquier error que pone fin al punto, y el equipo que la comete pierde ese punto. Las faltas más comunes son mandar la pelota fuera, dejar que bote dos veces en tu lado, tocar la red y que la pelota te dé antes de botar. Una pelota que toca cualquier línea es buena, con una excepción: un saque que cae sobre la línea de cocina es falta.

<Open3D title="Mira las decisiones más comunes en una pista 3D" text="Cambia entre una pelota sobre la línea, dos botes y una pelota que se va fuera y que mejor no tocar, y pausa en el momento en que bota." />

Qué pasa después de una falta depende de quién la comete. Si falla el equipo que resta, el equipo que saca gana un punto. Si falla el equipo que saca, nadie suma y el saque pasa al compañero o al otro equipo (un cambio de saque). Lo tienes paso a paso en [cómo se cuentan los puntos](/learn/scoring).

La mayoría de faltas entran en tres grupos:

- **Dónde cae la pelota:** fuera, o sobre la línea (que es buena).
- **Qué toca la pelota:** el cuerpo de un jugador, la red, el poste, el techo.
- **Saltarse una regla concreta:** el saque, la regla del doble bote, la cocina.

Empecemos por la que más discusiones provoca en la pista (o cancha): cantar las bolas.

## Una pelota sobre la línea es buena

En pickleball, **una pelota que toca la línea es buena**. Vale para la línea de fondo, las líneas laterales, la línea central y la línea de cocina. La única excepción es el saque: tiene que pasar por encima de la cocina, así que un saque que cae sobre la línea de cocina es falta. Y como aquí no hay paredes como en el pádel, lo que decide todo es dónde bota la pelota.

<Loop clip="fault-on-the-line" verdict="ok" caption="Parece que se va fuera, pero cae sobre la línea lateral. Es buena, así que se sigue jugando." />

### Quién canta la bola y cómo

Cuando no hay árbitro, **cantan la bola los jugadores del lado donde bota la pelota**. Se siguen unos principios:

- Solo canta fuera si has visto con claridad espacio entre la pelota y la línea. Si no estás seguro, es buena.
- En dobles, si un compañero dice fuera y el otro dice dentro, la pelota es buena.
- Canta fuera en el momento, de voz o con un gesto de la mano. No puedes esperar a ver si tu compañero llega antes de decidir.
- Las bolas las deciden los jugadores que están en la pista, no quienes miran desde fuera.

También hay un límite de tiempo para cantar una bola fuera. Si devuelves la pelota, tienes que cantarla fuera antes de que el rival la golpee o antes de que termine el punto. Si no, se sigue jugando. Si no la devolviste, una llamada inmediata sigue valiendo aunque llegue cuando el punto ya ha terminado. Y si de verdad no la has visto y quieres que decida el rival, desde 2027 tienes que pedírselo antes de que se cante el marcador del siguiente punto.

## Pelota fuera o que no pasa la red

Es la falta más sencilla: la pelota cae fuera de la pista, o da en la red y se queda en tu lado, y el punto se acaba. Con el saque pasa lo mismo.

<Compare>
  <Loop clip="serve-out" verdict="fault" caption="El saque cae por fuera de la línea lateral: falta." />
  <Loop clip="serve-net" verdict="fault" caption="El saque se queda en la red y no pasa: falta." />
</Compare>

## Si la pelota te da, la falta es tuya

Mucha gente cree que si una pelota que iba claramente fuera le da, no cuenta. Sí cuenta. Si la pelota toca el cuerpo de un jugador, su ropa o cualquier cosa que lleve encima, ese jugador comete falta, **aunque todavía no haya botado**. Da igual que esté fuera de la pista y que la pelota fuera a salir sin ninguna duda. Otra cosa es una pala (o paleta) o una gorra que ya se ha caído en tu lado de la pista: si la pelota le da, se sigue jugando.

Así que cuando una pelota se va claramente larga o ancha, lo inteligente es apartarse y dejar que bote fuera. Ese peloteo lo ganas tú.

<Loop clip="fault-let-it-go" verdict="ok" caption="La pelota se va por detrás de la línea de fondo. Apártate, no la toques, y cuando bote fuera habrás ganado el peloteo." />

La única excepción es la mano con la que sujetas la pala. Si la pelota te da en esa mano, en cualquier parte por debajo de la muñeca, se considera que la ha golpeado la pala, así que, si ha sido durante un golpe normal, se sigue jugando.

## Dos botes: la pelota bota dos veces en tu lado

Cuando la pelota bota en tu lado, tienes que devolverla antes de que bote por segunda vez. Dos botes y pierdes el punto. No es lo mismo que la [regla del doble bote](/learn/two-bounce-rule), que habla de un bote en cada lado al principio del punto, no de dos botes en el mismo lado.

<Loop clip="fault-double-bounce" verdict="fault" caption="El rival la deja corta y la pelota bota dos veces en este lado antes de que llegue el jugador. Punto perdido." />

## Faltas de red, el poste y pasar la red con la pala

### Tocar la red durante el punto

Mientras el punto sigue vivo, tocar la red o el poste con el cuerpo, la ropa o la pala es falta. Muchos jugadores rozan la red al terminar el golpe. Pero mientras el rival todavía pueda devolver la pelota, el punto no ha terminado, y tocar la red sigue siendo falta.

### La pelota golpea el poste

Si tu golpe da en el poste de la red antes de botar, la falta es tuya: el poste está fuera de la pista, así que cuenta como fuera, no como parte de la red. Pero no lo confundas con otro caso: si la pelota pasa la red, bota en la pista rival y solo después golpea el poste por el efecto o por el viento, el rival no la ha devuelto y el punto es tuyo.

### Tu golpe pasa por encima de la red

Normalmente tienes que esperar a que la pelota pase la red y llegue a tu lado para golpearla. Pero si la golpeas en tu lado, al terminar el golpe la pala puede pasar por encima de la red, siempre que no toques la red. Además, si la pelota bota en tu lado y el efecto o el viento la devuelven al lado rival, puedes pasar por encima de la red para golpearla, y las reglas de 2027 dejan claro que el rival no puede estorbarte.

### Un golpe por fuera del poste es bueno

La pelota no tiene por qué pasar por encima de la red. Un golpe que rodea el poste por fuera y cae en la pista rival es bueno, y no necesita ir más alto que la red.

## Dobles golpes: tocar la pelota dos veces en un solo golpe

Las reglas dicen que **un jugador que toca la pelota más de una vez en un único golpe continuo y en una sola dirección** juega de forma legal. Pero si el golpe se detiene, cambia de dirección o los dos compañeros tocan la pelota, es falta.

## La pelota da en el techo o en otro objeto

Cuando juegas en pista cubierta, si tu golpe da en el techo, en una lámpara o en cualquier otro objeto fijo antes de botar en la pista rival, comete falta quien lo golpeó.

## Faltas por saltarse una regla concreta

Además de todo lo anterior, hay tres reglas en las que los principiantes fallan más que en ninguna otra. Cada una tiene su propia guía:

| Regla | Faltas habituales | Más información |
|---|---|---|
| Saque | Pisar la línea de fondo, sacar a la cocina o sobre la línea de cocina, sacar al cuadro de saque equivocado | [Reglas del saque](/learn/serve-rules) |
| Regla del doble bote | Golpear el saque o el resto antes de que bote | [Regla del doble bote](/learn/two-bounce-rule) |
| Cocina | Volear con un pie dentro de la cocina, o que la inercia te meta en la cocina después de una volea | [La cocina en pickleball](/learn/kitchen-rule) |

<Compare>
  <Loop clip="two-bounce-fault" verdict="fault" caption="Doble bote: volea el resto antes de que bote." />
  <Loop clip="kitchen-momentum" verdict="fault" caption="Cocina: después de volear, la inercia lo mete en la cocina." />
</Compare>

La cocina, también llamada zona de no volea (NVZ), es la zona que va desde la red hasta 2,13 m hacia atrás a cada lado.

## Quién canta la falta y hasta cuándo

En un partido normal no hay árbitro, así que las faltas las cantan los propios jugadores. Es una de las partes que más cambia en las reglas de 2027:

- **Falta tuya o de tu compañero:** tienes que cantarla tú. Antes el reglamento decía que «deberías» hacerlo, y desde 2027 dice que es obligatorio.
- **El rival volea pisando la línea de cocina o pisa la línea al sacar:** si no hay árbitro, puedes cantarla tú.
- **Hasta cuándo:** como muy tarde, **antes de que se empiece a cantar el marcador del siguiente punto**. A partir de ahí, el resultado del punto anterior ya no se cambia.

Si los dos equipos no se ponen de acuerdo sobre una falta de cocina o de pie al sacar, el reglamento dice que **se repite el punto**. Si quienes discrepan son dos compañeros, se decide a favor del rival. Con cualquier otra falta, puedes comentarla cuando acabe el punto, pero la última palabra la tiene quien supuestamente la cometió. Al fin y al cabo, casi todos jugamos para pasarlo bien.

<Open3D demo="double" clip="fault-double-bounce" title="Ahora decides tú" text="Pausa y ve a cámara lenta en la pista 3D, y comprueba desde cualquier ángulo si la pelota tocó la línea y cuántas veces botó en un mismo lado." />
`,
  faq: [
    {
      q: "¿Una pelota sobre la línea es buena o fuera en pickleball?",
      a: "Una pelota que toca cualquier línea es buena. Eso incluye la línea de fondo, las líneas laterales, la línea central y la línea de cocina. La única excepción es el saque: un saque que cae sobre la línea de cocina es falta.",
    },
    {
      q: "¿Qué pasa si la pelota te da en el cuerpo en pickleball?",
      a: "Si la pelota toca tu cuerpo, tu ropa o cualquier cosa que lleves encima, cometes falta y pierdes el punto, aunque todavía no haya botado. Pasa incluso si estás fuera de la pista y la pelota iba fuera, así que deja que las pelotas que se van fuera boten en lugar de tocarlas.",
    },
    {
      q: "¿Es falta si la pelota te da en la mano de la pala?",
      a: "No. Si la pelota te da en la mano con la que sujetas la pala, en cualquier parte por debajo de la muñeca, se considera que la ha golpeado la pala. Si ha sido durante un golpe normal, se sigue jugando.",
    },
    {
      q: "¿Qué hago si no sé si la pelota fue dentro o fuera?",
      a: "Cántala buena. Solo puedes cantar fuera si viste con claridad espacio entre la pelota y la línea. En dobles, si no coincides con tu compañero, la pelota es buena.",
    },
    {
      q: "¿Puede la pala pasar por encima de la red en pickleball?",
      a: "Sí, si golpeas la pelota en tu lado de la red, al terminar el golpe la pala puede pasar por encima de la red, siempre que no la toques. Lo que no puedes hacer es estirarte al otro lado para golpear la pelota antes de que haya cruzado la red.",
    },
  ],
};
