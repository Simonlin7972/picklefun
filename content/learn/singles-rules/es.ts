import type { ArticleText } from "@/lib/learn";

/** "Reglas de individuales en pickleball", the Spanish edition, rewritten from zh.ts. MDX: no backticks, dollar-brace or curly braces. */
export const SINGLES_RULES_ES: ArticleText = {
  title: "Reglas de individuales en pickleball: saque y puntuación",
  description:
    "Cómo se juega al pickleball individual: misma pista que en dobles, marcador de dos números y saque desde la derecha o la izquierda según tus puntos. Con 3D.",
  body: `
Las reglas del pickleball individual son casi las mismas que las de dobles. La pista (o cancha) mide lo mismo, se saca igual, y la regla del doble bote y la cocina (zona de no volea) también se aplican. Solo cambian tres cosas: **se cantan dos números**, **si pierdes el punto saca el rival** y **tu propia puntuación decide desde qué lado sacas**.

Es fácil de recordar: con puntuación **par sacas desde la derecha y con impar, desde la izquierda**. Si ya sabes jugar dobles, con el ejemplo de más abajo tendrás suficiente para salir a jugar.

<Open3D title="Mira el saque de individuales en la pista 3D" text="Cambia entre sacar desde la derecha y desde la izquierda, y mira en qué cuadro tiene que caer la pelota." />

## Individuales y dobles: en qué se diferencian

| Tema | Individuales | Dobles |
|---|---|---|
| Tamaño de la pista | 6,10 × 13,41 m (20 × 44 pies) | El mismo |
| Marcador | Dos números, por ejemplo «4-2» | Tres números, por ejemplo «4-2-1» |
| Marcador inicial | 0-0 | 0-0-2 |
| Sacadores | Uno por turno. Si pierde el punto, cambio de saque | El saque cambia cuando los dos han perdido un punto |
| Desde qué lado se saca | Según tu puntuación: par a la derecha, impar a la izquierda | Al sumar, los compañeros se cambian de lado y sigue sacando la misma persona |
| Cómo se gana | A 11 puntos, con 2 de ventaja | Igual |

En pickleball la pista de individuales no es más estrecha, al contrario que en tenis o en bádminton. Una sola persona cubre lo mismo que dos, y por eso los individuales cansan más. Todos los detalles están en [medidas de la pista](/learn/court-dimensions).

## Desde qué lado se saca: par a la derecha, impar a la izquierda

En individuales cuenta **la puntuación de quien saca**. Con 0, 2, 4 y demás pares, saca desde la derecha. Con 1, 3, 5 y demás impares, desde la izquierda. La pelota tiene que ir igualmente al cuadro en diagonal y pasar la cocina.

<Compare>
  <Loop clip="serve-in" verdict="ok" caption="Tu puntuación es par: sacas desde la derecha, en diagonal." />
  <Loop clip="serve-in-left" verdict="ok" caption="Tu puntuación es impar: sacas desde la izquierda, en diagonal." />
</Compare>

### Dónde se coloca quien resta

Quien resta no tiene que mirar su propia puntuación: basta con ponerse en diagonal al sacador. Si el saque viene desde la derecha del sacador, te colocas en tu derecha. Si viene desde su izquierda, en tu izquierda.

## Cómo se cuentan los puntos en individuales

Lo más habitual es la puntuación de saque (side-out): **solo suma quien saca**. Si el sacador gana, se anota 1 punto, cambia de lado y sigue sacando. Si pierde, no se le resta nada, pero el saque pasa directamente al rival, porque no hay sacador 2.

Al cantar el marcador, primero va la puntuación de quien saca y después la del rival. Así sería el comienzo de un partido entre Ana y Carlos:

| Marcador cantado | Quién saca y desde dónde | Qué pasa | Siguiente saque |
|---|---|---|---|
| 0-0 | Ana, derecha | Gana Ana, suma 1 | Ana canta 1-0 y saca desde la izquierda |
| 1-0 | Ana, izquierda | Pierde Ana, cambio de saque | Carlos canta 0-1 y saca desde la derecha |
| 0-1 | Carlos, derecha | Gana Carlos, suma 1 | Carlos canta 1-1 y saca desde la izquierda |
| 1-1 | Carlos, izquierda | Pierde Carlos, cambio de saque | Ana canta 1-1 y saca desde la izquierda |

La última fila es la que más confunde. Cuando Ana recupera el saque tiene 1 punto, que es impar, así que saca desde la izquierda. No se vuelve a empezar por la derecha en cada cambio de saque.

Algunas competiciones de individuales usan la [puntuación por punto](/learn/rally-scoring), en la que se suma en todos los peloteos. La norma de par a la derecha e impar a la izquierda es la misma.

## Reglas que también se cumplen en individuales

### La regla del doble bote

Hay que dejar botar el saque antes de devolverlo, y también hay que dejar botar el resto. Después de un bote en cada lado, ya se puede volear. Es exactamente igual que en dobles, y lo tienes explicado en [la regla del doble bote](/learn/two-bounce-rule).

### La cocina

Al volear no puedes pisar la cocina ni la línea de cocina. Solo cuando la pelota ya ha botado puedes entrar a golpearla. Los casos concretos están en [la cocina en pickleball](/learn/kitchen-rule).

## Consejos para tu primer partido de individuales

### Saca y resta profundo

En individuales queda mucho espacio libre. Si mandas la pelota cerca de la línea de fondo, el rival tiene que correr más y tú ganas tiempo para prepararte. Por eso, antes que pegar fuerte, quizá te convenga practicar golpes profundos.

### Vuelve al centro después de cada golpe

Es muy fácil golpear y quedarse mirando la pelota, con la otra mitad de la pista vacía. Acostúmbrate a volver hacia el centro y, desde ahí, fíjate en adónde va a jugar el rival.

### Después de restar, puedes subir

Una vez que has devuelto el saque, la regla del doble bote ya no te limita. Si el resto ha sido profundo, aprovecha para subir hasta quedarte detrás de la línea de cocina. Quien saca, en cambio, todavía tiene que esperar el bote, así que le conviene quedarse cerca de la línea de fondo.

Si no quieres llevar de cabeza los puntos y las posiciones, usa el [marcador de PickleFun](/score). Elige individuales al empezar, toca quién ha ganado cada punto y te dirá qué marcador cantar y desde qué lado se saca.

<Open3D chapter="bounce" demo="legal" clip="two-bounce-legal" title="Mira cómo empieza un punto" text="En la pista 3D, el saque y el resto botan una vez cada uno, y la volea solo llega después del tercer golpe. Puedes pausar y ver a cámara lenta." />
`,
  faq: [
    {
      q: "¿La pista de individuales es más pequeña en pickleball?",
      a: "No. En individuales y en dobles se usa la misma pista, de 13,41 × 6,10 m (44 × 20 pies). No hay líneas laterales aparte para individuales, como sí las hay en tenis o en bádminton.",
    },
    {
      q: "¿Cómo se canta el marcador en pickleball individual?",
      a: "Con dos números: primero los puntos de quien saca y después los del rival. Se empieza en 0-0 y no existe el tercer número de los dobles.",
    },
    {
      q: "¿Desde qué lado se saca en individuales?",
      a: "Depende de la puntuación de quien saca. Si es par (0, 2, 4), desde la derecha. Si es impar (1, 3, 5), desde la izquierda. Quien resta se coloca en diagonal.",
    },
    {
      q: "¿Qué pasa si fallas el saque en individuales?",
      a: "No pierdes puntos, pero el saque pasa directamente al rival, porque en individuales no hay sacador 2.",
    },
    {
      q: "¿En individuales también se aplica la regla del doble bote?",
      a: "Sí. El saque y el resto tienen que botar antes de golpearlos, y solo después de un bote en cada lado se puede volear, igual que en dobles.",
    },
  ],
};
