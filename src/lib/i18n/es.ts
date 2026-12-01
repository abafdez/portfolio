// The UI's Spanish text (Spain's Spanish: tú, ordenador). `satisfies Messages` checks
// it against en.ts: a missing message, an extra one, or different parameters fail
// `pnpm check`. Wording that would need a gender (desarrollador/desarrolladora) is
// phrased around it. Decimals use a comma, as in Spain: 4,5:1.
import type { Messages } from './en.ts';
import { plural } from './locales.ts';

type Count = { count: number };
type Name = { name: string };

export const es = {
	languageShort: () => 'ES',
	languageSwitch: () => 'Leer en español',

	navLabel: () => 'Navegación principal',
	navHome: () => 'Inicio',
	navBlog: () => 'Blog',
	navHomelab: () => 'Homelab',
	navAwesome: () => 'Awesome',
	navProjects: () => 'Proyectos',
	navAbout: () => 'Sobre mí',
	navDevlog: () => 'Devlog',
	breadcrumbLabel: () => 'Ruta de navegación',
	sectionNavLabel: () => 'En esta página',
	footerRights: () => 'Todos los derechos reservados.',
	themeDark: () => 'Tema oscuro',
	themeLight: () => 'Tema claro',
	footerMore: () => 'Sobre mí y contratación',
	footerClose: () => 'Cerrar',
	hireOpenToWork: () => 'Disponible para trabajar',
	hireFlip: () => 'Dar la vuelta a la tarjeta',
	hireStatYears: () => 'años haciendo que la tecnología funcione',
	hireStatKinds: () => 'tipos de trabajo: web, soporte, mainframe',
	hireStatLanguages: () => 'idiomas en este sitio',
	hireTiltHint: () => 'Pasa el puntero por la tarjeta',
	footerWho: () => 'Quién soy',
	footerMoreAbout: () => 'Más sobre mí y mis habilidades',
	footerHire: () => 'Contrátame',
	footerEmail: () => 'Escríbeme un correo',
	footerElsewhere: () => 'En otros sitios',
	footerSource: () => 'El código de este sitio',
	footerBuilt: () =>
		'Hecho con SvelteKit, Svelte 5 y Open Props, publicado en GitHub Pages y escrito a la vista de todos.',
	paletteLabel: () => 'Tema de color',
	paletteCredit: ({ name, by }: Name & { by: string }) => `${name}, de ${by}`,
	themeMenuLabel: () => 'Tema de color y tamaño del texto',
	textSize: () => 'Tamaño del texto',
	textSmaller: () => 'Texto más pequeño',
	textLarger: () => 'Texto más grande',
	textResetLabel: () => 'Restablecer el tamaño del texto',

	tagsLabel: () => 'Etiquetas',
	minutesRead: ({ minutes }: { minutes: number }) => `${minutes} min de lectura`,
	updatedOn: () => 'actualizado',
	statusDraft: () => 'borrador',
	statusPublished: () => 'publicado',
	inEnglish: () => 'en inglés',
	unreviewed: () => 'sin revisar',
	codeCopy: () => 'copiar',
	codeCopied: () => 'copiado',
	codeCopyFailed: () => 'no se pudo copiar',
	imageSliderLabel: () => 'Cuánto se ve de la imagen A',
	imageSliderValue: (percent: number) => `${percent} % de A, ${100 - percent} % de B`,
	imagePickerSlot: () => 'Cambiar',
	imagePickerPool: (slot: string) => `Elige la imagen ${slot}`,
	imagePickerSwap: () => 'Intercambiar A y B',
	themeDemoTheme: () => 'Tema',
	themeDemoView: () => 'Mostrar',
	themeDemoResult: () => 'Portada con el tema',
	themeDemoCover: () => 'Portada original',
	themeDemoNeon: () => 'Máscara del neón',
	themeDemoDetail: () => 'Máscara del detalle',
	demoLabel: () => 'Demo en vivo',
	demoRun: () => 'Ejecutar la demo',
	demoPreviewScript: () => 'Este script se ejecuta en la página publicada, no en la vista previa.',

	homeAboutMe: () => 'Sobre mí',
	homeSeeProjects: () => 'Ver proyectos',
	homeReadBlog: () => 'Leer el blog',
	homeLatestPosts: () => 'Últimos artículos',
	homeNoPosts: () => 'Aún no hay artículos. Aparecerán aquí cuando el blog esté en marcha.',
	homeLogIntro: () => 'Notas breves de cómo construyo este sitio, paso a paso.',
	homeNoEntries: () => 'Aún no hay entradas.',
	homeFeaturedProjects: () => 'Proyectos destacados',
	homeNoProjects: () => 'Aún no hay proyectos. Los destacados aparecerán aquí.',

	blogTitle: () => 'Blog',
	blogDescription: () => 'Artículos más largos sobre lo que aprendo construyendo este sitio.',
	blogEmpty: () => 'Aún no hay artículos. Los primeros están en camino.',
	tagsBrowse: () => 'Explorar por etiqueta',
	tagPostCount: ({ count }: Count) =>
		plural('es', count, { one: ' artículo', other: ' artículos' }),
	tagCloudMore: ({ count }: Count) => `Las ${count} etiquetas`,
	tagCloudLess: () => 'Menos etiquetas',
	tagDescription: ({ tag }: { tag: string }) =>
		`Mis artículos con la etiqueta #${tag}, los más recientes primero.`,
	tagAllPosts: () => '← Todos los artículos',
	tagIntro: ({ count }: Count) =>
		plural('es', count, {
			one: '1 artículo con esta etiqueta.',
			other: `${count} artículos con esta etiqueta.`
		}),

	homelabTitle: () => 'Homelab',
	homelabDescription: () =>
		'Cómo monto la red, el NAS y los servidores de casa: qué elegí, por qué y qué se rompió.',
	homelabEmpty: () => 'Aún no hay artículos del homelab. Los primeros están en camino.',
	homelabTagDescription: ({ tag }: { tag: string }) =>
		`Mis artículos del homelab con la etiqueta #${tag}, los más recientes primero.`,

	devlogTitle: () => 'Devlog',
	devlogDescription: () =>
		'Notas breves de cómo construyo este sitio, paso a paso, las más recientes primero.',
	devlogPhase: ({ phase }: { phase: string }) => `Fase ${phase}`,
	devlogOther: () => 'Otras',
	devlogTagDescription: ({ tag }: { tag: string }) =>
		`Mis entradas del Devlog con la etiqueta #${tag}, las más recientes primero.`,
	devlogAllEntries: () => '← Todas las entradas',
	devlogTagIntro: ({ count }: Count) =>
		plural('es', count, {
			one: '1 entrada con esta etiqueta.',
			other: `${count} entradas con esta etiqueta.`
		}),
	tagEntryCount: ({ count }: Count) => plural('es', count, { one: ' entrada', other: ' entradas' }),
	tagLinkCount: ({ count }: Count) => plural('es', count, { one: ' enlace', other: ' enlaces' }),

	awesomeTitle: () => 'Awesome',
	awesomeDescription: () =>
		'Listas de enlaces a los que siempre vuelvo, cada una con búsqueda por etiqueta.',
	awesomeLists: () => 'Listas',
	awesomeLinkCount: ({ count }: Count) =>
		plural('es', count, { one: '1 enlace', other: `${count} enlaces` }),
	awesomeUpdated: () => 'actualizada el',
	awesomeSearch: () => 'Buscar',
	awesomeShown: ({ count, total }: Count & { total: number }) => `${count} de ${total} enlaces`,
	awesomeClear: () => 'Quitar filtros',
	awesomeEmpty: () => 'Ningún enlace coincide. Prueba con menos palabras o etiquetas.',

	searchLabel: () => 'Buscar',
	searchPlaceholder: () => 'Artículos, el Devlog, proyectos, enlaces…',
	searchSearching: () => 'Buscando…',
	searchUnavailable: () => 'La búsqueda funciona en el sitio construido (pnpm build), no en dev.',
	searchNone: ({ query }: { query: string }) => `No se ha encontrado nada para «${query}».`,
	searchCount: ({ count }: Count) =>
		plural('es', count, { one: '1 resultado', other: `${count} resultados` }),

	projectsTitle: () => 'Proyectos',
	projectsDescription: () => 'Pequeñas herramientas, cada una una aplicación independiente.',
	projectsTools: () => 'Herramientas',
	projectSource: () => 'Código fuente en GitHub',

	toolboxNeedsJs: () => 'Esta herramienta funciona en tu navegador y necesita JavaScript.',
	toolboxCopy: ({ what }: { what: string }) => `Copiar ${what}`,
	toolboxCredits: () => 'De dónde salen los datos',
	toolboxLicenceText: ({ licence }: { licence: string }) => `El texto de la ${licence}`,

	symbolsSearch: () => 'Buscar',
	symbolsSearchHint: () => 'Un nombre (en inglés), un carácter, U+2192 o &rarr;',
	symbolsGroup: () => 'Grupo',
	symbolsNamed: () => 'Con nombre en HTML',
	symbolsCount: ({ count }: Count) =>
		plural('es', count, { one: '1 símbolo', other: `${count} símbolos` }),
	symbolsFound: ({ count }: Count) =>
		plural('es', count, {
			one: '1 símbolo en todos los grupos',
			other: `${count} símbolos en todos los grupos`
		}),
	symbolsCapped: ({ count, total }: Count & { total: number }) =>
		`Se muestran los ${count} primeros de ${total}. Añade una palabra para acotar.`,
	symbolsNone: () => 'No hay coincidencias. Prueba otra palabra (en inglés) o pega el carácter.',
	symbolsSymbols: () => 'Símbolos',
	symbolsAlso: () => 'También:',
	symbolsClose: () => 'Cerrar los detalles',
	symbolsGroups: () => 'Grupos',
	symbolsEveryGroup: () => 'Todos los grupos (buscando)',
	symbolsHover: () =>
		'Pasa el puntero por un símbolo para verlo aquí, o haz clic en uno para dejarlo fijo.',
	symbolsKeep: () => 'Haz clic para dejarlo fijo',
	symbolsDetails: () => 'Todas las formas de escribirlo',
	symbolsChar: () => 'Carácter',
	symbolsCodePoint: () => 'Punto de código',
	symbolsHtmlName: () => 'Nombre HTML',
	symbolsHtmlDecimal: () => 'HTML, decimal',
	symbolsHtmlHex: () => 'HTML, hexadecimal',
	symbolsCss: () => 'CSS',
	symbolsJs: () => 'JavaScript',
	symbolsUrl: () => 'URL',
	symbolsUtf8: () => 'Bytes UTF-8',
	symbolsUtf16: () => 'Unidades UTF-16',

	cursorsParts: () => 'Partes de la guía',
	cursorsTouch: () =>
		'En un móvil o una tableta, casi nada de esta página se puede probar: los cursores, el paso del puntero y el puntero necesitan un ratón o un panel táctil. Las demostraciones de selección sí funcionan.',
	cursorsAnimationsHint: () =>
		'Pasa el puntero por cada uno: el propio cursor se mueve, fotograma a fotograma.',
	cursorsTheme: () => 'Un cursor por elemento',
	cursorsEffects: () => 'Efectos que siguen al puntero',
	cursorsEffect: () => 'Efecto',
	cursorsEffectsArea: () => 'Mueve el puntero por aquí.',
	cursorsStill: () => 'Tu sistema pide menos movimiento, así que estos se quedan quietos.',
	cursorsCode: () => 'JavaScript',
	cursorsMagnet: () => 'Un botón imán',
	cursorsTiltCard: () => 'Una tarjeta que se inclina',
	cursorsCssOnly: () => 'Solo CSS',
	cursorsGifs: () => 'GIF',
	cursorsGifsHint: () =>
		'Un GIF como cursor se queda en su primer fotograma. Dividido en fotogramas en tu navegador y cambiado como los de arriba, el mismo GIF se mueve.',
	cursorsGifAsIs: () => 'El GIF como cursor',
	cursorsGifFrames: () => 'El mismo GIF, fotograma a fotograma',
	cursorsGifYours: () => 'Elige un GIF tuyo (se queda en tu navegador)',
	cursorsGifInfo: ({ count, ms }: Count & { ms: number }) =>
		`${count} fotogramas, unos ${ms} ms cada uno, a 32 × 32`,
	cursorsGifCant: () =>
		'Tu navegador no puede dividir un GIF en fotogramas (no tiene ImageDecoder), así que los dos se quedan quietos.',
	cursorsGifFailed: () => 'Ese archivo no se ha podido leer como GIF.',
	cursorsGifTooBig: ({ max }: { max: string }) => `GIF de hasta ${max}, por favor.`,
	cursorsUse: () => 'Úsalo para',
	cursorsAvoid: () => 'Evita',
	cursorsMdn: ({ name }: Name) => `${name} en MDN (en inglés)`,
	cursorsTry: () => 'Pasa el puntero por cada uno para verlo; haz clic para copiar su CSS.',
	cursorsCopied: ({ css }: { css: string }) => `Copiado: ${css}`,
	cursorsShape: () => 'Forma',
	cursorsColor: () => 'Color',
	cursorsSize: () => 'Tamaño',
	cursorsHotspotX: () => 'Punto activo, x',
	cursorsHotspotY: () => 'Punto activo, y',
	cursorsFallback: () => 'Alternativa',
	cursorsArea: () => 'Mueve el puntero por aquí para probar tu cursor.',
	cursorsPreview: () => 'Tu cursor, cuatro veces más grande. El punto rojo es el punto activo.',
	cursorsCss: () => 'CSS',
	cursorsButton: () => 'Púlsame',
	cursorsThrough: () => 'en la capa de rayas',
	cursorsClicks: ({ button, layer }: { button: number; layer: number }) =>
		`Clics: el botón ${button}, la capa de rayas ${layer}.`,
	cursorsKeyboard: () =>
		'Ahora prueba con Tab e Intro: el teclado llega al botón en los dos casos.',
	cursorsSelected: () => 'Has seleccionado:',
	cursorsNothing: () => 'nada todavía',
	cursorsText: () => 'Texto',
	cursorsBackground: () => 'Fondo',
	cursorsContrast: ({ ratio }: { ratio: string }) => `Contraste ${ratio}:1`,
	cursorsAAA: () => 'pasa AAA',
	cursorsAA: () => 'pasa AA',
	cursorsLarge: () => 'solo texto grande',
	cursorsFail: () => 'demasiado bajo para leer',
	cursorsSelectIt: () => 'Selecciónalo por mí',

	base64TextTitle: () => 'Texto',
	base64Mode: () => 'Dirección',
	base64Encode: () => 'Codificar',
	base64Decode: () => 'Decodificar',
	base64UrlSafe: () => 'Apto para URLs (base64url)',
	base64Text: () => 'Texto',
	base64Base64: () => 'Base64',
	base64NotBase64: () => 'Eso no es Base64: solo A–Z, a–z, 0–9, + y / (o - y _), con = al final.',
	base64NotText: () => 'Eso es Base64, pero de bytes que no son texto UTF-8: quizá un archivo.',
	base64FileTitle: () => 'Archivo',
	base64Drop: ({ max }: { max: string }) => `Elige un archivo o suéltalo aquí (hasta ${max})`,
	base64TooBig: ({ name, max }: Name & { max: string }) =>
		`${name} pasa de ${max}. Las data URL son para iconos e imágenes pequeñas: un archivo más grande, mejor enlazado que incrustado.`,
	base64ReadFailed: ({ name }: Name) => `No se pudo leer ${name}.`,
	base64FileSize: ({ name, size, encoded }: Name & { size: string; encoded: string }) =>
		`${name}: ${size} → ${encoded} en Base64`,
	base64DataUrl: () => 'Data URL',
	base64Css: () => 'Fondo en CSS',
	base64Preview: ({ name }: Name) => `Vista previa de ${name}`,

	aboutTitle: () => 'Sobre mí',
	aboutDescription: () =>
		'Con qué trabajo: lenguajes, frameworks, herramientas, formas de trabajar y flujos con IA.',
	aboutHeading: () => 'Sobre mí',
	aboutLead: () =>
		'Más de 15 años haciendo que la tecnología funcione para pequeñas empresas: redes, hardware, automatización y sitios web. Estudié desarrollo web, tengo certificación en Natural, Adabas y COBOL para mainframe, y ahora estoy profundizando en el front end moderno, aprendiendo en público en este sitio.',
	aboutCvOnRequest: () => '¿Quieres mi CV completo? Te lo envío si me lo pides.',
	aboutAskLinkedIn: () => 'Pídelo en LinkedIn',
	aboutShowSkillsFor: () => 'Mostrar habilidades para',
	aboutEverything: () => 'Todo',
	aboutSkillCount: ({ count, total }: Count & { total: number }) =>
		`${count} de ${total} habilidades`,
	aboutCvTitle: () => '¿Quieres mi CV completo?',
	aboutCvText: () =>
		'Tiene las fechas, las empresas y los detalles. Mándame un mensaje y te lo envío.',
	skillLevel: ({ level }: { level: 1 | 2 | 3 | 4 }) =>
		({ 1: 'Aprendiendo', 2: 'Con soltura', 3: 'A diario', 4: 'Podría enseñarlo' })[level],
	skillWindowCollapse: () => 'plegar',
	skillWindowExpand: () => 'desplegar',
	skillWindowMore: ({ count }: Count) => `+${count} más`,

	contrastText: () => 'Texto',
	contrastSurface: () => 'Superficie',
	contrastSample: () => 'El veloz murciélago hindú comía feliz cardillo y kiwi.',
	contrastAllPairs: () => 'Todos los pares',
	contrastNote: () =>
		'AA pide 4,5:1 para el texto normal y AAA, 7:1. «grande» solo vale para texto grande (3:1).',
	contrastLevel: ({ level }: { level: 'AAA' | 'AA' | 'large' | 'fail' }) =>
		({ AAA: 'AAA', AA: 'AA', large: 'grande', fail: 'no pasa' })[level],
	contrastNoJs: () =>
		'Los contrastes aparecen cuando el JavaScript de la página ha leído los tokens.',

	cvJob: () => 'Empleo',
	cvProfile: () => 'Perfil',
	cvAboutYou: () => 'Sobre ti',
	cvRequiredNote: () => '* obligatorio',
	cvLetter: () => 'Carta breve',
	cvSkills: () => 'Habilidades',
	cvSkillsOnCv: ({ count }: Count) => `${count} en el CV`,
	cvFieldsToFix: ({ count }: Count) =>
		plural('es', count, { one: '1 campo por corregir', other: `${count} campos por corregir` }),
	cvRequiredLeft: ({ count }: Count) =>
		plural('es', count, {
			one: 'Falta 1 campo obligatorio',
			other: `Faltan ${count} campos obligatorios`
		}),
	cvSavedNote: () =>
		'Se guarda solo en este navegador. Nada de lo que escribes aquí se envía a ningún sitio. Exporta tus datos para tener una copia: borrar los datos del navegador los elimina.',
	cvNeedsJs: () => 'El generador necesita JavaScript.',
	cvYourCv: () => 'Tu CV',
	cvPrint: () => 'Imprimir o guardar como PDF',
	cvExport: () => 'Exportar datos',
	cvImport: () => 'Importar datos',
	cvTip: () =>
		'Consejo: también puedes escribir directamente en el CV para un cambio de última hora antes de imprimir. No se guarda, y cualquier cambio en el formulario vuelve a generar el CV.',
	cvFixFirst: () => 'Antes hay que corregir algunos campos.',
	cvLoaded: ({ count, profiles, file }: Count & { profiles: number; file: string }) =>
		`Se han cargado ${plural('es', count, { one: '1 campo', other: `${count} campos` })} y los cambios de habilidades de ${plural('es', profiles, { one: '1 perfil', other: `${profiles} perfiles` })} desde ${file}.`,
	cvNoFields: ({ file }: { file: string }) => `${file} no tiene campos del CV.`,
	cvNotJson: ({ file }: { file: string }) => `${file} no es un archivo JSON.`,
	cvYourName: () => 'Tu nombre',
	cvSummary: () => 'Resumen',
	cvFieldName: () => 'Nombre',
	cvFieldSurnames: () => 'Apellidos',
	cvFieldPhone: () => 'Teléfono',
	cvFieldEmail: () => 'Correo electrónico',
	cvFieldCity: () => 'Ciudad',
	cvFieldState: () => 'Provincia',
	cvFieldPostalCode: () => 'Código postal',
	cvRequired: () => 'Obligatorio.',
	cvPhoneHint: () => 'Cifras, espacios y + ( ) -, al menos 9.',
	cvEmailHint: () => 'Una dirección como nombre@ejemplo.com.',
	cvPostalCodeHint: () => 'De 3 a 10 cifras o letras.',
	cvEditorIntro: () =>
		'Desmarca una habilidad para dejarla fuera de este CV, cambia su texto, muévela con ↑ ↓ o añade las tuyas.',
	cvEditorScope: ({ profile }: { profile: string }) =>
		`Solo para ${profile}, solo en este navegador.`,
	cvNewSkill: () => 'tu nueva habilidad',
	cvMoved: ({
		name,
		place,
		total,
		group
	}: Name & { place: number; total: number; group: string }) =>
		`${name}: ${place} de ${total} en ${group}.`,
	cvOnCv: ({ name }: Name) => `${name} en el CV`,
	cvWording: ({ name }: Name) => `Texto de ${name}`,
	cvOwnSkill: ({ group }: { group: string }) => `Tu habilidad en ${group}`,
	cvMoveUp: ({ name }: Name) => `Subir ${name}`,
	cvMoveDown: ({ name }: Name) => `Bajar ${name}`,
	cvRemove: ({ name }: Name) => `Quitar ${name}`,
	cvAddSkill: () => 'Añadir una habilidad',
	cvAddSkillTo: ({ group }: { group: string }) => ` a ${group}`,
	cvReset: ({ profile }: { profile: string }) => `Restablecer las habilidades de ${profile}`,
	// La página de error (+error.svelte): un 404 es una de las variantes, al azar.
	notFoundTitle: () => 'Página no encontrada',
	notFoundText: () =>
		'En esta dirección no hay nada. Puede que se haya movido, o que nunca existiera.',
	notFoundPath: () => 'Has pedido',
	notFoundLinks: () => 'Páginas que sí existen',
	notFoundAnother: () => 'Otro 404',
	notFoundDescription: () => 'Esta página no existe.',
	errorTitle: () => 'Algo ha ido mal',
	errorText: () => 'No se ha podido mostrar esta página. Recargarla puede ayudar.',
	// Los juegos del 404.
	gamePaused: () => 'En pausa. Pulsa Espacio o Seguir para continuar.',
	gameStart: () => 'Empezar',
	gamePause: () => 'Pausa',
	gameResume: () => 'Seguir',
	gameAgain: () => 'Jugar otra vez',
	gameLeft: () => 'Izquierda',
	gameRight: () => 'Derecha',
	gameUp: () => 'Arriba',
	gameDown: () => 'Abajo',
	breakoutLabel: () => 'Breakout: rompe el 404',
	breakoutHow: () =>
		'Mueve la pala con las flechas, el ratón o arrastrando. Espacio o un toque lanza la bola y pausa.',
	breakoutReady: () => 'Bola lista. Pulsa Espacio o Empezar para lanzarla.',
	breakoutMissed: () =>
		'¡Fallaste! Los ladrillos rotos siguen rotos. Pulsa Espacio para lanzar otra vez.',
	breakoutPlaying: () => 'Rompe todos los ladrillos del 404.',
	breakoutWon: () => 'Has roto el 404 entero. Aun así, aquí sigue sin haber nada.',
	breakoutScore: ({ count, misses }: Count & { misses: number }) =>
		`${plural('es', count, { one: 'Queda', other: 'Quedan' })} ${count} ${plural('es', count, { one: 'ladrillo', other: 'ladrillos' })} · ${misses} ${plural('es', misses, { one: 'fallo', other: 'fallos' })}`,
	snakeLabel: () => 'Snake: cómete el 404',
	snakeHow: () =>
		'Gira con las flechas, deslizando el dedo o con los botones. Los bordes dan la vuelta; solo no te muerdas.',
	snakeReady: () => 'Pulsa Espacio o Empezar, y luego gira.',
	snakePlaying: () => 'Cómete todas las casillas del 404.',
	snakeOver: () => 'Te has mordido. Pulsa Espacio o Jugar otra vez.',
	snakeWon: () => 'Te has comido el 404 entero. Aun así, aquí sigue sin haber nada.',
	snakeScore: ({ count }: Count) =>
		`${plural('es', count, { one: 'Queda', other: 'Quedan' })} ${count} ${plural('es', count, { one: 'casilla', other: 'casillas' })} del 404`,
	asciiHow: () => 'Pasa el puntero por el número para revolverlo; haz clic para lanzar una onda.',
	particlesHow: () => 'Empuja los puntos con el puntero; haz clic para dispersarlos.',
	notFoundVariant: () => 'Juego o animación',
	notFoundCode: () => 'Su código',
	notFoundShared: () => 'Compartido por los cuatro',
	notFoundNeedsJs: () =>
		'Estos juegos y animaciones funcionan en tu navegador y necesitan JavaScript.'
} satisfies Messages;
