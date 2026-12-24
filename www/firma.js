// Generador de la firma institucional LAPI (diseño aprobado 2027).
// Se usa en la vista previa, en la instalación de Outlook clásico,
// en el copiado para Outlook web/nuevo y en la descarga.
// UMD: funciona en el navegador y en Node (pruebas).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FirmaLapi = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERDE = '#00665E';
  var NARANJA = '#EC7700';
  var FUENTE = "'ITC Avant Garde Std','ITC Avant Garde','Avant Garde',Arial,Helvetica,sans-serif";
  var SITIO = 'lapi.com.mx';
  var SITIO_URL = 'https://lapi.com.mx';
  var RECURSOS = ['logo.png', 'icono-telefono.png', 'icono-correo.png',
    'icono-web.png', 'lapicito.gif', 'curva.png', 'distintivos.png'];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function limpiar(datos) {
    datos = datos || {};
    function t(k) { return String(datos[k] == null ? '' : datos[k]).trim(); }
    return {
      nombre: t('nombre'),
      apellido: t('apellido'),
      puesto: t('puesto'),
      telefono: t('telefono'),
      correo: t('correo').toLowerCase(),
    };
  }

  function validar(datos) {
    var d = limpiar(datos);
    var errores = [];
    if (!d.nombre) errores.push('Escribe tu nombre.');
    if (!d.apellido) errores.push('Escribe tu primer apellido.');
    if (!d.correo) errores.push('Escribe tu correo institucional.');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.correo)) {
      errores.push('El correo no tiene un formato válido (ejemplo: nombre.apellido@lapi.com.mx).');
    }
    return errores;
  }

  function telHref(telefono) {
    var digitos = String(telefono || '').replace(/[^\d+]/g, '');
    return digitos ? 'tel:' + digitos : '';
  }

  // Teléfono visible en grupos de 2 dígitos: 5563176357 -> «55 63 17 63 57»
  // (pedido de Gerardo 2026-12-24). Solo para números de 10 dígitos: si trae
  // extensión, clave de país u otro largo, se deja tal como lo escribió el
  // usuario para no romperlo. El enlace tel: sigue sin espacios (telHref).
  function formatearTelefono(telefono) {
    var texto = String(telefono == null ? '' : telefono).trim();
    var digitos = texto.replace(/\D/g, '');
    if (digitos.length !== 10) return texto;
    return digitos.replace(/(\d{2})(?=\d)/g, '$1 ');
  }


  // Dimensiones de despliegue (px) de cada recurso, según su proporción real.
  var MEDIDAS = {
    'logo.png': [225, 163],
    'icono-telefono.png': [22, 22],
    'icono-correo.png': [22, 22],
    'icono-web.png': [22, 22],
    'lapicito.gif': [160, 165],
    'curva.png': [800, 64],
    'distintivos.png': [560, 80]
  };

  // Imagen de la firma. En Outlook clásico (motor Word) un <img> con ruta
  // relativa NO se incrusta al enviar (evidencia 1.0.0: sin imágenes):
  // Word espera la forma VML <v:shape><v:imagedata src="..._files/...">
  // dentro de un condicional <!--[if gte vml 1]>. OJO: NO agregar el
  // <img> de respaldo <![if !vml]>: Outlook clásico renderiza AMBOS en
  // redacción y cada imagen sale duplicada (evidencia 1.0.1, captura de
  // Gerardo 2026-12-24). Solo VML: se ve una vez y se adjunta (cid:).
  var contadorVml = 0;
  function imagen(nombre, alt, img, conVml, estiloExtra) {
    var m = MEDIDAS[nombre] || [100, 100];
    var src = esc(img(nombre));
    var imgTag = '<img src="' + src + '" width="' + m[0] + '" height="' + m[1] +
      '" alt="' + esc(alt) + '" style="display:block;border:0;' + (estiloExtra || '') + '">';
    if (!conVml) return imgTag;
    contadorVml++;
    var anchoPt = Math.round(m[0] * 0.75 * 100) / 100;
    var altoPt = Math.round(m[1] * 0.75 * 100) / 100;
    return '<!--[if gte vml 1]>' +
      '<v:shape id="FirmaLapi_x0020_' + contadorVml + '" o:spid="_x0000_i' + (1025 + contadorVml) +
      '" type="#_x0000_t75" alt="' + esc(alt) + '" style=\'width:' + anchoPt + 'pt;height:' + altoPt +
      'pt;visibility:visible;mso-wrap-style:square\'>' +
      '<v:imagedata src="' + src + '" o:title="' + esc(alt) + '"/>' +
      '</v:shape><![endif]-->';
  }

  // img: función que recibe el nombre del recurso y devuelve su ruta/URL.
  // opciones.vml=true genera la forma VML que Outlook clásico necesita.
  function firmaHtml(datos, img, opciones) {
    var conVml = !!(opciones && opciones.vml);
    contadorVml = 0;
    var d = limpiar(datos);
    var puesto = d.puesto
      ? '<div style="font-family:' + FUENTE + ';font-size:18px;line-height:1.3;color:#000000;margin:5px 0 13px 0;">' +
        esc(d.puesto).replace(/\r?\n/g, '<br>') + '</div>'
      : '<div style="font-size:8px;line-height:8px;">&nbsp;</div>';

    function fila(icono, texto, href) {
      var enlace = href
        ? '<a href="' + esc(href) + '" style="color:#000000;text-decoration:none;">' + esc(texto) + '</a>'
        : esc(texto);
      return '<tr>' +
        '<td width="30" valign="middle" bgcolor="#FFFFFF" style="background-color:#FFFFFF;mso-shading:#FFFFFF;padding:3px 8px 3px 0;">' +
          imagen(icono, '', img, conVml) +
        '</td>' +
        '<td valign="middle" bgcolor="#FFFFFF" style="background-color:#FFFFFF;mso-shading:#FFFFFF;padding:3px 0;font-family:' + FUENTE + ';font-size:16px;color:#000000;">' +
          enlace +
        '</td></tr>';
    }

    var filas = '';
    if (d.telefono) filas += fila('icono-telefono.png', formatearTelefono(d.telefono), telHref(d.telefono));
    if (d.correo) filas += fila('icono-correo.png', d.correo, 'mailto:' + d.correo);
    filas += fila('icono-web.png', SITIO, SITIO_URL);

    return '' +
    '<table cellpadding="0" cellspacing="0" border="0" width="800" bgcolor="#FFFFFF" ' +
      'style="border-collapse:collapse;background-color:#FFFFFF;mso-shading:#FFFFFF;font-family:' + FUENTE + ';">' +
      '<tr>' +
        '<td width="255" valign="middle" bgcolor="#FFFFFF" style="background-color:#FFFFFF;mso-shading:#FFFFFF;padding:0 8px 0 18px;">' +
          imagen('logo.png', 'Lapi Salud Integral, Laboratorio Médico', img, conVml) +
        '</td>' +
        '<td width="375" valign="middle" bgcolor="#FFFFFF" ' +
          'style="background-color:#FFFFFF;mso-shading:#FFFFFF;border-left:2px solid ' + NARANJA + ';padding:2px 0 2px 24px;">' +
          '<div style="font-family:' + FUENTE + ';font-size:25px;font-weight:bold;letter-spacing:0.5px;line-height:1.15;">' +
            '<span style="color:' + VERDE + ';">' + esc(d.nombre.toUpperCase()) + '</span> ' +
            '<span style="color:' + NARANJA + ';">' + esc(d.apellido.toUpperCase()) + '</span>' +
          '</div>' +
          puesto +
          '<table cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="border-collapse:collapse;background-color:#FFFFFF;mso-shading:#FFFFFF;">' +
            filas +
          '</table>' +
        '</td>' +
        '<td width="170" valign="middle" align="center" bgcolor="#FFFFFF" style="background-color:#FFFFFF;mso-shading:#FFFFFF;padding:0;">' +
          imagen('lapicito.gif', 'Lapicito', img, conVml, 'margin:0 auto;') +
        '</td>' +
      '</tr>' +
      '<tr><td colspan="3" bgcolor="#FFFFFF" style="background-color:#FFFFFF;mso-shading:#FFFFFF;padding:0;font-size:0;line-height:0;">' +
        imagen('curva.png', '', img, conVml) +
      '</td></tr>' +
      '<tr><td colspan="3" align="center" bgcolor="#FFFFFF" style="background-color:#FFFFFF;mso-shading:#FFFFFF;padding:8px 0 0 0;">' +
        imagen('distintivos.png', 'Certificaciones y reconocimientos LAPI', img, conVml, 'margin:0 auto;') +
      '</td></tr>' +
    '</table>';
  }

  // Documento completo. Con opciones.outlook=true genera el .htm estilo
  // Word que Outlook clásico espera en %APPDATA%\\Microsoft\\Signatures:
  // namespaces v/o/w, enlace a filelist.xml de la carpeta _files y las
  // imágenes en forma VML (ver imagen()). Sin esa opción es HTML normal
  // para navegador/ZIP, con rutas relativas que funcionan al abrir local.
  function documentoHtml(datos, img, opciones) {
    var d = limpiar(datos);
    var esOutlook = !!(opciones && opciones.outlook);
    var cabeza = '';
    if (esOutlook) {
      cabeza =
        '<meta name="ProgId" content="Word.Document">\n' +
        '<meta name="Generator" content="Microsoft Word">\n' +
        '<meta name="Originator" content="Microsoft Word">\n' +
        '<link rel="File-List" href="Firma%20LAPI_files/filelist.xml">\n' +
        '<!--[if gte mso 9]><xml>\n' +
        ' <o:DocumentProperties>\n' +
        '  <o:Author>Firma LAPI</o:Author>\n' +
        ' </o:DocumentProperties>\n' +
        ' <o:OfficeDocumentSettings>\n' +
        '  <o:AllowPNG/>\n' +
        '  <o:PixelsPerInch>96</o:PixelsPerInch>\n' +
        ' </o:OfficeDocumentSettings>\n' +
        '</xml><![endif]-->\n' +
        '<!--[if gte mso 9]><xml>\n' +
        ' <w:WordDocument>\n' +
        '  <w:DontUseAdvancedTypographyReading/>\n' +
        ' </w:WordDocument>\n' +
        '</xml><![endif]-->\n';
    }
    return '<!DOCTYPE html>\n' +
      '<html lang="es" xmlns="http://www.w3.org/1999/xhtml" ' +
      'xmlns:v="urn:schemas-microsoft-com:vml" ' +
      'xmlns:o="urn:schemas-microsoft-com:office:office" ' +
      'xmlns:w="urn:schemas-microsoft-com:office:word">\n' +
      '<head>\n<meta charset="utf-8">\n' +
      '<meta name="Generator" content="Creador de Firma LAPI">\n' +
      cabeza +
      '<title>Firma de ' + esc(d.nombre) + ' ' + esc(d.apellido) + '</title>\n' +
      '<meta name="color-scheme" content="light">\n' +
      '<style>:root{color-scheme:light only;}' +
      'body{margin:0;padding:0;background-color:#FFFFFF;mso-shading:#FFFFFF;}' +
      'table,td{background-color:#FFFFFF !important;mso-shading:#FFFFFF;}' +
      'a{color:#000000;text-decoration:none;}' +
      'v\\:*{behavior:url(#default#VML);}' +
      'o\\:*{behavior:url(#default#VML);}' +
      'w\\:*{behavior:url(#default#VML);}' +
      '.shape{behavior:url(#default#VML);}</style>\n</head>\n' +
      '<body bgcolor="#FFFFFF" style="background-color:#FFFFFF;mso-shading:#FFFFFF;">\n' +
      firmaHtml(d, img, { vml: esOutlook }) + '\n</body>\n</html>\n';
  }

  // filelist.xml que Word/Outlook esperan dentro de «Firma LAPI_files».
  function filelistXml() {
    var archivos = RECURSOS.map(function (n) {
      return ' <o:File HRef="' + n + '"/>';
    }).join('\n');
    return '<xml xmlns:o="urn:schemas-microsoft-com:office:office">\n' +
      ' <o:MainFile HRef="../Firma%20LAPI.htm"/>\n' + archivos + '\n</xml>\n';
  }

  function firmaTxt(datos) {
    var d = limpiar(datos);
    var lineas = [(d.nombre + ' ' + d.apellido).trim()];
    if (d.puesto) lineas.push(d.puesto);
    lineas.push('Lapi Salud Integral · Laboratorio Médico');
    if (d.telefono) lineas.push('Tel: ' + formatearTelefono(d.telefono));
    if (d.correo) lineas.push(d.correo);
    lineas.push(SITIO_URL);
    return lineas.join('\r\n') + '\r\n';
  }

  var INSTRUCCIONES =
    'FIRMA DE CORREO LAPI — INSTRUCCIONES\r\n' +
    '====================================\r\n\r\n' +
    'Outlook clásico (Windows):\r\n' +
    '1. Cierra Outlook por completo.\r\n' +
    '2. Abre el programa «Creador de Firma LAPI» y pulsa «Instalar en Outlook clásico».\r\n' +
    '3. Vuelve a abrir Outlook y ve a Archivo > Opciones > Correo > Firmas.\r\n' +
    '4. Elige «Firma LAPI» como predeterminada para mensajes nuevos y respuestas, y acepta.\r\n' +
    '5. Envíate un correo de prueba y confirma que se ven el logo, los iconos, el Lapicito,\r\n' +
    '   la curva y los distintivos, cada imagen una sola vez.\r\n' +
    'Nota: si usas Outlook en modo oscuro, al redactar puede oscurecer el fondo de la firma;\r\n' +
    'en modo claro y para quien recibe el correo se ve con fondo blanco, como el diseño aprobado.\r\n\r\n' +
    'Outlook web / nuevo Outlook:\r\n' +
    '1. En el programa pulsa «Copiar para Outlook web / nuevo Outlook».\r\n' +
    '2. En Outlook ve a Configuración > Correo > Redactar y responder > Firma de correo electrónico.\r\n' +
    '3. Crea una firma nueva, pega con Ctrl+V, ponle nombre y guárdala como predeterminada.\r\n\r\n' +
    'Descarga (este paquete):\r\n' +
    '- firma.html con la carpeta imagenes: ábrelo en el navegador para verla o copiarla.\r\n' +
    '- firma.txt: versión en texto plano.\r\n' +
    'No muevas ni renombres la carpeta imagenes: la firma la necesita para mostrar el logo,\r\n' +
    'el Lapicito animado, la curva y los distintivos.\r\n\r\n© Gerardo Cruz Hernandez\r\n';

  return {
    VERDE: VERDE, NARANJA: NARANJA, FUENTE: FUENTE,
    SITIO: SITIO, SITIO_URL: SITIO_URL,
    esc: esc, limpiar: limpiar, validar: validar, telHref: telHref,
    formatearTelefono: formatearTelefono,
    firmaHtml: firmaHtml, documentoHtml: documentoHtml, filelistXml: filelistXml,
    firmaTxt: firmaTxt, INSTRUCCIONES: INSTRUCCIONES,
    RECURSOS: RECURSOS, MEDIDAS: MEDIDAS,
  };
});
