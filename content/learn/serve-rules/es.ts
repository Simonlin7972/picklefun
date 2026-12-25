import type { ArticleText } from "@/lib/learn";

/**
 * Reglas del saque en pickleball, the Spanish edition. Rewritten for Spanish readers from
 * the zh original (zh.ts) and the en edition, not translated line by line. Same clips and
 * 3D links; keep backticks and dollar-brace out of the MDX body.
 */
export const SERVE_RULES_ES: ArticleText = {
  title: "Reglas del saque en pickleball 2027: pies, líneas y red",
  description:
    "Reglas del saque en pickleball 2027: por debajo, en diagonal y pasando la cocina. Líneas, red y qué pasa si sacas sin cantar el marcador, en animaciones 3D.",
  body: `
Las reglas del saque en pickleball se resumen en cuatro cosas: **colócate detrás de la línea de fondo**, **golpea por debajo**, **manda la pelota al cuadro de saque en diagonal** y **pasa por encima de la cocina**. Tienes un solo saque por turno, sin segundo saque. Un saque que roza la red y cae en el cuadro correcto sigue en juego, así que no se repite.

Si vienes del pádel, el saque por debajo y con bote te resultará familiar, pero ojo: aquí un saque que toca la red y entra no se repite, y además puedes elegir no dejar botar la pelota.

<Open3D title="Mira dónde cae el saque en una pista 3D" text="Cambia entre un saque bueno, uno sobre la línea de fondo, uno en la cocina, uno sobre la línea de cocina y uno al cuadro equivocado, y mira cómo se decide cada uno." />

## Dónde colocarte para sacar

En el momento de golpear el saque, al menos un pie tiene que estar en el suelo por detrás de la línea de fondo. Ningún pie puede tocar la línea de fondo ni la pista (o cancha), y ninguno puede quedar fuera de la prolongación imaginaria de la línea lateral y de la línea central. En resumen, sacas desde detrás de la línea de fondo, en tu mitad de la pista. Si pisas la línea de fondo, es falta.

Los otros tres jugadores tienen mucha más libertad. Tu compañero y los dos jugadores del equipo que resta pueden colocarse donde quieran en su lado, dentro o fuera de la pista.

Desde qué lado sacas depende del marcador y de a quién le toca. Cada vez que tu equipo recupera el saque, empieza quien está a la derecha. Cuando ganas un punto, cambias de lado con tu compañero. El orden completo está en [cómo se cuentan los puntos en pickleball](/learn/scoring).

## Dónde tiene que caer el saque

El saque tiene que ir al cuadro de saque **en diagonal**, y debe pasar por encima de la cocina rival, la zona de no volea que ocupa los 2,13 m delante de la red. Que roce la red no importa, siempre que la pelota acabe en el cuadro correcto.

<Loop clip="serve-in" verdict="ok" caption="Saque desde la derecha al cuadro en diagonal, cayendo más allá de la cocina: saque bueno." />

Las líneas son lo que más confunde. En pickleball, una pelota que toca una línea es buena, y el saque no es una excepción: si cae sobre la línea de fondo, una línea lateral o la línea central, es bueno. La única excepción es la **línea de cocina**. La línea de cocina forma parte de la cocina, así que un saque que cae sobre ella ha caído en la cocina, y eso es falta.

<Compare>
  <Loop clip="serve-baseline" verdict="ok" caption="Sobre la línea de fondo: saque bueno." />
  <Loop clip="serve-kitchen-line" verdict="fault" caption="Sobre la línea de cocina: falta." />
</Compare>

Estos son los botes más habituales y cómo se decide cada uno:

| Dónde cae el saque | Decisión |
|---|---|
| Dentro del cuadro de saque en diagonal | Bueno |
| Sobre la línea de fondo, una línea lateral o la línea central | Bueno |
| Roza la red y cae en el cuadro de saque en diagonal | Bueno, se sigue jugando |
| En la cocina o sobre la línea de cocina | Falta |
| En el cuadro de saque de enfrente, no en diagonal | Falta |
| Fuera de la pista, o no pasa la red | Falta |

<Compare>
  <Loop clip="serve-kitchen" verdict="fault" caption="Demasiado corto, cae en la cocina: falta." />
  <Loop clip="serve-wrong-court" verdict="fault" caption="Saque recto en vez de en diagonal: falta." />
</Compare>

## Saque de volea y saque de bote

Hay dos formas legales de sacar. En el **saque de volea** golpeas la pelota en el aire, sin dejarla botar. En el **saque de bote** dejas que la pelota bote primero y luego la golpeas. Las dos están permitidas en un partido, y puedes elegir cualquiera de ellas en cada saque.

El saque de volea tiene más reglas. En el momento de golpear la pelota, tienen que cumplirse estas tres cosas a la vez:

- La pala (o paleta) se mueve claramente en un arco hacia arriba
- La parte más alta de la cabeza de la pala claramente no supera la altura de la muñeca
- Golpeas la pelota claramente por debajo de la cintura

Las reglas de 2026 añadieron la palabra «claramente» a las tres, y las de 2027 la mantienen. Tu gesto tiene que verse legal a simple vista. Un saque que queda en la zona gris, uno que parece estar convirtiéndose en un golpe lateral, tiene más probabilidades de que lo canten falta en un partido con árbitro.

El saque de bote es mucho más sencillo. Suelta la pelota y deja que caiga sola, sin lanzarla hacia abajo ni hacia arriba, y golpéala después de que bote. Las reglas de dirección del golpe y de altura de contacto de arriba no se aplican, y por eso a muchos principiantes el saque de bote les resulta más fácil de aprender.

Con cualquiera de los dos saques, no puedes darle efecto a la pelota con la mano ni con la pala al soltarla. El efecto que da la pala en el momento del golpe sí está permitido, y las reglas lo dejan por escrito.

## Saques que tocan la red, un saque por turno y cantar el marcador

Antes, un saque que tocaba la red se repetía, pero esa regla desapareció en 2021. Ahora, un saque que roza la red y cae en el cuadro de saque correcto es bueno, y el equipo que resta tiene que jugarlo. Solo es falta si cae en el sitio equivocado o no pasa la red. Ojo: esto vale para la red. Un saque que golpea el poste de la red es falta.

Cada vez que te toca sacar, tienes un solo intento. No hay segundo saque como en el tenis. Antes de sacar, canta el marcador y saca en los 10 segundos siguientes.

Desde el 1 de enero de 2027 hay aquí dos pequeños cambios. El primero: si alguien **saca sin cantar el marcador** y se para el juego antes de que se golpee el resto, se canta el marcador y se repite el saque. Si se para cuando el resto ya se ha golpeado, comete falta quien lo paró. Y si nadie lo para, el resultado del punto vale. El segundo: si alguien **tarda más de 10 segundos en sacar** en un partido con árbitro, la primera vez recibe un aviso verbal, ya no se le canta falta directamente.

Una falta de saque no le cuesta un punto al equipo que saca: el saque pasa a tu compañero o al otro equipo, como se explica en detalle en [cómo se cuentan los puntos](/learn/scoring).

## Errores de saque típicos de principiante

### Pisar la línea de fondo

Muchos jugadores dan un paso adelante sin darse cuenta al sacar, y la punta del pie acaba sobre la línea de fondo. Prueba a empezar un poco más atrás para que tu peso tenga espacio para ir hacia delante.

### Sacar corto, a la cocina o sobre la línea de cocina

Al principio da miedo mandarla fuera, así que se saca flojo y la pelota cae en la cocina. Es mejor un saque profundo que caiga cerca de la línea de fondo. Al rival le cuesta más devolverlo con un golpe fuerte, y te mantiene bien lejos de la línea de cocina.

### Lanzarte hacia delante después de sacar

El resto tiene que botar antes de que puedas golpearlo, así que quédate cerca de la línea de fondo después de sacar y sube solo después del tercer golpe. Es la [regla del doble bote](/learn/two-bounce-rule).

<Open3D demo="kitchenLine" clip="serve-kitchen-line" title="Decide tú" text="En la pista 3D, cambia entre un saque bueno, la línea de fondo, la línea de cocina, el cuadro equivocado, fuera y la red, y pausa en el momento en que bota la pelota." />
`,
  faq: [
    {
      q: "¿Se repite el saque si toca la red en pickleball?",
      a: "No. La repetición del saque que toca la red se eliminó en 2021. Un saque que roza la red y cae en el cuadro de saque en diagonal es bueno y se sigue jugando. Solo es falta si cae en el sitio equivocado o no pasa la red.",
    },
    {
      q: "¿Es bueno un saque que cae sobre la línea en pickleball?",
      a: "Sí, un saque que cae sobre la línea de fondo, una línea lateral o la línea central es bueno. Un saque que cae sobre la línea de cocina es falta, porque la línea de cocina es parte de la cocina y el saque tiene que pasarla.",
    },
    {
      q: "¿Se puede sacar por arriba en pickleball?",
      a: "No. El saque de volea tiene que hacerse con un arco hacia arriba, sin que la cabeza de la pala supere la muñeca y golpeando por debajo de la cintura. El saque de bote, en el que dejas botar la pelota antes de golpearla, no tiene límites de dirección del golpe ni de altura de contacto.",
    },
    {
      q: "¿Cuántos saques tienes en pickleball?",
      a: "Uno por turno, sin segundo saque. Una falta de saque no te hace perder un punto: el saque pasa a tu compañero o al otro equipo. El equipo que saca primero en cada partido solo tiene un sacador en ese primer turno.",
    },
    {
      q: "¿Se le puede dar efecto al saque en pickleball?",
      a: "Al soltar la pelota, no: no puedes darle efecto con la mano ni con la pala al dejarla caer. Pero la pala sí puede darle efecto en el momento del golpe, y las reglas lo dicen de forma explícita.",
    },
  ],
};
