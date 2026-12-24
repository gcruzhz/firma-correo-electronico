# Creador de Firma LAPI

Programa de Windows para que cada usuario cree su firma de correo institucional
de LAPI (diseño aprobado 2027) sin depender de que alguien se la arme a mano.

**Versión actual: 1.0.4**

© Gerardo Cruz Hernandez

## Qué hace

- Formulario sencillo: **nombre, primer apellido, puesto, teléfono y correo**
  institucional. El sitio **lapi.com.mx** permanece fijo, como pide el manual
  de implementación.
- **Vista previa en vivo** fiel al diseño aprobado: logo a la izquierda,
  divisor naranja, nombre en verde `#00665E`, primer apellido en naranja
  `#EC7700`, Lapicito animado a la derecha, curva naranja y franja de
  distintivos al pie, con la tipografía ITC Avant Garde.
- El **teléfono de 10 dígitos se muestra espaciado en pares**, por ejemplo
  `55 63 17 63 57`, en la vista previa y en todas las salidas de la firma.
  El enlace `tel:` sigue llevando solo los dígitos, sin espacios.
- Recuerda los últimos datos capturados en la misma computadora.

## Salidas de la firma

1. **Instalar en Outlook clásico** — deja la firma instalada en
   `%APPDATA%\Microsoft\Signatures\` en el formato que el motor de Word de
   Outlook espera (imágenes VML + `filelist.xml`), para que las imágenes se
   incrusten al enviar y salgan una sola vez. Después hay que cerrar y
   reabrir Outlook y elegir «Firma LAPI» como predeterminada en
   Archivo > Opciones > Correo > Firmas.
2. **Copiar para Outlook web / nuevo Outlook** — copia la firma con imágenes
   embebidas para pegarla en Configuración > Correo > Redactar y responder >
   Firma de correo electrónico.
3. **Descargar firma (ZIP)** — para cuando no se puede instalar: HTML,
   carpeta de imágenes, texto plano e instrucciones.
4. **Descargar PNG** — imagen de la firma generada desde la vista previa.

Los enlaces de teléfono, correo y sitio web quedan funcionales en la firma.

## Tecnología

Electron (HTML, CSS y JavaScript empaquetados como programa de Windows) con
electron-builder: se genera un solo `.exe` portable, sin instalador; se abre
con doble clic y no instala nada.

La guía para compilarlo en Windows está en
[docs/guia-paso-a-paso.md](docs/guia-paso-a-paso.md).

## Nota sobre este repositorio

Este repositorio contiene la documentación y el **código fuente** del
programa (`main.js`, `preload.js`, `www/`, `test/`, `scripts/`,
`package.json`). **No** incluye la tipografía ITC Avant Garde, los recursos
gráficos de Lapi (logo, iconos, Lapicito, curva, distintivos, icono del
programa) ni el ejecutable: son recursos institucionales.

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
