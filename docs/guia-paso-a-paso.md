# Creador de Firma LAPI — Guía paso a paso para compilar el .exe en Windows

© Gerardo Cruz Hernandez

Versión del código fuente: **1.0.4**

Novedad 1.0.4: el crédito del programa dice «© Gerardo Cruz Hernandez»
(pie de la ventana, instrucciones y metadatos; no va dentro de la firma
de correo).

Desde 1.0.3: el teléfono de 10 dígitos se muestra en grupos de dos
(ejemplo: `55 63 17 63 57`) en la vista previa y en todas las salidas de
la firma. El enlace `tel:` sigue llevando solo los dígitos, sin espacios.

El programa está hecho con Electron (HTML, CSS y JavaScript empaquetados
como programa de Windows). Con electron-builder se genera un solo `.exe`
portable, sin instalador: se abre con doble clic y no instala nada.

## 0. Recursos gráficos y tipografía (no están en este repo)

Este repositorio trae solo el código y la documentación. **No** incluye la
tipografía ITC Avant Garde ni los recursos gráficos de Lapi (logo, iconos,
Lapicito, curva, distintivos, icono del programa), porque son recursos
institucionales. Sin ellos el programa abre, pero la vista previa y la
firma salen sin imágenes ni tipografía.

Para que corra completo, copia los recursos a estas rutas exactas:

```text
www/assets/logo.png
www/assets/icono-telefono.png
www/assets/icono-correo.png
www/assets/icono-web.png
www/assets/curva.png
www/assets/distintivos.png
www/assets/lapicito.gif
www/assets/avantgarde-book.otf
www/assets/avantgarde-demi.otf
www/assets/avantgarde-bold.otf
build/icon.png
```

Si tienes los recursos en otra carpeta (por ejemplo, descomprimidos del
ZIP de código fuente), el script incluido los copia por ti:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\copiar-recursos.ps1 -Origen "C:\ruta\a\los\recursos"
```

La carpeta de origen debe contener los archivos con los nombres de arriba
(o la estructura `www\assets\...` y `build\icon.png` del ZIP).

## 1. Lo que necesitas instalar en tu Windows

**Obligatorio:**

- Node.js LTS, desde https://nodejs.org — su instalador también deja npm,
  que es quien descarga Electron y electron-builder. Deja las opciones
  por defecto.

**Opcionales:**

- Visual Studio Code, para editar el código cómodo.
- Git, solo si quieres guardar versiones del código.

No necesitas Visual Studio, Java, Python ni Android SDK.

## 2. Comprobar que Node quedó instalado

Abre PowerShell o el Símbolo del sistema y escribe:

```powershell
node -v
npm -v
```

Cada uno debe responder un número de versión. Si dice que no se reconoce
el comando, cierra y vuelve a abrir la terminal; si sigue igual,
reinstala Node.js dejando marcada la opción de agregarlo al PATH.

Si PowerShell bloquea npm por la política de ejecución de scripts,
puedes usar el Símbolo del sistema (cmd), escribir `npm.cmd` en vez de
npm, o ejecutar una sola vez en PowerShell:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## 3. Obtener el código

Clona este repositorio o descomprime el ZIP de código fuente en una
carpeta tuya, por ejemplo:

```text
C:\Users\TuUsuario\Documentos\firma-lapi-app
```

Evita carpetas protegidas como `C:\Program Files`. La carpeta del
proyecto debe contener `main.js`, `preload.js`, `package.json` y las
carpetas `www`, `build`, `scripts`, `test` y `docs`.

No trae `node_modules` ni `dist` a propósito: se generan en tu
computadora en los pasos siguientes. Recuerda copiar los recursos del
paso 0.

## 4. Descargar las herramientas del proyecto

Abre PowerShell dentro de la carpeta del proyecto. Truco: en el
Explorador de archivos entra a la carpeta, haz clic en la barra de
dirección, escribe `powershell` y presiona Enter.

Ya dentro, ejecuta:

```powershell
npm install
```

Eso lee `package.json` y descarga Electron y electron-builder en una
carpeta nueva llamada `node_modules`. Necesitas internet y la primera
vez tarda unos minutos. Solo se hace una vez, o cuando cambien las
versiones en `package.json`.

## 5. Probar el programa sin compilar

```powershell
npm start
```

Se abre la ventana del Creador de Firma LAPI. Llena tus datos y revisa
la vista previa: el teléfono debe verse en grupos de dos dígitos.

Para correr las pruebas del generador de firma:

```powershell
npm test
```

Debe decir cuántas pruebas pasaron y 0 fallos.

## 6. Compilar el .exe portable

```powershell
npm run build:win
```

Al terminar, el ejecutable queda en la carpeta `dist` con el nombre:

```text
Creador de Firma LAPI 1.0.4.exe
```

Es portable: no se instala, se abre con doble clic.

## 7. Dónde está cada cosa en el código

| Archivo | Qué es |
|---|---|
| `main.js` | Ventana del programa e instalación en Outlook clásico (carpeta `Microsoft\Signatures`), copiado, descarga ZIP y captura PNG. |
| `preload.js` | Puente seguro entre la ventana y `main.js`. |
| `www/index.html` | Formulario, vista previa y botones. |
| `www/firma.js` | Generador de la firma (HTML, texto plano, instrucciones y formato del teléfono). |
| `www/assets/` | Logo, iconos, Lapicito animado, curva, distintivos y tipografía ITC Avant Garde (no están en el repo, ver paso 0). |
| `build/icon.png` | Icono del programa (no está en el repo). |
| `scripts/copiar-recursos.ps1` | Copia los recursos gráficos y la tipografía a su lugar. |
| `test/test-firma.js` | Pruebas del generador (`npm test`). |

La firma instalada en Outlook clásico usa el formato que el motor de
Word espera (imágenes VML + `filelist.xml`) para que las imágenes se
incrusten al enviar y salgan una sola vez. No cambies esa parte sin
probar enviándote un correo de prueba.

## 8. Subir la versión cuando hagas cambios

En `package.json` cambia `"version"` (ejemplo: de `1.0.4` a `1.0.5`) y
vuelve a compilar con `npm run build:win`. El nombre del `.exe` toma la
versión automáticamente.

## 9. Problemas comunes

- **SmartScreen avisa al abrir el .exe.** El programa no lleva firma
  digital de una autoridad certificadora. Elige «Más información» y
  «Ejecutar de todas formas» solo si el archivo es el que tú compilaste
  o el que te compartió Sistemas.
- **La firma instalada no aparece en Outlook clásico.** Cierra Outlook
  por completo y vuelve a abrirlo después de instalar; luego elige
  «Firma LAPI» como predeterminada en Archivo > Opciones > Correo >
  Firmas, para mensajes nuevos y para respuestas.
- **La firma sale sin imágenes en Outlook clásico.** Casi siempre es
  porque Outlook estaba abierto al instalar o porque se editó la firma
  a mano en el editor de Outlook. Cierra Outlook, vuelve a instalar
  desde el programa, reabre Outlook y mándate un correo de prueba.
- **Las imágenes salen repetidas.** Eso pasaba en la 1.0.1; desde la
  1.0.2 cada imagen va una sola vez. Reinstala con la versión actual.
- **El fondo se ve oscuro en modo oscuro.** Outlook puede invertir el
  fondo al redactar en modo oscuro; la firma lleva fondo blanco fijo y
  para el destinatario se ve como el diseño aprobado. Si quieres
  comprobarlo, mándate una prueba y ábrela en modo claro o en Outlook
  web.
- **En Outlook web / nuevo Outlook no se instala solo.** Ahí la firma
  vive en la nube de cada cuenta: usa el botón «Copiar para Outlook
  web / nuevo Outlook» y pégala en Configuración > Correo > Redactar y
  responder > Firma de correo electrónico.
- **La tipografía se ve distinta en quien recibe.** Outlook no incrusta
  la fuente en el mensaje: quien no tenga ITC Avant Garde instalada verá
  una tipografía de respaldo parecida. En la computadora de cada usuario
  sí se ve exacta.

© Gerardo Cruz Hernandez
