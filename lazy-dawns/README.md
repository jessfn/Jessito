# Lazy Dawns - Glow up de 30 dias (Instagram Stories 9:16)

Serie interactiva: cada dia se arregla UNA cosa de Lazy Dawns, segun lo que voto la gente el dia anterior.

## Formato tecnico
- 1080x1920 px, 9:16, 30 fps, H.264/MP4, 15-45 s por episodio.
- Zonas seguras: 250 px arriba y 340 px abajo libres de texto/elementos clave.
- Votacion: sticker de encuesta de Stories con 2 opciones (o "comenta A/B" en Reel).
- Voz: ElevenLabs (espanol latino). SFX: whoosh, pop, ding, glitch. Subtitulos palabra por palabra.

## Decisiones del creador (recordar siempre)
- Nombre: **Lazy Dawns**. En el dia a dia solo "Lazy"; el apellido "Dawns" solo cuando haga falta.
- Estilo elegido: **opcion E** (ilustracion con contorno + textura/grano), con fondo detallado (cuarto), ligero efecto 3D
  (sombras, brillos, volumen), detalle fino: manos, pies, ropa rota y sucia, celular/chat realista moderno.
- Cada video cuenta una historia (chat, casting de modelos, espejo) y termina con votacion A/B para el dia siguiente.
- NO es automatico: el creador pide cada video cuando quiere; se entrega terminado (MP4 con voz ElevenLabs).
- VOZ DEFINITIVA (no cambiar nunca): ElevenLabs voz "Jessica" (id cgSgspJ2msm6clMCkdW9), modelo eleven_v4, language_code es,
  stability 0.5, similarity_boost 0.75, style 0.0, speaker_boost on. Primera persona como Lazy. Script: gen_voz.py.
- Duracion de cada video: entre 40 y 59 s. Se entrega solo cuando termino de generarlo (sin automatizar).
- Personaje con animacion de persona real: parpadeo, miradas, cejas, boca sincronizada con la voz, huesos/articulaciones.
- Obesa y morena; el arco del gimnasio llega mas adelante segun voten.

## Personaje: Lazy Dawns
- Morena, obesa, caricatura 2D flat moderno, ojos grandes expresivos, mucha personalidad y humor.
- "Antes" exagerado y comico: granos, cejas descuidadas, dientes chuecos/manchados, pelo desastre,
  ropa espantosa, mala postura.
- Reglas fijas: su tono de piel NO cambia en toda la serie (solo se cuida: textura, manchas, brillo).
  El humor va hacia las situaciones y los "errores" de estilo, no hacia insultos a su cuerpo o rostro.
- Se mantiene su cuerpo hasta que la gente vote el arco de gimnasio.

## Estructura de episodio
1. Gancho (0-2 s): estado actual, zoom + whoosh.
2. Resultado del voto anterior (2-5 s): "Gano: X (63%)".
3. El arreglo (5-30 s): animacion del proceso.
4. Revelacion (30-38 s): barrido antes/despues + brillo.
5. Cierre (38-45 s): opciones A/B para manana (sticker de encuesta).

## Los 30 dias
Dia 1 = presentacion (antes completo). Dias 2-29 = lo que gane cada voto. Dia 30 = final completo.
Cada voto ofrece 2 opciones del banco de abajo (las que no hayan ganado se reciclan).

### Banco de opciones
| Area | Ideas de episodio |
|---|---|
| Piel | limpieza, granos, manchas, rutina skincare, hidratacion |
| Dientes | limpieza, brackets/alineadores, blanqueamiento |
| Cejas/pestanas | depilacion, diseno, pestanas |
| Pelo | corte, color, tratamiento, peinado |
| Maquillaje | base, ojos, labios, look de noche |
| Outfit | ropa casual, ropa de salir, accesorios, zapatos |
| Gimnasio | rutina, alimentacion, progreso (arco de varios dias) |
| Actitud | postura, caminar, confianza, mirada |
| Manos/unas | manicure, cuidado |
| Final | look completo, entrada triunfal |

## Pendiente (necesita tus accesos)
- API key de ElevenLabs (se guarda como secret, nunca en el chat ni en el repo).
- Decidir si se renderiza con Remotion o con otra herramienta.

## Animacion del personaje (rig.mjs + director.mjs)
- `rig.mjs`: personaje articulado. Cuello/cabeza (giro, cabeceo, inclinacion), hombros, brazo-antebrazo-muneca-mano con IK de 2 huesos,
  cadera, muslo-rodilla-pantorrilla-tobillo-pie, respiracion, parpados (parpadeo, guino), pupilas, cejas (alzar/fruncir),
  boca por visemas, mejillas y arrugas de expresion (frente, patas de gallo, pliegues nasogenianos), lagrimas.
- `director.mjs`: actuacion por fotograma a partir de los tiempos de cada palabra de la voz: parpadeo espontaneo (100-150 ms cada
  2-4.5 s), micro-saccades, enfasis de palabras (cabeceo + cejas), emociones (feliz, triste, sorpresa, risa, duda, determinada...),
  boca sincronizada por letra, y gestos de brazos (saludo, mano al pecho, tocarse mejilla/ceja, puno, manos abiertas).
- Principios y fuentes: parpadeo humano 100-150 ms (Wikipedia/UCL), parpadeos basados en datos reales se ven mas naturales (Disney
  Research), mirada con saccades, visemas Preston Blair, sonrisa genuina = comisura + mejillas (AU12+AU6).
- Para un episodio nuevo: escribir `script_dia0N.txt`, generar voz con `gen_voz.py`, definir tiempos/gestos y correr `run_dia01.sh`.

## Diseno del personaje (definitivo, 'antes')
- Dientes chuecos, amarillentos, con colmillo montado y dos dientes de conejo asomados en reposo; unas largas, descascaradas, rosa desteñido y con mugre;
  muchos granos, ojeras marcadas, labios resecos, lunar con pelos, uniceja, ropa rota y sucia, sandalias gastadas.
- Ella NO habla en pantalla: solo reacciona (cara y cuerpo). La voz es el narrador de ElevenLabs.

## Reglas permanentes (del creador, recordar SIEMPRE)
- El Día 1 queda como está (ya aprobado).
- Del Día 2 en adelante, el cierre NO menciona "encuesta" ni sticker: se pide que la gente ELIJA una opción y la COMENTE en los comentarios
  (ej.: "Comenta A o B: ¿qué le arreglamos mañana?"). En pantalla: botones A/B + texto "COMENTA TU ELECCIÓN" en vez de "VOTA EN LA ENCUESTA".
- Ella no habla en pantalla; solo reacciona. La voz es el narrador (Jessica, eleven_v4, ajustes fijos de gen_voz.py).
- Entre 40 y 59 s por video; se entrega solo cuando termino de generarlo; nada automático.
- Cierre de TODOS los videos desde el Día 2: además de pedir que comenten su elección, la voz dice que SIGAN la cuenta para ver el siguiente día
  (ej.: "Comenta A o B, y sígueme para ver el día 3"). En pantalla: texto "SÍGUEME PARA EL DÍA N+1" junto a "COMENTA TU ELECCIÓN".
- ACTUALIZACION (creador): cada video es una HISTORIA tipo escena de pelicula: cómo se hizo el cambio (ej. clinica/skincare, reventar granos),
  algo inesperado que surge a medio camino, y se resuelve bien; cierra con gancho al siguiente dia. Ya puede pasar de 1 minuto (objetivo ~80-95 s).
  Personajes de apoyo (Mari, doctora) NO hablan con voz: solo globos de texto; la voz es el narrador. Dia 2 = "La clinica Glow" (piel y granos).

## Reglas permanentes (actualizacion dia 3)
- Los personajes de apoyo (Mari, Dr. Mendoza, etc.) tienen VOZ PROPIA distinta al narrador (Mari = Laura, Dr. Mendoza = Brian, narrador = Jessica, fija),
  pero NO mueven la boca: solo se escucha su voz y se muestra un icono de "hablando" + subtitulo con su nombre. gen_voz_multi.py arma el audio por linea.
- Efectos de sonido REALISTAS: se generan con ElevenLabs sound-generation (build/dia03/sfx), ambiente de clinica y musica sintetizada con ducking.
- Cada capitulo es una historia con imprevisto y se resuelve bien. Puede pasar de 1 minuto (dia 3: ~150 s).
- Al final del arco de dientes: sonrisa derecha y blanca (salto de tiempo "Meses despues", quitan los brackets).
- Cierre: pregunta A/B + "COMENTA TU ELECCION" + "SIGUEME PARA EL DIA N+1" (sin encuesta).
- Dia 4 sale de lo que voten: CEJAS o PELO.
- Subtitulos: SIN fondo oscuro (solo letras con contorno); siempre dentro de pantalla (ajuste automatico de tamano, ver `node render_dia03.mjs audit`); etiqueta de nombre separada del texto.

## Tamano / encuadre (decision del creador, dia 4)
- Se descarto el ajuste especial para Reels: el tamano y encuadre se quedan igual que en los dias 1-3 (1080x1920, subtitulos en y=1580, pill en y=300).
- Dia 4 = El salon (pelo): voces Jessica (narrador), Laura (Mari), Lily (Vero, estilista), Liam (Memo, ayudante). Final: pelo LARGO y LACIO. Siguiente voto: CEJAS vs MAQUILLAJE.

## Regla de guion (voz): evitar sonidos pegados
- ElevenLabs funde palabras cuando una termina como empieza la siguiente ("botella. La" -> "botela"; "peine entro" -> "peinentro").
  Antes de generar voz, revisar el guion y reescribir esos pares (ej. "botella. Y era la equivocada"). Ver el escaneo en la historia del dia 4.

## Personajes (regla permanente)
- Todos los personajes (Mari, Vero, Memo, Dr. Mendoza) tienen BRAZOS articulados (hombro-codo-mano con IK), no manos sueltas.
- Sin personajes encimados: cada uno ocupa su lugar (Mari izquierda, Vero derecha, Memo al fondo derecha) y solo se superponen por profundidad
  detras de Lazy. Las herramientas las sostiene la mano del brazo que llega hasta ellas.

## ENCUADRE 9:16 (regla permanente, decision del creador)
- El video es 1080x1920 (9:16) y SIEMPRE se ve completo: NADA se corta ni se queda abajo. Prohibido acercar la camara (zoom) o recortar:
  escenario, silla, pies y personajes enteros dentro del cuadro. Camara fija (solo un temblor minimo en sustos).
- Los personajes se hacen grandes componiendo la escena para 9:16 (Lazy ~0.68 de escala, apoyo ~0.58-0.7), no con zoom.
- Sin disenos malos: brazos afilados con mangas y puno, manos con pulgar interno, nada de tubos rigidos ni formas encimadas.

## Logica de las acciones (regla permanente)
- Cada herramienta trabaja en el lugar CORRECTO y NUNCA apunta a la cara salvo que sea un tratamiento facial (dia 2). En el pelo (dia 4): peine por arriba del cabello,
  tijeras en las puntas del lado, secadora hacia el pelo desde arriba/lado, plancha en los mechones del lado, tinte/neutralizador en la raiz, extensiones junto a las cortinas de pelo.
- Quien usa la herramienta debe poder ALCANZAR con el brazo el punto de trabajo (IK); si no alcanza, se reubica al personaje.
- Antes de dar un video por bueno: revisar cuadros clave y verificar (1) nada cortado, (2) herramienta en el sitio logico, (3) manos/brazos correctos, (4) texto sin encimarse.

## Logica de brazos de Lazy (regla permanente)
- Codo SIEMPRE hacia afuera y abajo (IK de 2 huesos con codo exterior); las manos nunca cruzan el pecho ni tapan los ojos sin razon.
- Susto/sorpresa: manos a los COSTADOS de la cara (x=+-246, y=-118), no sobre los ojos. Tocarse la cabeza: lado de la cabeza (x=262).
- Peinarse/mostrar el pelo: brazo hacia afuera junto al torso (x=318-350). Referencia IK: pole vector hacia afuera/atras del codo (Unreal/Godot TwoBoneIK).

## Dia 5 (El maquillaje): decisiones
- Se quito el lunar con laser (dermatologa, con revision previa, costra y sanado). Maquillaje MODERNO y natural: piel luminosa, contorno, iluminador, sombras doradas,
  delineado suave, pestanas largas y gloss rosado (NO labial rojo clasico). Imprevisto: base demasiado clara (fantasma) -> se busca el tono que combina con su piel morena.
- Duracion < 2 min (1:58). Comparacion ANTES/DESPUES en el espejo. Voces: Dra. Valentina (Alice), Nina (Sarah), Mari (Laura), narrador Jessica. Siguiente voto: ROPA vs GIMNASIO.
- Profesionales alcanzan la cara con el brazo: se sientan tras una mesa (cintura oculta) para que el brazo IK llegue a la cara.

## Dia 5 = CEJAS (el de maquillaje se descarto; el voto real fue cejas)
- Sin Mari. Nuevos: Karla (cejista, voz Bella) y Chispa (gato). Puerta con campana (se abre y suena), cejas de uniceja -> separadas, arqueadas y finas tipo modelo,
  imprevisto del gato, retoque, comparacion ANTES/DESPUES de cejas, gancho: el lunar se ve enorme. Duracion 1:29 (limite 1:30). Siguiente voto: MAQUILLAJE vs ROPA.
- Regla de logica: lo que se nombra se ve (puerta/campana, cera, pinza, gato), con su sonido. El codo de quien trabaja sobre la cara va hacia ABAJO (no cruza su propia cara).

## Rizos (decision del creador)
- Los rizos largos y bonitos NO van en el dia 6: son una OPCION de votacion (dia 7: maquillaje vs rizos). Mientras tanto Lazy conserva su pelo largo y lacio.
- Sistema listo: hair.mjs -> hairRinglets (rl=1, len=1) + hairCurly reducido; usar si ganan los rizos.

## Vestuario (decision del creador, dia 6)
- Desde el dia 6 Lazy se viste SIEMPRE con el vestido de satin esmeralda con cinturon dorado, aretes, collar y tacones (outfit.kind='gown', prog=1, jewel=1). Ya no usa la ropa rota.
- La PASARELA se descarto del dia 6: queda para mas adelante. Final del dia 6: terraza de noche (plates3d 'terrace'), mensajero con sobre dorado/invitacion misteriosa.

## Dia 7 (maquillaje de gala) - decisiones
- Look elegido: C "cut crease cobre" (ojos ahumados cobre, ala larga, piel mate, labio vino brillante). El LUNAR SE QUEDA (queda como opcion de votacion despues: dia 8 = rizos vs lunar).
- Arreglo del rig: sin linea rosa/clara cruzando los dientes (se quito el trazo de brillo y las rayitas de labio seco con labial).
- Narrativa constante: gancho, imprevisto (apagon), truco de cinta, giro final (nota "No vayas a la gala", firma M). SIEMPRE incluir inserts cinematograficos de los objetos nombrados
  (paleta, cinta, labial, reloj, nota) con iris, empuje de camara y efectos; punch-ins moderados en la camara principal sobre el paso del maquillaje.
- Nuevos fondos 3D: camerino (espejo de focos) y pasillo. Personaje nuevo: ninguno (Nina vuelve).

## Ajuste dia 7 (creador)
- La historia NO menciona el lunar (se quito la frase de Nina y la de la narradora). El lunar solo aparece como opcion final de votacion: "QUITAR EL LUNAR" (se ve feo).
- Los RIZOS ya NO son opcion. Opciones del dia 8: A = QUITAR EL LUNAR, B = UNAS Y MANOS.

## Reglas nuevas (especial de rizos)
- TODOS los objetos que el narrador menciona en un insert (caja, frascos, atomizador, difusor, guante, nota, etc.) se muestran en 3D real: se modelan en Three.js (`plates3d/objects.html`, render con `plates3d/obj3d.mjs`) con materiales PBR (oro cepillado, raso, vidrio, cuero, pergamino), luces y entorno propio, y se insertan como secuencias PNG con fondo transparente (`plates3d/obj/<nombre>/fNNN.png`).
- Titulos grandes (por ejemplo "ESPECIAL") en 3D real con `TextGeometry` + fuente Bungee (OFL), con barrido de luz y entrada escalonada. Nada de spoilers en los titulos: frases de suspenso ("UNA GRAN REVELACION").
- Rotulos de inserts siempre por encima de las etiquetas de personaje/subtitulos (sin traslapes).
- Texturas: los sitios de texturas (PolyHaven/ambientCG) estan bloqueados desde este entorno; se usan texturas procedurales generadas en canvas (y archivos de GitHub cuando sirven).
- Los videos "especial" no cuentan como dia; terminan pidiendo comentarios sobre cambiar/mejorar SOLO lo ya arreglado (piel, dientes, pelo, cejas, ropa, maquillaje). Lunar y nariz son para los videos normales.

## Regla permanente: PORTADA con cada video (decision del creador)
- Cada vez que se entregue un video (dia o especial) se entrega TAMBIEN su portada 1080x1920 (TikTok/Reels/Shorts), tematica del dia, sin spoilers y UNICA: expresion, manos, personajes y composicion distintos a las demas.
- Todo dentro de la zona segura (caja 3:4 central, margen >= 60 px); sin texto en la parte inferior; logo oficial (logo_lazydawns.png) pequeno arriba al centro, titulo 3D, cuadro DIA N bien visible. Los personajes (Lazy y acompanantes) deben verse completos dentro del margen, con reaccion en la cara. Generador: build_cover2.mjs (CFG/UQ por episodio).

## Reglas permanentes: espejo y tarjeta de votacion (decision del creador)
- ESPEJO: cuando aparece el espejo (marco ovalado), Lazy debe verse COMPLETA y centrada dentro del ovalo (cabeza y cuerpo), sin cortarse; camara ajustada para eso. Nada de la UI (chip de DIA) tapando el marco.
- TARJETA DE VOTACION: fondo limpio y opaco (degradado oscuro con brillitos), sin personajes ni pantallas detras; solo la pregunta, las 2 opciones y los botones de comentar/seguir.
- ICONOS DE LA VOTACION: cada opcion lleva un icono que represente EXACTAMENTE lo que se vota (por ejemplo: piel = carita con arrugas y brillo; vestido = vestido verde con cinturon; nariz = nariz; unas = mano con unas; gimnasio = mancuerna). Nunca reutilizar el icono de otra opcion.

## Dia 10 (El regalo perfecto): decisiones
- Look fijo desde ahora: cuerpo "C" (cintura marcada, clavículas) con brazos/manos "A" continuos (silueta unica, sin bolas) y vestido muy arrugado/flojo (loose 2: arrugas, cinturon caido, tono apagado). Rostro femenino ovalado (fem 1, piel "cristal"). NO se usan las opciones de hombros (se descartaron).
- Historia (logica con el dia 9): -28 kg dejaron la piel floja y arrugada (sin granos); Dante invita al spa Aura (sello con D, Lazy aun no sabe que es aliado de M), radiofrecuencia + colageno, sérum falso del paquete, 3 semanas, espejo, tonico -> cabello se cae, M revela a Dante. Musica distinta por escena (build_audio_dia10.py).
- Voces nuevas: Renata = Rachel (21m00Tcm4TlvDq8ikWAM), Isa = Elli (MF3mGyEYCl7XYWbV9V6O). Pipeline: render_dia10.mjs + director11.mjs + build_audio_dia10.py + resume_dia10.sh.

## Dia 11 (Un hilo de esperanza): decisiones
- Voto del dia 10 = vestido. Empieza con la Lazy anterior (vestido verde flojo, pelo caido) y termina con la Lazy nueva (rig2d, vestido rojo) con el pelo cada vez mas feo y calvas. Voto: CABELLO vs NARIZ (dia 12).
- Personajes: Greta (modista nueva, voz Charlotte), M (rig2d/m_character.mjs) en la guarida con voz de villano. Pipeline: render_dia11.mjs + director12.mjs + build_audio_dia11.py + resume_dia11.sh. Duracion 1:36.

## Dia 12 (pendiente de decidir): decisiones guardadas
- Voto del dia 11 = cabello. Para el dia 12 la nariz se queda la VIEJA; la nariz nueva (opcion D, respingada, puente desvanecido: `noseStyle:'D'` en rig.mjs) se guarda para el dia siguiente (dia 13).
- Cabello nuevo: LACIO y no tan largo (opciones A-D en hair_lacio.mjs, `hair.lacio:'A'..'D'`), sin halo negro detras del rostro.

## Dia 12 (Una noche en neon): decisiones
- Voto del dia 11 = cabello (nariz vieja se queda; la nariz D respingada va en el dia 13). Cabello final: bob lacio C2 (hair_lacio.mjs, mechon al frente sobre el pecho, sin halo negro).
- REGLAS NUEVAS (creador): NO reutilizar escenas ni objetos; todo nuevo cada dia. Escenas del dia 12: neonstudio12, bedroom12, rooftop12 (plates3d/scenes12.html). Objetos 3D nuevos: scanner, ampoule, ledcap, weft, shears, iron, slate12 (plates3d/objects12.html, obj3d12.mjs). SFX y musica nuevos (build/dia12/sfx, build_audio_dia12.py).
- Personajes secundarios NUEVOS con voz nueva y BOCA que habla sincronizada (chars12.mjs: Zoe=Aria, Kai=Will); brazos continuos con manos de dedos y herramientas modernas. Lazy NO mueve la boca para hablar.
- Proceso del cabello visible con tomas cinematograficas: Lazy sentada con capa, escaner, ampolla, casco LED, extensiones, corte a oscuras, alisado con barrido. Pipeline: render_dia12.mjs + director13.mjs.

## FINAL DE LA SERIE (idea del creador, guardada)
- M = Mari (amiga del dia 1). Se revela el dia 29; el dia 28 queda en suspenso. Motivo: alguien que le gustaba la rechazo porque le gustaba Lazy (a quien no le importaba como se viera por fuera); Mari juro que Lazy se arrepentiria, porque Lazy siempre era la mejor (escuela, padres, le "quito" a quien le gustaba). Le dira que no la soporta, y tampoco queria que fuera aun mas bonita que ella. Al intentar agredir a Lazy, llegan los padres de Mari y dicen que la internaran. Dante es aliado de M.
- Dia 29 (final): invitacion especial a una pasarela mundialmente famosa. Dia 30: Lazy cumple su sueno en la pasarela; llega una mujer elegante de rojo con gafas y la invita a ser actriz en Hollywood (papel importante).
- Decisiones: la voz de M NO cambia hasta la revelacion final (dia 29). Mari aparece en ALGUNOS dias (no todos) como amiga/pista sutil (dia 13+). Mari termina internada en una clinica con ayuda (final trágico, no cruel). Pistas sugeridas: like/publicacion, perfume, la mujer de rojo con gafas de fondo antes del dia 30.

## REGLAS PERMANENTES (todos los dias, creador)
- CADA dia: escenarios nuevos (3D, con texturas/profundidad), objetos 3D nuevos, voces nuevas para personajes nuevos, SFX y musica nuevos segun la escena. Nunca reutilizar fondos ni objetos de dias anteriores.
- Personajes extra nuevos con diseno moderno y distinto, brazos continuos con manos de dedos, boca que habla sincronizada (Lazy NO mueve la boca para hablar; solo expresiones).
- Algunos personajes YA APARECIDOS pueden volver (Mari, Dante, Greta, Zoe, Kai, Dra. Renata, etc.) con su misma voz y diseno; usarlos con intencion (pistas, giros), no en todos los dias.
- El proceso (cabello, piel, etc.) se muestra paso a paso en el cuerpo de Lazy con tomas cinematograficas. Gancho constante.

## Dia 13 (Armonia de perfil): decisiones
- Voto del dia 12 = nariz (opcion D respingada, puente desvanecido: `noseStyle:'D', noseK:1.35`). Clinica Aurora (sin cirugia: acido hialuronico), Dr. Montes (voz George) y Nuria (voz Nicole) NUEVOS con boca hablante (chars13.mjs). Sabotaje de M por hackeo (pantalla). Pista de Mari: mensajes ("llego tarde", "mañana te alcanzo") sin revelar nada.
- Escenas nuevas: balcony13, auroraclinic13 (scenes13.html). Objetos nuevos: facearch, syringe, tube, compress, holonose, slate13 (objects13.html). Pipeline: render_dia13.mjs + director14.mjs + build_audio_dia13.py. Siguiente voto: UÑAS vs ZAPATOS (dia 14).

## REGLAS DE LAYOUT (creador, permanentes)
- NINGUN texto puede salirse de su recuadro/boton/burbuja/banner: SIEMPRE ajustar el tamano de fuente al ancho disponible (fitFs/inkWidth) y partir lineas por palabras. Revisar cada rotulo en los cuadros de prueba.
- Celulares/mensajes: mostrar SIEMPRE un celular real (cuerpo, barra de estado, encabezado de chat con la FOTO DE PERFIL de la persona, burbujas, barra de mensaje). Mari tiene su foto de perfil (cara de Mari). Nada de tarjetas sueltas.
- Opciones del final: el icono de cada opcion debe ser EXACTAMENTE la cosa que se quiere arreglar (unas = mano con unas pintadas, zapatos = tacon), centrado dentro del circulo sin salirse.
- Nada se traslapa: lo que aparece (celular, rotulos, personajes) no debe tapar subtitulos ni caras importantes.
- SECUENCIA LOGICA (creador): los mensajes y todo evento deben seguir una secuencia coherente (quien escribe, a quien, respuestas en orden; la pista debe tener sentido: ej. Mari felicita la nariz nueva sin que Lazy le haya contado = pista).
- PORTADAS (creador): la protagonista aparece de medio cuerpo hacia arriba y grande; cada portada con relacion/pose DISTINTA con el/los personajes extra detras.
- PORTADAS DE PELICULA (creador, todas en adelante): protagonista de medio cuerpo hacia arriba; pose y relacion distintas con los extras; incluir objetos/personajes que dan trama (dia 11: tela roja rasgada; dia 12: linterna/apagon; dia 13: pantalla hackeada de M). Props definidos en propsSvg de build_cover2.mjs.
- PORTADAS: Lazy CERCA (plano medio-cercano, cara grande, hombros arriba); extras y props visibles pero secundarios.

## Día 14 — "Alguien del pasado regresó... pero"
- Votado: uñas. Uñas de Lazy: rojo con glitter dorado, largas y picudas (stiletto), un poco menos largas que la opción F (opción C ajustada). En rig2d: `NAILS.on` (rig2d/character.mjs).
- Nuevo personaje: **Dustin** (alto, flaco, pelo café ondulado, lentes circulares, piel blanca; voz ElevenLabs "Chris", letra X). Se encuentra con Lazy en la calle Mariposa; no se dice que le gustara. Manda mensaje (con foto de perfil) y luego llega un número desconocido: "Bonitas uñas, Lazy."
- Nueva extra: **Yaz** (manicurista del salón Rouge; voz "Domi", letra J).
- Escenas nuevas: calle al atardecer, salón Rouge. Objetos nuevos: lima, esmalte, polvo dorado, lámpara UV, claqueta. Proceso paso a paso con inserts 3D + mano en primer plano (hand14.mjs).
- Regla nueva: los títulos de cada día deben ser de suspenso ("Alguien del pasado regresó... pero").
- Votación al final: zapatos o pestañas (día 15).
- Archivos: render_dia14.mjs, director_d14.mjs, chars14.mjs, build_audio_dia14.py, resume_dia14.sh, script_dia14.json, plates3d/scenes14.html, objects14.html.

## REGLAS NUEVAS (día 15 en adelante)
- Revisar el video SEGUNDO A SEGUNDO antes de entregar (cuadros cada ~1 s): lógica de todo lo que aparece.
- Celular/chat: cada pantalla muestra SOLO el chat de UNA persona (nombre, foto de perfil y mensajes de esa persona). Nunca mezclar mensajes de otro contacto en el mismo chat (error del día 14: el mensaje de Dustin aparecía dentro del chat "Número desconocido").
- Reacciones del rostro coherentes con lo que pasa en cada instante; manos/brazos/objetos coherentes.
- Pestañas (voto día 14→15): mostrar opciones largas, bien diseñadas, con textura y realistas; el usuario elige antes del video.

## Día 15 — "Alguien me observa desde el inicio"
- Votado: pestañas (opción C "gatita postiza", llenas, enchinadas, inferiores muy cortas; `LASHX.style='P3'` en rig.mjs). Uñas rojas picudas con dorado se mantienen (NAILS.on).
- Mari aparece con rig nuevo hablante (chars15.mjs, drawMari2). Nueva extra: Bruna (artista de pestañas, voz Freya "F"). Escenas: Café Luna (terraza), Lash Lab. Objetos: bandeja de abanicos, rizador, pegamento, pinzas, claqueta. Primer plano del ojo con progreso (eye15.mjs).
- Chats: un solo contacto por pantalla ("Número desconocido" con sus dos mensajes en orden).
- Pista Mari: guarda su celular rápido mientras llega el mensaje desconocido (sin decir que es ella).
- Votación: ojos o mandíbula (día 16). Revisión: cuadros cada segundo (86 cuadros) antes de entregar.
- REGLA PORTADAS: cada portada con pose, reacción y relación con extras DIFERENTES a las anteriores (d14: saludo con mano junto a la cara; d15: susto sosteniendo celular con Mari sonriendo detrás).

## ROSTRO FINAL DE LAZY (aprobado; usar desde el Día 16)
- `face_final.mjs` → `applyFinalFace()`: mandíbula R1 (redondeada, ancho 0.95), sin pómulos marcados, sin líneas de sonrisa ni "filtrum", sin marcas en el mentón, boca/sonrisa +14 %, pestañas P3 (gatita postiza). Mentón: se descartó acortarlo/redondearlo más; se queda como en Sonrisa_v2.png.

## REGLAS PERMANENTES NUEVAS (desde Día 16) — sustituyen cualquier regla anterior contraria
- LENGUAJE: español neutro y natural, que suene a personas reales, pero SIN lenguaje coloquial ni jerga ("la neta", "mija", "chido", etc.) y JAMÁS groserías ni insultos. (Se anula la regla anterior que permitía groserías.) Mantener las mismas voces de cada personaje.
- FPS: todos los videos a 60 cuadros por segundo (permitido hasta 120) para que todo se vea fluido; el director calcula las poses a 60 Hz.
- FONDOS Y OBJETOS: otra vez 2D (sin Three.js): capas con texturas procedurales, degradados, sombras, articulaciones y movimiento; claqueta/portada animada con fondo en movimiento.
- DEGRADADOS: todo efecto (fuego, humo, luces, brillos) debe desvanecerse con degradado/máscara; nunca bordes rectos ni líneas visibles en la base. Textos nunca encimados (usar fitFs y filas separadas).
- Descargar de internet lo necesario cuando la red lo permita (hoy el proxy bloquea ambientcg/polyhaven: usar texturas procedurales).
- Opciones del voto del día 16: maquillaje o ojos (día 17).
- OJOS FINALES (opción D "Almendra mediana", aprobada): forma almendrada con esquinas (interna redondeada, externa en punta), iris anime texturizado, pupila pequeña, pestañas P3 adaptadas al contorno del párpado. Ya incluidos en `applyFinalFace()`.

## Día 17 — "Ella no sabe que la siguen"
- Votado: ojos → ojos negro café profundo (rostro final aprobado desde aquí). Estructura nueva PERMANENTE: intro corta de M planeando en la oscuridad (sin spoilers), luego claqueta con el título del día sobre fondo animado, luego el episodio. Votación final siempre con fondo animado.
- Nuevos: Dra. Ivana (oculista, voz K), Will (voz Y). Escenas 2D: guarida de M, clínica Iris, calle nocturna con balcón. M rehecho: piernas articuladas con rodilla y botas pegadas (rig2d/m_legs2.mjs).
- M moja a Lazy con un cubo de agua: maquillaje corrido, labios sin labial, pestañas se quedan. Will le ofrece su abrigo.
- Votación: maquillaje o peinado (día 18).
- ElevenLabs: SIN CRÉDITOS al terminar el día 17; hace falta recargar para generar voces del día 18.

## Día 18 — "Todo cambia con una llamada" (EN PREPARACIÓN)
- Votado: maquillaje → look A final (`face_final.mjs` → `applyDay18Face()`: sombra vino/ciruela con brillos, rubor terracota, labios rojo oscuro, cejas D difuminadas, ojos clásicos almendrados `EYEX.shp='clasico'` con delineado interno A, cuello −10, nariz +8, ojos juntos −3, boca −1).
- Guion en `script_dia18.json` (Will acompaña a Lazy hasta su casa; ahí está doña Susan, su mamá, que la limpia y maquilla en el tocador; suenan los celulares: Mari desaparecida, M la raptó; Lazy no puede salir por su cabello; voto cabello o piel para el día 19).
- BLOQUEO: ElevenLabs con 0 créditos (comprobado de nuevo); falta recargar para generar voces y SFX. Doña Susan usa voz `S` provisional (hay que agregar voz propia en gen_voz_multi.py si se prefiere otra); presentadora de noticias voz `T`.
- Día 18 entregado: `LazyDawns_Dia18_ligero.mp4` (1:32, 60 fps), portada `portadas/d18.png`. Pipeline: render_dia18.mjs, director_d18.mjs, build_audio_dia18.py, resume_dia18.sh, plates2d18.mjs (door18, home18, warehouse18), chars18.mjs (doña Susan). Cold-open de M en bodega abandonada (cada día cambia el lugar, siempre oscuro). Cabello desordenado = mechas con raíz dentro del contorno real del cabello (messyHair). Votación día 19: cabello o piel.
- Día 18 (versión final corregida): 1:34. Claqueta con la misma animación de la tapa y el título, pero SOLO cambia el fondo animado cada día (día 18: aurora de degradados + cosméticos flotando, contenido dentro de márgenes seguros; el título se mide con la fuente real Righteous, no con Anton). Rostro: hasta la revelación se usa el rostro del Día 17 (applyDay16Face) con el maquillaje aplicándose por pasos; applyDay18Face (ojos con punta, cuello, nariz, cejas D, brillos, delineado interno) aparece SOLO en la revelación tras los labios (transición `cut2`). Espejo EN VIVO (`liveMirror`): el reflejo es el mismo Lazy actual, volteado, con brillo de vidrio y foquitos; aparece en el espejo del tocador, en un espejito en los acercamientos y en la tarjeta grande de revelación. Celulares: tres modelos distintos con la MISMA notificación de Canal 6 Noticias (texto ajustado con `measure`/`wrapTxt`), primero suenan, luego se leen y luego reaccionan. Líneas nuevas de audio por paso: agua micelar, crema fría, base ligera, delineado.

## Día 19 — "Ella se peinaba... pero alguien la esperaba"
- Votado: cabello. PEINADO FINAL aprobado (usar desde el Día 19): `P.hairOv = { hd: 'twin', tv: 'lowb2', len: 0.7, shine: 1, cp: 1, grow: 1 }` (hair_hd.mjs): parte de arriba lisa que baja en diagonal desde la raya tapando un poco los lados de la cara junto a los ojos, dos coletas bajas con ligas pequeñas color café a la altura de la mejilla y rizos largos por detrás de los hombros; orejas y aretes ocultos automáticamente (rig2d/character.mjs + rig.mjs `hideEars`). El cabello rizado base es `hd: 'long'`; el lacio desordenado del Día 18 usa `lacio: 'C2'` + `messyHair`.
- Rostro: continúa el look final del Día 18 (`applyDay18Face`), sin cambios; solo cambia el peinado.
- Estructura: cold-open en un sótano oscuro (Mari sentada y atada con bolsa en la cabeza, `mari_silla19.mjs`; voz M ahogada y voz D de M) → claqueta "DÍA 19/30" con fondo animado de luna, niebla, luciérnagas y rizos dorados → casa de Lazy con Will y doña Susan (peinado paso a paso: champú, acondicionador, peine de dientes anchos, crema definidora, difusor, plancha tibia, ligas pequeñas; objetos en `chars19.mjs`) → espejo en vivo → mensaje de NÚMERO DESCONOCIDO (bosque del Cerro Negro, mañana a las 10 de la noche, sola) → visión del bosque con vestido largo y tacones → opciones zapatillas o ropa (día 20) → COMENTA / COMPARTE / SÍGUEME.
- Guion `script_dia19.json`; música instrumental de suspenso generada con ElevenLabs Music (`build/dia19/music/*`: intro, home, reveal, tension, endcard) y SFX nuevos (`build/dia19/sfx/`) con `build_audio_dia19.py` (ducking bajo la voz). Render: `resume_dia19.sh`; portada `portadas/d19.png` (Lazy con la mano en la boca y el celular con el mensaje, doña Susan detrás).

## REGLAS PERMANENTES NUEVAS (desde Día 19)
- CIERRE: al final de cada episodio, además de "comenta tu elección" y "sígueme para el día N+1", pedir que COMPARTAN el video (narración + elemento visual de compartir en la tarjeta final).
- MÚSICA: usar instrumentales de fondo de SUSPENSO/ambiente que cambien según la escena y la emoción (intro oscura; casa tranquila con tensión latente; reveal bello que se vuelve ominoso; mensaje/amenaza con cuerdas en tremolo y latido; tarjeta final con pulso rítmico de intriga). Se generan con la API de ElevenLabs Music (`POST /v1/music`, `prompt` + `music_length_ms`; máx. ~2 llamadas simultáneas por 429) y se mezclan con ducking bajo la voz. SFX nuevos del día por escena.
- Los tests de la intro: el fondo del cold-open de M/Mari es SIEMPRE distinto y oscuro cada día.

## REGLA PERMANENTE DE PORTADAS (desde Día 19)
- Sin título del episodio en la portada. Solo: logo arriba, la caja "DÍA N" centrada y Lazy centrada (mitad del cuerpo hacia arriba, pose/reacción únicas). Fondo oscuro; sin extras salvo que se pida. Implementado en `build_cover2.mjs` (`CENTERED` para días ≥ 19).

## REGLA PERMANENTE: SIN ESPEJOS (desde Día 20)
- No usar escenas ni tomas con espejos (ni reflejos de Lazy, ni espejitos en acercamientos, ni tarjeta de "antes/después" en espejo). Se ve mal y no es lógico. Las revelaciones se muestran con tomas directas de Lazy (acercamiento, giro de cámara, reacción de los demás).

## CANON ACTUALIZADO DEL FINAL (reemplaza el final anterior de Mari = M)
- **M es Will** (no Mari). Mari NO es M: es la víctima (secuestrada desde el Día 18). Sus aliados: **Dante** (ya aliado de M desde el Día 10) y **Dustin** (amigo de Will desde la infancia, pero no estaba convencido de hacerlo: no era malo).
- Motivo: en la infancia, en la escuela, Will fue rechazado AMOROSAMENTE por Lazy (ella no tuvo mala intención: es buena persona) y los demás se burlaron de él. Dustin era su mejor amigo y lo acompañaba.
- Desenlace: Will (M) termina internado en el psiquiátrico. Dustin termina en la CÁRCEL, pero se ve como buena persona: todo indica que Will, su mejor amigo, lo influyó (no era malo ni estaba tan convencido).
- **NO colocar revelaciones todavía.** Hasta la gran final, la audiencia sigue creyendo que M es Mari: mantener pistas falsas hacia Mari, y solo sembrar pistas sutiles hacia Will que pasen desapercibidas (sin delatarlo). Will actúa como aliado/protector de Lazy. La voz y silueta de M no cambian; no mostrar a M con rasgos de Will. El giro ocurre en la gran final (Día 29/30).
- Día 30 (sueño de la pasarela: mujer de rojo con lentes que la invita a Hollywood) se mantiene.
- **Pista oculta del nombre:** la "M" es la inicial de Will (W) al revés. Se puede sembrar muy sutilmente (letras W/M invertidas en objetos, firmas, marcas) sin delatar el secreto hasta la gran final.

## GRAN FINAL (Día 29) — REVELACIÓN "MODO PELÍCULA" (canon)
- En el Día 29 se revela todo con **grabaciones de cámaras de seguridad / grabadora vieja / cintas** que muestran lo que realmente pasó en los capítulos anteriores y cómo fue (estilo película, repaso por días).
- **M es una identidad compartida**: la voz con filtro y la silueta de M las usan distintas personas. Cuando Will estaba con Lazy (o no podía ser él), quien actuaba como M era **Dustin** (cubriéndolo); a veces era **Dante**, que en realidad es **el papá de Will** (se revela al final).
- Por eso, en los episodios (desde ya) mantener coartadas coherentes: si M aparece mientras Will está con Lazy, cuidar que el diseño de M no muestre rasgos identificables (siempre silueta/capucha, voz D con filtro) y anotar en README, por día, quién estaba detrás de M (para armar el montaje del Día 29).
- Registro de quién fue M (canon): Días 1–16 (apariciones/mensajes de M): Dante (silueta mayor, voz con filtro) y Will mismo solo cuando Lazy no estaba cerca; Día 10 Dante aliado visible; Día 17 (agua sobre Lazy en la calle): **Dustin** (huyó y Will apareció enseguida como coartada); Día 18 (secuestro de Mari): **Dustin**; Día 19 (sótano con Mari): **Dante** (voz D con filtro; Dustin vigila afuera); desde Día 20: alternar Dante/Dustin siempre que Will esté con Lazy; Will solo es M cuando está a solas.
- El montaje del Día 29 debe poder mostrar escenas de los 28 días anteriores desde ángulos de cámara de vigilancia/grabadora con grano, fecha/hora y ruido.

## Día 20 — "Ella llegó al bosque... pero no estaba sola"
- Votado: ropa → ropa negra cómoda opción D (chaleco acolchado + leggings): sistema `FIT` en `rig2d/character.mjs` (`FIT.on`, `FIT.kind='vest'`, `FIT.mud` 0..1 = lodo con manchas/salpicaduras en chaleco, mangas, leggings y algo de cara). Sandalias rojas sin cambio (votación día 21: ropa o zapatillas).
- Guion `script_dia20.json` (voces +12 % de velocidad con `TEMPO=1.12 python3 gen_voz_multi.py script_dia20.json audio_dia20`, atempo sin cambiar el tono). Intro: cabaña oscura con Mari atada (cara visible, `mari_cabina20.mjs`) frotando la cuerda; voz de M (D con filtro). Claqueta con fondo nuevo (radar, haces de linterna, hojas, luces de patrulla). Ropa rápida en casa (clóset), bosque de noche 2D con parallax (`FOR` capas prerenderizadas), M (rig `m_character` con piernas IK/botas pegadas), Mari corriendo (`drawMariRun`, perfil), caída en el lodo, policía (`drawOfficer`, voz Q) y patrulla. Cierre con voto ropa o zapatillas + comentar/compartir/seguir para el día 21.
- Registro de M: Día 20 = Will a solas (silueta/capucha, voz D filtrada, sin revelar).
- Música: ElevenLabs Music por escena (`gen_d20_assets.py music`), 24 SFX nuevos (`gen_d20_assets.py sfx`); mezcla `build_audio_dia20.py` con ducking. Render por trozos `resume_dia20.sh` (resvg puede abortar con filtros de blur grandes en la claqueta: evitados).
- Portada (REGLA CENTERED): sin título, caja DÍA 20 centrada, Lazy con ropa embarrada y mano en alto (pose nueva); fondo `plates2d/forest20.png`.
- Problemas conocidos: Lazy corre de frente (brazos rígidos); Mari de perfil con estilo más simple que Lazy; tarjeta final con hueco abajo; en la policía Mari se ve algo grande.

### Día 20 — versión 2 (más suspenso, 1:36)
- Guion ampliado (`script_dia20.json`, 24 líneas, voces +12 %): cuenta atrás 9:58→10:00 en el celular, silencio de grillos con primer plano de ojos, falsa alarma (pies sobre rama + búho), M que aparece como silueta lejana con ojos rojos y se acerca, voz desde la oscuridad, grabación con 3 tomas y dedo sobre 'Publicar', persecución con pulso creciente (ramas por delante, zoom/shake, inclinación de cámara), caída con anticipación/impacto/recuperación, policía y cliffhanger: el video aparece publicado solo (contador de vistas) con ojos rojos al fondo.
- Mari de frente articulada (`drawMariFront` en `chars20.mjs`: mismas proporciones que Lazy, brazos con manos, piernas articuladas con zapatos pegados, cuerda en las muñecas). Escala `MS=0.77` + piernas 300/300 para igualar la altura de Lazy.
- Lazy corre con brazos por IK, rebote del torso y balanceo del cabello sin romper el peinado.
- Tarjeta final con relleno inferior (botón compartir, ondas, corazones, destellos).
- Música: `forest2`, `chase2`, `safe2`, `clock` (ElevenLabs Music) con silencios dramáticos; 75 efectos mezclados (`build_audio_dia20.py`).
- Problemas conocidos: Lazy sigue sin perfil real al correr (de frente); fireflies desactivados con zoom > 1.7 por pánico de resvg; la ropa negra se ve poco sobre el bosque oscuro.

## Día 21 — "Ella borró el video... pero ya lo habían visto"
- Votado: ropa (Día 20). Diseño NUEVO de Lazy desde aquí (aprobado): rostro `applyFaceD()` (face_final.mjs), cuerpo `applyBody({ legLen: 0.8, legW: 1.12, armW: 1.1, armLen: 0.88 })` (rig2d/character.mjs: BODY/applyBody), tamaño igual al de Mari y los demás (`LS0 = 1219*MS/(LB-124)`), hombros integrados con desvanecido radial (`armFadeDefs`), manga abullonada, codos visibles (`elbowJoint`), brazos con IK (ik2: L bendSign +1, R −1). Vestido rojo oscuro: `FIT.kind='dressA'` (paleta en `PALS`), ropa negra con lodo = `FIT.kind='vest'` + `FIT.mud`.
- Guion: `script_dia21.json` (voces TEMPO=1.12). Escenas: azotea de noche (intro de M, `plates2d21.mjs` → roof21.png), casa sin espejo (`plate_home21.mjs` → home21.png), taller de Vero (taller21.png, sin espejos), cierre zapatillas o uñas. Nuevos personajes/objetos: Vero (`chars21.mjs`, voz V), cinta métrica, terciopelo, tijeras, máquina de coser, cinturón, ribete.
- Registro de M: Día 21 = silueta en azotea (Dante o Dustin, sin rasgos de Will); pista de la letra al revés = avatar W invertida del comentario anónimo.
- Votación Día 22: zapatillas o uñas.
- Pipeline: `render_dia21.mjs` (ensamblado por `asm21.py` desde render_dia20.mjs + new21.part.mjs), `director_d21.mjs`, `build_audio_dia21.py`, `gen_d21_assets.py`, `resume_dia21.sh`. Portada: `build_cover2.mjs one d21`.

## Días 22-24 (video único, 1:48) — "Tres meses después"
- Votado: zapatillas + uñas (Días 22 y 23) y el usuario añadió el Día 24 (cuidado de piel). Arco: MES 1 vestido negro con dorado asimétrico (`FIT.kind='gownE'`, `FIT.tex='foil'`) + sandalias originales en plata con textura (`SHOE.sand`, `SHOE.tex='chrome'`); MES 2 uñas rojas con dorado y Mari sale con Dustin (amable, mirada inquietante); MES 3 piel clara y rostro claro adaptado (`SKINL`, `skinLight`, `LOOK.foundCol`, `RIMK`).
- Diseño de Lazy desde aquí: SIN CONTORNO (`OUTLN.none=true`), rostro D (`applyFaceD`), cuerpo compacto `applyBody`, hombros limpios sin bolas para vestidos sin tirantes, mismo tamaño que Mari (calibración por bbox en render_dia22.mjs).
- M = Will (no revelar). Intro de M en estación abandonada; silueta = Dante/Dustin. Mensaje anónimo escrito: "Falta poco, Lazy. Muy poco para tu gran final."
- Cierre nuevo permanente de la serie: tarjeta de votos → comenta/comparte/sígueme → outro corto en suspenso con voz grave de M "Muy pronto. El gran final está cerca." sobre pantalla oscura "MUY PRONTO · EL GRAN FINAL" y corte seco.
- Votación Día 25: peinado o maquillaje.
- Archivos: render_dia22.mjs, director_d22.mjs, build_audio_dia22.py, resume_dia22.sh, chars22.mjs, plates2d22.mjs, gen_d22_assets.py, script_dia22_24.json, portada portadas/d24.png.

## Días 25-26-27 (EN PREPARACIÓN) — "El fuego"
- Un solo video (< 3 min) con las dos opciones anteriores (peinado, maquillaje) + una tercera (accesorios, propuesta mía). Los cambios de Lazy se muestran SOLO al inicio; luego la trama.
- Trama: pasan 3 meses más; la policía cada vez más cerca de M; Mari y Dustin son novios; Will y Lazy muy cercanos, él siempre la cuida. Los papás de Mari viajan al extranjero (ya sin rastros de M). Esa noche alguien entra sigilosamente a casa de Lazy y prende fuego mientras duerme; Lazy débil por el humo; llegan los bomberos y uno la saca (y a su mamá); la casa queda en cenizas; afuera la ambulancia; explosión en el edificio de al lado y aparece una gran M en llamas: M regresó.
- Votación (Día 28): "estamos en la recta final": una PISTA DE QUIÉN ES M o EL PORQUÉ lo hace. Comentar la elección.
- Estilo: mucho suspenso, instrumentales modernos y efectos de sonido modernos de película (hits, risers, impactos, boom). Reglas permanentes siguen (sin espejos, compartir al final, portada con días centrados, etc.).

## Días 25 · 26 · 27 — "El fuego" (resultado)
- Archivos: `render_dia25.mjs` (ensamblado desde `_p25/`), `director_d25.mjs`, `chars25.mjs` (bombero + iconos), `build_audio_dia25.py`, `gen_d25_assets.py`, `resume_dia25.sh`, `script_dia25_27.json`, portada `portadas/d27.png`.
- Arco: intro de M en un garaje (silueta encapuchada sin identificar, solo manos con encendedor) → claqueta "DÍAS 25·26·27" → MES 1/2/3, la policía cerca → cambios de Lazy al inicio (peinado `HAIR_25`, maquillaje ahumado dorado, collar de cristales) → Mari y Dustin novios, Will protector → papás de Mari al aeropuerto → noche: la mamá de Lazy NO está, Lazy sola; sombra encapuchada → humo → llamas → bombero (voz Q) la saca → casa en cenizas → ambulancia → explosión en el edificio de al lado → M gigante en llamas → votación Día 28.
- Lógica: Will no aparece esa noche; la silueta que prende el fuego no se identifica (canon: M = Will, nunca revelar); de noche Lazy usa pijama lila (sin maquillaje ni collar), mismo cuerpo/peinado; el look completo solo de día; el humo precede a las llamas; la M aparece DESPUÉS de la explosión.
- Votación Día 28: "Una pista de quién es M" vs "El porqué lo hace".

## Día 28 (guion aprobado pendiente) — "La foto"
- Entre los escombros del incendio aparece una foto quemada: Dante con una mujer (foto familiar) y un niño TACHADO con una X, de género ambiguo (no se sabe si es niña o niño; no revelar M). La policía la muestra a Lazy y a sus papás en la comisaría; no es de ellos. Deducen que el camino a M es Dante. Lo buscan por semanas (desaparecido). Cliffhanger: lo encuentran atado y sucio en un cuarto de hotel oscuro; coopera y dirá quién es M; "M lo traicionó". (Canon: Dante es el papá de Will; el niño tachado es Will, no revelar.)
- Votación propuesta: ¿Dante dice la verdad o miente? Día 29 = gran final (grabaciones/cámaras), Día 30 = sueño de la pasarela.
- Día 28 ajustes: voces NUEVAS para personajes nuevos (detective 'P' = River, papá de Lazy 'A' = Bill). En la foto solo se ven unos pies pequeños tachados con X (no el niño). La foto se le CAYÓ a M (no la dejó a propósito).
- Día 28: los pies de la foto NO indican género (calzado/medias neutros; sin vestido ni zapatos de niña/niño).

### Día 28 — "La foto" (pipeline)
- `assemble28.py` genera `render_dia28.mjs` desde `render_dia28.base.mjs` + `r28_p1..p5.mjs` (correr tras cualquier edición, luego `node --check`). `director_d28.mjs`, `chars28.mjs` (detective, papá), `gen_d28_assets.py` (SFX + música), `build_audio_dia28.py`, `resume_dia28.sh`, `prev28.sh` (hojas de contacto). Portada: `node build_cover2.mjs one d28`.
- resvg: no usar `opacity` en rects diminutos con zoom alto (panic geom.rs); usar `fill-opacity`.
- Pendientes conocidos: mancha gris en la mejilla de Lazy, poses rígidas de extras, foto/Dante/mujer simplificados, cuarto de hotel algo plano.

## Día 29 (guion borrador) — "La azotea" (≈3:30, largo)
- Departamento vigilado donde se queda Lazy con su familia. Dante habló fuera de cámara; la policía sabe quién es M pero NO se lo dice a Lazy. Mientras la unidad va a la dirección que dio Dante, M (traje original) suelta gas, duerme a todos y se lleva a Lazy a la azotea (amarrada al borde). Mari llegó antes, lo vio y se escondió (escenas desde su cámara/POV), llamó a la policía y lo sigue. Mari se une a Lazy abrazadas al borde; M dice que ambas son culpables; piden perdón sin recordar; M: "Ahora no. Pero lo recordarán." Motivo: no soportaba que fuera feliz como modelo; Dante se lo contó todo. Corta suspenso: cierran los ojos, entra la policía "¡Alto! ¡Manos arriba!". NO se revela que M es Will. Voces nuevas: oficial 'O' (Eric).
- Votación: ¿quién crees que es M? Día 30: revelación (grabaciones) + sueño de pasarela al final.
- Día 29 ajustes: la azotea con LLUVIA y tormenta, M interroga mucho más a Lazy (motivo parcial, sin revelar identidad); M cuenta ANTES de que llegue Mari que Dante se lo contó todo; M sin adjetivos de género; final: "sígueme para el día treinta: el gran final" y la imagen se corta con EFECTO GLITCH de cámara cortada (pantalla se rompe, ruido, negro) al terminar.
- Día 29: el recuerdo de Mari (b1-b3) ocurre DURANTE el interrogatorio de la azotea: corte a imágenes 'de recuerdo' (color sepia/desaturado, grano, bordes viñeteados, estilo cámara de seguridad/VHS) donde Mari llega al edificio, ve a M cargando a Lazy, se esconde tras la columna, llama a la policía y sube; vuelve al presente a color frío bajo la lluvia cuando sale a decir '¡Suéltala!'.
- Día 29 correcciones del usuario: (1) Mari y Lazy SIEMPRE del mismo tamaño (Mari se veía enorme); (2) animación visible de Mari abriendo la puerta al llegar; (3) música según la escena; (4) abrazo: plano abierto desde lejos, Mari pegada a Lazy, mismo tamaño, perspectiva correcta; (5) FINAL: nadie pregunta ni narra; tras 'Alto/Policía', M dice 'Es momento de recordar.' y se corta en GLITCH; luego tarjeta en fondo oscuro con texto 'CONTINUARÁ… DÍA 30 · EL GRAN FINAL' + 'comenta quién crees que es M · comparte este video · sígueme' (solo texto, sin voz), SIN que las letras se traslapen nunca (medir con inkWidth/fitFs, un renglón por línea con separación).

## Día 30 — EL GRAN FINAL (guion `script_dia30.json`, ~5:30)
- SIN intro/cold-open/slate: solo tarjeta tipo cámara 'DÍA 30 · EL GRAN FINAL'. Continúa la azotea: recap policía; M: 'Es momento de recordar'. Recuerdo de infancia (estilo cine): Will niño serio (cara NUNCA visible hasta el desenmascarado: espalda/sombra/manos), regalos anónimos, Lazy y Mari creen que son del chico popular, clase de la maestra Estelita: Will se declara frente a todos; Lazy (voz narradora) responde 'No.' sin querer; burlas; Will sale llorando; directora Rose; mamá va en camino y muere en accidente. NUEVO CANON: Dante y su esposa ADOPTARON a Will de pequeño (Dante = padre adoptivo/padrastro, NO padre biológico); tras morir ella Dante se hundió y lo abandonó emocionalmente; Will vive solo en un cuarto rentado con la foto familiar quemada. Grabación vieja: Will visita a Dante (peluquería, día de Lazy), Dante lo ayuda creyendo que quiere reconciliarse, luego sabe del incendio (clínica, cuando se arreglaba la nariz) y pide parar; Will lo secuestra. Azotea: se quita la máscara (traje de M, cara y VOZ de Will), Lazy: '¿Will?'; perdón; Will llora; arresto. Comisaría: Dustin se arrepiente y lo encarcelan; Mari no lo perdona. Juicio: Will recibe atención psiquiátrica; Lazy lo visita: ofrece ser su familia; 'aún no estoy preparado'. Un año después: fama por redes, correo invitando a gala (no depende del físico), pasarela real, final feliz + 'comparte'.
- Voces nuevas necesarias (DM = mamá de Will; W2 reemplazado por DM): E2 maestra Estelita, R2 directora Rose, W2 mamá de Will, WN Will niño, NI niños (burlas), J2 juez, PS psiquiatra, G2 organizadora (correo); niños con fx de pitch (KID).

---
## TEMPORADA 2 — CANON (decidido por el usuario, vale SIEMPRE)
- Desde ahora empieza la **segunda temporada de Lazy**.
- **Lazy y Mari**: cuerpo y rostro FIJOS, exactamente como `nova/fig5.mjs` + `nova/head2.mjs` (semi-realista ~7 cabezas, cuello corto y visible, busto/cintura/cadera con sombras, nariz propia). Solo cambia el vestuario si la historia lo pide.
  - Lazy por defecto: crop top negro con rojo, jogger negro, tenis blancos. Mari por defecto: vestido midi rojo con cinturón dorado, tenis blancos.
- **Will y Dustin** son los ÚNICOS personajes que pasan de la temporada 1; se rediseñan con ropa y diseño nuevos (mismo estilo/proporciones que Lazy y Mari).
- Todos los demás personajes son NUEVOS, con diseño bien trabajado, **siempre distintos entre sí** (rostro, pelo, ropa, voz) y **todos con nariz**.
- **TODOS miden SIEMPRE lo mismo** (misma estatura/esqueleto base, como Lazy y Mari).
- Las reglas permanentes de arriba (español neutro, 60 fps, gancho final con voto, nunca "encuesta", pedir compartir, texto sin desbordar, etc.) siguen vigentes.
- **Estilo visual de la temporada 2 (SIEMPRE):** escenas y efectos cinematográficos en cada episodio: cámara con zoom/paneos y planos variados, sombras proyectadas, luces (rim light, rayos, bokeh), filtros de color/grano/viñeta, profundidad de campo; **fondos nuevos de diseño realista y bien trabajado** (nada de fondos planos o reciclados). Herramientas base: `nova/comp2.py` (rim, sombras, bokeh, viñeta, rayos) y las figuras de `nova/fig5.mjs`/`fig6.mjs`.
- **Música (SIEMPRE):** instrumentales que combinen con el fondo/ambiente de cada escena (suspenso, urbano, íntimo, etc.), modernos, bien mezclados.
- **Bocas/emociones (SIEMPRE):** cuando un personaje hable, ría, esté serio, sorprendido, triste, etc., su boca y cara lo muestran (boca sincronizada con la voz, ojos y cejas acordes a la emoción). En la temporada 2 Lazy y Mari SÍ mueven la boca al hablar.
- **Nombre de quien habla (SIEMPRE):** cuando alguien hable, mostrar su NOMBRE en una etiqueta (arriba de su cabeza o, si es narrador/voz fuera de cuadro, en una etiqueta arriba al centro), con animación de entrada.
- **Tarjeta de votación/opciones (SIEMPRE):** misma animación de la serie anterior (fondo oscuro con rayos y brillitos, pregunta con contorno, opciones A/B como pastillas con icono que pop-ean, botones COMENTA / COMPARTE / SÍGUEME con anillos pulsando) pero mejorada (brillos, destellos, confeti). Implementada para la T2 en `nova/comp_intro.py` (`vote_card`).
- **Layout de texto (SIEMPRE):** el NOMBRE de quien habla va en una etiqueta ARRIBA de los subtítulos; subtítulos pequeños (≈46 px) en la zona media-baja segura (no pegados al borde inferior); nunca se traslapan letras ni etiquetas; todo dentro de la zona segura.

---
## TEMPORADA 2 = "EUPHORIA" (votaron SÍ)
- La temporada 2 se llama **Euphoria** (la serie sigue siendo de Lazy). Han pasado **7 años** desde todo lo de la T1.
- Lazy (modelo) y Mari (trabaja en una empresa grande, su sueño) ya son adultas, mejores amigas, **viven juntas en un departamento**.
- **Sue** (se pronuncia "Su"): amiga de Lazy, NUEVA. Piel morena, pelo chino texturizado voluminoso (afro rizado), nariz ancha y labios llenos, aretes dorados, lunar junto a la boca; vestuario "fresa": crop top rosa con holán + minifalda blanca plisada + tenis blancos; VOZ fresa, dulce y linda (diseñada en ElevenLabs, ver `build/sue/`). Código: `head3.mjs` (`faceSue`, `sueHairBack/Front`) + `fig5.mjs` (`who:'sue'`). Misma estatura que todos.
- Capítulo 1 (1:00–1:30): abre con un desfile (Lazy modelando un vestido elegante nuevo en pasarela; look: vestido dorado con abertura, `outfit:'gown'` en fig5) → Lazy y Mari en el departamento (ya pasaron 7 años) → Sue llega, van a salir a una fiesta → antes de salir llama **Will** a Lazy para platicar (gancho).

## CLAQUETA "DÍA N" (elegida: opción A)
Cada capítulo abre con la claqueta de cine (nova/slate_A.py), tamaño pequeño (~72%) centrada: SERIE LAZY · EUPHORIA / TEMPORADA 2 (siempre) / DÍA N / TÍTULO del capítulo (en lugar de "toma"). Día 1 = "Siete años después".
- El fondo de la claqueta SIEMPRE va animado (rayos de luz, destellos, bokeh, claqueta que cierra con golpe) y la animación/ambiente cambia según el capítulo (ej. Día 1: pasarela dorada/luces de moda). Ya no hay Intro: cada capítulo empieza con la claqueta animada. Título "Siete años después" confirmado para el Día 1.

## VOZ DE SUE (definitiva): estilo Rue de Euphoria, ronca/tranquila (r0), hablar más rápido (TEMPO ~1.2). Clave 'SU' en gen_voz_multi.py.
## REGLA DE OBJETOS: cuando se mencione/use un objeto (celular, bolsa, vaso, etc.) debe aparecer dibujado y en la mano/escena de TODOS los personajes que lo tengan, y mantenerse coherente en escenas y movimientos futuros (siempre visible en la mano al hablar por teléfono, etc.).

## LOGO TEMPORADA 2 (elegido): nova/logo_final.py -> logo_lazydawns_euphoria.png (Lazy rosa glitter, Dawns morado glitter, corona dorada, resplandor violeta y destellos). Usarlo en claqueta, portadas y cierres de toda la temporada 2.

## REGLA DE VOTACIÓN (siempre): las elecciones/opciones A-B, la pregunta y los botones NUNCA se encima; layout profesional con apilado vertical automático (nova/vote_layout.py: mide cajas visibles y verifica con check()), todo dentro de zona segura, mostrar opciones de diseño cuando se pida.
- TARJETA DE VOTACIÓN ELEGIDA (siempre): opción 2 de nova/vote_layout.py = A y B como dos tarjetas grandes lado a lado (letra en círculo + texto balanceado), pregunta arriba en 3 líneas, insignia "TEMPORADA 2 · EUPHORIA · DÍA N", y 3 botones apilados debajo (COMENTA / COMPARTE / SÍGUEME PARA EL DÍA N+1). Sin empalmes.

## REGLA DE RITMO (siempre): NUNCA hay silencios muertos ni al inicio, ni en medio ni al final; narración/diálogo continuo, pausas máx ~0.5 s (solo dramáticas con sfx), el video termina 0.5-0.8 s tras la última palabra. Gancho desde el segundo 1. Cada escena con líneas (narrador o personajes) todo el tiempo.
## VOZ DE SUE: debe sonar a mujer joven negra afrolatina, moderna (opciones en build/sue3, guía de Voice Design: edad, acento, tono, ritmo, calidad, guidance_scale 10).
- Voz de Sue DEFINITIVA: Valeria (voz profesional de biblioteca, id 22VndfJPBU7AZORAZZTT), TEMPO ~1.15.

## CANON SUE v3 (cambio): tez blanca, cabello rubio lacio, ojos verdes, vestuario negro de fiesta; voz Valeria. Código: nova/head4.mjs (faceSue2, sueHair2*, estilos 'longB','bobB','halfB'), fig5.mjs outfit 'party1/2/3', hair:'...B'.
- SUE FINAL (canon): bob rubio con flequillo cortina, outfit party1 (corset satén negro + mini con vuelo, tacones negros, collar dorado), hair:'bobB'; nariz pequeña, pestañas largas rizadas, ojos verdes.

## Regla de portadas (todos los días)
- Logo Lazy Dawns (euphoria, sin fondo) pequeño (~340 px de ancho), centrado arriba, a ~190 px del borde superior (nova/cover_e1.py).
- Panel moderno abajo (rectángulo oscuro redondeado, borde dorado, x 250–830, y 1430–1680): pastilla rosa "TEMPORADA 2" arriba y "DÍA N" grande amarillo dentro.
- Sin letreros extra (nada de Fashion Week) en la portada; fondo + personaje principal del día.

## Claqueta oficial (todos los días) — aprobada
- Claqueta 3D neón (nova/slate3d.py): logo pequeño arriba (~190 px), claqueta con grosor/perspectiva, rejilla de fondo, reflejo en el suelo, filas SERIE / TEMPORADA / DÍA N / TÍTULO en celdas sin solaparse, tapa que cierra con clap + destello + brillo.
- SFX: whoosh, tics por fila, clap + golpe grave, shimmer (build/slate2/sfx4.py). Se renderiza a 1080x1920 60 fps para el video final.

## Subtítulos oficiales (todos los capítulos) — opción 2 "Neón"
- Recuadro translúcido oscuro con borde neón del color del personaje, pestaña con el NOMBRE arriba a la izquierda, texto abajo centrado (nova/sub_opts.py `o2`), palabra activa resaltada en cian. Zona media-baja, sobre el 15% inferior.

## Regla de apertura (todos los capítulos)
- La primera frase de la narradora SIEMPRE recuerda lo que eligió el público en el capítulo anterior: "Ustedes eligieron: <opción ganadora>…", y enseguida engancha con lo que provoca esa decisión.

## Noni (personaje nuevo, Día 2)
- Diseño (opción 2): chico gordito, cabello negro ondulado, tez blanca, pecas, lentes cuadrados, sudadera azul marino con capucha, cordones y bolsillo canguro, piernas más cortas (nova/fig7.mjs `figure6('noni',{shirt:'e'})`).
- Voz: Bobby (ElevenLabs shared voice `AMBVcbDUrtlxvHXHb36e`, clave 'NO' en gen_voz_multi.py), ajustes tiernos: stability 0.3, style 0.7, tempo ~1.08–1.12.
- Narradora: se queda la voz fija de siempre (Jessica, clave 'N'). No cambiar.
- Música: siempre instrumentales modernas acordes a cada escena + SFX (regla ya vigente).

## Tamaño de subtítulos (siempre)
- Subtítulos y etiqueta del que habla SIEMPRE pequeños: texto ~44 px, etiqueta ~28 px, recuadro bajo (y≈1500–1608), nunca grandes (nova/comp_e2.py `subbox`).

## Voces fijas (REGLA PERMANENTE)
- Will = voz **'Y'** (ElevenLabs "Will", bIHbv24MWmeRgasZH58o). SIEMPRE usar 'Y' para Will, también en llamadas.
- Dustin = voz **'X'** (Chris, iP95p4xoKVk53GoZ742B). La 'W' NO es Will.

## Tarjeta de votación: sin letras (REGLA PERMANENTE, desde el Día 3)
- Las opciones NO llevan "A" ni "B": solo la frase en palabras (ej. "VAN LOS CUATRO" / "LA IGNORAN"). Aplica también a la narración (no decir "opción A").
- Votación RÁPIDA siempre (~5 s); claqueta rápida (~2 s) desde el Día 3.

## Fondos dimensionales (REGLA desde el Día 3)
- Los fondos se hacen en CAPAS con profundidad: pared/ventana lejana desenfocada, media distancia (barra, muebles), gente de fondo (siluetas con color, en movimiento: sentados que toman café, caminantes), personajes, primer plano desenfocado (plantas, bokeh) y viñeta. La cámara se mueve con paralaje (cada capa a distinta velocidad).
- Cada escena debe sentirse viva: más gente, objetos y luces según el lugar. Prototipo: `nova/cafe_test.py`.

## Canon visual y voces (REGLA PERMANENTE)
- **Will es MÁS MORENO** (piel '#9a6842' en `nova/fig7.mjs`, CH.will). Siempre usar ese tono.
- Voces SIEMPRE las mismas por personaje (nunca cambiar): Lazy 'K', Mari 'M', Sue 'SU', Noni 'NO', Will 'Y', Dustin 'X', Narradora 'N', Hombre de negro 'D' (Brian, grave).
- Hombre de negro = `figure6('suit')` (traje negro, lentes oscuros).
- **REGLA:** todo personaje NUEVO debe tener un diseño claramente DISTINTO a los existentes (no reutilizar la cara/peinado de otro). Hombre de negro: señor con canas (pelo gris, bigote, arrugas, lentes oscuros, traje negro), `figure6('suit')`.

## Hanna (la mujer de rojo) — CANON
- Diseño oficial: **opción 3 en NEGRO con DORADO** (pelo cobrizo en bob con fleco, lentes oscuros redondos grandes, gabardina/vestido NEGRO con detalles dorados, labios rojos). Se sigue llamando 'la mujer de rojo' en la historia. Código: `nova/hanna.mjs` → `hanna('C', {...})`.
- **Voz: Ruth (ElevenLabs `uJRya9QW0tEsF3aRjqJR`), clave 'HA' en `gen_voz_multi.py`. SIEMPRE usar esta voz para Hanna (settings: stability 0.55, similarity 0.8, style 0.3).**

## Efectos de público para Hanna (REGLA PERMANENTE)
- Cada vez que APAREZCA o se mencione con fuerza a Hanna: efectos fuertes tipo sitcom (iCarly) de público de fondo: grito de sorpresa colectivo, "oooh", exclamaciones, aplausos y golpe dramático (stinger).
- Archivos listos: `sfx_hanna/aud_gasp.mp3`, `aud_scream.mp3`, `aud_stinger.mp3`. Mezclarlos al entrar ella (debajo de las voces, ~vol 1.0–1.3).
- **Efecto elegido: `sfx_hanna/aud_scream.mp3` (gritos de sorpresa + aplausos) SIEMPRE que aparezca Hanna.** El stinger puede acompañar al inicio.

## Mari — ojos (CANON desde el Día 5)
- Ojos realistas oscuros y pequeños: **opción 2 (`R10`)**: café oscuro natural con delineado alado suave. Es el valor por defecto de `MARI_EYE` en `nova/head2.mjs`; los sprites de Mari de episodios nuevos ya lo usan. Siempre usar este diseño.

## REGLA PERMANENTE: emoción en las voces
Cada línea de voz debe sonar con sentimiento real (gritos, felicidad, suspenso, tristeza, enojo, miedo, susurro). En los guiones, cada línea lleva `"emo"` (grito, feliz, suspenso, triste, enojo, miedo, susurro, calmo); `gen_voz_multi.py` lo traduce a ajustes de voz. Puntuación expresiva (¡! … ?) en el texto; sin etiquetas entre corchetes (se leen en voz alta).

## REGLA PERMANENTE: movimiento humano (desde el Día 6, investigado)
Todos los personajes se mueven siempre como personas, nunca quietos ni con vaivén mecánico: "moving hold" (respiración suave, cambio de peso cada 4-7 s, parpadeo irregular), ritmo propio por personaje (que no se muevan al unísono), gestos de brazos/manos con la energía del habla y con asimetría, mirada y cabeza hacia quien habla, asentir al escuchar, acción solapada (los brazos siguen un poco después del cuerpo), anticipación antes de gestos grandes. Implementado en `nova/human.py` (usar en todos los `eN_tracks.py`; el compositor aplica `body.json` = desplazamiento y respiración). Fuentes: 12 principios de animación (moving hold, anticipation, secondary action), Adobe Character Animator (Breathe, blink irregular, gaze lidera y la cabeza sigue), sistemas de idle procedural.

## Especial navideño (Nochebuena)
- Narrador: **Santa Claus** (voz 'SA' = Claus, `Gqe8GJJLg3haJkTwYj2L`); Lazy dice su mensaje con su voz 'K'; el "¡Feliz Navidad!" lo dicen todos juntos (líneas superpuestas con `from`/`off`).
- Sin claqueta ni votación. Inicio: cielo con la silueta de Santa y sus renos; luego título animado (logo pequeño + ESPECIAL NAVIDEÑO). Cierre: comentar el momento favorito, compartir, "sígueme para el Día 7".
- Pipeline: `nova/xmas_tracks.py` → `xmas_sprites.mjs` (por lotes de 500 para no agotar memoria) → `xmas_loops.py` (árbol) → `xmas_comp.py a b out.mp4` (4 tramos) → `build_audio_xmas.py`.
- Vestuarios en `nova/xmas.mjs`; sala en `nova/xmas_room.py`; árbol en `nova/xmas_tree.py`.

## REGLA PERMANENTE: render "pro" (desde el Día 7, siempre)
Todas las escenas nuevas se hacen con estas 6 técnicas (prototipo y código base: `nova/fx3d.py`, vista previa `nova/Preview_Render_Pro_Dia7.png`):
1. **Instanciado procedural** (cristales, partículas, utilería repetida generada con variación de tamaño/ángulo/color).
2. **Texturas PBR** (albedo, normal, rugosidad, metal procedurales; luz de la escena sobre muros y pisos).
3. **Reflejos planares** (piso que refleja personajes y objetos, borroso y desvanecido con la distancia).
4. **Bloom emisivo** (esferas, luces y cristales brillan y el resplandor se expande).
5. **Luz volumétrica** (haces, rayos radiales, polvo y niebla).
6. **Corrección de color** (tonemap, sombras frías/luces cálidas, curva S, saturación, viñeta, grano).
Siguen vigentes todas las demás reglas (voces, subtítulos, ritmo, portada, votación, etc.).

## La Máscara (personaje nuevo, Día 7) — CANON
- Mujer misteriosa: pelo blanco largo y lacio que se mueve, abrigo negro largo (cuello alto, botones plateados), guantes negros, máscara blanca de porcelana lisa SIN boca (solo se ven los ojos azul hielo, juntos; línea fina en una mejilla). Código: `nova/mascara.mjs` (`mascara({t,...})`), vista: `nova/Mujer_Mascara_opciones.png`.
- **Voz OFICIAL (siempre): Kate – Velvet Midnight Narrator (ElevenLabs `AqTsqzKuY71B3KFBr39g`), clave 'MA' en `gen_voz_multi.py`** (stability 0.45, similarity 0.8, style 0.5). Nunca cambiarla.
- Como no tiene boca, al hablar no se mueve la cara: la emoción la dan los ojos, el pelo y el cuerpo.

## REGLA PERMANENTE: render "pro" de 12 pasos (personajes Y escenarios, desde el Día 7)
Amplía la regla de las 6 técnicas. Código: `nova/fx_char.py` (personajes), `nova/fx7.py` (escenarios), `nova/e7_comp.py` (flags `PRO` y `fx7.DOF`). Vista previa: `nova/Preview_12_Reglas_Antes_Despues.png`.
1. Ruido procedural (tejido de tela, poros de piel, variación de materiales) · 2. Mapa de normales (relieve inflado desde la silueta + ruido) · 3. Rugosidad (piel / tela / pelo / metal dorado) · 4. Oclusión ambiental (pliegues y contornos) · 5. Sombras suaves (en piso y pared, con penumbra) · 6. Dispersión subsuperficial (piel con tinte rojizo en el terminador) · 7. Reflejos planares · 8. Luz de contorno (Fresnel hacia la luz) · 9. Niebla volumétrica (haces, rayos radiales, neblina baja, polvo) · 10. Profundidad de campo (fondo desenfocado, foco en personajes) · 11. Resplandor (bloom emisivo) · 12. Mapeo tonal (ACES) + corrección de color.
- **Alcance (confirmado por el creador): estas 12 reglas + las 6 técnicas aplican SIEMPRE y a TODO** (personajes, escenarios, portadas, claquetas, tarjetas, efectos) en todos los capítulos y especiales futuros.

## REGLA PERMANENTE: render "pro" de 12 pasos B (todo video, siempre)
Se aplica EN CONJUNTO con las listas anteriores, a todo el video y a todos los capítulos futuros. Código: `nova/fx_sim.py` (tela, Gerstner, partículas), `nova/fx_char.py`, `nova/e7_comp.py` (flag `SIM`). Vista previa: `nova/Preview_12_Reglas_Simulacion.png` y `nova/Preview_12_Reglas_Malla_Esqueleto.png`.
1. Malla esculpida (relieve/normales inflados desde la silueta) · 2. Esqueleto (rig de huesos con IK de 2 segmentos, `human.py`) · 3. Simulación de tela (masa-resorte Verlet en faldas, abrigos y vestidos: `fx_sim.warp_cloth`) · 4. Olas de Gerstner (piso reflectante: distorsión de reflejos y brillos: `fx_sim.gerstner`) · 5. Ruido procedural · 6. Sombras suaves · 7. Sistema de partículas (chispas del orbe, polvo, esquirlas: `fx_sim.particles`) · 8. Dispersión interna (subsuperficial en piel) · 9. Reflejos · 10. Niebla volumétrica · 11. Resplandor · 12. Mapeo tonal.
- **CAMBIO (creador, tras el Día 7): la ropa/vestidos NO deben ondular ni moverse como ondas. Desde el Día 8, simulación de tela APAGADA (`SIM_CLOTH=False`); la ropa se mantiene firme.** Se conservan las demás reglas (olas de Gerstner solo en reflejos del piso, partículas, etc.).

## Día 8 — "Revenge" (canon, el público eligió "LE CREE A HANNA")
- La Máscara se llama **REVENGE** (no se quita la máscara). Voz Kate 'MA' + procesado más grave/cruel (`deepen_e8.py`, regla permanente para Revenge: voz gruesa y con rencor, siempre).
- **Los 5 rayos** (de colores distintos): Lazy morado, Revenge amarillo, y verde/azul/rojo con dueños aún desconocidos (serán personajes NUEVOS de diseño distinto).
- Revenge quiere todos los rayos para controlarlos y cumplir cualquier deseo; intenta llevarse a Lazy; Hanna la salva con un **cristal negro brillante** que la teletransporta; al desaparecer estallan los vidrios.
- Voto D8: "¿QUÉ HACEN LAZY Y HANNA?" → SE ESCONDEN / SE PREPARAN. Día 9 sigue ese voto.
- Pipeline e8: `script_e8.json` → `gen_voz_multi.py` → `deepen_e8.py` → `nova/e8_tracks.py` → `build/e8/run_spr.sh` → `nova/e8_comp.py` (render en 6 chunks, 3 procesos a la vez para no quedarse sin memoria) → `build_audio_e8.py` → mux. Portada: `nova/cover_e8.py`.
- Tela simulada APAGADA (los vestidos no ondean).

## Regla de voces de película (permanente)
- Todas las voces llevan emoción intensa, como de película (campo `emo` en cada línea; ajustes más extremos entre calma y grito).
- La voz de Revenge ('MA') siempre suena malvada: grave, con rencor y eco oscuro (`deepen_e8.py`, pitch 0.76, saturación, graves, ×1.5), y nunca queda tapada por la música.

## Especial de Año Nuevo 2027 (en preparación)
- Feliz, sin votación. Terraza de un rascacielos; todos con ropa de gala (Lazy: vestido rojo largo con guantes negros), Revenge sola en otra azotea viendo la misma cuenta regresiva. Todos cuentan a la vez; final: abrazo, palabras de Lazy y "FELIZ AÑO 2027" formado por fuegos artificiales.
- Render pro obligatorio: texturas PBR, reflejos, luces con brillo (bloom), luz volumétrica y corrección de color. Diseños en `nova/nye.mjs`.

## Regla de detalles de ambiente (permanente)
- En todo escenario agregar SIEMPRE hasta el mínimo detalle de ambiente y utilería: mesas, copas, vino/bebidas, platos, globos, serpentinas, luces, flores, sillas, relojes, etc. Nada queda vacío; todo con el render pro.
- Los FONDOS y decorados también siempre llevan: texturas PBR (normales/rugosidad), reflejos planares, luces con brillo (bloom), luz volumétrica y corrección de color (igual que los personajes).

- **Personajes limpios (desde el Especial de Año Nuevo):** los personajes NO llevan texturas PBR/reflejos/brillo/luz volumétrica/corrección de color; se dibujan con sus colores originales. Esas técnicas van solo en fondos, decorados y mesas.
