// Pruebas del generador de firma (node test/test-firma.js).
'use strict';
const assert = require('assert');
const F = require('../www/firma.js');

let pasadas = 0;
function prueba(nombre, fn) {
  fn();
  pasadas++;
  console.log('ok -', nombre);
}

const datos = {
  nombre: 'Adriana',
  apellido: 'Alarcón',
  puesto: 'Gerente de Marca\ny Producción Creativa',
  telefono: '5531439917',
  correo: 'Adriana.Alarcon@lapi.com.mx',
};
const img = (n) => 'Firma%20LAPI_files/' + n;
const html = F.documentoHtml(datos, img, { outlook: true });

prueba('nombre verde y apellido naranja en mayúsculas', () => {
  assert(html.includes('color:#00665E;">ADRIANA</span>'));
  assert(html.includes('color:#EC7700;">ALARCÓN</span>'));
});

prueba('puesto en dos líneas', () => {
  assert(html.includes('Gerente de Marca<br>y Producción Creativa'));
});

prueba('enlaces tel, mailto y sitio fijo', () => {
  assert(html.includes('href="tel:5531439917"'));
  assert(html.includes('href="mailto:adriana.alarcon@lapi.com.mx"'));
  assert(html.includes('href="https://lapi.com.mx"'));
  assert(html.includes('>lapi.com.mx</a>'));
});

prueba('tipografía Avant Garde con respaldo', () => {
  assert(html.includes("'ITC Avant Garde Std','ITC Avant Garde'"));
  assert(html.includes('Arial'));
});

prueba('recursos: logo, iconos, lapicito gif, curva, distintivos', () => {
  for (const n of F.RECURSOS) assert(html.includes('Firma%20LAPI_files/' + n), n);
  assert(!html.includes('Firma LAPI_files/'), 'sin espacio sin codificar');
  assert(html.includes('lapicito.gif'));
});

prueba('escape de caracteres peligrosos', () => {
  const malo = F.firmaHtml(
    { nombre: '<script>', apellido: 'A&B', puesto: 'x"y', telefono: '', correo: 'a@b.mx' }, img);
  assert(!malo.includes('<script>'));
  assert(malo.includes('&lt;SCRIPT&gt;'));
  assert(malo.includes('A&amp;B'));
  assert(malo.includes('x&quot;y'));
});

prueba('sin teléfono se omite su fila', () => {
  const sin = F.firmaHtml({ ...datos, telefono: '' }, img);
  assert(!sin.includes('icono-telefono.png'));
  assert(!sin.includes('tel:'));
});

prueba('validación', () => {
  assert.strictEqual(F.validar(datos).length, 0);
  assert(F.validar({}).length >= 3);
  assert(F.validar({ ...datos, correo: 'no-es-correo' }).length === 1);
  assert.strictEqual(F.validar({ ...datos, puesto: '', telefono: '' }).length, 0);
});

prueba('teléfono espaciado en pares, enlace tel: sin espacios', () => {
  // 10 dígitos seguidos -> grupos de 2 (pedido 2026-12-24).
  assert.strictEqual(F.formatearTelefono('5563176357'), '55 63 17 63 57');
  assert(html.includes('>55 31 43 99 17</a>'), 'visible espaciado en la firma');
  assert(html.includes('href="tel:5531439917"'), 'tel: con dígitos sin espacios');
  // Si ya trae espacios o guiones, se normaliza y reformatea igual.
  assert.strictEqual(F.formatearTelefono('55 3143 9917'), '55 31 43 99 17');
  assert.strictEqual(F.formatearTelefono('55-3143-9917'), '55 31 43 99 17');
  assert.strictEqual(F.formatearTelefono(' 55 31 43 99 17 '), '55 31 43 99 17');
  const conGuiones = F.firmaHtml({ ...datos, telefono: '55-3143-9917' }, img);
  assert(conGuiones.includes('>55 31 43 99 17</a>'));
  assert(conGuiones.includes('href="tel:5531439917"'));
  // Otros largos (extensión, clave de país) quedan tal como se escribieron.
  assert.strictEqual(F.formatearTelefono('55 3143 9917 ext. 123'), '55 3143 9917 ext. 123');
  assert.strictEqual(F.formatearTelefono('+52 55 3143 9917'), '+52 55 3143 9917');
  assert.strictEqual(F.formatearTelefono('31439917'), '31439917');
  assert.strictEqual(F.formatearTelefono(''), '');
});

prueba('versión texto plano', () => {
  const txt = F.firmaTxt(datos);
  assert(txt.includes('Adriana Alarcón'));
  assert(txt.includes('Tel: 55 31 43 99 17'));
  assert(txt.includes('adriana.alarcon@lapi.com.mx'));
  assert(txt.includes('https://lapi.com.mx'));
});

prueba('instrucciones cubren clásico, web y descarga', () => {
  assert(F.INSTRUCCIONES.includes('Outlook clásico'));
  assert(F.INSTRUCCIONES.includes('Outlook web'));
  assert(F.INSTRUCCIONES.includes('imagenes'));
});

prueba('Outlook clásico: formato Word con VML y filelist', () => {
  assert(html.includes('xmlns:v="urn:schemas-microsoft-com:vml"'));
  assert(html.includes('xmlns:o="urn:schemas-microsoft-com:office:office"'));
  assert(html.includes('xmlns:w="urn:schemas-microsoft-com:office:word"'));
  assert(html.includes('<link rel="File-List" href="Firma%20LAPI_files/filelist.xml">'));
  assert(html.includes('<o:PixelsPerInch>96</o:PixelsPerInch>'));
  // Una forma VML por imagen (7 recursos) y NINGÚN <img> de respaldo:
  // Outlook clásico renderiza ambos y duplica cada imagen (1.0.1).
  assert.strictEqual((html.match(/<v:imagedata /g) || []).length, 7);
  assert.strictEqual((html.match(/<img /g) || []).length, 0, 'sin <img> en la firma instalada');
  assert(!html.includes('<![if !vml]>'), 'sin respaldo !vml');
  for (const n of F.RECURSOS) {
    assert(html.includes('<v:imagedata src="Firma%20LAPI_files/' + n + '"'), n);
    // Cada recurso se referencia exactamente una vez.
    assert.strictEqual(html.split('Firma%20LAPI_files/' + n).length - 1, 1, n + ' una sola vez');
  }
  const lista = F.filelistXml();
  assert(lista.includes('<o:MainFile HRef="../Firma%20LAPI.htm"/>'));
  for (const n of F.RECURSOS) assert(lista.includes('<o:File HRef="' + n + '"/>'), n);
});

prueba('fondo blanco explícito contra el modo oscuro', () => {
  assert(html.includes('<body bgcolor="#FFFFFF"'));
  assert((html.match(/bgcolor="#FFFFFF"/g) || []).length >= 8);
  assert(html.includes('background-color:#FFFFFF'));
  // Sombreado estilo Word + color-scheme claro para forzar el blanco.
  assert((html.match(/mso-shading:#FFFFFF/g) || []).length >= 8);
  assert(html.includes('<meta name="color-scheme" content="light">'));
  assert(F.INSTRUCCIONES.includes('modo oscuro'));
});

prueba('ZIP/navegador: HTML normal sin VML, rutas relativas', () => {
  const zip = F.documentoHtml(datos, (n) => 'imagenes/' + n);
  assert(!zip.includes('<v:imagedata'));
  assert(!zip.includes('File-List'));
  assert.strictEqual((zip.match(/<img /g) || []).length, 7, 'ZIP: 7 <img>, sin duplicar');
  for (const n of F.RECURSOS) assert(zip.includes('src="imagenes/' + n + '"'), n);
  assert(zip.includes('bgcolor="#FFFFFF"'));
  // Copiado web (base64): también <img> normal, una vez por recurso.
  const web = F.firmaHtml(datos, (n) => 'data:image/png;base64,XXX#' + n);
  assert(!web.includes('<v:imagedata'));
  assert.strictEqual((web.match(/<img /g) || []).length, 7, 'web: 7 <img>, sin duplicar');
});

prueba('el crédito no va en la firma', () => {
  assert(!html.includes('© Gerardo Cruz Hernandez'));
  assert(F.INSTRUCCIONES.includes('© Gerardo Cruz Hernandez'));
  assert(F.INSTRUCCIONES.includes('Cierra Outlook por completo'));
});

console.log('\n' + pasadas + ' pruebas pasadas, 0 fallos');
