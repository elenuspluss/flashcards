// Genera app/decks/examen-cisco.json (preguntas del Tema 4, opción múltiple)
// Formato: una pregunta por bloque; la primera línea es el enunciado y la opción correcta empieza por «*».
// No cambies el texto de preguntas ya publicadas: su identificador (lid) depende de él.
const fs = require('fs');
const crypto = require('crypto');
const out = process.argv[2] || '.';
const TAG = 'tema 4';

const RAW = `
¿Cuál es la finalidad principal de la evaluación de un programa de intervención?
Poner una nota a los participantes del programa.
*Comprobar si el programa consigue los objetivos propuestos y valorar su calidad.
Controlar únicamente el trabajo de los profesionales.
Comparar a los participantes entre sí.

¿Cuándo se realiza la evaluación formativa?
Antes de comenzar el programa.
Únicamente cuando termina el programa.
*Durante el desarrollo del programa, para introducir mejoras.
Después de entregar los resultados finales.

¿Qué diferencia existe entre la evaluación y la calificación?
Son exactamente lo mismo.
*La evaluación es más amplia y la calificación expresa una valoración mediante una nota o resultado.
La calificación sirve para mejorar los programas y la evaluación solo para poner notas.
La evaluación solo se realiza al alumnado.

¿Cuáles son los tres tipos de evaluación según el momento en que se realizan?
Interna, externa y mixta.
Global, parcial y final.
Diagnóstica, formativa y sumativa.
*Inicial, procesual y final.

¿A quién va dirigida la evaluación de un programa de intervención?
Únicamente a los responsables del programa.
Exclusivamente a los profesionales que lo aplican.
*A los responsables, aplicadores, beneficiarios, empresas y sociedad.
Solamente a las personas que reciben la intervención.

¿Cuáles son los tipos de evaluación según el momento en que se realizan?
*Inicial, procesual y final.
Global, parcial y sumativa.
Interna, externa y mixta.

¿Qué caracteriza a la evaluación formativa?
Se realiza antes de comenzar el proceso.
Se realiza únicamente al finalizar el programa.
*Se realiza durante el proceso para orientar y mejorar su desarrollo.

¿Cuál es la finalidad principal de la evaluación de un programa de intervención?
*Identificar los aspectos positivos, negativos y mejorables del programa.
Establecer una nota final para los participantes.
Comprobar únicamente si se han utilizado todos los recursos disponibles.

¿Qué aspectos deben tenerse en cuenta al evaluar un programa de intervención?
Únicamente los resultados obtenidos.
*Las necesidades, el diseño, la planificación, la aplicación y los resultados del programa.
Solamente la opinión de los profesionales.

¿Qué tipos de evaluación existen según el sujeto que la realiza?
Inicial, procesual y final.
Global, parcial y sumativa.
*Autoevaluación, heteroevaluación y coevaluación.

Según la distinción conceptual planteada por De la Orden (1989) en el tema, ¿qué rasgo esencial diferencia a la evaluación frente a la investigación educativa?
Busca formular leyes y teorías generalizables a otros contextos educativos
*Se centra en un fenómeno particular para tomar decisiones inmediatas
Exige una aplicación inmediata en el aula y rechaza cualquier juicio de valor
Se limita a expresar cuantitativa o cualitativamente los logros del alumno

En el cuadro de definiciones sobre evaluación de programas, ¿qué autor o autores la conciben como un examen sistemático de los acontecimientos durante su aplicación y sus consecuencias, con el fin de mejorar tanto ese programa como otros de propósito similar?
Ralph Tyler (1950), al centrarse en el grado de realización de los objetivos educativos.
Michael Scriven (1980), al reducirla a determinar el valor y la calidad de algo.
*Lee Cronbach y colaboradores (1980), al enfocarse en el proceso y su transferencia.
Ramón Pérez Juste (2000), al vincularla exclusivamente con la mejora del personal implicado.

De acuerdo con la tabla comparativa entre evaluación formativa y evaluación sumativa de un programa, ¿en qué aspecto comparten exactamente las mismas exigencias de diseño?
*En requerir medidas válidas y fiables, muestreo suficiente y resultados a tiempo.
En realizar una recogida de información frecuente a lo largo de todo el proceso.
En dirigirse principalmente a los consumidores potenciales para certificar la calidad.
En ser ejecutadas preferentemente por un evaluador externo ajeno al profesorado.

En la evaluación de programas de intervención, ¿qué finalidad cumple específicamente la denominada «función psicológica y sociopolítica»?
Ejercer la autoridad institucional para acreditar y sancionar el cumplimiento normativo.
*Motivar conductas deseadas, promover apoyo público y difundir actividades especiales.
Delimitar los objetivos operativos del programa cuando no están bien articulados.
Contrastar las diferencias entre el diseño teórico del programa y su aplicación real.

En el modelo de «Evaluación Respondiente» de Stake (de enfoque naturista y doce pasos interactivos), ¿qué procedimiento específico se realiza inmediatamente antes de presentar los resultados a las audiencias?
Enunciar las metas del programa en términos de conducta observable y medible.
Evaluar los ritmos del programa mediante el juicio exclusivo de expertos externos.
Elaborar informes finales diferenciados antes de consultar a los participantes.
*Validar la información recogida contrastándola con los distintos grupos implicados.

La característica que diferencia principalmente la evaluación de la investigación educativa es que la evaluación:
Utiliza metodologías menos sistemáticas.
Persigue conocimiento generalizable.
*Está orientada a la toma de decisiones sobre una realidad concreta.
Se basa principalmente en métodos cualitativos.

Según Pérez Juste, la evaluación de programas requiere información:
Subjetiva y flexible.
*Rigurosa, válida y fiable.
Exclusivamente cualitativa.
Recogida al final del proceso.

Una evaluación formativa difiere de una sumativa porque la primera:
Analiza el grado de consecución de los objetivos.
*Facilita la toma de decisiones durante la implementación del programa.
Valora la rentabilidad de la intervención.
Determina la continuidad o cancelación del programa.

La evaluación externa aporta principalmente:
Mayor conocimiento contextual.
*Mayor independencia en los juicios emitidos.
Mejor acceso a la información informal.
Mayor implicación emocional.

Según la procedencia de los evaluadores, la evaluación puede ser:
Inicial o final.
Global o parcial.
*Interna, externa, mixta o autoevaluación.
Diagnóstica o sumativa.

¿Qué se entiende por evaluación?
Un proceso para asignar calificaciones a los estudiantes.
*Un proceso de recogida de información para determinar el valor y la calidad de algo y tomar decisiones.
Una técnica de observación exclusivamente educativa.
Un procedimiento de investigación científica generalizable.

¿Cuál de las siguientes funciones corresponde a la evaluación formativa?
Certificar la calidad final del programa.
Rendir cuentas una vez finalizado el programa.
*Recoger información durante el desarrollo para introducir mejoras.
Determinar el impacto económico exclusivamente.

Según el momento en que se realiza, la evaluación diagnóstica es:
Final.
*Inicial.
Procesual.
De impacto.

¿Cuál de los siguientes aspectos forma parte de la evaluación de programas?
Únicamente los resultados finales.
Solo las necesidades iniciales.
*Las necesidades, el diseño, la implementación, el proceso y los resultados.
Exclusivamente el trabajo de los profesionales implicados.

¿Qué tipo de evaluación realiza el propio alumno sobre su aprendizaje?
Heteroevaluación.
Coevaluación.
Evaluación externa.
*Autoevaluación.

¿Qué es la coevaluación?
*La evaluación realizada conjuntamente por profesor y alumno.
La evaluación que realiza una persona sobre sí misma.
La evaluación realizada exclusivamente por la Administración Educativa.
La evaluación realizada únicamente por un experto independiente.

¿Qué diferencia fundamental existe entre evaluación e investigación?
La investigación busca decisiones inmediatas y la evaluación de leyes generales.
Ambas tienen como finalidad exclusiva obtener calificaciones.
*La evaluación busca valorar y tomar decisiones sobre un fenómeno particular; la investigación busca conocimiento generalizable.
La evaluación no necesita recoger información sistemática.

Según Ralph Tyler, ¿en qué debe centrarse principalmente la evaluación?
*En determinar si se han cumplido los objetivos educativos.
En conocer exclusivamente la satisfacción de los beneficiarios.
En estudiar las opiniones de los evaluadores externos.
En analizar únicamente los recursos económicos utilizados.

¿Cuál es la finalidad principal de la evaluación de un programa de intervención?
Asignar una calificación a los participantes.
*Comprobar si consigue las necesidades y cambios previstos y con qué calidad.
Controlar exclusivamente el trabajo de los profesionales.
Determinar únicamente el coste económico del programa.

Una evaluación realizada al comienzo de un programa para identificar necesidades y conocer la situación de partida es:
Evaluación sumativa.
Evaluación procesual.
Evaluación de impacto.
*Evaluación inicial o diagnóstica.

¿Cuál es la finalidad principal de la evaluación de un programa de intervención?
Determinar únicamente la calificación de los participantes.
*Comprobar si consigue los cambios previstos y con qué calidad.
Investigar conocimientos que puedan generalizarse a otras situaciones.
Controlar exclusivamente el trabajo de los profesionales.

¿Qué caracteriza principalmente a la evaluación formativa de un programa?
Valorar la eficacia del programa cuando ha terminado.
Certificar la calidad definitiva del programa.
*Recoger información durante el desarrollo para introducir mejoras.
Determinar exclusivamente el impacto final del programa.

¿Qué tipo de evaluación realiza el propio alumno sobre su aprendizaje?
Heteroevaluación.
Coevaluación.
Evaluación externa.
*Autoevaluación.

¿Qué afirmaciones sobre la evaluación de programas son correctas?
Permite conocer las necesidades que originan el programa.
Analiza la planificación y los recursos necesarios.
Valora los resultados y el impacto del programa.
*Todas son correctas.

¿Cuál de las siguientes afirmaciones sobre los destinatarios de la evaluación es correcta?
La evaluación está dirigida exclusivamente a los responsables del programa.
Los beneficiarios son los únicos destinatarios de la evaluación.
Las empresas y la sociedad no forman parte de los grupos destinatarios.
*Todas son falsas.

¿Qué término se define como la verificación de resultados sin llegar a emitir una valoración sobre ellos?
Medición
Estimación
Seguimiento
*Control

¿Cuál es una característica propia de la evaluación sumativa frente a la formativa?
Su propósito principal es mejorar el programa durante su ejecución
*Su realización por parte de un evaluador externo
La recogida frecuente de información sobre el terreno
Su audiencia principal son los administradores y el personal del programa.

¿Qué modalidad combina la evaluación interna y la externa para contrastar divergencias o concordancias?
Autoevaluación
*Evaluación mixta (o coevaluación)
Evaluación de impacto
Evaluación procesual

¿A qué error o vicio de la evaluación corresponde el «principio de indeterminación» descrito en el tema?
A evaluar sin criterios previos («tirar el dardo y poner la diana después»)
A convertir la evaluación en un trámite formal y rutinario
*A la relación inversa entre exactitud y amplitud al captar la realidad sociocultural
A confundir los intereses de los distintos niveles implicados

¿Qué rasgo distingue el enfoque de «evaluación respondiente» de Stake frente al enfoque orientado al logro de objetivos de Tyler?
La formulación exclusiva de metas en términos de conducta observable en cinco fases fijas
*La asunción de la pluralidad de valores y un orden no lineal e iterativo.
La renuncia a contrastar la información con los grupos implicados
La restricción del análisis únicamente a los resultados finales cuantitativos.

La evaluación inicial es:
*Diagnóstica, pronóstica y previsora
Orientadora, reguladora y motivadora
Integradora, promocional y acreditativa
Diagnóstica, orientadora e integradora

¿Qué es la investigación?
Es un proceso que busca información para la valoración y la toma de decisiones inmediatas.
Es la expresión cualitativa o cuantitativa del juicio de valor que emitimos sobre la actividad y logros del alumno.
*Es un procedimiento que busca conocimiento generalizable y conclusiones, no tiene una aplicación inmediata.
Es una actividad inherente a toda actividad humana intencional, cuyo objetivo es determinar el valor de algo.

Según la procedencia de los evaluadores, la evaluación puede ser:
Formativa, sumativa o de impacto
*Externa, interna, mixta o autoevaluación
Inicial, procesual o final
Inicial, formativa o externa

Según Scriven (1980), la evaluación de programas es:
“El proceso para determinar en qué medida los objetivos educativos han sido realizados”
*“El proceso de determinar el valor y la calidad de algo, siendo las evaluaciones el resultado de dicho proceso”
“Un examen sistemático de los acontecimientos que ocurren durante el proceso de aplicación de un programa y las consecuencias que derivan del mismo, con el fin de ayudar a su mejora y a la de otros programas”
“El proceso sistemático de recogida de información rigurosa orientado a valorar la calidad y los logros de un programa, como base para la posterior toma de decisiones de mejora”

La finalidad de la evaluación es:
*Comprobar si un plan, proyecto o un programa, elaborado para dar respuesta a unas necesidades determinadas y producir el cambio pretendido lo consigue y la calidad con que lo haga.
Motivar e incentivar una conducta deseada, promover apoyo público e incrementar el conocimiento de unas actividades especiales
Proporcionar un plan preciso de evaluación que incluya estrategias de información y formación para lograr la colaboración e implicación de todos.
Informar a todos los implicados en la institución y en el programa de la intención de la evaluación, de sus objetivos y de los ámbitos en los que se va a centrar.

¿Qué es la evaluación?
El proceso de establecer normas.
El proceso de transmitir información.
*El proceso de determinar el valor y la calidad de algo.
El proceso de organizar actividades.

¿Qué aspectos se deben evaluar?
El grado de desarrollo de las capacidades.
La adquisición de capacidades, procedimientos y actividades.
Los agentes, los procesos y los resultados.
*Todas las anteriores.

¿Cuál es el objetivo principal de la evaluación?
*Determinar el valor de algo mediante una actividad sistemática.
Realizar actividades humanas sin planificación.
Conseguir resultados sin analizar el proceso.
Identificar únicamente los errores cometidos.

¿Qué es la investigación?
Es un procedimiento simple sin ningún fin.
*Es un procedimiento que busca conocimiento generalizable, conclusiones y no tiene aplicación inmediata.
Es una manera de buscar información y tarda mucho su proceso.
Es un procedimiento que no busca conocimiento, solo conclusiones.

¿Cuál es la finalidad de la evaluación formativa?
Valorar únicamente los resultados finales del programa.
*Recoger información durante el desarrollo del programa para introducir mejoras y cambios.
Determinar si se han alcanzado los objetivos al finalizar el programa.
Comparar los resultados de diferentes programas.

¿Qué caracteriza principalmente a la evaluación formativa?
Valorar los resultados finales.
*Introducir mejoras durante el programa.
Comprobar el impacto social.
Justificar los recursos económicos.

¿Qué tipo de evaluación realizan profesionales del centro que no participan en el programa?
Externa.
Mixta.
Autoevaluación.
*Interna.

Confundir los datos numéricos con la valoración de los resultados se denomina:
Subjetivismo.
Sectarismo.
*Identificación de la medida con la evaluación.
Burocratización.

¿Qué caracteriza al principio de indeterminación?
*A mayor exactitud, menor amplitud del conocimiento.
A mayor participación, menor objetividad.
A mayor información, mayor subjetividad.
A menor planificación, mayor precisión.

¿Qué función busca conseguir mejores resultados utilizando el mínimo de recursos?
Sistematizadora.
Adaptativa.
Motivadora.
*Optimizadora.

¿Cuál es la finalidad principal del Aprendizaje Basado en Problemas (ABP)?
Transmitir los conocimientos mediante explicaciones del profesor.
*Desarrollar aprendizajes activos a través de la resolución de problemas.
Evaluar los conocimientos mediante pruebas individuales.
Fomentar el aprendizaje mediante la memorización de contenidos.

En el modelo Flipped Classroom o clase invertida, ¿qué actividad se realiza principalmente fuera del aula?
La resolución de dudas mediante un debate grupal.
La realización de actividades cooperativas.
*El visionado de materiales digitales para trabajar los contenidos.
La reflexión colectiva sobre los aprendizajes adquiridos.

¿Qué caracteriza al aprendizaje cooperativo?
La realización de actividades individuales con objetivos personales.
La transmisión de conocimientos por parte del docente.
La distribución de tareas sin interacción entre los integrantes.
*La consecución de un objetivo común mediante el trabajo conjunto.

En un Scape Room educativo, ¿qué función cumplen las pistas preparadas por el docente?
*Facilitar la resolución de los retos cuando el alumnado necesita ayuda.
Sustituir las actividades relacionadas con los contenidos curriculares.
Establecer las calificaciones finales de los participantes.
Organizar los grupos según el nivel de conocimientos.

¿Cuál es uno de los beneficios del Aprendizaje Basado en Proyectos?
Favorecer exclusivamente el aprendizaje individual.
*Desarrollar habilidades de colaboración y toma de decisiones.
Centrar el aprendizaje en la memorización de contenidos.
Trabajar las distintas áreas de forma independiente.

La característica que distingue la evaluación de la medición es:
La cuantificación de los resultados obtenidos.
*La emisión de juicios de valor fundamentados que orientan la toma de decisiones.
El registro sistemático de datos durante la intervención.
La comprobación de los resultados alcanzados.

La evaluación formativa tiene como finalidad principal:
Certificar la calidad del programa una vez finalizado.
Valorar la repercusión del programa sobre el entorno.
Identificar las necesidades existentes antes de iniciar el programa.
*Proporcionar información durante el desarrollo del programa para introducir mejoras.

La evaluación externa se caracteriza por:
*Ser realizada por profesionales ajenos a la institución que se evalúa.
Ser realizada exclusivamente por los responsables del programa.
Combinar la participación de evaluadores internos y externos.
Ser realizada por los propios participantes sobre sus actuaciones.

En la evaluación de programas de intervención, el sectarismo consiste en:
Reducir la evaluación a la cuantificación de los resultados.
Confundir los diferentes niveles y objetos de evaluación.
*Introducir parcialidad en la selección y difusión de la información debido a prejuicios o intereses.
Establecer los criterios de evaluación después de finalizar el programa.

Los destinatarios de la evaluación de un programa de intervención son:
Los profesionales encargados de ejecutar el programa.
*Los diferentes grupos implicados en el programa, sus beneficiarios y la sociedad.
Los responsables institucionales que financian el programa.
Los evaluadores encargados de analizar los resultados.

En el marco de la intervención educativa, ¿cuál es la característica principal que distingue a la calificación respecto a la evaluación?
Es un proceso global e integral que abarca el análisis del contexto y la toma de decisiones institucionales.
*Consiste exclusivamente en la expresión cualitativa o cuantitativa del juicio de valor sobre los logros del alumno.
Se realiza de forma externa al centro educativo mediante la Administración Educativa.
Constituye la fase previa del diagnóstico orientada a prever las necesidades del programa.

¿Cuál es la finalidad primordial de la evaluación formativa durante el desarrollo de un programa?
Certificar formalmente la calidad del programa ante consumidores o audiencias externas.
Asignar una calificación acreditativa final al alumnado participante para decidir su promoción.
*Recoger información útil y a tiempo para introducir cambios y mejoras en el funcionamiento del programa.
Evaluar únicamente los costos económicos finales en relación con los beneficios financieros obtenidos.

En el modelo de «Evaluación orientada al logro de los objetivos» de Ralph Tyler, ¿cuál es la primera fase del proceso evaluativo?
Recoger los datos de la realidad mediante observaciones cuantitativas.
*Identificar y enunciar las metas del programa en términos de conducta observable.
Contrastar los hallazgos con los diferentes grupos de audiencias implicados.
Seleccionar comités externos y jueces evaluadores independientes.

Dentro del proceso de evaluación de programas, ¿qué aspecto se analiza específicamente en la dimensión de implantación?
La valoración de los efectos secundarios y el retorno económico a largo plazo.
*La adecuación de las estrategias, actividades, secuencias y recursos a la situación de partida.
El estudio exclusivo del contexto sociocultural anterior al diseño del proyecto.
La acreditación de la cualificación profesional del personal en el informe de cierre.

¿Qué condición previa es indispensable para que la evaluación de un programa de intervención sea factible y rigurosa?
Que el programa haya sido diseñado e implementado por un evaluador externo de forma exclusiva.
*Que los objetivos estén articulados adecuadamente para derivar indicadores medibles y el programa esté aplicado en su mayoría.
Que la evaluación sea de carácter sumativo y se enfoque únicamente en los rendimientos finales del alumnado.
Que se hayan eliminado por completo los efectos no planificados durante la ejecución.

Según Scriven (1980), ¿qué es la evaluación?
Un proceso de recogida de datos cuantitativos para medir resultados.
*Un proceso de determinar el valor y la calidad de algo, cuyo resultado es una valoración.
Una técnica de control para comprobar si se han cumplido los objetivos.
Un procedimiento para comparar los resultados económicos de un programa.

¿Cuál es la principal diferencia entre la evaluación formativa y la evaluación sumativa?
La formativa la realizan siempre evaluadores externos y la sumativa evaluadores internos.
La formativa se centra en los resultados finales y la sumativa en el desarrollo del programa.
*La formativa busca mejorar el programa durante su desarrollo y la sumativa valorar sus resultados finales.
Ambas tienen la misma finalidad, pero utilizan diferentes instrumentos de recogida de datos.

¿Qué caracteriza principalmente a la evaluación procesual?
Se realiza antes de comenzar el programa para detectar necesidades.
*Se lleva a cabo durante la ejecución del programa, recogiendo información continua y sistemática.
Se realiza únicamente al finalizar el programa para valorar sus resultados.
La llevan a cabo exclusivamente evaluadores externos.

¿Qué diferencia existe entre la evaluación externa y la evaluación interna?
La externa la realizan los responsables del programa y la interna, personas ajenas a la institución.
*La externa la realizan evaluadores ajenos a la institución y la interna, profesionales de la institución que no intervienen en el programa.
Ambas las realizan exclusivamente los responsables directos del programa.
La interna se realiza al finalizar el programa y la externa, antes de iniciarlo.

¿Qué debe tenerse en cuenta para realizar adecuadamente una evaluación de programas?
Recoger únicamente los resultados finales y compararlos con los objetivos iniciales.
Centrarse en el trabajo del evaluador y evitar la participación de los beneficiarios.
*Analizar necesidades y contexto, diseño, aplicación y resultados; planificar la recogida de información y utilizarla para orientar decisiones y mejoras.
Realizar una medición de resultados sin necesidad de analizar el proceso ni las condiciones de aplicación.

¿Para qué se evalúa un programa de intervención?
Para elegir el nombre del programa.
*Para valorar su funcionamiento y tomar decisiones de mejora.
Para preparar la lista de participantes.
Para organizar el calendario de actividades.

¿Cuál es el primer paso del proceso de evaluación?
Formular juicios.
Tomar decisiones.
Presentar los resultados.
*Recoger información.

¿En qué momento se realiza la evaluación inicial o diagnóstica?
*Antes de aplicar el programa.
A mitad del programa.
Al terminar el programa.
Durante el seguimiento posterior.

¿Qué se comprueba al analizar los resultados de un programa?
Cómo se redactaron las actividades.
Qué materiales se eligieron al inicio.
*En qué medida se alcanzaron los objetivos.
Cómo se asignaron las tareas al equipo.

¿Para qué se evalúa un programa de intervención?
Para elegir el nombre del programa.
*Para valorar su funcionamiento y tomar decisiones de mejora.
Para preparar la lista de participantes.
Para organizar el calendario de actividades.

¿Cuál es el primer paso del proceso de evaluación?
Formular juicios.
Tomar decisiones.
Presentar los resultados.
*Recoger información.

¿En qué momento se realiza la evaluación inicial o diagnóstica?
*Antes de aplicar el programa.
A mitad del programa.
Al terminar el programa.
Durante el seguimiento posterior.

¿Qué se comprueba al analizar los resultados de un programa?
Cómo se redactaron las actividades.
Qué materiales se eligieron al inicio.
*En qué medida se alcanzaron los objetivos.
Cómo se asignaron las tareas al equipo.

¿Cuál es la finalidad principal de la evaluación de programas?
*Comprobar si el programa responde a las necesidades planteadas y valorar la calidad de sus resultados.
Establecer una calificación numérica para las personas participantes.
Controlar exclusivamente el trabajo de los profesionales que aplican el programa.
Determinar los recursos económicos necesarios para iniciar una intervención.

¿Qué caracteriza a la evaluación formativa?
Se realiza únicamente cuando el programa ha terminado.
*Se desarrolla desde el inicio y durante la aplicación del programa para introducir mejoras.
Su finalidad principal es certificar la calidad final del programa.
Se centra exclusivamente en valorar los resultados económicos.

Según el sujeto que realiza la evaluación, ¿qué es la coevaluación?
La evaluación realizada exclusivamente por el profesor.
La evaluación realizada por una persona externa a la institución.
*La evaluación realizada conjuntamente por el profesor y el alumno.
La evaluación que realiza cada alumno sobre su propio aprendizaje.

¿Qué elementos se incluyen en la evaluación de un programa de intervención?
Únicamente los resultados obtenidos al finalizar el programa.
Solamente los objetivos y los recursos económicos.
Exclusivamente las actividades desarrolladas por los participantes.
*Las necesidades del contexto, el diseño, la planificación, la aplicación y los resultados del programa.

¿Qué caracteriza a la evaluación sumativa?
*Valora la eficacia del programa en su totalidad una vez que ha finalizado.
Identifica las necesidades iniciales antes de diseñar el programa.
Recoge información durante el desarrollo para introducir cambios de mejora.
Se centra en modificar los objetivos antes de comenzar la intervención.

Según la evaluación de Scriven (1980), la evaluación es un proceso cuyo objetivo principal es:
*Determinar el valor y la calidad de algo, siendo las evaluaciones el resultado de dicho proceso.
Medir cuantitativamente los conocimientos teóricos del alumnado al final de una etapa escolar.
Analizar los efectos producidos por una intervención educativa.
Obtener información para fundamentar decisiones sobre un programa.

La función de evaluación formativa se caracteriza por:
Valorar la eficacia global del programa una vez finalizado.
Comparar los resultados obtenidos con los de otros programas similares.
*Recoger información durante el desarrollo del programa para favorecer su mejora.
Certificar oficialmente la calidad alcanzada por el programa.

La calificación puede entenderse como:
Un proceso amplio de valoración y toma de decisiones.
La recogida sistemática de información para mejorar programas.
*La expresión cualitativa o cuantitativa de un juicio de valor.
Un procedimiento de investigación educativa.

La evaluación formativa y sumativa se diferencian fundamentalmente en:
La persona que la realiza.
*La finalidad que persiguen.
Los instrumentos que utilizan.
El lugar donde se desarrolla.

La evaluación diagnóstica tiene como propósito principal:
Certificar los resultados alcanzados.
Comprobar la satisfacción de los participantes.
Valorar el impacto final del programa.
*Detectar necesidades y conocer la situación de partida.

¿Cuáles son las tres fases secuenciales que integran el proceso de evaluación?
Medir la conducta, aplicar un examen y clasificar a los participantes.
*Obtener información, formular juicios y tomar decisiones.
Diagnosticar necesidades, sancionar las deficiencias y emitir una certificación.

Según el temario, ¿qué caracteriza a la calificación a diferencia de la evaluación?
*Es la expresión cualitativa o cuantitativa del juicio de valor emitido sobre los logros del alumnado.
Es un proceso amplio y sistemático para determinar el valor general de cualquier actividad humana.
Es la recogida inicial de necesidades antes de diseñar una intervención.

¿Cómo se define un "programa" en el ámbito de la evaluación de intervenciones?
Un título formal emitido por la Administración Educativa para acreditar a los alumnos.
*Un conjunto especificado de acciones humanas y recursos materiales organizados para resolver un problema social o personal.
Un examen sistemático que realiza únicamente un evaluador externo al finalizar un proyecto.

En las dimensiones de la evaluación, ¿cuáles son los rasgos distintivos de la evaluación formativa?
Su propósito es certificar la calidad del programa y la realiza un evaluador externo.
*Su propósito es mejorar el programa y la lleva a cabo un evaluador interno.
Su finalidad principal es rendir cuentas a los consumidores potenciales al terminar el proceso.

En el enfoque de "Evaluación orientada al logro de los objetivos" de Ralph Tyler, ¿cuál es la primera fase del proceso?
*Identificar y enunciar las metas del programa en términos de conducta observable.
Elaborar los instrumentos de recogida de datos.
Interpretar los hallazgos y elaborar recomendaciones de mejora.

Según su extensión, ¿cómo se clasifica la evaluación?
Inicial y final.
Interna y externa.
*Global y parcial.
Formativa y sumativa.

¿Qué funciones tiene la evaluación inicial?
*Diagnóstica, pronóstica y previsora.
Orientadora, reguladora y motivadora.
Integradora, promocional y acreditativa.
Administrativa y participativa.

¿Qué dos situaciones se comparan al evaluar un programa de intervención?
La situación familiar y la escolar.
La situación económica y la social.
La situación del profesor y del alumno.
*La situación prevista y la situación real.

Según Scriven, ¿en qué consiste la evaluación?
En comprobar únicamente si se han alcanzado los objetivos.
*En determinar el valor y la calidad de algo.
En establecer nuevas teorías educativas.
En recoger exclusivamente datos numéricos.

¿Cuál es la primera actuación que debe realizarse al abordar la evaluación de un programa?
Comprobar los resultados finales.
Valorar la satisfacción de los participantes.
*Estudiar las necesidades y el contexto que han originado el programa.
Realizar el seguimiento de su aplicación.
`;

const cards = [];
const seen = new Set();
let dup = 0;
for (const block of RAW.trim().split(/\n\s*\n/)) {
  const [q, ...lines] = block.split('\n').map(s => s.trim()).filter(Boolean);
  const a = lines.findIndex(l => l.startsWith('*'));
  const opts = lines.map(l => l.replace(/^\*/, ''));
  if (a < 0 || lines.filter(l => l.startsWith('*')).length !== 1 || opts.length < 3) throw new Error('Pregunta mal formada: ' + q);
  const key = q + '|' + [...opts].sort().join('|');
  if (seen.has(key)) { dup++; continue; } // la misma pregunta repetida en el PDF
  seen.add(key);
  // «Todas…» tiene que quedarse al final, así que esas no se barajan
  const shuffle = !opts.some(o => /^Todas /i.test(o));
  cards.push({ type: 'mc', d: { q, opts, a, shuffle }, tags: [TAG] });
}

cards.forEach(c => { c.lid = crypto.createHash('md5').update(c.type + JSON.stringify(c.d)).digest('hex').slice(0, 12); });
const deck = { app: 'flashcards-deck', v: 1, name: 'Examen Cisco', emoji: '📝', color: '#0a84ff', lang: 'es-ES', cards };
fs.writeFileSync(out + '/examen-cisco.json', JSON.stringify(deck, null, 1));

// Actualiza solo la entrada de este mazo en el índice de la Biblioteca
const idxFile = out + '/index.json';
const idx = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, 'utf8')) : [];
const entry = { file: 'examen-cisco.json', name: deck.name, emoji: deck.emoji, desc: 'Tema 4 · Evaluación de programas · tipo test', count: cards.length };
const i = idx.findIndex(x => x.file === entry.file);
if (i >= 0) idx[i] = entry; else idx.push(entry);
fs.writeFileSync(idxFile, JSON.stringify(idx, null, 1));
console.log(cards.length, 'preguntas;', dup, 'repetidas omitidas;', cards.filter(c => !c.d.shuffle).length, 'sin barajar');
