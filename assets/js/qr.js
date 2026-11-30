/* Adapter for qrcode-generator 1.4.4 (MIT); all encoding stays in the browser. */
(function (global) {
  'use strict';
  function svg(text) {
    if (typeof global.qrcode !== 'function') throw new Error('El generador de codis QR no està disponible.');
    var code = global.qrcode(0, 'M');
    code.addData(text, 'Byte');
    code.make();
    var size = code.getModuleCount(), parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Codi QR per obrir el regal"><rect width="100%" height="100%" fill="white"/>'];
    for (var row = 0; row < size; row += 1) for (var column = 0; column < size; column += 1) if (code.isDark(row, column)) parts.push('<rect x="' + column + '" y="' + row + '" width="1" height="1" fill="#171411"/>');
    parts.push('</svg>');
    return parts.join('');
  }
  global.LocalQR={svg:svg};
}(window));
