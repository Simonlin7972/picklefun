import type { ArticleText } from "@/lib/learn";

/**
 * "La cocina en pickleball (zona de no volea)", the Spanish edition. Rewritten for Spanish
 * readers from the zh original (zh.ts) and the en edition, not translated line by line;
 * same facts, same clips. MDX: no backticks, dollar-brace or curly braces in it.
 */
export const KITCHEN_RULE_ES: ArticleText = {
  title: "Cocina en pickleball (zona de no volea): entra, pero no volees",
  description:
    "La cocina en pickleball, o zona de no volea, mide 2,13 m: puedes entrar cuando quieras, pero no volear. Faltas de línea e inercia en animaciones 3D.",
  body: `
La regla de la **cocina en pickleball (zona de no volea)** es sencilla: puedes estar en la cocina siempre que quieras, lo único que no puedes hacer es **volear** mientras la tocas. La cocina, cuyo nombre oficial es **zona de no volea** (non-volley zone, NVZ), es la zona de 2,13 m (7 pies) de fondo a cada lado de la red, y la línea de cocina forma parte de ella.

Así que la cocina no es zona prohibida. Cuando la pelota ya ha botado, puedes entrar y jugarla. Lo único que prohíbe la regla es golpear la pelota en el aire mientras estás ahí dentro. Si vienes del pádel o del tenis, donde volear pegado a la red es lo normal, este es el gran cambio de chip.

<Open3D title="Mira dónde están los pies en la pista 3D" text="Cambia entre una volea desde detrás de la línea, una volea dentro de la cocina, la inercia que te mete dentro y entrar después del bote. Gira la pista para comprobar tú mismo los pies." />

## Dónde está la cocina y cuánto mide

La cocina ocupa los 2,13 m que van desde la red hacia atrás y todo el ancho de la pista (o cancha), 6,10 m. Hay una a cada lado de la red.

La línea que la delimita es la **línea de cocina**, y esa línea es parte de la cocina. Pisar la línea es lo mismo que estar dentro.

## Qué cuenta como falta de cocina

Esta es la regla completa de un vistazo:

| Situación | Decisión |
|---|---|
| Volea con los dos pies detrás de la línea de cocina | Legal |
| Volea con la pala por encima de la cocina | Legal |
| Volea con un pie dentro de la cocina o sobre la línea | Falta |
| Volea y después la inercia te mete en la cocina | Falta |
| Entrar en la cocina después del bote y golpear la pelota | Legal |

### Volear con un pie dentro de la cocina

Si cualquier parte de ti toca la cocina o la línea de cocina en el momento de volear, es falta. Y no solo cuentan los pies: también cuenta todo lo que llevas puesto o en la mano. Si tu pala (o paleta) toca el suelo de la cocina, o se te cae la gorra dentro, también es falta.

<Compare>
  <Loop clip="kitchen-behind" verdict="ok" caption="Los dos pies detrás de la línea de cocina. Que la pala pase por encima de la cocina no importa." />
  <Loop clip="kitchen-inside" verdict="fault" caption="Un pie dentro de la cocina al volear. Se pierde el punto." />
</Compare>

Lo que mira la regla es **si tú, o algo que llevas, toca el suelo de la cocina**, no dónde están la pala o la pelota. Quedarte detrás de la línea y estirar la pala por encima de la cocina para volear es totalmente legal.

### La inercia te mete en la cocina después de volear

Esta es la que más se olvida. Tenías los pies detrás de la línea al volear, pero no pudiste frenar y después pisaste la cocina o la línea. Sigue siendo falta, aunque la pelota ya haya botado y el punto haya terminado.

<Loop clip="kitchen-momentum" verdict="fault" caption="Pies detrás de la línea al volear, pero la inercia lleva al jugador a la cocina. Sigue siendo falta." />

Según las reglas, una volea no termina hasta que te detienes y recuperas el equilibrio. Cualquier contacto con la cocina antes de ese momento cuenta. Eso incluye a tu compañero: si al volear chocas con él y él está dentro de la cocina, también es falta.

### Volear justo después de salir

Imagina que has entrado en la cocina a por una pelota corta. Antes de volver a volear, **los dos pies tienen que estar otra vez fuera de la línea de cocina**. Sacar un pie y volear igualmente sigue contando como volear desde la cocina.

## Cuándo puedes entrar en la cocina

Siempre que no estés voleando, puedes estar en la cocina. El caso más habitual es una pelota corta que cae junto a la red: la dejas botar, entras, la devuelves y vuelves detrás de la línea. Es totalmente legal.

<Loop clip="kitchen-bounced" verdict="ok" caption="La pelota bota primero y luego el jugador entra en la cocina a golpearla. Legal." />

Tampoco hay límite de tiempo para quedarte en la cocina. La pega es que, mientras estás dentro, no puedes golpear ninguna pelota que aún no haya botado. Por eso la mayoría de jugadores, después de jugar una pelota corta en la red, vuelve detrás de la línea y espera ahí el siguiente golpe.

Las reglas de 2027 añaden además una norma con bastante gracia: mientras estás en la cocina, no puedes soplarle a una pelota en juego ni abanicarla con la pala o la gorra para que el aire la desvíe. Es falta aunque no lo consigas. Las demás novedades están en [cambios en las reglas de 2027](/learn/rule-changes).

## Por qué el pickleball tiene cocina

Sin cocina, todo el mundo se pegaría a la red y remataría cada pelota que pasara. Los partidos se decidirían por quién tiene los brazos más largos y los reflejos más rápidos.

Con la cocina, quien quiera volear tiene que quedarse a 2,13 m de la red. Si mantienes la pelota baja y suave, el rival no puede atacarla de inmediato. Por eso en el pickleball hay tantos intercambios suaves en la red, los llamados [dinks](/learn/dink) (dejadas cortas).

## Consejos para no meterte en líos

### Colócate justo detrás de la línea de cocina

Cuando estés en la red esperando para volear, deja las puntas de los pies un poco por detrás de la línea de cocina. Ese pequeño margen te da espacio para frenar, y así es más difícil que al inclinarte hacia delante acabes pisando la línea.

### Frena antes de moverte después de una volea

Después de una volea, recupera primero el equilibrio y luego muévete hacia un lado o hacia atrás. No sigas el golpe hacia delante. Solo con eso evitarás la mayoría de faltas por inercia.

### Los dos primeros golpes no se pueden volear de todos modos

La volea tiene una regla de tiempo además de la de posición. El saque y el resto tienen que botar antes de devolverlos, así que el resto y el tercer golpe nunca pueden ser voleas. Lo tienes en detalle en [la regla del doble bote](/learn/two-bounce-rule).

<Open3D demo="momentum" clip="kitchen-momentum" title="Te toca: mira los pies" text="Pausa la pista 3D en el momento de la volea y míralo de lado para ver si un pie toca la línea de cocina." />
`,
  faq: [
    {
      q: "¿Cuánto mide la cocina en pickleball?",
      a: "La cocina, o zona de no volea, tiene 2,13 m (7 pies) de fondo a cada lado de la red y ocupa todo el ancho de la pista, 6,10 m. La línea de cocina forma parte de la cocina.",
    },
    {
      q: "¿Se puede entrar en la cocina en pickleball?",
      a: "Sí. Puedes entrar en la cocina siempre que no estés voleando, por ejemplo para golpear una pelota después de que bote. Lo único que prohíbe la regla es volear mientras tocas la cocina.",
    },
    {
      q: "¿Se puede volear con un pie sobre la línea de cocina?",
      a: "No. La línea de cocina es parte de la cocina, así que volear con un pie sobre la línea es falta, igual que volear con un pie dentro de la cocina.",
    },
    {
      q: "¿Es falta entrar en la cocina por la inercia si el punto ya ha terminado?",
      a: "Sí. Una volea no termina hasta que te detienes y recuperas el equilibrio. Si antes de eso la inercia de la volea te lleva a la cocina o a la línea de cocina, es falta, aunque la pelota ya haya botado y el punto haya terminado.",
    },
    {
      q: "¿Puede la pala pasar por encima de la cocina al volear?",
      a: "Sí. La regla se fija en si tú, o algo que llevas puesto o en la mano, toca el suelo de la cocina. Mientras tus pies no toquen la cocina ni la línea de cocina, volear con la pala por encima de la cocina es legal.",
    },
  ],
};
