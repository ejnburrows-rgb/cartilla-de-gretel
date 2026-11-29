# Rodaje de la pizarra de Gretel

La cámara recoge desde el lazo hasta el torso. La repisa debe quedar a la vista cuando Gretel cambia de herramienta. La composición se comprueba tanto en la llamada como en Dividida, Rotafolio y Práctica. El audio de la llamada procede de las grabaciones aprobadas.

## Referencias para Flow

| Referencia | Uso |
| --- | --- |
| [Retrato aprobado](../../public/cartilla/images/gretel/tutor/reference/gretel-tutor-portrait-call.jpg) | Identidad, lazo, ondas del pelo, bordado y expresión. |
| [Gretel de frente](../../public/cartilla/images/gretel/tutor/classroom-review/conversation.webp) | Inicio y fin de la secuencia completa. |
| [Tiza levantada](board-flow-refs/chalk-raised.png) | Fotograma 172 de la película de revisión, con la mano y la tiza originales. |
| [Fieltro sobre la pizarra](board-flow-refs/felt-on-slate.png) | Fotograma 353 de la película de revisión, con la sujeción real del borrador. |
| [Aula vacía](board-flow-refs/empty-classroom.png) | Referencia fija de iluminación. Se reconstruyó la parte tapada por Gretel con la madera y la pizarra del mismo plano. Solo se usa como referencia de rodaje. |

Las tres referencias de rodaje miden 1280 × 720. Son materiales preparados a partir de las tomas existentes. La app añade el título manuscrito «Cartilla de Gretel» por separado.

## Tomas pendientes y puntos de enlace

Para cada toma, pegar el párrafo común y a continuación la acción de la fila correspondiente. Usar fotogramas inicial y final de referencia cuando el proyecto lo permita. Exportar a 1280 × 720 o más, a 24 fps.

> torso-up medium shot, camera locked, no zoom, no letters or chalk marks on the board, painted storybook style, same girl, red bow, orange-striped sleeves, blue embroidered pinafore, warm window light. Match the reference portrait, oak frame, chalk tray and deep-green slate. Preserve the entire working shoulder, elbow, hand and tool in frame. Silent performance with relaxed lips. Keep the reference framing and lighting from the first frame to the last.

| Toma | Acción que se añade al párrafo común |
| --- | --- |
| A · Giro y tiza | Start in the centered call pose. Turn toward the slate, pick up the white chalk from the tray and raise it in one relaxed movement. End at the chalk-raised reference. |
| B · Escritura | Start with the chalk raised. Follow the supplied stroke guide in order, at the same scale and position. Make small coordinated shoulder, elbow, wrist and finger movements. Lift the chalk between strokes. Leave the surface clean. Hold the final contact for a beat. |
| C · Subrayado | From the end of the writing take, touch down below the target, move the chalk tip left to right along the supplied underline, then lift it. Leave the slate clean. |
| D · Cambio de herramienta | Put the chalk down on the tray, release it, grasp the wooden eraser and raise it with the felt facing the slate. Match the felt-on-slate grip. |
| E · Borrado | Press the flat grey felt against the teaching area, sweep horizontally, and keep the full wooden handle and working wrist visible throughout contact. |
| F · Regreso | Lower the eraser onto the tray. Turn back to the child and settle into the exact centered call portrait before speaking. |

Para B y C, preparar la guía con los trazos de `chalkStrokes(target)`, incluidos los acentos y los levantamientos de la tiza. Comprobar primero **e** y **ma**. El movimiento debe coincidir con el trazo en las coordenadas reales del vídeo. Una trayectoria fija no forma todas las letras. Registrar la punta en los fotogramas de contacto y descartar las tomas que requieran deformar la figura o muestren letras ya pintadas.

Las guías de [e](board-flow-refs/e-stroke-guide.jpg) y [ma](board-flow-refs/ma-stroke-guide.jpg) sitúan los trazos en las coordenadas que usa la aplicación. El azul marca la letra, el amarillo el subrayado y cada punto claro el inicio de un trazo. Usar estas dos imágenes solo como guía de movimiento. Para la composición final, condicionar la toma con las referencias limpias.

Las dos guías de movimiento duran 8 segundos a 24 fotogramas por segundo. El punto lleno indica contacto y el aro hueco, tiza levantada. El trazo azul sigue la letra y el amarillo recorre el subrayado de izquierda a derecha. Para que Gretel escriba, la punta de **su propia tiza blanca** debe seguir el punto con el movimiento de hombro, codo y muñeca. En la toma de Gretel la pizarra queda limpia y el fotograma inicial y final corresponden a la referencia de tiza levantada.

| Guía de movimiento | Acción de la mano |
| --- | --- |
| [Lección 4 · e](board-flow-refs/e-motion-guide.mp4) | A partir de 1,17 s, hacer la barra de la e hacia la derecha, rodear el bucle por arriba y terminar la curva inferior. Levantar a 4,92 s. Subrayar de 5,17 a 6,71 s y volver a la pose inicial. |
| [Lección 7 · ma](board-flow-refs/ma-motion-guide.mp4) | A partir de 1,17 s, trazar el palo y los dos arcos de la m, levantando la tiza entre ellos. Pasar a la a a 3,75 s, trazar la curva y después el palo. Levantar a 5,46 s, subrayar de 5,71 a 6,71 s y volver a la pose inicial. |

Al revisar la exportación, registrar la posición de la punta que se ve en cada fotograma de **esa exportación**. Los puntos de las guías indican el movimiento solicitado. Medir cualquier diferencia en el vídeo de Gretel antes de añadirlo al registro de la aplicación.

## Montaje presente en la rama de revisión

La película `classroom-review/board-performance-v1.webm` contiene dos exportaciones limpias de Flow, sin pista de sonido. Los índices siguientes comienzan en cero y son inclusivos.

| Fotogramas de la película | Exportación y fotogramas de origen |
| --- | --- |
| 0–172 | `Teacher_writing_on_chalkboard_1bd33b6c.mp4`, 0–172 |
| 173–262 | Misma toma de tiza, 171–82 en sentido inverso |
| 263–352 | `Gretel_erasing_classroom_chalkboard_4d9c7ab6.mp4`, 90–1 en sentido inverso |
| 353–544 | Misma toma de borrado, 0–191 |

Cuando falta una toma de escritura aprobada para el objetivo, la app muestra la letra y el subrayado como ejemplos fijos, identificados por `data-board-rendering="still-example"`. El giro, el cambio de herramienta, el borrado y el regreso usan la película compartida.

### Incorporar una toma de escritura

Grabar la escritura y el subrayado en un mismo plano. Entrar y salir en la pose de tiza levantada para empalmar con la película existente. Exportar la toma limpia como WebM VP9 de 1280 × 720 a 24 fps, sin sonido, con la tabla de búsqueda. Guardar el par con un nombre versionado, por ejemplo `e-v1.webm` y `e-v1.json`, en `classroom-review/writing/`.

El JSON contiene una entrada por fotograma del WebM. Registrar `null` cuando la tiza esté levantada y `[trazo, punto, x, y]` cuando toque la pizarra. Los índices parten de cero. `trazo` selecciona una trayectoria de `chalkStrokes(target)`. `punto` selecciona un punto de la trayectoria y admite decimales entre dos puntos. Las coordenadas `x, y` son la punta observada en píxeles del vídeo. Cada trazo recorre su trayectoria de inicio a fin y termina con un levantamiento antes del siguiente. El último trazo es el subrayado.

Registrar el nombre de la toma y los números de las lecciones que la usan en `classroom-writing-takes.ts`, con el texto exacto del objetivo como clave. La compilación añade el vídeo y el seguimiento a los paquetes de esas lecciones. En reproducción, `data-board-rendering="tracked-writing"` identifica el trazo sincronizado con la tiza.

`board-performance-v1.felt.json` registra las cuatro esquinas interiores del fieltro, en píxeles de origen, desde el fotograma 296 hasta el 410. Incluye la ida y la vuelta. Al saltarse un fotograma de presentación, se aplican las huellas grabadas que han transcurrido. El caso de prueba cubre hasta los bordes del área de escritura. El paquete sin conexión incluye tanto la película como el registro de contacto.

Al sustituir una toma, asignar una nueva versión a los nombres de ambos archivos. Un alumno que ya descargó la película anterior puede abrir esta revisión sin perder su paquete. Si la descarga de la nueva toma se interrumpe, la pizarra fija muestra el objetivo y el turno continúa.

Al volver a cámara se reproduce el modelo grabado del objetivo cuando existe. Si falta ese modelo, se usa la respuesta grabada que corresponde al turno o la felicitación aprobada «¡Muy bien!». Es una respuesta al alumno. La muestra de pronunciación de la sílaba sigue pendiente cuando falta su grabación.

Abrir `/cartilla/lecciones`, seleccionar **Aprender con Gretel**, elegir la lección y escribir en **Abrir transcripción**. Para reproducir la revisión de escritorio y teléfono:

```sh
node scripts/verify-tutor-exchange.mjs "$PREVIEW_URL"
node scripts/verify-tutor-board-layouts.mjs "$PREVIEW_URL" "$PROOF_DIR" --require-writing
```

### Estudio de escucha existente

El estudio anterior de escucha permanece en `TutorHybridStage`. Sus nombres de archivo experimentales son `natural-listening.mp4`, `turn-and-write.mp4` y `turn-and-erase.mp4`. El flujo de revisión de la llamada utiliza la película y las referencias de esta página.

En el estudio de escucha, usar la referencia frontal como inicio y fin. Añadir al párrafo común: “Gentle warm listening loop: calm relaxed breathing at shoulders, one slow soft eye blink, tiny reassuring head tilt and slight warm eyes-only smile, golden wavy curls resting softly. Mouth remains softly closed.” El ensayo local de `TutorHybridStage` admite esos tres nombres en `public/cartilla/images/gretel/tutor/flow-clips/`.
