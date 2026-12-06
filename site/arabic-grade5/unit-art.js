'use strict';
(() => {
  let k = 0;
  const P = (d, cls = '', extra = '') => `<path class="d ${cls}" pathLength="1" style="--k:${k++}" d="${d}" ${extra}/>`;
  const Tx = (x, y, s, size = 26, cls = '', anchor = 'middle') => `<text class="t ${cls}" style="--k:${k++};letter-spacing:0" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
  const C = (cx, cy, r, cls = '') => `<circle class="d ${cls}" pathLength="1" style="--k:${k++}" cx="${cx}" cy="${cy}" r="${r}"/>`;
  const reset = s => { k = 0; return s; };

  window.UNIT_ART = [
    // Unit 1 (Semester 1): Open book + Grammar blocks (مبتدأ / خبر / فاعل)
    reset(
      P('M320 140 Q380 122 440 140 V68 Q380 50 320 68 Z') +
      P('M440 140 Q500 122 560 140 V68 Q500 50 440 68') +
      P('M345 94 Q380 84 415 94', 'a') +
      P('M465 94 Q500 84 535 94', 'a') +
      Tx(440, 42, 'مُبْتَدَأ  +  خَبَر   •   فِعْل  +  فَاعِل', 22)
    ),
    // Unit 2 (Semester 2): Fountain pen + Pronouns & Punctuation
    reset(
      P('M330 142 L362 52 L394 142 L362 128 Z') +
      P('M362 52 V104', 'a') +
      C(362, 108, 4, 'a') +
      P('M418 140 H565', 'a') +
      Tx(492, 88, 'الَّذِي  •  هُوَ  •  ،  ؛  ؟  !', 26)
    ),
  ];
})();
