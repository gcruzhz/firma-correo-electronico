# Creador de Firma LAPI

Programa para que cada usuario cree su firma de correo institucional de LAPI
(diseño aprobado 2027) sin depender de que alguien se la arme a mano.

**Versión actual: 1.2.4**

© Gerardo Cruz Hernandez

## Plataformas

- **Windows**: `.exe` portable (sin instalador; doble clic y abre). Es la
  única plataforma que instala la firma en Outlook clásico.
- **Android**: APK; crea la firma y permite copiarla o compartirla en ZIP/PNG
  (no instala en Outlook móvil).
- **macOS**: app sin firmar (Gatekeeper puede pedir confirmación); copiar y
  descargar ZIP/PNG.
- **Linux**: AppImage, `.deb` y `.rpm` (el `.rpm` va sin firma GPG); copiar
  para web y descargar ZIP/PNG.

## Qué hace

- Formulario sencillo: **nombre, primer apellido, puesto, teléfono y correo**
  institucional. El sitio **lapi.com.mx** permanece fijo, como pide el manual
  de implementación.
- **Vista previa en vivo** fiel al diseño aprobado: logo a la izquierda,
  divisor naranja, nombre en verde `#00665E`, primer apellido en naranja
  `#EC7700`, Lapicito animado a la derecha, curva naranja y franja de
  distintivos al pie, con la tipografía ITC Avant Garde.
- La firma es **compacta: 576 px de ancho** en vista previa y en todas las
  salidas.
- El **teléfono se muestra espaciado en pares**, por ejemplo
  `55 63 17 63 57`, en la vista previa y en todas las salidas, con espacios
  duros para que ningún cliente los colapse. El enlace `tel:` lleva solo los
  dígitos, sin espacios.
- Recuerda los últimos datos capturados en el mismo equipo.

## Salidas de la firma

1. **Instalar en Outlook clásico** (solo Windows) — deja la firma instalada en
   `%APPDATA%\Microsoft\Signatures\` en el formato que el motor de Word de
   Outlook espera (imágenes VML + `filelist.xml`), para que las imágenes se
   incrusten al enviar y salgan una sola vez.
   - Casilla **«Dejar como firma predeterminada»**, **marcada por defecto**:
     al instalar, marca «Firma LAPI» como predeterminada para mensajes nuevos
     y para respuestas/reenvíos en las cuentas de Outlook clásico detectadas.
   - Antes de cambiar nada guarda un **respaldo** de los valores anteriores
     en la carpeta de firmas, por si hay que revertir.
   - Si **Outlook está abierto**, instala la firma pero no toca la
     configuración predeterminada y avisa que hay que cerrar Outlook y volver
     a pulsar Instalar (o elegirla a mano en
     Archivo > Opciones > Correo > Firmas), para que Outlook no sobrescriba
     el cambio al cerrarse.
   - Si algo de esa configuración falla, la firma igual queda instalada y el
     programa lo dice claro, con la ruta manual para elegirla.
2. **Copiar para Outlook web / nuevo Outlook** — copia la firma con imágenes
   embebidas para pegarla en Configuración > Correo > Redactar y responder >
   Firma de correo electrónico.
3. **Descargar firma (ZIP)** — para cuando no se puede instalar: HTML,
   carpeta de imágenes, texto plano e instrucciones.
4. **Descargar PNG** — imagen de la firma generada desde la vista previa.

Los enlaces de teléfono, correo y sitio web quedan funcionales en la firma.
El crédito «© Gerardo Cruz Hernandez» aparece solo en el programa y en las
instrucciones, nunca dentro de la firma.

## Notas de versión

- **1.2.4** — Corrección al instalar en Outlook clásico: el programa no
  encontraba el perfil de Outlook (ruta del registro `HKCU` frente a
  `HKEY_CURRENT_USER`) y no dejaba la firma como predeterminada. 32/32
  pruebas del generador e instalador; re-prueba en Windows real pendiente.
- **1.2.3** — Casilla «Dejar como firma predeterminada» (marcada por defecto)
  al instalar en Outlook clásico, con respaldo previo y aviso si Outlook está
  abierto.
- **1.2.2** — El teléfono en pares se mantiene con espacios duros en vista
  previa, instalación, copia y ZIP.
- **1.2.1** — Programa más ligero y arranque más rápido en Windows (se
  retiraron archivos que no correspondían a esa plataforma); ventana centrada
  y ajustada. Variante «ligero» del `.exe`.
- **1.2.0** — Firma compacta al 72 %: de 800 px a **576 px** de ancho en
  todas las plataformas y salidas.
- **1.1.0** — Se sumaron Android, macOS y Linux a la versión de Windows.
- **1.0.4** — Teléfono espaciado en pares en todas las salidas.

## Tecnología

Electron (HTML, CSS y JavaScript empaquetados como programa de escritorio)
con electron-builder para Windows/macOS/Linux, y Capacitor para Android.

La guía para compilarlo en Windows está en
[docs/guia-paso-a-paso.md](docs/guia-paso-a-paso.md).

## Nota sobre este repositorio

Este repositorio contiene la documentación y el **código fuente** del
programa. **No** incluye la tipografía ITC Avant Garde, los recursos
gráficos de Lapi (logo, iconos, Lapicito, curva, distintivos, icono del
programa) ni los binarios (`.exe`, APK, instaladores): son recursos
institucionales y los binarios se distribuyen por separado.

Sin esos recursos el programa abre, pero la firma sale sin imágenes ni
tipografía. Para que corra completo hay que copiarlos a `www/assets/` y
`build/icon.png` con los nombres exactos que lista la
[guía paso a paso](docs/guia-paso-a-paso.md#0-recursos-gráficos-y-tipografía-no-están-en-este-repo);
el script `scripts/copiar-recursos.ps1` lo hace desde la carpeta donde
tengas los recursos:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\copiar-recursos.ps1 -Origen "C:\ruta\a\los\recursos"
```

Para compilar: `npm install`, `npm start` para probar y
`npm run build:win` para generar el `.exe` portable en `dist/`.

© Gerardo Cruz Hernandez
