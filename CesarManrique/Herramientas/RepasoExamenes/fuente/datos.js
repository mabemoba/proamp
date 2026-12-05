// Asignaturas y exámenes del menú general.
// Rutas relativas a RepasoExamenes.html (Desktop/CesarManrique/Herramientas/RepasoExamenes/).
// color: color de la imagen de presentación de la asignatura en EVAGD (25-11-2026).
//   ETS usa el naranja de «Grupo B», DJK su verde oscuro e ITK el ocre de su foto, para no repetir tonos.
//   IKL no tiene aula en EVAGD (está en el Campus del Gobierno de Canarias): morado elegido a mano.
// Cada examen puede tener:
//   creador: { ruta, nota }  → se abre dentro del menú; se llama «Creador de examen <unidades>»
//   repasos: [{ ruta, nota }]    → PDF, se llaman «Resumen del examen <unidades>»; nota = extra opcional
//   reales:  [{ ruta, titulo, nota }] → exámenes reales resueltos; salen en el apartado «Examen»
//   ayudas:  [{ ruta, titulo, nota }] → herramientas de apoyo (TutorBD…); salen en el apartado «Ayuda»
// En la página de cada asignatura hay tres apartados en un deslizador: Examen, Resumen y Ayuda.
// Para añadir un examen nuevo basta con añadir un objeto a «examenes» y volver a construir.
const ASIGNATURAS = [
  {
    id: 'BAE', nombre: 'Bases de datos', color: '#75B6F9',
    examenes: [
      { id: 'primer', titulo: 'Primer examen', unidades: 'Teoría', fecha: 'Octubre 2026',
        descripcion: 'Qué es una base de datos, Open Data, Big Data y bases de datos NoSQL.',
        repasos: [{ ruta: '../../BasesDeDatos/Recursos/ResumenExamenBBDD.pdf' }] },
      { id: 'ut1-4', titulo: 'SQL: CREATE TABLE y consultas', unidades: 'UT1–UT4',
        descripcion: 'Te dan una tabla con sus datos: creas otra con IDENTITY y haces 9 SELECT con funciones, GROUP BY y HAVING. 10 ejercicios de 1 punto (0,5 con un error mínimo).',
        creador: { ruta: '../CreadorExamenBAE/creadorExamenBAE_UT1-4.html', nota: '4 tablas, 76 ejercicios, corrección automática' } },
      { id: 'ut5', titulo: 'Diseño y modelo relacional', unidades: 'UT5',
        descripcion: 'Examen práctico de 8 ejercicios de 1,25: dibujas 3 diagramas E/R a partir de un enunciado, pasas 2 diagramas a modelo relacional y normalizas 3 tablas (clave, forma normal y tablas resultantes).',
        creador: { ruta: '../CreadorExamenBAE/creadorExamenBAE_UT5.html', nota: '9 enunciados E/R y 14 tablas, corrección automática' },
        repasos: [{ ruta: '../../BasesDeDatos/UT5/Apuntes/UT5_T04_Resumen_examen_UT5.pdf' }],
        ayudas: [{ ruta: '../TutorBD.html', titulo: 'TutorBD · aprende paso a paso', nota: 'E/R, paso a relacional y normalización guiados: arrastras las fichas y te explica cada fallo' }] }
    ]
  },
  {
    id: 'ITK', nombre: 'Itinerario personal para la empleabilidad I', color: '#A8864D',
    examenes: [
      { id: 'prl-ut1-2', titulo: 'Salud laboral y gestión de la prevención', unidades: 'UT1–UT2',
        descripcion: 'Cultura preventiva, trabajo y salud, riesgos laborales y gestión de la prevención. Examen de 30 preguntas: 28 tipo test y 2 de desarrollo.',
        creador: { ruta: '../CreadorExamenITK/creadorExamenITK_UT1-2.html', nota: '28 test + 2 desarrollo, el fallo resta 0,1' },
        repasos: [{ ruta: '../../ItinerarioPersonal/UT1-2_PRL/Apuntes/UT1-2_T02_Resumen_y_preguntas_examen.pdf', nota: 'con preguntas de examen' }] },
      { id: 'prl-ut3-5', titulo: 'Factores de riesgo y primeros auxilios', unidades: 'UT3–UT5',
        descripcion: 'Riesgos por condiciones de trabajo, fuego y extintores, y primeros auxilios. Examen de 30 preguntas: 28 tipo test y 2 de desarrollo.',
        creador: { ruta: '../CreadorExamenITK/creadorExamenITK_UT3-5.html', nota: '28 test + 2 desarrollo, el fallo resta 0,1' },
        repasos: [{ ruta: '../../ItinerarioPersonal/UT3-5_PRL/Apuntes/UT3-5_T02_Resumen_y_preguntas_examen.pdf', nota: 'con preguntas de examen' }] }
    ]
  },
  {
    id: 'ETS', nombre: 'Entornos de desarrollo', color: '#FD8127',
    examenes: [
      { id: 'ut1-2', titulo: 'Desarrollo de software e IDE', unidades: 'UT1–UT2',
        descripcion: 'Examen tipo test de 10 preguntas sencillas: software, lenguajes, compilación, ciclo de vida, metodologías ágiles e IDE.',
        creador: { ruta: '../CreadorExamen/simulador.html', nota: '84 preguntas, 10 por examen, registro de fallos' },
        repasos: [{ ruta: '../../EntornosDeDesarrollo/UT1/Apuntes/UT1_T03_Resumen_examen_UT1-UT2.pdf' }] },
      { id: 'ut4-5', titulo: 'Depurador, control de versiones y Scrum', unidades: 'UT4–UT5',
        descripcion: 'Examen tipo test de 10 preguntas sencillas: depurador de Visual Studio (breakpoints, Step Into/Over/Out, ventanas), control de versiones, Git, GitHub y Scrum.',
        creador: { ruta: '../CreadorExamen/creadorExamen_UT4-5.html', nota: '110 preguntas, 10 por examen, registro de fallos' },
        repasos: [{ ruta: '../../EntornosDeDesarrollo/UT4/Apuntes/UT4_T02_Resumen_examen_UT4-UT5.pdf' }] }
    ]
  },
  {
    id: 'DJK', nombre: 'Digitalización aplicada a los sectores productivos', ciclo: 'GS', color: '#094942',
    examenes: [
      { id: 'ut1', titulo: 'Digitalización. Entornos IT y OT', unidades: 'UT1',
        descripcion: 'Qué es la digitalización, historia y tendencias, ventajas, las 8 formas de digitalizarse, tecnologías IT y OT (SCADA, PLC, sensores) y gemelos digitales. Examen de 15 preguntas: 12 tipo test y 3 de desarrollo.',
        creador: { ruta: '../CreadorExamenDJK/creadorExamenDJK_UT1.html', nota: '12 test + 3 desarrollo, el fallo no resta' },
        repasos: [{ ruta: '../../Digitalización/UT1/Apuntes/UT1_T02_IT_OT_Resumen_y_preguntas_examen.pdf', nota: 'con las preguntas más probables' }] },
      { id: 'ut2', titulo: 'Tecnologías habilitadoras digitales', unidades: 'UT2',
        descripcion: 'THD: revoluciones industriales, las tecnologías principales y sus características, digitalizarse, sectores, medio ambiente e impacto en las empresas, más lo expuesto en clase sobre cada THD (RA y RV, nube, ciberseguridad, blockchain, Big Data e IA, robótica e IIoT, gemelos digitales). Examen de 15 preguntas: 12 tipo test y 3 de desarrollo.',
        creador: { ruta: '../CreadorExamenDJK/creadorExamenDJK_UT2.html', nota: '12 test + 3 desarrollo, el fallo no resta' },
        repasos: [{ ruta: '../../Digitalización/UT2/Apuntes/UT2_T02_THD_Resumen_y_preguntas_examen.pdf', nota: 'con las preguntas más probables y anexo de los trabajos de clase' }] }
    ]
  },
  {
    id: 'SSF', nombre: 'Sistemas informáticos', color: '#15427B',
    examenes: [
      { id: 'ut2', titulo: 'Documentación y aplicaciones de propósito general', unidades: 'UT2',
        descripcion: 'Licencias (libre, copyleft, permisivas, propietario, Creative Commons, OEM y suscripción), software según el entorno (on-premise y SaaS, criterios, no-code), tipos de documentación y cómo hacer un informe, ofimática y Drive, WordPress, Markdown, correo (SMTP/IMAP, Para/CC/CCO), FTP y SFTP, búsqueda y utilidades. Examen de 25 preguntas: test, multiselección, enlazar y desarrollo.',
        creador: { ruta: '../CreadorExamenSSF/creadorExamenSSF_UT2.html', nota: '25 preguntas: 15 test, 4 multiselección, 4 enlazar y 2 desarrollo. El test no resta fallos' },
        repasos: [{ ruta: '../../SistemasInformáticos/UT2/Apuntes/UT2_Resumen_y_preguntas_examen.pdf', nota: '98 preguntas tipo test y desarrollo resuelto: correo, README.md, manual de usuario…' }] }
    ]
  },
  {
    id: 'PRO', nombre: 'Programación', color: '#0BB291',
    examenes: [
      { id: 'ut1', titulo: 'Pseudocódigo y diagramas de flujo', unidades: 'UT1',
        descripcion: 'Algoritmos en pseudocódigo y DFD.',
        creador: { ruta: '../CrearPrograma/creadorExamenU1_Programación/creadorExamenU1.html' } },
      { id: 'ut2', titulo: 'Java: condicionales, bucles, funciones, texto y arrays', unidades: 'UT2', fecha: '25-11-2026',
        descripcion: 'Escribir código Java sin clases ni objetos. Incluye el examen real resuelto.',
        creador: { ruta: '../CrearPrograma/creadorExamenU2_Programación/creadorExamenU2.html', nota: '104 ejercicios, examen en papel, fallos' },
        repasos: [{ ruta: '../../../aprendizajeAutonomo/examen-UT2-repaso-v2.pdf', nota: 'con chuleta de Java' }] },
      { id: 'ut3', titulo: 'Java: funciones con arrays, matrices y texto', unidades: 'UT3',
        descripcion: 'Funciones con arrays y texto, sin objetos. Cada examen lleva una pregunta sencilla de arrays bidimensionales.',
        creador: { ruta: '../CrearPrograma/creadorExamenU3_Programación/creadorExamenU3.html', nota: '71 ejercicios (todo lo de UT3 en EVAGD y matrices), examen en papel, fallos' },
        reales: [{ ruta: '../CrearPrograma/creadorExamenU3_Programación/examen-real.html', titulo: 'Examen real · tercer examen', nota: '5 ejercicios, 10 puntos, tal como se hizo en clase' }],
        repasos: [{ ruta: '../../../aprendizajeAutonomo/examen-UT3-repaso.pdf', nota: 'preguntas probables, teoría, leer código y chuleta' }] }
    ]
  },
  {
    id: 'LND', nombre: 'Lenguajes de marcas y sistemas de gestión de información', color: '#C83C3B',
    examenes: [
      { id: 'ut1-2', titulo: 'XML y DTD', unidades: 'UT1–UT2',
        descripcion: 'Cinco ejercicios de 2 puntos: qué es HTML y XML y en qué se diferencian, 5 fallos en un XML, cuáles de 4 XML validan con una DTD, una DTD con 5 huecos y 3 preguntas cortas.',
        creador: { ruta: '../CreadorExamenLND/creadorExamenLND_UT1-2.html', nota: 'como el examen real, corrección automática y por ideas' },
        repasos: [{ ruta: '../../LenguajesDeMarcas/UT1/Apuntes/UT1_T02_Resumen_examen_UT1-UT2.pdf', nota: 'chuletas, errores típicos y ejercicios con solución' }] },
      { id: 'ut3', titulo: 'XPath y XSLT', unidades: 'UT3',
        descripcion: 'Examen práctico sobre un XML: escribir y corregir expresiones XPath, completar una hoja XSLT con huecos, escribir otra entera que haga una tabla HTML y 3 preguntas cortas.',
        creador: { ruta: '../CreadorExamenLND/creadorExamenLND_UT3.html', nota: 'las expresiones y las hojas se ejecutan y se corrigen solas' },
        repasos: [{ ruta: '../../LenguajesDeMarcas/UT3/Apuntes/UT3_T05_Resumen_examen_UT3.pdf', nota: 'chuletas, una hoja XSLT completa y ejercicios con solución' }] }
    ]
  }
];
