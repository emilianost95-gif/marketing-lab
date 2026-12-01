import type { Lesson } from '../types';

/**
 * Currículum de 16 conceptos. Cada lección: explicación breve, ejemplo con Ñamfri Burgers,
 * idea clave y un ejercicio de decisión con feedback razonado (no "correcto/incorrecto").
 */
export const LESSONS: Lesson[] = [
  {
    id: 'fundamentos', order: 1, title: 'Marketing fundamental', tagline: 'Crear valor que alguien quiera comprar',
    explanation: [
      'Marketing no es "hacer publicaciones". Es entender qué problema tiene alguien, diseñar una oferta que lo resuelva mejor que las alternativas, y hacer que esa persona la encuentre, la entienda y la compre.',
      'Las 4P siguen siendo un buen mapa mental: Producto (qué vendés), Precio (cuánto y cómo cobrás), Plaza (dónde y cómo llega) y Promoción (cómo lo comunicás). Si una falla, la promoción no la salva.',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'El producto es excelente (carne molida en el día, pan brioche propio). La promoción funciona: la gente los conoce. Pero la "plaza" falla: WhatsApp tarda 14 minutos en responder y la carta no muestra cómo pedir. Más publicidad no arregla eso.' },
    keyIdea: 'Antes de comunicar más, revisá si el problema está en el producto, el precio, la distribución o la comunicación.',
    exercise: {
      id: 'q', prompt: 'Ñamfri Burgers tiene mucha visibilidad pero pocos pedidos. ¿Cuál es el primer paso más sensato?',
      options: [
        { id: 'a', label: 'Duplicar el presupuesto en publicidad', score: 25, why: 'buscás más volumen para compensar la baja conversión', worksIf: 'el problema fuera de alcance, pero los datos dicen que ya hay awareness', risk: 'pagar por traer más gente a un proceso de compra que ya pierde clientes' },
        { id: 'b', label: 'Revisar el recorrido de compra: cómo pide alguien que ya quiere pedir', score: 95, why: 'atacás el punto donde el interés no se convierte en venta', worksIf: 'encontrás fricciones concretas (respuesta lenta, sin precios, sin link directo)', risk: 'mínimo: puede requerir cambios operativos, no solo de comunicación' },
        { id: 'c', label: 'Bajar todos los precios un 20%', score: 35, why: 'asumís que el precio es la barrera', worksIf: 'los datos mostraran abandono al ver precios', risk: 'erosionar un margen del 42% y posicionarte como burger barata cuando tu diferencial es calidad' },
      ],
    },
    missionId: 'm01',
  },
  {
    id: 'cliente-ideal', order: 2, title: 'Cliente ideal', tagline: 'Si le hablás a todos, no le hablás a nadie',
    explanation: [
      'El cliente ideal (buyer persona) es una representación semi-ficticia de quien más valor te genera y a quien mejor servís. Incluye datos demográficos, pero sobre todo motivaciones, frenos y contexto de compra.',
      'Lo importante no es "22 años, mujer", sino "pide cuando se junta con amigas, compara precios en Instagram y decide en 5 minutos".',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'Carlos (35, dos hijos) no busca promociones: busca que las burgers lleguen a tiempo, calientes, y que a los niños les gusten. Un mensaje de "2x1 para estudiantes" no le habla a él.' },
    keyIdea: 'Un buen persona describe la situación de compra, no solo la demografía.',
    exercise: {
      id: 'q', prompt: '¿Qué dato es más útil para diseñar un mensaje para Carlos?',
      options: [
        { id: 'a', label: 'Tiene 35 años y vive en el centro', score: 40, why: 'es un dato demográfico real', worksIf: 'lo usás para segmentar anuncios geográficamente', risk: 'no te dice qué decirle ni cuándo' },
        { id: 'b', label: 'Pide el viernes a las 20:00 porque llega cansado y no quiere cocinar', score: 95, why: 'describe el momento, la motivación y el dolor', worksIf: 'lo convertís en horario de anuncio + mensaje ("Hoy no cocines")', risk: 'hay que validarlo con datos de pedidos reales' },
        { id: 'c', label: 'Le gusta la burger', score: 15, why: 'es cierto', worksIf: 'nunca: no diferencia a Carlos de nadie', risk: 'crear mensajes genéricos que compiten solo por precio' },
      ],
    },
    missionId: 'm02',
  },
  {
    id: 'segmentacion', order: 3, title: 'Segmentación', tagline: 'Elegir también es renunciar',
    explanation: [
      'Segmentar es dividir el mercado en grupos con necesidades parecidas y decidir a cuál atender primero. Con presupuesto limitado, concentrarte gana: más frecuencia de mensaje sobre menos gente = más recordación.',
      'Criterios para priorizar un segmento: tamaño, valor (ticket × frecuencia), facilidad de alcanzarlo y encaje con tu diferencial.',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'Martina compra seguido pero con ticket bajo y sensible a promos. Carlos compra menos veces pero con ticket casi doble. Sofía valora calidad: encaja perfecto con la carne molida en el día, pero es un grupo más chico.' },
    keyIdea: 'El segmento prioritario es donde se cruzan valor, alcance y ventaja competitiva.',
    exercise: {
      id: 'q', prompt: 'Con CLP 300.000 al mes, ¿qué estrategia de segmentación tiene más sentido para empezar?',
      options: [
        { id: 'a', label: 'Un segmento principal y un mensaje fuerte para él', score: 92, why: 'concentrás presupuesto y aprendizaje', worksIf: 'elegís un segmento con valor y encaje con tu diferencial', risk: 'dejar de lado temporalmente a otros públicos' },
        { id: 'b', label: 'Los tres segmentos a la vez con el mismo anuncio', score: 30, why: 'maximizás alcance teórico', worksIf: 'tuvieras un mensaje universal muy fuerte (raro)', risk: 'mensaje tibio para todos y presupuesto diluido' },
        { id: 'c', label: 'Tres campañas separadas de CLP 100.000', score: 60, why: 'personalizás el mensaje', worksIf: 'cada campaña llega a volumen suficiente para aprender', risk: 'poco presupuesto por campaña: datos ruidosos y conclusiones falsas' },
      ],
    },
    missionId: 'm02',
  },
  {
    id: 'propuesta-valor', order: 4, title: 'Propuesta de valor', tagline: 'La razón concreta para elegirte',
    explanation: [
      'La propuesta de valor responde: ¿por qué alguien debería comprarte a vos y no a la alternativa? Debe ser clara (se entiende en 5 segundos), relevante (resuelve algo que importa), diferenciada (la competencia no puede decir lo mismo) y específica (con pruebas).',
      'Plantilla útil: "Para [público] que necesita [problema], [marca] ofrece [solución], a diferencia de [competencia], porque [diferenciador]".',
    ],
    example: { title: 'En Ñamfri Burgers', body: '"La mejor burger de la ciudad" es vago y cualquiera lo dice. "Carne molida esta mañana, en tu puerta en 35 minutos o la próxima va por nosotros" es específico y verificable.' },
    keyIdea: 'Si tu competencia puede copiar la frase tal cual, no es una propuesta de valor.',
    exercise: {
      id: 'q', prompt: '¿Cuál es la propuesta de valor más fuerte para Ñamfri Burgers?',
      options: [
        { id: 'a', label: '"Las burgers más ricas, con amor"', score: 15, why: 'transmite calidez', worksIf: 'solo como tono de marca, no como propuesta', risk: 'es genérica e inverificable: no da razones para cambiar de hamburguesería' },
        { id: 'b', label: '"Carne molida hoy y pan brioche propio, en tu puerta en 35 min"', score: 92, why: 'combina calidad demostrable y un beneficio de servicio medible', worksIf: 'la operación cumple los 35 minutos', risk: 'si no cumplís el tiempo, la promesa se vuelve en contra' },
        { id: 'c', label: '"La burger más barata del centro"', score: 30, why: 'el precio es fácil de entender', worksIf: 'tu estructura de costos permitiera ganar la guerra de precios', risk: 'contradice tu diferencial de calidad y te enfrenta a cadenas con más escala' },
      ],
    },
    missionId: 'm03',
  },
  {
    id: 'branding', order: 5, title: 'Branding', tagline: 'Lo que la gente dice de vos cuando no estás',
    explanation: [
      'La marca es la suma de percepciones: nombre, visual, tono, experiencia de servicio y lo que otros cuentan. El branding es gestionar esas percepciones para que sean consistentes con la propuesta de valor.',
      'Consistencia > creatividad aislada. Una marca que se ve, suena y se comporta igual en cada punto de contacto se recuerda.',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'Si la comunicación dice "artesanal y premium" pero la caja es genérica y el WhatsApp responde con "k kieres", la marca se rompe en el punto de contacto más importante.' },
    keyIdea: 'Cada punto de contacto (caja, WhatsApp, delivery) es branding.',
    exercise: {
      id: 'q', prompt: 'Ñamfri tiene fotos muy cuidadas en Instagram. ¿Qué mejora de branding tendría más impacto hoy?',
      options: [
        { id: 'a', label: 'Cambiar el logo por uno más moderno', score: 25, why: 'buscás verte más actual', worksIf: 'el logo actual fuera ilegible o dañara la percepción', risk: 'gastar energía en algo que no es el cuello de botella' },
        { id: 'b', label: 'Estandarizar la atención por WhatsApp (tono, tiempos, respuestas rápidas)', score: 90, why: 'alineás la experiencia con la promesa premium', worksIf: 'el equipo lo aplica en hora punta', risk: 'requiere entrenar al equipo, no solo diseñar' },
        { id: 'c', label: 'Publicar más seguido con el mismo estilo', score: 55, why: 'reforzás presencia', worksIf: 'el contenido además guía a la compra', risk: 'más de lo mismo no resuelve la inconsistencia en la venta' },
      ],
    },
    missionId: 'm03',
  },
  {
    id: 'copywriting', order: 6, title: 'Copywriting', tagline: 'Palabras que mueven a actuar',
    explanation: [
      'El copy persuasivo tiene una estructura: Hook (detiene el scroll), Beneficio (qué gana la persona), Oferta (por qué ahora) y CTA (qué hacer exactamente).',
      'Principios: hablá de la persona, no de vos ("tu cena resuelta" > "somos los mejores"); concreto > abstracto; un solo CTA claro; reducí la fricción en el CTA ("un mensaje y listo").',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'Débil: "Somos Ñamfri Burgers, la mejor burger artesanal." Fuerte: "¿Viernes y cero ganas de cocinar? Combo Familiar recién hecho en 35 min. Escribinos por WhatsApp y listo."' },
    keyIdea: 'Un CTA vago ("seguinos") no vende; uno concreto y sin fricción sí.',
    exercise: {
      id: 'q', prompt: '¿Qué CTA convierte mejor para un post que busca pedidos?',
      options: [
        { id: 'a', label: '"¡Seguinos para más!"', score: 20, why: 'busca crecimiento de audiencia', worksIf: 'el objetivo fuera seguidores, no pedidos', risk: 'no lleva a la compra, que es el objetivo' },
        { id: 'b', label: '"Pedí ahora: tocá el link y escribinos por WhatsApp"', score: 90, why: 'es una acción concreta con canal claro', worksIf: 'el link abre WhatsApp con un mensaje precargado', risk: 'si WhatsApp tarda, perdés la venta caliente' },
        { id: 'c', label: '"Contanos en comentarios tu burger favorita"', score: 45, why: 'genera interacción y alcance', worksIf: 'es un post de engagement dentro de una estrategia mayor', risk: 'mucha conversación, pocas ventas directas' },
      ],
    },
    missionId: 'm04',
  },
  {
    id: 'redes-sociales', order: 7, title: 'Redes sociales', tagline: 'Contenido con intención',
    explanation: [
      'Cada publicación debería tener un objetivo: alcance (que te descubran), interacción (que te recuerden), o conversión (que compren). Las métricas se leen según ese objetivo.',
      'En comida, el video corto (reels/TikTok) domina el alcance; el horario importa (publicar 1–2 h antes del pico de pedidos); y los guardados indican intención de compra futura.',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'Un reel de la smash chisporroteando en la plancha a las 18:30 del viernes, con "Pedí por WhatsApp" fijado en comentarios, junta alcance y conversión en el momento exacto de decisión.' },
    keyIdea: 'Publicá cerca del momento de decisión y con un camino claro a la compra.',
    exercise: {
      id: 'q', prompt: '¿Cuál es el mejor horario para un post que busca pedidos de cena familiar?',
      options: [
        { id: 'a', label: '08:00 del lunes', score: 25, why: 'hay mucha gente conectada temprano', worksIf: 'el objetivo fuera recordación de marca', risk: 'nadie decide la cena del viernes un lunes a la mañana' },
        { id: 'b', label: '18:30 del viernes', score: 92, why: 'coincide con el momento de decidir la cena', worksIf: 'la cocina y el WhatsApp están listos para la demanda', risk: 'la competencia también publica a esa hora' },
        { id: 'c', label: '23:30 del sábado', score: 35, why: 'hay picos nocturnos de uso', worksIf: 'apuntaras a antojo nocturno de jóvenes', risk: 'el local cierra a las 23:30: generás deseo que no podés atender' },
      ],
    },
    missionId: 'm05',
  },
  {
    id: 'publicidad', order: 8, title: 'Publicidad digital', tagline: 'Comprar atención con precisión',
    explanation: [
      'En Meta Ads pagás por impresiones (CPM) y el algoritmo optimiza hacia el objetivo que elegís: si pedís "alcance", te consigue alcance barato; si pedís "conversiones", busca gente que compra, a mayor costo por impresión.',
      'Métricas clave: CPM (costo por mil impresiones), CTR (clics / impresiones), CPC (costo por clic), CPA (costo por conversión) y ROAS (ingresos / inversión).',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'Una campaña de "tráfico" puede dar un CPC bajísimo pero traer curiosos. Una de "mensajes a WhatsApp" con radio de 4 km cuesta más por clic pero cada conversación vale mucho más.' },
    keyIdea: 'El objetivo de campaña define a quién te muestra el algoritmo. Elegí el que se parece a tu venta.',
    exercise: {
      id: 'q', prompt: 'Ñamfri quiere pedidos por WhatsApp. ¿Qué objetivo de campaña elegirías?',
      options: [
        { id: 'a', label: 'Reconocimiento de marca', score: 30, why: 'maximizás impresiones baratas', worksIf: 'el problema fuera que nadie los conoce', risk: 'ya tienen awareness: pagás por más de lo que sobra' },
        { id: 'b', label: 'Mensajes (clic a WhatsApp) segmentado a 4 km', score: 92, why: 'el algoritmo busca gente que inicia conversaciones cerca', worksIf: 'responden rápido y con precios claros', risk: 'CPM más alto; si el WhatsApp no convierte, se quema presupuesto' },
        { id: 'c', label: 'Interacción con la publicación', score: 40, why: 'likes y comentarios baratos', worksIf: 'buscás prueba social para otras campañas', risk: 'el algoritmo te trae gente que da like, no que compra' },
      ],
    },
    missionId: 'm06',
  },
  {
    id: 'embudos', order: 9, title: 'Embudos de conversión', tagline: 'Dónde se pierde la gente',
    explanation: [
      'El embudo muestra cuántas personas avanzan de una etapa a la siguiente: verte → interesarte → hacer clic → contactar → comprar → volver a comprar.',
      'No mires los números absolutos: mirá la tasa de paso entre etapas. La etapa con la peor tasa, comparada con lo esperable en tu industria, es tu cuello de botella. Arreglar el fondo del embudo suele ser más barato que ensanchar la boca.',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'De 150 personas que escriben por WhatsApp, solo 20 piden (13%). En delivery, un contacto por WhatsApp debería convertir 40–60%. Ahí hay plata sobre la mesa.' },
    keyIdea: 'Primero arreglá la fuga más grande, después abrí la canilla.',
    exercise: {
      id: 'q', prompt: 'Si 10.000 ven, 600 hacen clic, 150 escriben y 20 piden, ¿qué conviene mejorar primero?',
      options: [
        { id: 'a', label: 'Conseguir más visitas', score: 25, why: 'más volumen arriba = más pedidos abajo', worksIf: 'las tasas de conversión fueran sanas', risk: 'multiplicás el desperdicio: seguís perdiendo el 87% de los contactos' },
        { id: 'b', label: 'Convertir más contactos de WhatsApp en pedidos', score: 95, why: 'es la etapa con peor tasa y la gente ya mostró intención alta', worksIf: 'respondés rápido, con carta, precios y link de pago', risk: 'requiere cambiar procesos del equipo' },
        { id: 'c', label: 'Mejorar las fotos para tener más clics', score: 50, why: 'el CTR del 6% es mejorable', worksIf: 'el resto del embudo convirtiera bien', risk: 'optimizás una etapa que no es la más rota' },
      ],
    },
    missionId: 'm07',
  },
  {
    id: 'landing-pages', order: 10, title: 'Landing pages', tagline: 'Una página, un objetivo',
    explanation: [
      'Una landing es una página diseñada para una sola acción. Elementos clave: titular con el beneficio, prueba (fotos, reseñas), oferta clara, un CTA visible sin scrollear y cero distracciones.',
      'Para comercio local, muchas veces la mejor "landing" es un link de WhatsApp con mensaje precargado o una carta web con botón de pedido directo.',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'El anuncio promete "Combo Familiar + bebida" pero el link lleva al perfil de Instagram, donde el usuario tiene que buscar el precio. Cada paso extra pierde gente.' },
    keyIdea: 'Lo que prometés en el anuncio tiene que estar en la primera pantalla de la landing.',
    exercise: {
      id: 'q', prompt: '¿A dónde debería llevar un anuncio de "Combo Familiar + bebida gratis"?',
      options: [
        { id: 'a', label: 'Al perfil de Instagram', score: 30, why: 'muestra toda la marca', worksIf: 'el perfil tuviera la oferta fijada y link directo', risk: 'el usuario busca la oferta, se distrae y abandona' },
        { id: 'b', label: 'A la home de la web', score: 45, why: 'es el sitio oficial', worksIf: 'la home destaca esa oferta arriba', risk: 'mensaje del anuncio y de la página no coinciden' },
        { id: 'c', label: 'A WhatsApp con el mensaje "Quiero el Combo Familiar + bebida" precargado', score: 92, why: 'el camino es de 1 toque, coherente con la oferta', worksIf: 'responden en menos de 3 minutos', risk: 'si nadie contesta rápido, la ventaja desaparece' },
      ],
    },
    missionId: 'm07',
  },
  {
    id: 'metricas', order: 11, title: 'Métricas', tagline: 'Medir lo que importa',
    explanation: [
      'Métricas de vanidad (likes, seguidores) se sienten bien pero no pagan cuentas. Métricas de negocio: pedidos, ticket promedio, tasa de conversión, CAC (costo de adquirir un cliente), LTV (valor de vida del cliente) y ROAS.',
      'Siempre compará contra un período anterior y buscá la causa: una métrica aislada no dice nada.',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'Si una promo sube pedidos 30% pero baja el ticket de 14.900 a 11.200, las ventas suben menos de lo que parece y el margen puede bajar.' },
    keyIdea: 'Ventas = pedidos × ticket. Si una sube y la otra baja, investigá.',
    exercise: {
      id: 'q', prompt: '¿Qué métrica mirarías primero para saber si el marketing de Ñamfri está funcionando?',
      options: [
        { id: 'a', label: 'Seguidores nuevos en Instagram', score: 25, why: 'mide crecimiento de audiencia', worksIf: 'el objetivo fuera awareness', risk: 'puede crecer sin que suba un solo pedido' },
        { id: 'b', label: 'Pedidos directos y CAC', score: 92, why: 'miden resultado de negocio y su costo', worksIf: 'registrás el origen de cada pedido', risk: 'requiere disciplina de medición (preguntar "¿cómo nos conociste?")' },
        { id: 'c', label: 'Likes por publicación', score: 20, why: 'es inmediata y visible', worksIf: 'solo como señal de interés del contenido', risk: 'optimizar likes lleva a contenido que entretiene pero no vende' },
      ],
    },
    missionId: 'm09',
  },
  {
    id: 'ab-testing', order: 12, title: 'A/B testing', tagline: 'Hipótesis antes que opiniones',
    explanation: [
      'Un A/B test compara dos versiones que difieren en UNA variable, con la misma audiencia y presupuesto, para ver cuál rinde mejor en una métrica definida de antemano.',
      'Estructura de hipótesis: "Creo que [cambio] va a [efecto en métrica] porque [razón sobre el cliente]". Sin suficiente volumen, la diferencia puede ser suerte: no declares ganador con 3 conversiones.',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'Testear "bebida gratis" vs "hoy no cocines" cambia el ángulo (oferta racional vs. beneficio emocional). Si además cambiás la foto, ya no sabés qué causó la diferencia.' },
    keyIdea: 'Una variable, una métrica, suficiente volumen.',
    exercise: {
      id: 'q', prompt: '¿Cuál es un A/B test bien diseñado?',
      options: [
        { id: 'a', label: 'Cambiar foto, texto y horario a la vez', score: 20, why: 'buscás una mejora grande rápido', worksIf: 'solo si fuera una exploración, no un test', risk: 'no sabés qué variable causó el resultado' },
        { id: 'b', label: 'Mismo anuncio, solo cambia el titular; misma audiencia y presupuesto', score: 95, why: 'aislás la variable', worksIf: 'corre hasta tener volumen suficiente', risk: 'resultados lentos con poco presupuesto' },
        { id: 'c', label: 'Anuncio A esta semana, anuncio B la próxima', score: 45, why: 'es fácil de ejecutar', worksIf: 'las dos semanas fueran idénticas (casi nunca)', risk: 'feriados, clima o quincena contaminan la comparación' },
      ],
    },
    missionId: 'm08',
  },
  {
    id: 'retencion', order: 13, title: 'Retención', tagline: 'El cliente que ya ganaste',
    explanation: [
      'Conseguir un cliente nuevo cuesta varias veces más que hacer que uno actual vuelva. La retención mide qué porcentaje de clientes compra de nuevo en un período.',
      'Palancas: experiencia impecable en la primera compra, recordatorio en el momento correcto (el "viernes de burger"), y una base de contactos propia (WhatsApp, email) que no dependa del algoritmo.',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'Solo el 31% repite. Si subiera al 40% sin gastar en ads, serían ~58 pedidos más al mes: casi CLP 860.000 extra.' },
    keyIdea: 'Mejorar la recompra es la forma más barata de crecer.',
    exercise: {
      id: 'q', prompt: '¿Qué acción de retención es más efectiva para Ñamfri?',
      options: [
        { id: 'a', label: 'Mensaje de WhatsApp el viernes siguiente a quienes pidieron hace 3 semanas', score: 90, why: 'recordás en el momento de decisión a gente que ya confía', worksIf: 'tenés permiso y el mensaje es útil, no spam', risk: 'saturar si lo hacés cada semana' },
        { id: 'b', label: 'Publicar más en Instagram', score: 35, why: 'mantenés presencia', worksIf: 'los clientes te siguen y ven el contenido', risk: 'el algoritmo decide quién lo ve; no es un canal propio' },
        { id: 'c', label: 'Descuento del 30% a todos los clientes', score: 45, why: 'el incentivo es fuerte', worksIf: 'es puntual y medido', risk: 'entrenás a los clientes a comprar solo con descuento' },
      ],
    },
    missionId: 'm09',
  },
  {
    id: 'fidelizacion', order: 14, title: 'Fidelización', tagline: 'De cliente a fan',
    explanation: [
      'La fidelización va más allá de la recompra: es preferencia emocional. Un cliente fiel te elige aunque haya una promo en la competencia, y además te recomienda.',
      'Programas simples funcionan: sello digital (la 6ª burger va por la casa), beneficios por referir, o acceso anticipado a burgers nuevas. Lo que más fideliza igual es la consistencia de la experiencia.',
    ],
    example: { title: 'En Ñamfri Burgers', body: '"Club Ñamfri": cada 5 pedidos, la 6ª Clásica Smash va gratis, y si traés un amigo los dos reciben una bebida. Costo bajo, datos de contacto propios.' },
    keyIdea: 'Premiá la frecuencia y la recomendación, no solo la compra puntual.',
    exercise: {
      id: 'q', prompt: '¿Qué programa de fidelización encaja mejor con Ñamfri?',
      options: [
        { id: 'a', label: 'Puntos canjeables complejos con app propia', score: 35, why: 'es un sistema completo', worksIf: 'tuvieras miles de clientes y presupuesto de desarrollo', risk: 'fricción alta para un negocio local: nadie descarga otra app' },
        { id: 'b', label: 'Sello digital por WhatsApp: la 6ª burger gratis + beneficio por referir', score: 90, why: 'es simple, barato y usa el canal que ya tienen', worksIf: 'registrás los pedidos de forma ordenada', risk: 'requiere constancia operativa' },
        { id: 'c', label: 'Descuento permanente del 10% a clientes frecuentes', score: 50, why: 'premia la frecuencia', worksIf: 'el margen lo absorbe', risk: 'se vuelve invisible con el tiempo y resta margen siempre' },
      ],
    },
    missionId: 'm09',
  },
  {
    id: 'roi-roas', order: 15, title: 'ROI / ROAS', tagline: 'Ingresos no es ganancia',
    explanation: [
      'ROAS = ingresos atribuidos / inversión publicitaria. ROI = (ganancia − inversión) / inversión. Un ROAS de 2 puede ser pérdida si tu margen es bajo.',
      'ROAS de equilibrio = 1 / margen bruto. Con un margen del 42%, Ñamfri necesita un ROAS de ~2,4 solo para no perder plata en la primera compra. La recompra (LTV) es lo que vuelve rentable a la adquisición.',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'Invertís 100.000 y generás 200.000 en ventas (ROAS 2). Con 42% de margen, ganás 84.000 brutos: perdiste 16.000. Si esos clientes repiten 2 veces más, la cuenta se da vuelta.' },
    keyIdea: 'Calculá tu ROAS de equilibrio antes de celebrar un ROAS.',
    exercise: {
      id: 'q', prompt: 'Una campaña de Ñamfri tuvo ROAS 2,0. ¿Cómo la evaluás?',
      options: [
        { id: 'a', label: 'Excelente, duplicamos la inversión', score: 20, why: 'el número suena bien', worksIf: 'el margen fuera mayor al 50%', risk: 'con 42% de margen, en la primera compra perdés plata' },
        { id: 'b', label: 'Bajo el equilibrio en la primera compra; depende de la recompra', score: 95, why: 'conectás ROAS con margen y LTV', worksIf: 'medís cuántos de esos clientes vuelven', risk: 'requiere seguimiento a más de 30 días' },
        { id: 'c', label: 'Mala, hay que cortarla ya', score: 45, why: 'no cubre el costo inmediato', worksIf: 'los clientes captados no repitieran nunca', risk: 'cortar una campaña que trae clientes de alto LTV' },
      ],
    },
    missionId: 'm06',
  },
  {
    id: 'estrategia', order: 16, title: 'Estrategia de marketing', tagline: 'Todo conectado',
    explanation: [
      'Estrategia es elegir: un objetivo medible, un público prioritario, una propuesta de valor, una oferta, los canales, el presupuesto y cómo vas a medir. Cada elección debe ser coherente con las demás.',
      'El error más común no es elegir mal una pieza: es que las piezas no encajen (mensaje premium + oferta de descuento agresivo + público estudiante sensible a precio).',
    ],
    example: { title: 'En Ñamfri Burgers', body: 'Objetivo: +25% pedidos directos. Público: Carlos. Propuesta: burgers recién hechas en 35 min. Oferta: bebida 1,5 L gratis con Combo Familiar el viernes. Canal: Meta Ads a WhatsApp, 4 km, 18–20 h. Medición: pedidos con código "VIERNES".' },
    keyIdea: 'La coherencia entre piezas vale más que cualquier pieza brillante aislada.',
    exercise: {
      id: 'q', prompt: '¿Qué plan es más coherente?',
      options: [
        { id: 'a', label: 'Público estudiante + mensaje premium + precio completo', score: 35, why: 'buscás atraer volumen sin resignar precio', worksIf: 'hubiera un momento especial (cumpleaños, fin de semestre)', risk: 'choca con la sensibilidad a precio del segmento' },
        { id: 'b', label: 'Público familias + "Hoy no cocines" + bebida gratis con Combo Familiar + WhatsApp', score: 94, why: 'cada pieza refuerza a la otra', worksIf: 'la operación responde rápido el viernes', risk: 'dependés de un día pico: la cocina tiene que aguantar' },
        { id: 'c', label: 'Todos los públicos + 2x1 + reconocimiento de marca', score: 25, why: 'buscás máximo impacto', worksIf: 'lanzaras un local nuevo desde cero', risk: 'destruye margen, atrae cazadores de promos y no mide pedidos' },
      ],
    },
    missionId: 'm10',
  },
];

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const LESSON_XP = 40;
