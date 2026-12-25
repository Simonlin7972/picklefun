import type { ArticleText } from "@/lib/learn";

/**
 * "Reglas del pickleball", the Spanish edition of the article the rest hang off.
 * Rewritten for Spanish readers from the zh original (pickleball-rules/zh.ts) and the en
 * edition, not translated line by line. MDX: no backticks, dollar-brace or curly braces.
 */
export const PICKLEBALL_RULES_ES: ArticleText = {
  title: "Reglas del pickleball: aprende a jugar dobles en 10 minutos",
  description:
    "Las reglas del pickleball en cinco ideas: saque por debajo, regla del doble bote, la cocina, la puntuación y las faltas, todo con animaciones 3D en la pista.",
  body: `
Las reglas del pickleball se resumen en cinco ideas: sacas por debajo y en diagonal, dejas botar los dos primeros golpes, no voleas desde la cocina, solo puntúa el equipo que saca y una pelota sobre la línea es buena. Casi siempre se juega en dobles, con una pala (o paleta) maciza y una pelota de plástico con agujeros, en una pista (o cancha) del tamaño de una de bádminton de dobles.

El pickleball toma cosas del tenis, del bádminton y del tenis de mesa, y sus reglas no son difíciles. Pero algunas no existen en ningún otro deporte, y es justo ahí donde se atasca quien empieza. Esta guía arranca por la pista y recorre un punto entero, del saque al último golpe, con una animación 3D para cada regla. Si vienes del pádel, muchas cosas te sonarán, pero aquí no hay paredes y la pista es bastante más pequeña. Léela una vez y podrás unirte a un partido.

<Open3D title="Da una vuelta por la pista 3D" text="Toca cada zona de la pista para ver cómo se llama, cuánto mide y con qué regla tiene que ver." />

## La pista: del tamaño de una de bádminton de dobles

La pista de pickleball mide 13,41 m de largo por 6,10 m de ancho (44 × 20 pies). La red mide 91 cm de alto en los laterales y 86 cm en el centro. La tabla completa, y cómo jugar en una pista de bádminton, están en [medidas de la pista](/learn/court-dimensions).

Estas son las zonas de la pista que más importan:

| Zona | Dónde está | La regla que va con ella |
|---|---|---|
| Cocina (zona de no volea, NVZ) | 2,13 m a cada lado de la red | No puedes volear mientras estás dentro |
| Cuadros de saque | Entre la línea de cocina y la línea de fondo, separados en derecho e izquierdo por la línea central | El saque tiene que caer en el cuadro en diagonal |
| Línea de fondo | La línea del final de la pista | Sacas desde detrás de ella |

<Loop clip="court-zones" caption="Se iluminan por orden la cocina, los cuadros de saque derecho e izquierdo, la línea de fondo y las líneas laterales." />

## Cómo empieza un punto: el saque

Cada punto empieza con un saque. Se golpea **por debajo**, desde detrás de la línea de fondo, **en diagonal** hacia el cuadro de saque rival, y tiene que pasar por encima de la cocina. Cada sacador tiene un solo intento. Si el saque toca la red y aun así cae en el cuadro correcto, se sigue jugando. Si vienes del pádel, el gesto por debajo te resultará familiar.

<Loop clip="serve-in" verdict="ok" caption="Saque desde la derecha al cuadro en diagonal, por encima de la cocina. Saque bueno." />

Dónde colocarte, las pelotas sobre la línea y la diferencia entre el saque de volea y el saque de bote están en [reglas del saque](/learn/serve-rules).

## Deja botar los dos primeros golpes: la regla del doble bote

Después del saque, el equipo que resta tiene que dejar que la pelota bote antes de golpearla, y luego el equipo que saca también tiene que dejar botar el resto. Cuando la pelota ya ha botado una vez en cada lado, cualquiera puede volear, es decir, golpearla en el aire antes de que bote. Esta regla impide que el equipo que saca se lance directo a la red, y es una de las cosas que hacen que el pickleball se sienta distinto de otros deportes.

<Loop clip="two-bounce-legal" verdict="ok" caption="Bota el saque, bota el resto, y la primera volea llega después del tercer golpe." />

Más ejemplos y las dos faltas más comunes en [la regla del doble bote](/learn/two-bounce-rule).

## Sin voleas en la cocina

La cocina, los 2,13 m a cada lado de la red, es la zona desde la que no se puede volear. Si tienes un pie dentro de la cocina o sobre la línea de cocina y golpeas la pelota antes de que bote, es falta. También lo es si la inercia te mete en la cocina después de una volea. En cambio, cuando la pelota ya ha botado, puedes entrar a jugarla siempre que quieras. Si vienes del pádel o del tenis, donde volear pegado a la red es lo normal, esta es la regla que más te va a costar.

<Loop clip="kitchen-inside" verdict="fault" caption="Volea con un pie dentro de la cocina. Ese equipo pierde el punto." />

Cuándo puedes entrar en la cocina y si pisar la línea cuenta, en [la cocina en pickleball](/learn/kitchen-rule).

## La puntuación: solo puntúa el equipo que saca

La mayoría de partidos usan la puntuación de saque (side-out): **solo el equipo que saca puede sumar un punto**. Gana el primer equipo que llega a 11 puntos con 2 de ventaja. En dobles sacan los dos jugadores de cada equipo, y el saque pasa al rival (un cambio de saque) solo cuando los dos han perdido un punto. Antes de cada saque se cantan tres números, como 4-2-1, y todos los partidos empiezan en 0-0-2.

Esta parte puede confundir la primera vez. Es más fácil seguir saque a saque el ejemplo de inicio de partido en [cómo se cuentan los puntos](/learn/scoring). Algunos grupos juegan con la [puntuación por punto](/learn/rally-scoring), en la que se suma en todos los peloteos, y si vas a jugar uno contra uno, mira las [reglas de individuales](/learn/singles-rules).

## Cómo se pierde un punto

Un punto termina cuando alguien comete una falta. Estas son las más comunes:

- Mandar la pelota fuera, o no pasarla por encima de la red
- Dejar que la pelota bote dos veces en tu lado antes de devolverla
- Que la pelota te toque, en el cuerpo o en la ropa, antes de botar
- Tocar la red o el poste mientras la pelota sigue en juego
- Saltarte las reglas del saque, del doble bote o de la cocina

Al cantar las bolas, recuerda que **una pelota sobre la línea es buena**, salvo un saque que cae sobre la línea de cocina. Una pelota que no has visto con claridad también es buena.

<Loop clip="fault-on-the-line" verdict="ok" caption="La pelota cae sobre la línea lateral. Es buena, así que se sigue jugando." />

La lista completa está en [faltas en pickleball](/learn/faults).

## Un punto de principio a fin

Si juntas todas las reglas, un punto suele ir así:

1. El sacador canta el marcador y saca por debajo al cuadro en diagonal.
2. El equipo que resta deja botar el saque, lo devuelve y sube hacia la línea de cocina.
3. El equipo que saca deja botar el resto, juega el tercer golpe y después va avanzando.
4. Desde el cuarto golpe, los dos equipos pueden volear, siempre que no tengan los pies en la cocina al hacerlo.
5. Se juega hasta que alguien comete una falta. Si gana el punto el equipo que saca, suma un punto. Si lo gana el equipo que resta, el saque pasa al siguiente sacador o al otro equipo.

Los pasos que más se olvidan al empezar son el 2 y el 3: el saque y el resto siempre tienen que botar antes de golpearlos. Si en la pista oyes una palabra que no conoces, búscala en el [vocabulario del pickleball](/learn/glossary). Y lo que cambia cada año lo vamos recogiendo en [cambios en las reglas](/learn/rule-changes).

<Open3D chapter="quiz" title="Ponte a prueba" text="Mira peloteos en la pista 3D y decide si cada uno es bueno o falta. Después de cada respuesta verás por qué." />
`,
  faq: [
    {
      q: "¿El pickleball se juega en individuales o en dobles?",
      a: "De las dos formas. Las reglas son casi iguales y lo más habitual es jugar en dobles. En individuales el marcador se canta con dos números en vez de tres, y el sacador saca desde la derecha o desde la izquierda según su propia puntuación.",
    },
    {
      q: "¿Cuánto mide una pista de pickleball?",
      a: "Mide 13,41 m de largo por 6,10 m de ancho (44 × 20 pies), como una pista de bádminton de dobles. La red mide 91 cm de alto en los laterales y 86 cm en el centro.",
    },
    {
      q: "¿A cuántos puntos se juega un partido de pickleball?",
      a: "Lo normal es jugar a 11 puntos y ganar por 2 de diferencia. Algunas competiciones juegan a 15 o a 21 puntos.",
    },
    {
      q: "¿Se puede volear en pickleball?",
      a: "Sí, cuando la pelota ya ha botado una vez en cada lado (la regla del doble bote) y siempre que al golpear no estés pisando la cocina ni la línea de cocina.",
    },
    {
      q: "¿En qué reglamento se basan estas reglas del pickleball?",
      a: "En el reglamento 2026 de USA Pickleball, con los cambios que entran en vigor el 1 de enero de 2027. La forma básica de jugar es la misma en las dos versiones. La mayoría de clubes y torneos siguen estas reglas, aunque algunas competiciones añaden normas propias.",
    },
  ],
};
