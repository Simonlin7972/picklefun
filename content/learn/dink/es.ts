import type { ArticleText } from "@/lib/learn";

/** "El dink en pickleball", the Spanish edition, rewritten from zh.ts. MDX: no backticks, dollar-brace or curly braces. */
export const DINK_ES: ArticleText = {
  title: "El dink en pickleball: qué es, cómo se hace y cómo practicar",
  description:
    "El dink es un golpe suave desde la línea de cocina que cae en la cocina rival y no se puede rematar. Colocación, gesto, errores típicos y ejercicios, con 3D.",
  body: `
El **dink** es el golpe corto del pickleball junto a la red. Desde cerca de la línea de cocina, pasas la pelota **con suavidad por encima de la red para que caiga en la cocina rival** (la zona de no volea). Como llega baja y lenta, y el rival no puede volear dentro de la cocina, tiene que dejarla botar y golpear hacia arriba. No puede rematarla.

La primera vez que ves un partido extraña un poco: ¿por qué hay cuatro personas en la red pasándose la pelota con tanta delicadeza, en vez de pegarle fuerte? En realidad están esperando. Al primero que la levante de más, el rival lo ataca. El dink parece un golpe tranquilo, pero suele ser el momento más tenso del partido.

<Open3D title="Mira el gesto del dink en la pista 3D" text="La cámara sigue al jugador desde atrás. Ponlo a cámara lenta y fíjate en la cara de la pala, el brazo y el recorrido de la pelota." />

## Para qué sirve el dink

Sin [cocina](/learn/kitchen-rule), en la red bastaría con pegar fuerte hacia abajo. Pero en pickleball hay que estar a más de 2,13 m de la red para volear, así que una pelota que pasa baja no le deja al rival ángulo para golpear hacia abajo.

Y cuando los cuatro están ya en la línea de cocina, pegar fuerte es incluso peligroso. Hay tan poca distancia que al rival le basta con poner la pala delante para que la pelota vuelva a toda velocidad. Por eso se intercambian dinks hasta que a alguien se le queda una pelota un poco alta, y entonces sí, a por ella.

<Loop clip="dink-rally" verdict="ok" caption="Los dos equipos están en la línea de cocina y la pelota pasa suave de una cocina a otra. Quien la levante primero sale perdiendo." />

## Cómo se hace un dink

### Colocación: detrás de la línea de cocina y con el peso bajo

Pon los dos pies un poco por detrás de la línea de cocina, flexiona las rodillas y lleva la pala (o paleta) por delante del cuerpo. Mucha gente dobla la espalda en vez de las rodillas. Así los ojos quedan más lejos de la pelota y es más fácil irse hacia delante y pisar la línea.

### El golpe: empuja con el hombro, muñeca firme

Abre un poco la cara de la pala y acompaña la pelota suavemente de abajo arriba. Se parece más a empujar que a pegar. Mantén la muñeca lo más firme posible, mueve el brazo desde el hombro y golpea por delante del cuerpo. Al terminar no hace falta subir mucho la pala.

<Loop clip="stroke-dink" caption="Suave, de abajo arriba y con la muñeca firme. En cuanto pasa la red, la pelota empieza a caer." />

### Adónde va: que caiga nada más pasar la red

Lo ideal es que el punto más alto de la pelota quede en tu lado. Así ya va bajando cuando pasa la red y cae en la cocina rival. Para empezar, apunta a unos 30 cm por encima de la red y ve bajando cuando tengas el toque controlado. Si desde el primer día intentas pasarla rozando la red, muchas se quedarán en ella.

## Cruzado o paralelo

| Dirección | Ventaja | En qué fijarse |
|---|---|---|
| Cruzado | Más distancia y la red más baja en el centro: más margen de error | El rival también tiene más ángulo para abrirte la pista (o cancha) |
| Paralelo | Permite cambiar de dirección de repente | Hay menos distancia, y si te pasas de fuerza se queda alta |
| Al centro | Los dos rivales dudan de quién va a por ella | Si se queda alta, pueden atacarla los dos |

Si estás empezando, prueba primero con el cruzado. Te saldrán bien muchos más.

## Los errores más típicos al empezar

### Dejar la pelota demasiado alta

Si pasa alta, el rival puede golpearla en el aire y hacia abajo. Seguramente sea la forma más común de perder un intercambio de dinks. Antes de buscar golpes complicados, consigue que todos vayan bajos.

### Atacar antes de tiempo

El rival te deja una pelota baja y aun así intentas pegarle fuerte. Resultado: a la red o fuera. Usa una regla sencilla. Si la pelota está por debajo de la altura de la red, sigue con el dink. Si está por encima, ya puedes pensar en atacar.

### No volver atrás después de una pelota corta

Muchos dinks te obligan a entrar en la cocina, y es totalmente legal. Pero en cuanto golpees, vuelve detrás de la línea. Si te quedas dentro y la siguiente te llega directa, no podrás volearla.

<Compare>
  <Loop clip="kitchen-bounced" verdict="ok" caption="La pelota ya ha botado, así que puede entrar en la cocina a golpearla." />
  <Loop clip="kitchen-inside" verdict="fault" caption="Sigue dentro de la cocina y golpea una pelota que no ha botado: falta." />
</Compare>

## Cómo practicar el dink

- **Una persona**: pega una cinta en la pared a unos 86 cm de altura, como si fuera la red. Colócate a 2 m y mándala con suavidad justo por encima de la cinta.
- **Dos personas**: cada una en su línea de cocina, jugando solo cruzado. Cuenta cuántos dinks seguidos salen, con 20 como primer objetivo.
- **Cuatro personas**: un partido a 7 puntos usando solo las cocinas. Todo lo que caiga más allá es fuera. Así se aprende muy rápido a controlar la fuerza.

Cuando domines el dink, lo siguiente es dejar la pelota en la cocina desde el fondo: el [tercer golpe de dejada](/learn/third-shot-drop). El gesto se parece mucho, solo que hay más distancia.

<Open3D chapter="cases" demo="dink" clip="dink-rally" title="Mira un intercambio de dinks" text="Pon la pista 3D de lado, a cámara lenta si quieres, y fíjate en la altura a la que pasa la pelota y en dónde se colocan los jugadores." />
`,
  faq: [
    {
      q: "¿Qué es un dink en pickleball?",
      a: "Es un golpe suave junto a la red. Se juega desde cerca de la línea de cocina, pasa por encima de la red y cae en la cocina rival, para que el otro equipo no pueda rematar.",
    },
    {
      q: "¿Se puede volear un dink?",
      a: "Sí, siempre que tus pies no toquen la cocina ni la línea de cocina. Pero si la pelota viene muy baja, suele ser más seguro dejarla botar.",
    },
    {
      q: "¿Qué diferencia hay entre un dink y un drop?",
      a: "Los dos caen en la cocina rival. El dink se juega cerca de la línea de cocina y el drop, desde media pista o cerca de la línea de fondo, así que la pelota recorre más distancia.",
    },
    {
      q: "¿Puedo pisar la cocina para jugar un dink?",
      a: "Sí, cuando la pelota ya ha botado. Mientras no volees desde dentro, no es falta. Después de golpear, acuérdate de volver detrás de la línea de cocina.",
    },
    {
      q: "¿Cuándo conviene dejar los dinks y atacar?",
      a: "Cuando la pelota del rival queda por encima de la red y tú tienes buen equilibrio. Si está por debajo de la altura de la red, es más seguro seguir con el dink.",
    },
  ],
};
