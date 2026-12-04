/* Apuntes de los 12 apartados de ProAMP. Contenido original; cada `codigo` se ha ejecutado con el JDK y da exactamente su `salida`.
   Formato: { titulo, unidad, resumen: [puntos], secciones: [{ titulo, texto (HTML), codigo?, salida? }], errores: [{ error, porque, arreglo }], chuleta: [líneas] } */
(function () {
'use strict';
const R = String.raw;
window.PROAMP_APUNTES = {

antes: {
  titulo: 'Antes de programar', unidad: 1,
  resumen: [
    'Un algoritmo es una lista ordenada y finita de pasos que resuelve un problema.',
    'El pseudocódigo describe esos pasos con frases cortas, sin las reglas de un lenguaje concreto.',
    'El diagrama de flujo los dibuja con figuras: óvalo, rectángulo, rombo y paralelogramo.',
    'Todo programa se construye con tres estructuras: secuencia, selección y repetición.',
  ],
  secciones: [
    { titulo: 'Qué es un algoritmo y para qué sirve',
      texto: `<p>Antes de escribir una sola línea de código hay que saber qué se quiere conseguir y en qué pasos. Pasa lo mismo que con una receta de cocina o con las instrucciones para superar un nivel de un videojuego: si los pasos están en desorden o falta alguno, el resultado falla.</p>
<p>Un <strong>algoritmo</strong> es una secuencia ordenada y finita de pasos que, a partir de unos datos de entrada, produce un resultado. Para que sea válido debe cumplir tres condiciones: ser <em>preciso</em> (cada paso se entiende de una sola manera), ser <em>finito</em> (termina en algún momento) y tener <em>entrada y salida</em> definidas.</p>
<p>Resolver un problema con el ordenador sigue siempre el mismo camino: primero se analiza el problema (qué datos hay y qué se pide), después se diseña el algoritmo y, por último, se traduce a un lenguaje de programación, se ejecuta y se comprueba que da el resultado esperado.</p>` },
    { titulo: 'Pseudocódigo',
      texto: `<p>El <strong>pseudocódigo</strong> sirve para pensar el algoritmo sin preocuparse todavía de la sintaxis de Java. Se escribe en español, con verbos como <em>leer</em>, <em>calcular</em>, <em>mostrar</em>, y con sangrías para indicar qué queda dentro de qué.</p>
<p>Ejemplo: decidir si un alumno aprueba a partir de las notas de dos exámenes.</p>
<pre class="pseudo">INICIO
  leer nota1, nota2
  media = (nota1 + nota2) / 2
  SI media &gt;= 5 ENTONCES
    mostrar "Aprobado"
  SI NO
    mostrar "Suspenso"
  FIN SI
FIN</pre>
<p>No hay una forma oficial de escribirlo. Lo importante es que cualquier persona pueda seguir los pasos sin dudar y que luego se pueda pasar a código línea por línea.</p>` },
    { titulo: 'Diagramas de flujo',
      texto: `<p>Un <strong>diagrama de flujo</strong> representa el mismo algoritmo con dibujos unidos por flechas. Permite ver de un vistazo por dónde puede ir la ejecución, sobre todo cuando hay decisiones o repeticiones.</p>
<ul>
<li><strong>Óvalo:</strong> inicio y fin del algoritmo.</li>
<li><strong>Rectángulo:</strong> un proceso, por ejemplo un cálculo o una asignación.</li>
<li><strong>Paralelogramo:</strong> entrada o salida de datos (leer del teclado, mostrar por pantalla).</li>
<li><strong>Rombo:</strong> una decisión con una pregunta de respuesta sí o no. Tiene dos salidas.</li>
<li><strong>Flechas:</strong> indican el orden en que se recorre el diagrama.</li>
</ul>
<p>Para hacer un buen diagrama, empieza siempre en un único óvalo de inicio, que cada rombo tenga sus dos salidas rotuladas y que todos los caminos acaben en el óvalo de fin.</p>` },
    { titulo: 'El teorema de la programación estructurada',
      texto: `<p>En los primeros lenguajes se usaba la instrucción <code>goto</code>, que salta a otra línea del programa. Con muchos saltos, el programa se convertía en un laberinto casi imposible de entender y de corregir. En 1966 Corrado Böhm y Giuseppe Jacopini demostraron que esos saltos no hacen falta, y Edsger Dijkstra defendió poco después que había que eliminarlos.</p>
<p>El <strong>teorema de la programación estructurada</strong> afirma que cualquier programa se puede escribir usando solo tres estructuras:</p>
<ul>
<li><strong>Secuencia:</strong> las instrucciones se ejecutan una detrás de otra.</li>
<li><strong>Selección:</strong> se ejecuta una parte u otra según se cumpla una condición (<code>if</code>, <code>switch</code>).</li>
<li><strong>Repetición:</strong> un bloque se repite mientras se cumpla una condición (<code>while</code>, <code>do-while</code>, <code>for</code>).</li>
</ul>
<p>Todo lo que verás en la asignatura son combinaciones de estas tres estructuras, y el siguiente programa las contiene las tres:</p>`,
      codigo: R`public class Estructuras {
    public static void main(String[] args) {
        int nota = 7;                        // secuencia
        System.out.println("Nota: " + nota);
        if (nota >= 5) {                     // selección
            System.out.println("Aprobado");
        } else {
            System.out.println("Suspenso");
        }
        for (int i = 1; i <= 3; i++) {       // repetición
            System.out.println("Intento " + i);
        }
    }
}`,
      salida: R`Nota: 7
Aprobado
Intento 1
Intento 2
Intento 3` },
  ],
  errores: [
    { error: 'Empezar a escribir código sin haber pensado los pasos', porque: 'Al no tener claro qué datos entran y qué debe salir, se mezclan ideas y el programa cambia de rumbo a cada línea.', arreglo: 'Escribe antes el pseudocódigo o dibuja el diagrama y revísalo con un ejemplo concreto.' },
    { error: 'Un algoritmo que nunca termina', porque: 'Falta el paso que cambia la condición, por ejemplo no actualizar un contador en una repetición.', arreglo: 'Comprueba que dentro de cada repetición hay algo que acerca la condición a ser falsa.' },
    { error: 'Pasos ambiguos como «arreglar los datos»', porque: 'Un algoritmo tiene que ser preciso: el ordenador no interpreta intenciones.', arreglo: 'Divide el paso en acciones concretas que se puedan traducir a código.' },
    { error: 'Rombos con una sola salida en el diagrama', porque: 'Una decisión siempre tiene dos caminos, el sí y el no.', arreglo: 'Rotula las dos salidas y asegúrate de que ambas llegan al fin.' },
  ],
  chuleta: [
    'Algoritmo: pasos ordenados, precisos y finitos con entrada y salida.',
    'Fases: análisis, diseño del algoritmo, codificación y prueba.',
    'Óvalo = inicio/fin · rectángulo = proceso · paralelogramo = entrada/salida · rombo = decisión.',
    'Tres estructuras: secuencia, selección (if, switch) y repetición (while, do-while, for).',
    'goto no es necesario: el teorema de Böhm y Jacopini (1966) lo demuestra.',
  ],
},

'primer-programa': {
  titulo: 'Tu primer programa', unidad: 1,
  resumen: [
    'Todo el código de Java vive dentro de una clase; el programa arranca en el método main.',
    'javac compila el archivo .java y genera un .class; java lo ejecuta en la máquina virtual (JVM).',
    'Un .jar es un paquete con varios .class para distribuir un programa.',
    'El nombre de la clase y el del archivo .java deben coincidir.',
  ],
  secciones: [
    { titulo: 'La estructura mínima de un programa',
      texto: `<p>Un programa es una lista de instrucciones que el ordenador sigue en orden. En Java esas instrucciones se escriben dentro de un método llamado <code>main</code>, y este va dentro de una <strong>clase</strong>. Es el mismo orden que en un videojuego: hay un punto de inicio fijo desde el que arranca todo lo demás.</p>
<p>Las piezas son: la clase (<code>public class Hola</code>), el método de entrada (<code>public static void main(String[] args)</code>) y las instrucciones dentro de las llaves. Cada instrucción termina en punto y coma. Las llaves <code>{ }</code> delimitan los bloques y los comentarios (<code>//</code> para una línea, <code>/* */</code> para varias) no se ejecutan.</p>`,
      codigo: R`public class Hola {
    public static void main(String[] args) {
        // Muestra texto por pantalla
        System.out.println("Hola, mundo");
        System.out.print("Nivel ");
        System.out.println(1);
    }
}`,
      salida: R`Hola, mundo
Nivel 1` },
    { titulo: 'println y print',
      texto: `<p><code>System.out.println(...)</code> escribe lo que se le da y pasa a la línea siguiente. <code>System.out.print(...)</code> escribe sin saltar de línea, así que lo siguiente continúa en la misma. El texto va entre comillas dobles y se puede unir con otros valores usando <code>+</code>.</p>`,
      codigo: R`public class Marcador {
    public static void main(String[] args) {
        System.out.println("Local " + 3 + " - " + 1 + " Visitante");
        System.out.print("Mañana ");
        System.out.print("hay ");
        System.out.println("partido");
    }
}`,
      salida: R`Local 3 - 1 Visitante
Mañana hay partido` },
    { titulo: 'Compilar y ejecutar desde la consola',
      texto: `<p>El ordenador no entiende el código fuente que escribes. Hay que traducirlo, y Java lo hace en dos pasos. Con el archivo <code>Hola.java</code> guardado en una carpeta:</p>
<pre>javac Hola.java      (compila: crea Hola.class)
java Hola            (ejecuta el programa)</pre>
<p><code>javac</code> es el <strong>compilador</strong>: revisa el código y, si no hay errores de sintaxis, genera un archivo <code>.class</code> con <strong>bytecode</strong>, un código intermedio que no depende del sistema operativo. <code>java</code> arranca la <strong>máquina virtual de Java (JVM)</strong>, que lee el bytecode y lo ejecuta en tu ordenador. Por eso se dice que Java es portable: el mismo <code>.class</code> funciona en Windows, Linux o macOS si hay una JVM instalada.</p>
<p>Al ejecutar se escribe el nombre de la clase, sin <code>.class</code>. El nombre del archivo fuente debe coincidir con el de la clase pública, con las mismas mayúsculas y minúsculas.</p>` },
    { titulo: 'Archivos .class y .jar, y el JDK',
      texto: `<p>Cada clase compilada produce su propio <code>.class</code>. Cuando un programa tiene muchas clases, se agrupan en un <strong>.jar</strong> (Java ARchive), un único archivo comprimido que se puede distribuir y ejecutar con <code>java -jar programa.jar</code>.</p>
<p>El <strong>JDK</strong> (Java Development Kit) es lo que se instala para programar: incluye <code>javac</code>, <code>java</code>, <code>jar</code> y la JVM. Para solo ejecutar programas basta el JRE, pero en clase se usa el JDK.</p>` },
    { titulo: 'NetBeans',
      texto: `<p>Un <strong>IDE</strong> (entorno de desarrollo) reúne editor, compilador y ejecución en una sola aplicación. En clase se usa NetBeans: se crea un proyecto, se escribe la clase con su <code>main</code> y el botón de ejecutar compila y lanza el programa por ti. Además subraya los errores mientras escribes y ofrece autocompletado.</p>
<p>Aunque el IDE lo haga automáticamente, conviene recordar qué ocurre debajo: se compila a bytecode y la JVM lo ejecuta.</p>` },
  ],
  errores: [
    { error: 'Class Hola is public, should be declared in a file named Hola.java', porque: 'El archivo se llama distinto a la clase pública, o difiere en mayúsculas.', arreglo: 'Renombra el archivo para que coincida exactamente con el nombre de la clase.' },
    { error: "error: ';' expected", porque: 'Falta el punto y coma al final de una instrucción.', arreglo: 'Revisa la línea indicada y la anterior; añade el punto y coma.' },
    { error: 'Escribir system.out.println con minúscula', porque: 'Java distingue mayúsculas de minúsculas: System es una clase, system no existe.', arreglo: 'Escribe System con S mayúscula y main con minúscula.' },
    { error: 'Ejecutar java Hola.java o java Hola.class', porque: 'A java se le da el nombre de la clase, no el del archivo.', arreglo: 'Usa java Hola.' },
    { error: 'Olvidar cerrar una llave o unas comillas', porque: 'Cada { necesita su } y cada " su pareja; si no, el compilador no sabe dónde acaba el bloque o el texto.', arreglo: 'Sangra el código y cuenta las llaves abiertas y cerradas.' },
  ],
  chuleta: [
    'Estructura: public class Nombre { public static void main(String[] args) { … } }',
    'Cada instrucción acaba en ;  ·  Java distingue mayúsculas y minúsculas.',
    'javac Nombre.java crea Nombre.class  ·  java Nombre lo ejecuta.',
    '.class = bytecode  ·  .jar = paquete de clases  ·  JVM = máquina virtual que ejecuta el bytecode.',
    'println salta de línea; print no.',
    'Comentarios: // una línea  ·  /* varias líneas */',
  ],
},

variables: {
  titulo: 'Variables y tipos', unidad: 1,
  resumen: [
    'Una variable es un nombre que guarda un dato en la memoria; tiene un tipo que no cambia.',
    'Tipos primitivos habituales: int, double, char, boolean (y long, byte, short, float).',
    'String guarda texto y no es un tipo primitivo.',
    'final convierte una variable en constante: su valor no se puede cambiar.',
    'Los nombres empiezan por letra, no llevan espacios y no pueden ser palabras reservadas.',
  ],
  secciones: [
    { titulo: 'Para qué sirven las variables',
      texto: `<p>Un videojuego recuerda tus vidas, tu puntuación y el nombre de tu jugador mientras juegas. Un programa hace lo mismo con las <strong>variables</strong>: reservan un trozo de memoria con un nombre para guardar un dato y poder usarlo o modificarlo después.</p>
<p>En Java hay que indicar el <strong>tipo</strong> al declarar la variable, porque el tipo decide qué valores admite y cuánta memoria ocupa. La forma general es <code>tipo nombre = valor;</code>. Se puede declarar sin valor y asignarlo después, pero no se puede usar una variable local antes de darle un valor.</p>`,
      codigo: R`public class Declarar {
    public static void main(String[] args) {
        int vidas = 3;
        double precio = 4.99;
        char nivel = 'A';
        boolean activo = true;
        String jugador = "Ana";
        System.out.println(jugador + " tiene " + vidas + " vidas");
        System.out.println("Nivel " + nivel + ", activo: " + activo);
        System.out.println("Precio: " + precio);
        vidas = vidas - 1;
        System.out.println("Ahora quedan " + vidas);
    }
}`,
      salida: R`Ana tiene 3 vidas
Nivel A, activo: true
Precio: 4.99
Ahora quedan 2` },
    { titulo: 'Tipos primitivos',
      texto: `<p>Los <strong>tipos primitivos</strong> guardan un valor simple directamente. Estos son los que se usan en la asignatura:</p>
<table>
<thead><tr><th>Tipo</th><th>Guarda</th><th>Ejemplo</th><th>Rango o detalle</th></tr></thead>
<tbody>
<tr><td><code>byte</code></td><td>Entero muy pequeño</td><td><code>byte b = 100;</code></td><td>-128 a 127</td></tr>
<tr><td><code>short</code></td><td>Entero pequeño</td><td><code>short s = 3000;</code></td><td>-32 768 a 32 767</td></tr>
<tr><td><code>int</code></td><td>Entero</td><td><code>int n = 25;</code></td><td>unos ±2 147 millones</td></tr>
<tr><td><code>long</code></td><td>Entero grande</td><td><code>long g = 5000000000L;</code></td><td>necesita la L final</td></tr>
<tr><td><code>float</code></td><td>Decimal</td><td><code>float f = 2.5f;</code></td><td>necesita la f final</td></tr>
<tr><td><code>double</code></td><td>Decimal</td><td><code>double d = 2.5;</code></td><td>el decimal por defecto</td></tr>
<tr><td><code>char</code></td><td>Un carácter</td><td><code>char c = 'a';</code></td><td>comillas simples</td></tr>
<tr><td><code>boolean</code></td><td>Verdadero o falso</td><td><code>boolean b = true;</code></td><td>solo true o false</td></tr>
</tbody></table>
<p>Para enteros se usa <code>int</code> y para decimales <code>double</code> salvo que haya un motivo para otra cosa. Un número con decimales sin sufijo es un <code>double</code>, y por eso <code>float f = 2.5;</code> da error: hace falta escribir <code>2.5f</code>.</p>` },
    { titulo: 'String: el texto',
      texto: `<p><code>String</code> guarda una cadena de caracteres, por ejemplo un nombre de usuario o el título de una canción. Se escribe con comillas dobles y empieza con mayúscula porque es una clase, no un tipo primitivo. Un <code>char</code> guarda una sola letra con comillas simples; <code>"a"</code> y <code>'a'</code> no son lo mismo.</p>
<p>Con <code>+</code> se unen textos y valores (concatenación). Si uno de los operandos es un <code>String</code>, el otro se convierte a texto. Las operaciones se evalúan de izquierda a derecha, y eso explica las dos últimas líneas del ejemplo.</p>`,
      codigo: R`public class Cadenas {
    public static void main(String[] args) {
        String artista = "Rosalía";
        int anio = 2022;
        char inicial = artista.charAt(0);
        System.out.println(artista + " - " + anio);
        System.out.println("Inicial: " + inicial);
        System.out.println(1 + 2 + " cuenta");
        System.out.println("cuenta " + 1 + 2);
    }
}`,
      salida: R`Rosalía - 2022
Inicial: R
3 cuenta
cuenta 12` },
    { titulo: 'Constantes con final',
      texto: `<p>Cuando un valor no debe cambiar nunca (el IVA, el número de jugadores de un equipo, la gravedad de un juego), se declara con <code>final</code>. Si más adelante se intenta cambiar, el compilador da error. Por convención, las constantes se escriben en mayúsculas con guiones bajos.</p>`,
      codigo: R`public class Constantes {
    public static void main(String[] args) {
        final double IVA = 0.21;
        final int MAX_JUGADORES = 5;
        double base = 50;
        double total = base + base * IVA;
        System.out.println("Total con IVA: " + total);
        System.out.println("Jugadores por equipo: " + MAX_JUGADORES);
    }
}`,
      salida: R`Total con IVA: 60.5
Jugadores por equipo: 5` },
    { titulo: 'Reglas para los nombres',
      texto: `<p>Los nombres de variables (identificadores) deben cumplir estas reglas: empezar por una letra, un guion bajo o el símbolo <code>$</code>; contener solo letras, números y guiones bajos; no llevar espacios; y no ser una palabra reservada como <code>int</code>, <code>class</code> o <code>for</code>. Además, se distingue entre mayúsculas y minúsculas: <code>edad</code> y <code>Edad</code> son variables distintas.</p>
<p>Por convención se usa <em>camelCase</em>: la primera palabra en minúscula y las siguientes con inicial mayúscula (<code>puntuacionMaxima</code>). Un buen nombre dice qué guarda la variable: <code>vidas</code> es mejor que <code>v</code>.</p>` },
  ],
  errores: [
    { error: 'incompatible types: possible lossy conversion from double to int', porque: 'Se asigna un decimal a un int, y se perdería la parte decimal.', arreglo: 'Usa double para la variable o convierte explícitamente con (int).' },
    { error: 'variable might not have been initialized', porque: 'Se usa una variable local que nunca ha recibido valor.', arreglo: 'Dale un valor al declararla.' },
    { error: 'Usar comillas dobles para un char', porque: '"a" es un String y no cabe en un char.', arreglo: "Usa comillas simples: char c = 'a';" },
    { error: 'float f = 2.5;', porque: 'Los decimales sin sufijo son double y no caben en un float.', arreglo: 'Escribe 2.5f o usa double.' },
    { error: 'long g = 5000000000;', porque: 'El número literal se considera int y es demasiado grande.', arreglo: 'Añade la L: 5000000000L.' },
    { error: 'variable x is already defined', porque: 'Se declara dos veces el mismo nombre en el mismo bloque.', arreglo: 'Declárala una vez y después solo asígnala sin repetir el tipo.' },
  ],
  chuleta: [
    'Declaración: tipo nombre = valor;',
    'Enteros: byte, short, int, long (L). Decimales: float (f), double. Carácter: char. Lógico: boolean.',
    'String lleva comillas dobles; char, simples.',
    'Constante: final TIPO NOMBRE = valor;',
    'Nombres: sin espacios, no empiezan por número, no son palabras reservadas, camelCase.',
    'Si hay un String en un +, concatena; si no, suma.',
  ],
},

operadores: {
  titulo: 'Operadores y conversiones', unidad: 1,
  resumen: [
    'Aritméticos: + - * / %. Con enteros, / da el cociente entero y % el resto.',
    'Relacionales (== != < > <= >=) dan un boolean; los lógicos (&&, ||, !) combinan booleanos.',
    'La precedencia decide el orden de las operaciones; los paréntesis lo cambian.',
    'El casting (int) convierte un tipo en otro y puede perder información.',
  ],
  secciones: [
    { titulo: 'Operadores aritméticos',
      texto: `<p>Sirven para hacer cuentas: puntos de una partida, el cambio de una compra, minutos y segundos de una canción. Son <code>+</code>, <code>-</code>, <code>*</code>, <code>/</code> y <code>%</code> (resto de la división).</p>
<p>Cuando los dos operandos son enteros, <code>/</code> devuelve solo la parte entera: <code>7 / 2</code> vale <code>3</code>. Para obtener decimales, al menos uno de los dos debe ser <code>double</code>. El resto <code>%</code> es útil para saber si un número es par (<code>n % 2 == 0</code>) o para convertir segundos en minutos y segundos.</p>
<p>Además existen <code>++</code> y <code>--</code> (suman o restan 1) y las asignaciones compuestas <code>+=</code>, <code>-=</code>, <code>*=</code>, <code>/=</code>.</p>`,
      codigo: R`public class Aritmeticos {
    public static void main(String[] args) {
        int segundos = 225;                     // duración de una canción
        int min = segundos / 60;
        int resto = segundos % 60;
        System.out.println(min + ":" + resto);
        System.out.println(7 / 2);
        System.out.println(7 / 2.0);
        int puntos = 10;
        puntos += 5;
        puntos++;
        System.out.println(puntos);
    }
}`,
      salida: R`3:45
3
3.5
16` },
    { titulo: 'Operadores relacionales y lógicos',
      texto: `<p>Los <strong>relacionales</strong> comparan dos valores y dan <code>true</code> o <code>false</code>: <code>==</code> (igual), <code>!=</code> (distinto), <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>. Atención: <code>=</code> asigna y <code>==</code> compara.</p>
<p>Los <strong>lógicos</strong> combinan condiciones: <code>&amp;&amp;</code> (Y: las dos deben cumplirse), <code>||</code> (O: basta con una) y <code>!</code> (negación). Se usan, por ejemplo, para comprobar si alguien puede entrar a un evento: tener entrada y ser mayor de edad.</p>
<p>Los operadores <code>&amp;&amp;</code> y <code>||</code> evalúan de izquierda a derecha y se detienen en cuanto conocen el resultado (cortocircuito).</p>`,
      codigo: R`public class Logicos {
    public static void main(String[] args) {
        int edad = 17;
        boolean tieneEntrada = true;
        boolean mayor = edad >= 18;
        System.out.println("Mayor de edad: " + mayor);
        System.out.println("Puede entrar: " + (tieneEntrada && mayor));
        System.out.println("Alguna se cumple: " + (tieneEntrada || mayor));
        System.out.println("No es mayor: " + !mayor);
        System.out.println(5 == 5.0);
    }
}`,
      salida: R`Mayor de edad: false
Puede entrar: false
Alguna se cumple: true
No es mayor: true
true` },
    { titulo: 'Precedencia',
      texto: `<p>Cuando una expresión mezcla operadores, Java sigue un orden, igual que en matemáticas. De mayor a menor prioridad: paréntesis; <code>++ -- !</code>; <code>* / %</code>; <code>+ -</code>; relacionales (<code>&lt; &gt; &lt;= &gt;=</code>); igualdad (<code>== !=</code>); <code>&amp;&amp;</code>; <code>||</code>; y por último la asignación. A igual prioridad, se evalúa de izquierda a derecha.</p>
<p>Ante la duda, usa paréntesis: hacen el código más claro y no cuestan nada.</p>`,
      codigo: R`public class Precedencia {
    public static void main(String[] args) {
        System.out.println(2 + 3 * 4);
        System.out.println((2 + 3) * 4);
        System.out.println(10 - 4 - 3);
        boolean r = 3 > 2 || 1 > 5 && 2 > 9;
        System.out.println(r);
    }
}`,
      salida: R`14
20
3
true` },
    { titulo: 'Casting y conversiones',
      texto: `<p>Una <strong>conversión</strong> cambia el tipo de un valor. Java hace sola la conversión <em>ampliadora</em>, de un tipo pequeño a otro mayor, porque no se pierde nada: <code>byte → short → int → long → float → double</code>, y también <code>char → int</code>.</p>
<p>En sentido contrario hay que pedirlo con un <strong>casting</strong>: se escribe el tipo destino entre paréntesis delante del valor. Al pasar de decimal a entero se descarta la parte decimal (se trunca, no se redondea), y si el valor no cabe en el tipo destino, el resultado es incorrecto.</p>
<p>Un uso muy habitual es calcular una media: si se dividen dos enteros, el resultado ya sale truncado, así que hay que convertir uno de ellos antes de dividir.</p>`,
      codigo: R`public class Casting {
    public static void main(String[] args) {
        double d = 3.99;
        int n = (int) d;
        System.out.println(n);
        int suma = 17, cantidad = 4;
        System.out.println(suma / cantidad);
        System.out.println((double) suma / cantidad);
        System.out.println((double) (suma / cantidad));
        int base = 5;
        double mitad = base / 2;
        System.out.println(mitad);
        char c = (char) ('a' + 1);
        System.out.println(c);
    }
}`,
      salida: R`3
4
4.25
4.0
2.0
b` },
  ],
  errores: [
    { error: 'Esperar 3.5 de 7 / 2', porque: 'Con dos enteros la división es entera y descarta los decimales.', arreglo: 'Convierte un operando: 7 / 2.0 o (double) 7 / 2.' },
    { error: '(double) (a / b) para calcular una media', porque: 'La división entera ya se hizo dentro del paréntesis; el casting llega tarde.', arreglo: 'Convierte antes de dividir: (double) a / b.' },
    { error: 'if (x = 5)', porque: 'Con un solo = se asigna en vez de comparar.', arreglo: 'Usa == para comparar.' },
    { error: '0 < x < 10', porque: 'Java no admite comparaciones encadenadas: 0 < x da un boolean y no se puede comparar con 10.', arreglo: 'Escribe (x > 0 && x < 10).' },
    { error: 'Creer que (int) 3.99 redondea a 4', porque: 'El casting a int trunca la parte decimal.', arreglo: 'Para redondear usa Math.round.' },
  ],
  chuleta: [
    '7 / 2 = 3  ·  7 / 2.0 = 3.5  ·  7 % 2 = 1',
    '= asigna  ·  == compara.',
    '&& (y)  ·  || (o)  ·  ! (no).',
    'Precedencia: paréntesis, ! ++ --, * / %, + -, < > <= >=, == !=, &&, ||, =.',
    'Casting: (int) 3.99 vale 3. Se convierte antes de dividir: (double) a / b.',
    'x += 5 equivale a x = x + 5.',
  ],
},

teclado: {
  titulo: 'Leer del teclado', unidad: 1,
  resumen: [
    'Scanner lee lo que escribe el usuario: new Scanner(System.in).',
    'nextInt, nextDouble y next leen un dato; nextLine lee una línea entera.',
    'Tras nextInt o nextDouble queda el salto de línea en el búfer; hay que consumirlo con un nextLine antes de leer texto.',
    'Se necesita import java.util.Scanner; al principio del archivo.',
  ],
  secciones: [
    { titulo: 'Para qué sirve Scanner',
      texto: `<p>Hasta ahora los datos estaban escritos dentro del programa. Con <strong>Scanner</strong> el programa los pide al usuario, como cuando un juego te pregunta tu nombre antes de empezar. Hacen falta tres cosas: importar la clase, crear el objeto y llamar a sus métodos de lectura.</p>
<pre>import java.util.Scanner;
...
Scanner sc = new Scanner(System.in);   // System.in es el teclado</pre>
<p>Los métodos más usados son <code>nextInt()</code> (un entero), <code>nextDouble()</code> (un decimal), <code>next()</code> (una palabra) y <code>nextLine()</code> (la línea completa, con espacios).</p>
<p>En los ejemplos de estos apuntes el <code>Scanner</code> lee de un texto escrito en el propio programa, para que cada uno se pueda ejecutar y dé siempre la misma salida. Con <code>new Scanner(System.in)</code> el funcionamiento es idéntico, pero los datos los escribes tú.</p>`,
      codigo: R`import java.util.Scanner;

public class Lectura {
    public static void main(String[] args) {
        Scanner sc = new Scanner("Lucía\n17\n250\n");  // aquí iría System.in
        String nombre = sc.nextLine();
        int edad = sc.nextInt();
        int puntos = sc.nextInt();
        System.out.println(nombre + " tiene " + edad + " años y " + puntos + " puntos");
    }
}`,
      salida: R`Lucía tiene 17 años y 250 puntos` },
    { titulo: 'El salto de línea que se queda',
      texto: `<p>Cuando escribes un número y pulsas Intro, el teclado envía el número y también un <strong>salto de línea</strong>. <code>nextInt()</code> lee solo el número y deja el salto de línea esperando en el búfer (la memoria temporal de entrada). Si a continuación llamas a <code>nextLine()</code>, lo primero que encuentra es ese salto de línea, lo lee como una línea vacía y no espera a que escribas nada.</p>
<p>El resultado es que la variable de texto queda vacía y el programa sigue sin parar.</p>`,
      codigo: R`import java.util.Scanner;

public class Fallo {
    public static void main(String[] args) {
        Scanner sc = new Scanner("17\nLucía\n");
        int edad = sc.nextInt();
        String nombre = sc.nextLine();    // lee el salto de línea pendiente
        System.out.println("Edad: " + edad);
        System.out.println("Nombre: [" + nombre + "]");
    }
}`,
      salida: R`Edad: 17
Nombre: []` },
    { titulo: 'Cómo arreglarlo',
      texto: `<p>Hay que consumir el salto de línea pendiente con un <code>nextLine()</code> extra, cuyo resultado no se guarda, antes de leer el texto.</p>`,
      codigo: R`import java.util.Scanner;

public class Arreglo {
    public static void main(String[] args) {
        Scanner sc = new Scanner("17\nLucía Pérez\n");
        int edad = sc.nextInt();
        sc.nextLine();                    // vacía el salto de línea
        String nombre = sc.nextLine();
        System.out.println("Edad: " + edad);
        System.out.println("Nombre: [" + nombre + "]");
    }
}`,
      salida: R`Edad: 17
Nombre: [Lucía Pérez]` },
    { titulo: 'Normas prácticas',
      texto: `<p>Crea un único <code>Scanner</code> por programa y úsalo en todas las lecturas. Antes de pedir un dato, muestra con <code>System.out.print</code> qué se espera, para que el usuario sepa qué escribir. Si se pide un entero y se escribe un texto, el programa lanza <code>InputMismatchException</code>; en 1.º se asume que el usuario escribe lo que se le pide.</p>
<p>El decimal se escribe con coma o con punto según la configuración regional del sistema; si falla, comprueba cuál usa tu ordenador.</p>` },
  ],
  errores: [
    { error: 'El nextLine() después de nextInt() no espera', porque: 'nextInt deja el salto de línea en el búfer y nextLine lo lee como línea vacía.', arreglo: 'Añade sc.nextLine(); entre ambos para vaciarlo.' },
    { error: 'cannot find symbol: class Scanner', porque: 'Falta el import.', arreglo: 'Escribe import java.util.Scanner; antes de la clase.' },
    { error: 'InputMismatchException', porque: 'Se ha escrito un texto donde nextInt esperaba un entero.', arreglo: 'Escribe un número válido; en 1.º basta con pedir los datos con claridad.' },
    { error: 'Crear un Scanner nuevo en cada lectura', porque: 'Complica el código y puede perder datos que el anterior ya había leído.', arreglo: 'Declara un solo Scanner al principio de main.' },
    { error: 'Usar next() esperando una frase con espacios', porque: 'next() se detiene en el primer espacio.', arreglo: 'Usa nextLine() para leer la línea completa.' },
  ],
  chuleta: [
    'import java.util.Scanner;  ·  Scanner sc = new Scanner(System.in);',
    'nextInt() entero · nextDouble() decimal · next() palabra · nextLine() línea.',
    'Tras nextInt() o nextDouble(): sc.nextLine(); antes de leer una línea de texto.',
    'Un solo Scanner por programa.',
    'Muestra un mensaje antes de leer para que se sepa qué escribir.',
  ],
},

condicionales: {
  titulo: 'Condicionales', unidad: 2,
  resumen: [
    'if ejecuta un bloque solo si la condición es true; else recoge el caso contrario.',
    'else if encadena varias condiciones; se ejecuta la primera que se cumple.',
    'switch elige entre valores concretos de una variable; cada case termina con break.',
    'El operador ?: es un if-else en una sola expresión.',
  ],
  secciones: [
    { titulo: 'if y else',
      texto: `<p>Un programa que siempre hace lo mismo es poco útil. Un juego decide si has perdido una vida, una tienda decide si aplica un descuento, el instituto decide si apruebas. Esas decisiones se programan con <strong>if</strong>: si la condición es verdadera, se ejecuta el bloque; si es falsa, se salta.</p>
<p>La condición va entre paréntesis y debe ser un <code>boolean</code> (por ejemplo una comparación). Con <code>else</code> se indica qué hacer cuando no se cumple. Las llaves son opcionales con una sola instrucción, pero conviene ponerlas siempre.</p>`,
      codigo: R`public class SiNo {
    public static void main(String[] args) {
        int vidas = 0;
        if (vidas > 0) {
            System.out.println("Sigues jugando");
        } else {
            System.out.println("Game over");
        }
    }
}`,
      salida: R`Game over` },
    { titulo: 'else if: varias opciones',
      texto: `<p>Cuando hay más de dos caminos se encadenan condiciones con <code>else if</code>. Java las comprueba de arriba abajo y ejecuta solo el bloque de la primera que sea verdadera; el resto se ignora. El <code>else</code> final, opcional, recoge todo lo demás. Por eso el orden importa: hay que poner primero las condiciones más específicas.</p>
<p>Las condiciones se pueden combinar con <code>&amp;&amp;</code>, <code>||</code> y <code>!</code>.</p>`,
      codigo: R`public class Notas {
    public static void main(String[] args) {
        int nota = 8;
        if (nota >= 9) {
            System.out.println("Sobresaliente");
        } else if (nota >= 7) {
            System.out.println("Notable");
        } else if (nota >= 5) {
            System.out.println("Aprobado");
        } else {
            System.out.println("Suspenso");
        }
        int edad = 20;
        boolean carnet = true;
        if (edad >= 18 && carnet) {
            System.out.println("Puede conducir");
        }
    }
}`,
      salida: R`Notable
Puede conducir` },
    { titulo: 'switch',
      texto: `<p><code>switch</code> compara una variable con varios valores concretos y es más legible que muchos <code>else if</code> cuando todos comparan la misma variable con <code>==</code>. Sirve para menús: elegir una opción numerada o una letra.</p>
<p>Cada <code>case</code> lleva un valor; <code>default</code> recoge los demás. Hay que cerrar cada caso con <code>break</code>: sin él, la ejecución continúa en el siguiente caso aunque no coincida (caída o <em>fall-through</em>). Esa caída se aprovecha a veces a propósito para agrupar valores, como en el ejemplo con los meses. El <code>switch</code> admite <code>int</code>, <code>char</code> y <code>String</code>.</p>`,
      codigo: R`public class Menu {
    public static void main(String[] args) {
        int opcion = 2;
        switch (opcion) {
            case 1:
                System.out.println("Nueva partida");
                break;
            case 2:
                System.out.println("Continuar");
                break;
            case 3:
                System.out.println("Salir");
                break;
            default:
                System.out.println("Opción no válida");
        }
        int mes = 4;
        switch (mes) {
            case 1: case 3: case 5: case 7: case 8: case 10: case 12:
                System.out.println("31 días");
                break;
            case 2:
                System.out.println("28 o 29 días");
                break;
            default:
                System.out.println("30 días");
        }
    }
}`,
      salida: R`Continuar
30 días` },
    { titulo: 'El operador ternario ?:',
      texto: `<p>Cuando solo hay que elegir entre dos valores, el operador <code>?:</code> lo hace en una línea: <code>condicion ? valorSiTrue : valorSiFalse</code>. Es una expresión, es decir, devuelve un valor que se puede guardar o imprimir.</p>`,
      codigo: R`public class Ternario {
    public static void main(String[] args) {
        int puntos = 45;
        String rango = puntos >= 50 ? "Oro" : "Plata";
        System.out.println(rango);
        int a = 12, b = 30;
        int mayor = a > b ? a : b;
        System.out.println("Mayor: " + mayor);
    }
}`,
      salida: R`Plata
Mayor: 30` },
  ],
  errores: [
    { error: 'if (x = 5)', porque: 'Un solo = asigna; la condición necesita una comparación.', arreglo: 'Usa ==.' },
    { error: 'if (nota > 5);', porque: 'El punto y coma tras el paréntesis es un if vacío; el bloque siguiente se ejecuta siempre.', arreglo: 'Quita el punto y coma.' },
    { error: 'Comparar Strings con ==', porque: '== compara si son el mismo objeto, no si tienen el mismo texto.', arreglo: 'Usa texto.equals("otro").' },
    { error: 'Olvidar break en un case', porque: 'La ejecución cae al siguiente case y se ejecutan varios.', arreglo: 'Cierra cada case con break, salvo que quieras agrupar.' },
    { error: 'Poner else if en orden equivocado: if (n >= 5) … else if (n >= 9)', porque: 'La segunda condición nunca se alcanza, porque 9 ya cumple la primera.', arreglo: 'Ordena de la condición más restrictiva a la menos restrictiva.' },
  ],
  chuleta: [
    'if (cond) { … } else if (cond) { … } else { … }',
    'La condición es un boolean. Compara con ==, nunca con =.',
    'switch (var) { case valor: …; break; default: … }',
    'Strings: texto.equals("otro").',
    'Ternario: cond ? siTrue : siFalse',
  ],
},

bucles: {
  titulo: 'Bucles', unidad: 2,
  resumen: [
    'while repite mientras la condición sea true y puede no ejecutarse nunca.',
    'do-while ejecuta el bloque al menos una vez y comprueba la condición al final.',
    'for reúne inicio, condición y avance en una línea; es ideal cuando se sabe cuántas veces repetir.',
    'Contador: cuenta veces (n++). Acumulador: suma valores (suma += x).',
    'break sale del bucle; continue salta a la siguiente vuelta.',
  ],
  secciones: [
    { titulo: 'while',
      texto: `<p>Repetir lo mismo muchas veces a mano es imposible: un videojuego dibuja cada fotograma, una lista de reproducción pasa de canción en canción. Los <strong>bucles</strong> repiten un bloque de instrucciones mientras se cumpla una condición.</p>
<p><code>while</code> comprueba la condición antes de cada vuelta. Si desde el principio es falsa, el bloque no se ejecuta ni una vez. Dentro del bucle debe cambiar algo que acabe haciendo falsa la condición; si no, el bucle es infinito.</p>`,
      codigo: R`public class CuentaAtras {
    public static void main(String[] args) {
        int n = 3;
        while (n > 0) {
            System.out.println(n);
            n--;
        }
        System.out.println("¡Ya!");
    }
}`,
      salida: R`3
2
1
¡Ya!` },
    { titulo: 'do-while',
      texto: `<p><code>do-while</code> ejecuta primero el bloque y comprueba la condición después, así que se ejecuta como mínimo una vez. Va bien para pedir un dato hasta que sea válido, o para un menú que se muestra al menos una vez. Termina con punto y coma tras el paréntesis.</p>`,
      codigo: R`public class DoWhile {
    public static void main(String[] args) {
        int n = 10;
        do {
            System.out.println("Se ejecuta con n = " + n);
            n++;
        } while (n < 5);
        System.out.println("Fin");
    }
}`,
      salida: R`Se ejecuta con n = 10
Fin` },
    { titulo: 'for',
      texto: `<p>Cuando se sabe cuántas vueltas dar, <code>for</code> es más cómodo porque reúne tres partes entre paréntesis separadas por punto y coma: la inicialización (<code>int i = 1</code>), la condición (<code>i &lt;= 5</code>) y la actualización (<code>i++</code>). Primero se inicializa, luego se comprueba la condición antes de cada vuelta y, tras cada una, se actualiza.</p>
<p>La variable declarada en el <code>for</code> solo existe dentro del bucle.</p>`,
      codigo: R`public class Para {
    public static void main(String[] args) {
        for (int i = 1; i <= 5; i++) {
            System.out.println("Canción " + i);
        }
        for (int i = 10; i >= 0; i -= 5) {
            System.out.println(i);
        }
    }
}`,
      salida: R`Canción 1
Canción 2
Canción 3
Canción 4
Canción 5
10
5
0` },
    { titulo: 'Contadores y acumuladores',
      texto: `<p>Casi todos los bucles llevan una variable auxiliar. Un <strong>contador</strong> aumenta de uno en uno y sirve para contar cuántas veces ocurre algo (<code>cuantos++</code>). Un <strong>acumulador</strong> va sumando valores distintos (<code>suma += valor</code>). Ambos se inicializan antes del bucle: el contador y el acumulador de sumas en 0, y uno de productos en 1.</p>
<p>La media se calcula al terminar, dividiendo el acumulador entre el contador, cuidando la división entera.</p>`,
      codigo: R`public class Acumular {
    public static void main(String[] args) {
        int[] notas = {6, 9, 4, 7, 10};
        int suma = 0;
        int aprobados = 0;
        for (int i = 0; i < notas.length; i++) {
            suma += notas[i];
            if (notas[i] >= 5) {
                aprobados++;
            }
        }
        System.out.println("Suma: " + suma);
        System.out.println("Aprobados: " + aprobados);
        System.out.println("Media: " + (double) suma / notas.length);
    }
}`,
      salida: R`Suma: 36
Aprobados: 4
Media: 7.2` },
    { titulo: 'break y continue',
      texto: `<p><code>break</code> termina el bucle en el acto, por ejemplo cuando ya se ha encontrado lo que se buscaba. <code>continue</code> abandona la vuelta actual y pasa a la siguiente, sin salir del bucle. En un <code>for</code>, tras <code>continue</code> se ejecuta la actualización.</p>`,
      codigo: R`public class Saltos {
    public static void main(String[] args) {
        for (int i = 1; i <= 10; i++) {
            if (i % 2 == 0) {
                continue;          // salta los pares
            }
            if (i > 7) {
                break;             // sale del bucle
            }
            System.out.println(i);
        }
    }
}`,
      salida: R`1
3
5
7` },
  ],
  errores: [
    { error: 'Bucle infinito: while (n > 0) sin hacer n--', porque: 'La condición nunca llega a ser falsa porque nada la modifica.', arreglo: 'Cambia la variable de la condición dentro del bucle.' },
    { error: 'for (int i = 0; i < 5; i++);', porque: 'El punto y coma convierte el cuerpo en vacío; el bloque siguiente se ejecuta una sola vez.', arreglo: 'Quita el punto y coma.' },
    { error: 'Error de uno: i <= n en lugar de i < n al recorrer arrays', porque: 'Con n elementos los índices van de 0 a n-1; el último intento da ArrayIndexOutOfBoundsException.', arreglo: 'Recorre con i < longitud.' },
    { error: 'No inicializar el acumulador', porque: 'Una variable local sin valor no se puede usar, y si se declara dentro del bucle se reinicia en cada vuelta.', arreglo: 'Declara e inicializa antes del bucle.' },
    { error: 'Usar la variable del for fuera del bucle', porque: 'Su ámbito termina con el for.', arreglo: 'Declárala antes del bucle si la necesitas después.' },
    { error: 'Olvidar el ; final del do-while', porque: 'La sintaxis exige while (cond); con punto y coma.', arreglo: 'Añádelo.' },
  ],
  chuleta: [
    'while (cond) { … }  ·  do { … } while (cond);  ·  for (inicio; cond; avance) { … }',
    'do-while: al menos una vez. while y for: pueden no ejecutarse.',
    'Contador: n++  ·  Acumulador: suma += x (empieza en 0; producto en 1).',
    'break sale del bucle; continue salta a la siguiente vuelta.',
    'Recorrer n elementos: for (int i = 0; i < n; i++).',
    'Media: (double) suma / cantidad.',
  ],
},

'bucles-anidados': {
  titulo: 'Bucles anidados', unidad: 2,
  resumen: [
    'Un bucle anidado es un bucle dentro de otro: por cada vuelta del externo, el interno da todas las suyas.',
    'El externo suele controlar las filas y el interno las columnas.',
    'Sirven para dibujar figuras con asteriscos y para tablas como la de multiplicar.',
    'Los double acumulan errores de precisión: no se comparan con == tras operar.',
  ],
  secciones: [
    { titulo: 'Cómo funciona un bucle dentro de otro',
      texto: `<p>Piensa en las filas y columnas de un tablero de ajedrez o en las casillas de un videojuego de tablero: para cada fila hay que recorrer todas sus columnas. Eso son dos bucles anidados. El bucle <strong>externo</strong> avanza una vuelta y, en cada una, el <strong>interno</strong> se ejecuta completo.</p>
<p>Si el externo da 3 vueltas y el interno 4, el bloque más interno se ejecuta 3 × 4 = 12 veces. Es habitual usar <code>i</code> para el externo y <code>j</code> para el interno, y escribir un <code>println()</code> vacío al terminar cada fila del externo para saltar de línea.</p>`,
      codigo: R`public class Rectangulo {
    public static void main(String[] args) {
        for (int fila = 1; fila <= 3; fila++) {
            for (int col = 1; col <= 5; col++) {
                System.out.print("* ");
            }
            System.out.println();
        }
    }
}`,
      salida: R`* * * * *
* * * * *
* * * * * ` },
    { titulo: 'Figuras con asteriscos',
      texto: `<p>Para dibujar un triángulo, el número de asteriscos de cada fila depende de la fila: el interno recorre hasta el valor de <code>fila</code>. En una figura centrada, además hay que escribir espacios antes de los asteriscos, con otro bucle interno.</p>`,
      codigo: R`public class Triangulos {
    public static void main(String[] args) {
        for (int i = 1; i <= 4; i++) {
            for (int j = 1; j <= i; j++) {
                System.out.print("*");
            }
            System.out.println();
        }
        System.out.println();
        for (int i = 1; i <= 4; i++) {
            for (int e = 1; e <= 4 - i; e++) {
                System.out.print(" ");
            }
            for (int j = 1; j <= 2 * i - 1; j++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}`,
      salida: R`*
**
***
****

   *
  ***
 *****
*******` },
    { titulo: 'Tablas',
      texto: `<p>La tabla de multiplicar es el ejemplo clásico: el externo recorre un factor y el interno el otro. Con <code>printf</code> y <code>%4d</code> se reserva un ancho fijo para cada número y las columnas salen alineadas.</p>`,
      codigo: R`public class Tabla {
    public static void main(String[] args) {
        for (int i = 1; i <= 4; i++) {
            for (int j = 1; j <= 5; j++) {
                System.out.printf("%4d", i * j);
            }
            System.out.println();
        }
    }
}`,
      salida: R`   1   2   3   4   5
   2   4   6   8  10
   3   6   9  12  15
   4   8  12  16  20` },
    { titulo: 'Precisión de double',
      texto: `<p>Los decimales se guardan en binario y muchos números, como 0,1, no se pueden representar exactamente. Al operar con ellos aparecen diferencias minúsculas. Por eso, repetir una suma de decimales en un bucle puede dar un resultado que no es el esperado, y comparar dos <code>double</code> con <code>==</code> suele fallar.</p>
<p>Para comparar se mira si la diferencia es muy pequeña, con <code>Math.abs(a - b) &lt; 0.000001</code>. En los bucles, es más seguro contar con enteros y dividir al final.</p>`,
      codigo: R`public class Precision {
    public static void main(String[] args) {
        double suma = 0;
        for (int i = 0; i < 10; i++) {
            suma += 0.1;
        }
        System.out.println(suma);
        System.out.println(suma == 1.0);
        System.out.println(Math.abs(suma - 1.0) < 0.000001);
        System.out.println(0.1 + 0.2);
    }
}`,
      salida: R`0.9999999999999999
false
true
0.30000000000000004` },
  ],
  errores: [
    { error: 'Usar la misma variable en los dos bucles (for i dentro de for i)', porque: 'El compilador da error de variable ya definida; y si se reutilizara, se romperían las vueltas del externo.', arreglo: 'Usa nombres distintos: i para el externo y j para el interno.' },
    { error: 'Olvidar el println() al acabar la fila', porque: 'Todos los asteriscos salen en una sola línea.', arreglo: 'Pon System.out.println(); después del bucle interno y dentro del externo.' },
    { error: 'Poner el println() dentro del bucle interno', porque: 'Cada asterisco sale en una línea distinta.', arreglo: 'Colócalo después de cerrar el bucle interno.' },
    { error: 'Condición del interno que no depende de la fila al dibujar un triángulo', porque: 'Todas las filas tienen igual número de asteriscos y sale un rectángulo.', arreglo: 'Haz que el límite del interno sea la variable del externo.' },
    { error: 'Comparar double con ==', porque: 'Los decimales acumulan pequeños errores de representación.', arreglo: 'Compara con un margen: Math.abs(a - b) < 0.000001.' },
  ],
  chuleta: [
    'Veces del bloque interno = vueltas del externo × vueltas del interno.',
    'Externo = filas; interno = columnas; println() al cerrar el interno.',
    'Triángulo: for (j = 1; j <= i; j++) imprime i asteriscos en la fila i.',
    'printf("%4d", n) reserva 4 espacios para un entero.',
    'double no es exacto: 0.1 + 0.2 = 0.30000000000000004. Compara con margen.',
  ],
},

texto: {
  titulo: 'Texto y caracteres', unidad: 2,
  resumen: [
    'String es un texto inmutable; sus métodos devuelven valores nuevos y no lo cambian.',
    'Se comparan con equals, nunca con ==.',
    'char es un carácter con un código numérico (ASCII/Unicode): \'A\' vale 65 y \'a\' vale 97.',
    'Math ofrece abs, pow, sqrt, max, min, round y random.',
    'matches comprueba si un texto cumple una expresión regular.',
  ],
  secciones: [
    { titulo: 'String y sus métodos',
      texto: `<p>Casi todos los programas manejan texto: nombres de usuario, contraseñas, mensajes de chat, títulos de canciones. Un <code>String</code> es una secuencia de caracteres numerada desde 0. Además es <strong>inmutable</strong>: ningún método lo modifica; devuelven un resultado nuevo que hay que guardar.</p>
<table>
<thead><tr><th>Método</th><th>Qué hace</th></tr></thead>
<tbody>
<tr><td><code>length()</code></td><td>Número de caracteres</td></tr>
<tr><td><code>charAt(i)</code></td><td>Carácter en la posición i</td></tr>
<tr><td><code>substring(a, b)</code></td><td>Trozo desde a hasta b-1 (<code>substring(a)</code> llega al final)</td></tr>
<tr><td><code>indexOf(x)</code></td><td>Posición de la primera aparición, o -1 si no está</td></tr>
<tr><td><code>toUpperCase()</code> / <code>toLowerCase()</code></td><td>Cambia a mayúsculas o minúsculas</td></tr>
<tr><td><code>trim()</code></td><td>Quita espacios al principio y al final</td></tr>
<tr><td><code>replace(a, b)</code></td><td>Sustituye a por b</td></tr>
<tr><td><code>equals(t)</code> / <code>equalsIgnoreCase(t)</code></td><td>Compara el contenido</td></tr>
<tr><td><code>contains(x)</code>, <code>startsWith(x)</code>, <code>endsWith(x)</code></td><td>Devuelven un boolean</td></tr>
</tbody></table>`,
      codigo: R`public class Metodos {
    public static void main(String[] args) {
        String cancion = "  Blinding Lights ";
        String t = cancion.trim();
        System.out.println(t.length());
        System.out.println(t.charAt(0));
        System.out.println(t.substring(0, 8));
        System.out.println(t.indexOf("Lights"));
        System.out.println(t.toUpperCase());
        System.out.println(t.replace("i", "I"));
        System.out.println(t.contains("Light"));
        System.out.println(t.indexOf("xyz"));
        t.toLowerCase();                       // no cambia t
        System.out.println(t);
    }
}`,
      salida: R`15
B
Blinding
9
BLINDING LIGHTS
BlIndIng LIghts
true
-1
Blinding Lights` },
    { titulo: 'Comparar textos',
      texto: `<p><code>==</code> sobre dos <code>String</code> compara si son el mismo objeto en memoria, no si tienen las mismas letras. A veces da <code>true</code> por casualidad y otras <code>false</code>, así que no sirve. Para comparar el contenido se usa <code>equals</code>, o <code>equalsIgnoreCase</code> si no importan las mayúsculas. Para ordenar alfabéticamente existe <code>compareTo</code>: devuelve 0 si son iguales, un número negativo si el primero va antes y positivo si va después.</p>`,
      codigo: R`import java.util.Scanner;

public class Comparar {
    public static void main(String[] args) {
        Scanner sc = new Scanner("admin\n");
        String clave = sc.nextLine();
        String guardada = "admin";
        System.out.println(clave.equals(guardada));
        System.out.println("Admin".equals(guardada));
        System.out.println("Admin".equalsIgnoreCase(guardada));
        System.out.println("ana".compareTo("luis") < 0);
    }
}`,
      salida: R`true
false
true
true` },
    { titulo: 'char y el código ASCII',
      texto: `<p>Cada carácter se guarda como un número según una tabla de códigos (ASCII y su ampliación Unicode). Las letras mayúsculas ocupan los códigos del 65 (A) al 90 (Z), las minúsculas del 97 (a) al 122 (z) y los dígitos del 48 (0) al 57 (9). Entre una mayúscula y su minúscula hay 32 de diferencia.</p>
<p>Como un <code>char</code> es un número, se puede sumar, comparar y convertir con casting. La clase <code>Character</code> trae métodos como <code>isDigit</code>, <code>isLetter</code>, <code>isUpperCase</code> y <code>toUpperCase</code>.</p>`,
      codigo: R`public class Codigos {
    public static void main(String[] args) {
        char c = 'A';
        System.out.println((int) c);
        System.out.println((char) (c + 2));
        System.out.println('a' - 'A');
        String clave = "Pro2024";
        int digitos = 0, mayus = 0;
        for (int i = 0; i < clave.length(); i++) {
            char x = clave.charAt(i);
            if (Character.isDigit(x)) digitos++;
            if (Character.isUpperCase(x)) mayus++;
        }
        System.out.println("Dígitos: " + digitos + ", mayúsculas: " + mayus);
    }
}`,
      salida: R`65
C
32
Dígitos: 4, mayúsculas: 1` },
    { titulo: 'La clase Math',
      texto: `<p><code>Math</code> reúne funciones matemáticas que se llaman sin crear ningún objeto: <code>Math.abs(x)</code> (valor absoluto), <code>Math.pow(base, exponente)</code>, <code>Math.sqrt(x)</code>, <code>Math.max(a, b)</code>, <code>Math.min(a, b)</code> y <code>Math.round(x)</code> (redondea al entero más cercano). <code>pow</code> y <code>sqrt</code> devuelven <code>double</code>.</p>
<p><code>Math.random()</code> da un decimal entre 0 (incluido) y 1 (excluido). Para un entero entre 1 y 6, como un dado: <code>(int) (Math.random() * 6) + 1</code>.</p>`,
      codigo: R`public class Matematicas {
    public static void main(String[] args) {
        System.out.println(Math.abs(-7));
        System.out.println(Math.pow(2, 10));
        System.out.println(Math.sqrt(81));
        System.out.println(Math.max(4, 9));
        System.out.println(Math.round(3.5));
        System.out.println(Math.round(3.49));
        int dado = (int) (Math.random() * 6) + 1;
        System.out.println(dado >= 1 && dado <= 6);
    }
}`,
      salida: R`7
1024.0
9.0
9
4
3
true` },
    { titulo: 'Expresiones regulares básicas con matches',
      texto: `<p>Una <strong>expresión regular</strong> es un patrón que describe cómo debe ser un texto. Sirve para validar datos, por ejemplo un código postal o un nombre de usuario. <code>texto.matches(patron)</code> devuelve <code>true</code> solo si <em>todo</em> el texto cumple el patrón.</p>
<table>
<thead><tr><th>Patrón</th><th>Significa</th></tr></thead>
<tbody>
<tr><td><code>[0-9]</code> o <code>\\d</code></td><td>Un dígito</td></tr>
<tr><td><code>[a-z]</code>, <code>[A-Z]</code></td><td>Una letra minúscula o mayúscula</td></tr>
<tr><td><code>[abc]</code></td><td>Una de esas letras</td></tr>
<tr><td><code>*</code>, <code>+</code>, <code>?</code></td><td>Cero o más, una o más, cero o una</td></tr>
<tr><td><code>{n}</code>, <code>{n,m}</code></td><td>Exactamente n; entre n y m</td></tr>
</tbody></table>
<p>En un String de Java la barra invertida se duplica: <code>"\\\\d"</code> representa el patrón <code>\\d</code>.</p>`,
      codigo: R`public class Validar {
    public static void main(String[] args) {
        System.out.println("35001".matches("[0-9]{5}"));
        System.out.println("3500".matches("[0-9]{5}"));
        System.out.println("ana_22".matches("[a-z]+_\\d+"));
        System.out.println("Ana".matches("[A-Z][a-z]*"));
        System.out.println("abc123".matches("[a-z]+"));
    }
}`,
      salida: R`true
false
true
true
false` },
  ],
  errores: [
    { error: 'if (a == b) con dos Strings', porque: 'Compara referencias, no el contenido.', arreglo: 'Usa a.equals(b).' },
    { error: 'texto.toUpperCase(); y esperar que texto cambie', porque: 'Los String son inmutables: el método devuelve un texto nuevo.', arreglo: 'Guarda el resultado: texto = texto.toUpperCase();' },
    { error: 'StringIndexOutOfBoundsException', porque: 'charAt o substring con un índice fuera de 0 a length()-1.', arreglo: 'Comprueba los límites; el último índice es length() - 1.' },
    { error: 'substring(2, 5) esperando 5 caracteres', porque: 'El final no se incluye: devuelve los caracteres 2, 3 y 4.', arreglo: 'Cuenta con fin menos inicio.' },
    { error: 'matches("[0-9]") para validar "123"', porque: 'matches exige que todo el texto cumpla el patrón, y [0-9] es un solo dígito.', arreglo: 'Usa [0-9]+ o [0-9]{3}.' },
    { error: 'Math.round(2.5) devuelve long', porque: 'round con double devuelve long y no cabe en un int sin casting.', arreglo: 'Escribe (int) Math.round(x).' },
  ],
  chuleta: [
    'length() · charAt(i) · substring(a, b) · indexOf(x) · replace · trim · toUpperCase.',
    'Comparar: a.equals(b); sin mayúsculas: equalsIgnoreCase.',
    'Los String no cambian: guarda el resultado de cada método.',
    '\'A\' = 65, \'a\' = 97, \'0\' = 48. (int) c da el código; (char) n da la letra.',
    'Character.isDigit, isLetter, isUpperCase.',
    'Math.abs, pow, sqrt, max, min, round; entero aleatorio 1-6: (int)(Math.random() * 6) + 1.',
    'texto.matches("[0-9]{5}") valida el texto entero.',
  ],
},

funciones: {
  titulo: 'Funciones', unidad: 2,
  resumen: [
    'Un método agrupa instrucciones con un nombre para reutilizarlas.',
    'Los parámetros son los datos que recibe; return devuelve un resultado y su tipo se indica antes del nombre.',
    'void marca un procedimiento: hace algo y no devuelve nada.',
    'Los parámetros se pasan por valor: el método trabaja con una copia.',
    'La sobrecarga permite varios métodos con el mismo nombre y distintos parámetros.',
  ],
  secciones: [
    { titulo: 'Para qué sirven los métodos',
      texto: `<p>Un videojuego no escribe cien veces el código que calcula el daño de un golpe: lo escribe una vez y lo llama cada vez que hace falta. Un <strong>método</strong> (o función) es un bloque de código con nombre que se puede ejecutar tantas veces como se quiera. Evita repetir código, lo hace más fácil de leer y permite probar cada parte por separado.</p>
<p>En los programas de 1.º, los métodos se declaran dentro de la clase con <code>static</code>, junto al <code>main</code>. La forma general es:</p>
<pre>static tipoDevuelto nombre(tipo parametro1, tipo parametro2) {
    ...
    return valor;
}</pre>`,
      codigo: R`public class Saludos {
    static void saludar(String nombre) {
        System.out.println("Hola, " + nombre);
    }

    public static void main(String[] args) {
        saludar("Ana");
        saludar("Luis");
    }
}`,
      salida: R`Hola, Ana
Hola, Luis` },
    { titulo: 'Parámetros y return',
      texto: `<p>Los <strong>parámetros</strong> son las variables que aparecen entre paréntesis en la declaración; los valores concretos que se pasan al llamar se llaman <strong>argumentos</strong>. Deben coincidir en número, orden y tipo.</p>
<p>Una <strong>función</strong> devuelve un valor con <code>return</code>, y el tipo de ese valor se escribe antes del nombre. En cuanto se ejecuta <code>return</code> el método termina. Quien llama puede guardar el resultado en una variable o usarlo dentro de una expresión. Un método con tipo <code>void</code> no devuelve nada: es un <strong>procedimiento</strong>.</p>`,
      codigo: R`public class Calculos {
    static int cuadrado(int n) {
        return n * n;
    }

    static boolean esPar(int n) {
        return n % 2 == 0;
    }

    static double media(int a, int b) {
        return (a + b) / 2.0;
    }

    public static void main(String[] args) {
        int c = cuadrado(7);
        System.out.println(c);
        System.out.println(esPar(10));
        System.out.println(media(7, 8));
        System.out.println(cuadrado(cuadrado(2)));
    }
}`,
      salida: R`49
true
7.5
16` },
    { titulo: 'Paso por valor',
      texto: `<p>Cuando se llama a un método con una variable de tipo primitivo, se pasa una <strong>copia</strong> de su valor. Lo que el método haga con su parámetro no afecta a la variable original. Cada método tiene además sus propias variables locales: las de uno no se ven desde otro.</p>`,
      codigo: R`public class PorValor {
    static void subir(int x) {
        x = x + 100;
        System.out.println("Dentro: " + x);
    }

    public static void main(String[] args) {
        int puntos = 5;
        subir(puntos);
        System.out.println("Fuera: " + puntos);
    }
}`,
      salida: R`Dentro: 105
Fuera: 5` },
    { titulo: 'Sobrecarga',
      texto: `<p>La <strong>sobrecarga</strong> permite tener varios métodos con el mismo nombre si sus parámetros se distinguen en número o en tipo. Java elige cuál ejecutar según los argumentos con que se llama. Solo cambiar el tipo devuelto no basta para distinguirlos.</p>`,
      codigo: R`public class Sobrecarga {
    static int sumar(int a, int b) {
        return a + b;
    }

    static double sumar(double a, double b) {
        return a + b;
    }

    static int sumar(int a, int b, int c) {
        return a + b + c;
    }

    public static void main(String[] args) {
        System.out.println(sumar(2, 3));
        System.out.println(sumar(2.5, 3.5));
        System.out.println(sumar(1, 2, 3));
    }
}`,
      salida: R`5
6.0
6` },
  ],
  errores: [
    { error: 'missing return statement', porque: 'Un método con tipo devuelto no devuelve valor en alguno de sus caminos.', arreglo: 'Asegura un return en todos los caminos, también tras el else.' },
    { error: 'Llamar a una función y no usar su resultado', porque: 'cuadrado(5); calcula y descarta el valor.', arreglo: 'Guárdalo o muéstralo: int c = cuadrado(5);' },
    { error: 'incompatible types al llamar: metodo("3")', porque: 'Los argumentos no coinciden en tipo con los parámetros.', arreglo: 'Pasa valores del tipo declarado.' },
    { error: 'non-static method cannot be referenced from a static context', porque: 'Se llama desde main a un método declarado sin static.', arreglo: 'Declara el método con static.' },
    { error: 'Esperar que el método cambie la variable de quien llama', porque: 'Los primitivos se pasan por valor: se modifica una copia.', arreglo: 'Haz que devuelva el nuevo valor y asígnalo: x = subir(x);' },
    { error: 'Usar en main una variable declarada en otro método', porque: 'Las variables locales solo existen dentro de su método.', arreglo: 'Pásala como parámetro o devuélvela con return.' },
  ],
  chuleta: [
    'static tipo nombre(tipo p1, tipo p2) { … return valor; }',
    'void: no devuelve nada (procedimiento).',
    'Los argumentos deben coincidir en número, orden y tipo con los parámetros.',
    'Paso por valor: el método recibe una copia; para cambiar algo, usa return.',
    'Sobrecarga: mismo nombre, distintos parámetros.',
    'Variables locales: solo existen dentro de su método.',
  ],
},

arrays: {
  titulo: 'Arrays', unidad: 3,
  resumen: [
    'Un array guarda varios valores del mismo tipo bajo un solo nombre; se accede por índice, empezando en 0.',
    'Tamaño fijo: se declara con new tipo[n] y se consulta con length (sin paréntesis).',
    'Se recorren con for; recorridos típicos: buscar, contar, máximo, mínimo y media.',
    'Al pasar un array a un método, el método trabaja con el array original, no con una copia.',
    'La burbuja ordena comparando elementos vecinos e intercambiándolos.',
  ],
  secciones: [
    { titulo: 'Declarar y rellenar un array',
      texto: `<p>Una playlist guarda muchas canciones, un videojuego guarda la puntuación de cada partida. Si hubiera que crear una variable para cada dato, sería inviable. Un <strong>array</strong> es una colección de tamaño fijo de valores del mismo tipo, a los que se accede por su posición, el <strong>índice</strong>. El primer elemento es el 0 y el último es <code>length - 1</code>.</p>
<p>Hay dos formas de crearlo: indicando el tamaño (<code>int[] notas = new int[5];</code>, que lo rellena con ceros) o dando los valores (<code>int[] notas = {7, 5, 9};</code>). Un array de <code>int</code> empieza con 0, uno de <code>boolean</code> con <code>false</code> y uno de <code>String</code> con <code>null</code>. El tamaño se lee con <code>notas.length</code>, sin paréntesis.</p>`,
      codigo: R`public class Declarar {
    public static void main(String[] args) {
        int[] puntos = new int[4];
        puntos[0] = 120;
        puntos[1] = 95;
        puntos[3] = 200;
        String[] amigos = {"Ana", "Luis", "Marta"};
        System.out.println(puntos.length);
        System.out.println(puntos[2]);
        System.out.println(amigos[1]);
        System.out.println(amigos[amigos.length - 1]);
    }
}`,
      salida: R`4
0
Luis
Marta` },
    { titulo: 'Recorrer un array',
      texto: `<p>Para pasar por todos los elementos se usa un <code>for</code> con el índice entre 0 y <code>length - 1</code>. La condición es <code>i &lt; array.length</code>: usar <code>&lt;=</code> intenta leer una posición que no existe. Si solo se quieren leer los valores, vale el <code>for</code> mejorado: <code>for (int x : array)</code>.</p>`,
      codigo: R`public class Recorrer {
    public static void main(String[] args) {
        int[] notas = {7, 5, 9, 6};
        for (int i = 0; i < notas.length; i++) {
            System.out.println("Examen " + (i + 1) + ": " + notas[i]);
        }
        int doble = 0;
        for (int n : notas) {
            doble += n * 2;
        }
        System.out.println(doble);
    }
}`,
      salida: R`Examen 1: 7
Examen 2: 5
Examen 3: 9
Examen 4: 6
54` },
    { titulo: 'Buscar, contar, máximo y media',
      texto: `<p>Casi todos los problemas con arrays son variaciones de cuatro recorridos:</p>
<ul>
<li><strong>Contar</strong> los elementos que cumplen algo: un contador que se incrementa dentro de un <code>if</code>.</li>
<li><strong>Sumar</strong> para obtener la media: un acumulador y, al final, la división entre <code>length</code>.</li>
<li><strong>Máximo o mínimo</strong>: se parte del primer elemento y se compara con cada uno de los demás. No se debe partir de 0, porque fallaría con números negativos.</li>
<li><strong>Buscar</strong>: se recorre hasta encontrar el valor; se guarda la posición (o -1 si no estaba) y se puede salir con <code>break</code>.</li>
</ul>`,
      codigo: R`public class Operaciones {
    public static void main(String[] args) {
        int[] notas = {7, 5, 9, 4, 8, 5};
        int suma = 0, aprobados = 0;
        int max = notas[0], posMax = 0;
        for (int i = 0; i < notas.length; i++) {
            suma += notas[i];
            if (notas[i] >= 5) aprobados++;
            if (notas[i] > max) {
                max = notas[i];
                posMax = i;
            }
        }
        System.out.println("Media: " + (double) suma / notas.length);
        System.out.println("Aprobados: " + aprobados);
        System.out.println("Máximo " + max + " en la posición " + posMax);

        int buscado = 4, pos = -1;
        for (int i = 0; i < notas.length; i++) {
            if (notas[i] == buscado) {
                pos = i;
                break;
            }
        }
        System.out.println("El " + buscado + " está en " + pos);
    }
}`,
      salida: R`Media: 6.333333333333333
Aprobados: 5
Máximo 9 en la posición 2
El 4 está en 3` },
    { titulo: 'Arrays y métodos',
      texto: `<p>Un array se puede pasar a un método y devolver desde él. A diferencia de los números sueltos, lo que recibe el método es una referencia al mismo array, así que si el método modifica sus elementos, el cambio se ve fuera. Esto es útil, pero hay que tenerlo presente: un método que solo calcula no debería alterar el array sin querer.</p>`,
      codigo: R`public class ConMetodos {
    static int maximo(int[] v) {
        int m = v[0];
        for (int x : v) {
            if (x > m) m = x;
        }
        return m;
    }

    static void duplicar(int[] v) {
        for (int i = 0; i < v.length; i++) {
            v[i] = v[i] * 2;
        }
    }

    public static void main(String[] args) {
        int[] datos = {3, 8, 5};
        System.out.println(maximo(datos));
        duplicar(datos);
        System.out.println(datos[0] + " " + datos[1] + " " + datos[2]);
    }
}`,
      salida: R`8
6 16 10` },
    { titulo: 'Ordenar con el método de la burbuja',
      texto: `<p>Ordenar una lista de puntuaciones de mayor a menor o de menor a mayor es un problema muy común. El método de la <strong>burbuja</strong> recorre el array comparando cada elemento con el siguiente; si están en mal orden, los intercambia. Tras la primera pasada, el mayor ha llegado al final, como una burbuja que sube. Se repiten las pasadas, cada una con un elemento menos, hasta que todo queda ordenado.</p>
<p>Para intercambiar dos valores hace falta una variable auxiliar; sin ella, uno se pierde.</p>`,
      codigo: R`public class Burbuja {
    public static void main(String[] args) {
        int[] v = {5, 3, 8, 1, 4};
        for (int pasada = 0; pasada < v.length - 1; pasada++) {
            for (int i = 0; i < v.length - 1 - pasada; i++) {
                if (v[i] > v[i + 1]) {
                    int aux = v[i];
                    v[i] = v[i + 1];
                    v[i + 1] = aux;
                }
            }
        }
        for (int x : v) {
            System.out.print(x + " ");
        }
        System.out.println();
    }
}`,
      salida: R`1 3 4 5 8 ` },
  ],
  errores: [
    { error: 'ArrayIndexOutOfBoundsException', porque: 'Se usa un índice menor que 0 o mayor o igual que length; un array de 5 elementos llega hasta el índice 4.', arreglo: 'Recorre con i < v.length y no uses <=.' },
    { error: 'v.length() o texto.length', porque: 'En arrays length es un atributo (sin paréntesis); en String es un método (con paréntesis).', arreglo: 'Usa v.length para arrays y texto.length() para String.' },
    { error: 'Inicializar el máximo a 0', porque: 'Si todos los números son negativos, el resultado será 0, que no está en el array.', arreglo: 'Empieza con el primer elemento: int max = v[0];' },
    { error: 'int[] b = a; para copiar un array', porque: 'Ambas variables apuntan al mismo array; cambiar uno cambia el otro.', arreglo: 'Copia con un bucle o con Arrays.copyOf(a, a.length).' },
    { error: 'Intercambiar sin variable auxiliar: v[i] = v[j]; v[j] = v[i];', porque: 'El primer valor se pierde al sobrescribirlo.', arreglo: 'Guarda uno en aux antes de sobrescribir.' },
    { error: 'Comparar arrays con == o imprimirlos con println(v)', porque: 'Se comparan o imprimen las referencias, no el contenido.', arreglo: 'Recorre con un bucle, o usa Arrays.toString(v).' },
  ],
  chuleta: [
    'int[] v = new int[5];  ·  int[] v = {4, 7, 1};',
    'Índices de 0 a v.length - 1  ·  v.length sin paréntesis.',
    'Recorrer: for (int i = 0; i < v.length; i++)',
    'Máximo: empezar con v[0]. Media: (double) suma / v.length.',
    'Buscar: guardar posición, -1 si no está.',
    'Al pasar un array a un método se pasa el original.',
    'Burbuja: dos for; si v[i] > v[i+1], intercambiar con aux.',
  ],
},

matrices: {
  titulo: 'Matrices', unidad: 3,
  resumen: [
    'Una matriz es un array de arrays: filas y columnas, con dos índices [fila][columna].',
    'Se recorre con dos bucles anidados: el externo para las filas y el interno para las columnas.',
    'La diagonal principal cumple i == j; la secundaria, i + j == n - 1 en una matriz cuadrada.',
    'm.length son las filas y m[0].length las columnas.',
    'Al pasar una matriz a un método se pasa la original.',
  ],
  secciones: [
    { titulo: 'Declarar una matriz',
      texto: `<p>Un tablero de ajedrez, las casillas de un juego de barcos o la tabla de notas de una clase tienen filas y columnas. Una <strong>matriz</strong> es un array de dos dimensiones: cada elemento se localiza con dos índices, <code>m[fila][columna]</code>, y ambos empiezan en 0.</p>
<p>Se crea con <code>int[][] m = new int[3][4];</code> (3 filas y 4 columnas) o con valores iniciales entre llaves, una fila dentro de cada par. El número de filas es <code>m.length</code> y el de columnas de una fila es <code>m[0].length</code>.</p>`,
      codigo: R`public class Declarar {
    public static void main(String[] args) {
        int[][] m = {
            {1, 2, 3},
            {4, 5, 6}
        };
        System.out.println(m.length);
        System.out.println(m[0].length);
        System.out.println(m[1][2]);
        m[0][0] = 10;
        System.out.println(m[0][0]);
        int[][] vacia = new int[2][3];
        System.out.println(vacia[1][1]);
    }
}`,
      salida: R`2
3
6
10
0` },
    { titulo: 'Recorrer con dos bucles',
      texto: `<p>Para pasar por todas las casillas se anidan dos bucles: el externo avanza por las filas y el interno por las columnas de esa fila. Si se quiere mostrar la matriz con aspecto de tabla, se imprime cada valor con <code>print</code> y se salta de línea con <code>println()</code> al terminar cada fila.</p>`,
      codigo: R`public class Recorrer {
    public static void main(String[] args) {
        int[][] m = {
            {1, 2, 3},
            {4, 5, 6},
            {7, 8, 9}
        };
        for (int i = 0; i < m.length; i++) {
            for (int j = 0; j < m[i].length; j++) {
                System.out.print(m[i][j] + " ");
            }
            System.out.println();
        }
    }
}`,
      salida: R`1 2 3
4 5 6
7 8 9 ` },
    { titulo: 'Sumas por filas y columnas, y diagonales',
      texto: `<p>Para sumar una fila, el acumulador se pone a 0 antes del bucle interno y se muestra al acabarlo. Para sumar una columna, el bucle externo recorre las columnas y el interno las filas: se intercambian los papeles.</p>
<p>En una matriz cuadrada (mismo número de filas y de columnas, <em>n</em>), los elementos de la <strong>diagonal principal</strong> cumplen <code>i == j</code>, y los de la <strong>diagonal secundaria</strong>, <code>i + j == n - 1</code>. Para recorrer una diagonal basta con un solo bucle.</p>`,
      codigo: R`public class Sumas {
    public static void main(String[] args) {
        int[][] m = {
            {1, 2, 3},
            {4, 5, 6},
            {7, 8, 9}
        };
        for (int i = 0; i < m.length; i++) {
            int fila = 0;
            for (int j = 0; j < m[i].length; j++) {
                fila += m[i][j];
            }
            System.out.println("Fila " + i + ": " + fila);
        }
        for (int j = 0; j < m[0].length; j++) {
            int col = 0;
            for (int i = 0; i < m.length; i++) {
                col += m[i][j];
            }
            System.out.println("Columna " + j + ": " + col);
        }
        int principal = 0, secundaria = 0;
        int n = m.length;
        for (int i = 0; i < n; i++) {
            principal += m[i][i];
            secundaria += m[i][n - 1 - i];
        }
        System.out.println("Diagonal principal: " + principal);
        System.out.println("Diagonal secundaria: " + secundaria);
    }
}`,
      salida: R`Fila 0: 6
Fila 1: 15
Fila 2: 24
Columna 0: 12
Columna 1: 15
Columna 2: 18
Diagonal principal: 15
Diagonal secundaria: 15` },
    { titulo: 'Matrices y métodos',
      texto: `<p>Una matriz se pasa a un método igual que un array: el parámetro se declara con <code>int[][]</code> y el método recibe la matriz original, así que si la modifica, el cambio se ve fuera. En los métodos conviene no suponer tamaños fijos y usar <code>m.length</code> y <code>m[0].length</code>.</p>`,
      codigo: R`public class ConMetodos {
    static int suma(int[][] m) {
        int total = 0;
        for (int i = 0; i < m.length; i++) {
            for (int j = 0; j < m[i].length; j++) {
                total += m[i][j];
            }
        }
        return total;
    }

    static void rellenar(int[][] m) {
        for (int i = 0; i < m.length; i++) {
            for (int j = 0; j < m[i].length; j++) {
                m[i][j] = (i + 1) * (j + 1);
            }
        }
    }

    public static void main(String[] args) {
        int[][] t = new int[3][3];
        rellenar(t);
        System.out.println(t[2][2]);
        System.out.println(suma(t));
    }
}`,
      salida: R`9
36` },
  ],
  errores: [
    { error: 'ArrayIndexOutOfBoundsException al recorrer', porque: 'Se confunden filas y columnas, o se usa <= en vez de < con length.', arreglo: 'Usa m.length para las filas y m[i].length para las columnas, con <.' },
    { error: 'Escribir m[columna][fila]', porque: 'El primer índice siempre es la fila.', arreglo: 'Acostúmbrate a nombrar i para filas y j para columnas, y escribir m[i][j].' },
    { error: 'No reiniciar el acumulador de cada fila', porque: 'Si el acumulador se declara fuera del bucle externo, las sumas se arrastran de una fila a la siguiente.', arreglo: 'Ponlo a 0 dentro del bucle externo, antes del interno.' },
    { error: 'Aplicar i + j == n - 1 a una matriz que no es cuadrada', porque: 'Las diagonales solo están bien definidas con el mismo número de filas y columnas.', arreglo: 'Comprueba antes que m.length == m[0].length.' },
    { error: 'println(m) para mostrar una matriz', porque: 'Se imprime una referencia, no el contenido.', arreglo: 'Recorre con dos bucles.' },
  ],
  chuleta: [
    'int[][] m = new int[filas][columnas];  ·  m[i][j]: fila i, columna j.',
    'Filas: m.length  ·  Columnas: m[0].length.',
    'Recorrer: for i (filas) { for j (columnas) { … } println(); }',
    'Diagonal principal: i == j  ·  secundaria: i + j == n - 1.',
    'Suma de una fila: acumulador a 0 dentro del bucle externo.',
    'Parámetro de método: int[][] m (se pasa la original).',
  ],
},

};
})();
