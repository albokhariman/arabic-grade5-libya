/* Shared storybook illustrations and helpers for arabic-grade5 (loaded after engine.js). */
'use strict';

/* Single-Channel Audio Guard: ensures activePlayingAudio <= 1 across engine voice, reader recite, and quiz audio */
const AR_AUDIO = (typeof window !== 'undefined' && window.AR_AUDIO) || (() => {
  const pool = new Set();
  let cur = null;

  const stopOne = (a) => {
    if (!a) return;
    try {
      a.onended = null;
      a.onpause = null;
      a.onplay = null;
      a.pause();
      try { a.currentTime = 0; } catch { }
    } catch { }
  };

  const stopEngineVoice = () => {
    try {
      if (typeof P === 'object' && P) {
        if (P.audio) {
          P.audio.pause();
          try { P.audio.currentTime = 0; } catch { }
        }
        const curBeat = (typeof BEATS !== 'undefined' && Array.isArray(BEATS)) ? BEATS[P.i] : null;
        if (curBeat && curBeat.ask) P.waiting = true;
        else if (typeof setPlaying === 'function' && P.playing) setPlaying(false);
      }
      if (typeof VOICE !== 'undefined' && Array.isArray(VOICE)) {
        VOICE.forEach(v => {
          if (v) {
            v.pause();
            try { v.currentTime = 0; } catch { }
          }
        });
      }
    } catch { }
  };

  const stopAll = ({ keepEngine = false } = {}) => {
    if (!keepEngine) stopEngineVoice();
    stopOne(cur);
    cur = null;
    pool.forEach(a => stopOne(a));
    pool.clear();
    if (typeof document !== 'undefined') {
      document.querySelectorAll('.ar-recite-btn.on, .ar-q-audio-btn.on').forEach(b => {
        b.classList.remove('on');
        b.setAttribute('aria-pressed', 'false');
        if (b.classList.contains('ar-recite-btn')) b.textContent = 'اِسْتَمِعْ وَرَدِّدْ مَعَ الْأَطْفَالِ ♫';
      });
    }
  };

  const play = (src, { onEnded, onState } = {}) => {
    stopAll();
    if (!src) return null;
    const a = new Audio(src);
    a.volume = Math.min(1, +($('volume')?.value ?? 1));
    a.playbackRate = (typeof P === 'object' && P.rate) ? P.rate : 1;
    cur = a;
    pool.add(a);
    const cleanup = () => {
      if (cur === a) cur = null;
      pool.delete(a);
      onState?.(false);
    };
    a.onpause = () => { if (cur !== a || a.ended) return; onState?.(false); };
    a.onplay = () => { if (cur === a) onState?.(true); };
    a.onended = () => {
      cleanup();
      onEnded?.();
    };
    a.play().catch(() => cleanup());
    return a;
  };

  const activeCount = () => {
    let n = 0;
    const seen = new Set();
    const check = (a) => {
      if (a && !seen.has(a)) {
        seen.add(a);
        if (!a.paused && !a.ended) n++;
      }
    };
    if (typeof P === 'object' && P) check(P.audio);
    if (typeof VOICE !== 'undefined' && Array.isArray(VOICE)) VOICE.forEach(check);
    check(cur);
    pool.forEach(check);
    return n;
  };

  const api = { stopAll, play, activeCount, get current() { return cur; } };
  if (typeof window !== 'undefined') window.AR_AUDIO = api;
  return api;
})();

function storyFit(el, maxW, minSize = 16) {
  if (!el || !maxW || typeof el.getComputedTextLength !== 'function') return el;
  let sz = parseFloat(el.getAttribute('font-size')) || 28;
  while (sz > minSize && el.getComputedTextLength() > maxW) {
    sz -= 1;
    el.setAttribute('font-size', sz);
  }
  return el;
}

const storyTxt = (p, str, x, y, t0, { size = 32, fill = COL.chalk, anchor = 'middle', weight = 600, maxW = 0 } = {}) => {
  const e = T(p, str, { x, y, size, fill, anchor, weight, o: 0 });
  if (maxW) storyFit(e, maxW);
  show(e, t0);
  return e;
};

const storyHdr = (p, str, t0, y = 92) => {
  const g = G(p, { o: 0 });
  mk('rect', { x: 160, y: y - 40, width: 1280, height: 56, rx: 28, fill: '#121d19', 'fill-opacity': 0.78 }, g);
  storyFit(T(g, str, { x: 800, y: y - 2, size: 30, fill: COL.chalk, anchor: 'middle', weight: 600 }), 1210);
  show(g, t0, 0.45);
  return g;
};

let _sceneSeq = 0;
function storyScene(g, theme) {
  const stage = g.ownerSVGElement || g.ownerDocument.querySelector('#stage');
  const defs = stage.querySelector('defs') || mk('defs', {}, stage);
  const palettes = {
    school: ['#1e3a5f', '#4a7a8c', '#d8a46f', '#1c2b26'],
    courtyard: ['#0f1b33', '#233b5d', '#6d5c7d', '#141e26'],
    fable: ['#2a3352', '#6e6a7c', '#d99a5b', '#1a2720'],
    baghdad: ['#2e2230', '#69444e', '#d69955', '#21191d'],
    savanna: ['#2c2440', '#874f52', '#e09b4e', '#231e19'],
    birds: ['#1d3f54', '#4d8296', '#d8b478', '#222b23'],
    cordoba: ['#222c4a', '#595575', '#df9f57', '#1f1c24'],
    village: ['#1b3554', '#4f7a8a', '#e3af6e', '#1a2a21'],
    field: ['#1a4363', '#4988a3', '#a6d19a', '#1e3824'],
    forest: ['#163847', '#2f6b64', '#86b582', '#132a20']
  };
  const [c0, c1, c2, c3] = palettes[theme] || palettes.school;
  const gid = `sg-${theme}-${++_sceneSeq}`;
  const lg = mk('linearGradient', { id: gid, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defs);
  mk('stop', { offset: '0%', 'stop-color': c0 }, lg);
  mk('stop', { offset: '55%', 'stop-color': c1 }, lg);
  mk('stop', { offset: '100%', 'stop-color': c2 }, lg);
  mk('rect', { x: -800, y: -450, width: 1600, height: 900, fill: `url(#${gid})` }, g);
  // Warm sun/moon glow
  const isNight = theme === 'courtyard' || theme === 'baghdad';
  mk('circle', { cx: isNight ? -460 : 380, cy: isNight ? -260 : -110, r: isNight ? 52 : 120, fill: '#f9e2a6', 'fill-opacity': isNight ? 0.85 : 0.25 }, g);
  if (isNight) {
    [[-620, -330], [-320, -310], [-80, -360], [190, -290], [460, -340], [660, -270], [-540, -180], [580, -160]].forEach(([sx, sy]) => {
      mk('circle', { cx: sx, cy: sy, r: 3.2, fill: '#fff8dc', 'fill-opacity': 0.7 }, g);
    });
  }
  // Distant rolling hills
  mk('path', { d: 'M-820 140 Q-420 40 0 110 T820 80 L820 470 L-820 470 Z', fill: c3, 'fill-opacity': 0.55 }, g);
  mk('path', { d: 'M-820 220 Q-300 160 180 230 T820 190 L820 470 L-820 470 Z', fill: c3, 'fill-opacity': 0.88 }, g);
  // Subtle thematic architectural or nature silhouettes
  if (theme === 'cordoba' || theme === 'baghdad' || theme === 'school' || theme === 'courtyard') {
    [-580, 390].forEach(ax => {
      mk('path', { d: `M${ax} 460 L${ax} 120 Q${ax + 95} 15 ${ax + 190} 120 L${ax + 190} 460 Z`, fill: '#101815', 'fill-opacity': 0.32 }, g);
    });
  }
  if (theme === 'fable' || theme === 'birds' || theme === 'forest' || theme === 'village' || theme === 'savanna') {
    [-640, -560, 560, 640].forEach((tx, idx) => {
      const h = idx % 2 ? 230 : 290;
      mk('path', { d: `M${tx - 8} 450 L${tx - 3} ${450 - h} L${tx + 5} ${450 - h} L${tx + 10} 450 Z`, fill: '#101b16', 'fill-opacity': 0.5 }, g);
      mk('ellipse', { cx: tx, cy: 450 - h, rx: 56, ry: 34, fill: '#101b16', 'fill-opacity': 0.45 }, g);
    });
  }
}

function storyBg(p, file, { dim = 0.56, t0 = 0 } = {}) {
  // Static centered full-frame background (no zoom/pan movement per team request)
  const g = G(p, { x: 800, y: 450, s: 1, o: 0 });
  if (file.startsWith('scene:')) {
    storyScene(g, file.slice(6));
  } else {
    mk('image', {
      href: `../img/${file}`,
      x: -800, y: -450, width: 1600, height: 900,
      preserveAspectRatio: 'xMidYMid slice'
    }, g);
  }
  mk('rect', { x: -800, y: -450, width: 1600, height: 900, fill: '#121d19', 'fill-opacity': dim }, g);
  show(g, t0, 0.45);
  return g;
}

function storyCard(p, x, y, w, h, stroke, t0, fillOp = 0.14) {
  const g = G(p, { o: 0 });
  mk('rect', { x, y, width: w, height: h, rx: 18, fill: '#131f1b', 'fill-opacity': 0.88 }, g);
  mk('rect', { x, y, width: w, height: h, rx: 18, fill: stroke, 'fill-opacity': fillOp, stroke, 'stroke-width': 3.5 }, g);
  show(g, t0, 0.45);
  return g;
}

function storyTitle(p, imgFile, unitStr, titleStr, bubbleStr, subMark) {
  storyBg(p, imgFile, { dim: 0.35, t0: 0 });
  const box = G(p, { o: 0, y: 20 });
  mk('rect', { x: 260, y: 180, width: 1080, height: 245, rx: 28, fill: '#121d19', 'fill-opacity': 0.82, stroke: '#f0b45a', 'stroke-width': 3 }, box);
  storyFit(T(box, unitStr, { x: 800, y: 245, size: 30, fill: '#f3c95c', anchor: 'middle', weight: 600 }), 1000);
  storyFit(T(box, titleStr, { x: 800, y: 365, size: 68, fill: '#fffaf0', weight: 700, anchor: 'middle' }), 1000);
  tw(box, { o: 1, y: 0 }, 0.2, 0.8, out);
  storyBubble(p, 800, 540, 1080, 115, bubbleStr, subMark, { tail: 'none', size: 24 });
}

/* Expressive 5th-grade kid / teacher character drawn around (0, 0) */
function storyKid(p, x, y, { shirt = '#3d8be5', hair = '#2c221e', skin = '#f3c6a5', scarf = null, scale = 1, t0 = 0.1 } = {}) {
  const g = G(p, { x, y, s: scale, o: 0 });
  // Body
  mk('path', { d: 'M-44 120 Q-42 42 0 42 Q42 42 44 120 Z', fill: shirt }, g);
  // Collar
  mk('path', { d: 'M-18 44 Q0 62 18 44', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  // Waving arm
  const arm = G(g, { x: 40, y: 65, r: -10 });
  mk('path', { d: 'M0 0 Q30 -25 46 -46', fill: 'none', stroke: shirt, 'stroke-width': 16, 'stroke-linecap': 'round' }, arm);
  mk('circle', { cx: 48, cy: -48, r: 9, fill: skin }, arm);
  // Head & scarf/hair
  if (scarf) {
    mk('circle', { cx: 0, cy: 0, r: 44, fill: scarf }, g);
  } else {
    mk('circle', { cx: 0, cy: -6, r: 40, fill: hair }, g);
  }
  mk('circle', { cx: 0, cy: 4, r: 34, fill: skin }, g);
  if (!scarf) {
    mk('path', { d: 'M-34 -4 Q-18 -34 18 -30 Q34 -18 34 -4 Q12 -18 -34 -4 Z', fill: hair }, g);
  }
  // Cheerful eyes + smile
  mk('circle', { cx: -12, cy: 2, r: 4.2, fill: '#1c1f1d' }, g);
  mk('circle', { cx: 12, cy: 2, r: 4.2, fill: '#1c1f1d' }, g);
  mk('circle', { cx: -10.5, cy: 0.5, r: 1.4, fill: '#fff' }, g);
  mk('circle', { cx: 13.5, cy: 0.5, r: 1.4, fill: '#fff' }, g);
  mk('path', { d: 'M-11 16 Q0 26 11 16', fill: 'none', stroke: '#8c3b2b', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
  show(g, t0, 0.5);
  return { g, arm };
}

/* Rounded speech bubble */
function storyBubble(p, x, y, w, h, lines, t0, { tail = 'right', fill = '#fffaf0', ink = '#1d2b27', size = 28 } = {}) {
  const g = G(p, { x, y, o: 0, s: 0.92 });
  mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 22, fill, stroke: '#f0b45a', 'stroke-width': 3 }, g);
  if (tail === 'right') {
    mk('polygon', { points: `${w / 2 - 42},${h / 2 - 2} ${w / 2 - 10},${h / 2 + 24} ${w / 2 - 14},${h / 2 - 2}`, fill }, g);
  } else if (tail === 'left') {
    mk('polygon', { points: `${-w / 2 + 42},${h / 2 - 2} ${-w / 2 + 10},${h / 2 + 24} ${-w / 2 + 14},${h / 2 - 2}`, fill }, g);
  }
  const arr = Array.isArray(lines) ? lines : [lines];
  const topY = -((arr.length - 1) * (size * 1.45)) / 2 + size * 0.35;
  arr.forEach((ln, i) => {
    storyFit(T(g, ln, { x: 0, y: topY + i * (size * 1.45), size, fill: ink, weight: 700, anchor: 'middle' }), w - 56);
  });
  tw(g, { o: 1, s: 1 }, t0, 0.45, back);
  return g;
}

/* Lush palm tree drawn around base (0, 0) */
function storyPalm(p, x, y, scale = 1, t0 = 0.2) {
  const g = G(p, { x, y, s: scale, o: 0 });
  mk('path', { d: 'M-14 0 Q-8 -90 -4 -180 L8 -180 Q14 -90 18 0 Z', fill: '#9b6b43' }, g);
  [-65, -30, 0, 35, 70].forEach((ang, i) => {
    const f = G(g, { x: 2, y: -180, r: ang });
    mk('path', { d: 'M0 0 Q45 -30 95 -8 Q50 8 0 0 Z', fill: i % 2 ? '#59a96a' : '#74c67a' }, f);
  });
  // Dates cluster
  mk('circle', { cx: -8, cy: -168, r: 7, fill: '#d48c3b' }, g);
  mk('circle', { cx: 10, cy: -165, r: 7, fill: '#d48c3b' }, g);
  mk('circle', { cx: 0, cy: -158, r: 7, fill: '#c47427' }, g);
  show(g, t0, 0.5);
  return g;
}

/* Glowing sun with rays */
function storySun(p, x, y, r = 44, t0 = 0.2) {
  const g = G(p, { x, y, o: 0 });
  mk('circle', { cx: 0, cy: 0, r, fill: '#f3c95c' }, g);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    mk('line', {
      x1: Math.cos(a) * (r + 10), y1: Math.sin(a) * (r + 10),
      x2: Math.cos(a) * (r + 24), y2: Math.sin(a) * (r + 24),
      stroke: '#f3c95c', 'stroke-width': 5, 'stroke-linecap': 'round'
    }, g);
  }
  show(g, t0, 0.5);
  return g;
}

/* Detective magnifying glass */
function storyLens(p, x, y, t0 = 0.2) {
  const g = G(p, { x, y, o: 0 });
  mk('line', { x1: 38, y1: 38, x2: 88, y2: 88, stroke: '#d48c3b', 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
  mk('circle', { cx: 0, cy: 0, r: 54, fill: '#86c9e8', 'fill-opacity': 0.18, stroke: '#f3c95c', 'stroke-width': 8 }, g);
  show(g, t0, 0.4);
  return g;
}

/* Sea waves */
function storyWaves(p, x, y, w = 540, t0 = 0.2) {
  const g = G(p, { x, y, o: 0 });
  const d = Array.from({ length: 6 }, (_, i) => `Q${i * (w / 6) + w / 12} -18 ${(i + 1) * (w / 6)} 0`).join(' ');
  mk('path', { d: `M0 0 ${d}`, fill: 'none', stroke: '#86c9e8', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
  mk('path', { d: `M30 28 ${d}`, fill: 'none', stroke: '#5fa8d3', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
  show(g, t0, 0.5);
  return g;
}

/* School radio microphone */
function storyMic(p, x, y, t0 = 0.2) {
  const g = G(p, { x, y, o: 0 });
  mk('rect', { x: -24, y: -70, width: 48, height: 76, rx: 24, fill: '#86c9e8', stroke: '#f2efe6', 'stroke-width': 3 }, g);
  mk('line', { x1: -14, y1: -44, x2: 14, y2: -44, stroke: '#1d2b27', 'stroke-width': 3 }, g);
  mk('line', { x1: -14, y1: -28, x2: 14, y2: -28, stroke: '#1d2b27', 'stroke-width': 3 }, g);
  mk('path', { d: 'M-34 -18 Q-34 26 0 26 Q34 26 34 -18', fill: 'none', stroke: '#f3c95c', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
  mk('line', { x1: 0, y1: 26, x2: 0, y2: 68, stroke: '#f3c95c', 'stroke-width': 6 }, g);
  mk('line', { x1: -28, y1: 68, x2: 28, y2: 68, stroke: '#f3c95c', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  show(g, t0, 0.5);
  return g;
}

/* Framed RTL summary rows safe over any background painting */
function storyWrap(p, rows, m) {
  rows.forEach(([str, mark, col], i) => {
    const g = G(p, { x: 24, y: 300 + i * 145, o: 0 });
    mk('rect', { x: 170, y: -56, width: 1260, height: 100, rx: 20, fill: '#131f1b', 'fill-opacity': 0.88 }, g);
    mk('rect', { x: 170, y: -56, width: 1260, height: 100, rx: 20, fill: col, 'fill-opacity': 0.10, stroke: col, 'stroke-width': 3 }, g);
    mk('circle', { cx: 1372, cy: -6, r: 28, fill: col }, g);
    T(g, String(i + 1), { x: 1372, y: 5, size: 32, fill: COL.board, weight: 700, anchor: 'middle' });
    storyFit(T(g, str, { x: 1320, y: 6, size: 33, fill: COL.chalk, weight: 600, anchor: 'start' }), 1110);
    tw(g, { o: 1, x: 0 }, m(mark), 0.6);
  });
}

/* Synchronized RTL reading passage cards: each entry is [linesArrayOrStr, markNameOrTime, accentCol] */
function storyPassage(p, header, items, m, { top = 165, rowGap = 20, size = 27 } = {}) {
  if (header) storyHdr(p, header, 0.15, 92);
  let y = top;
  items.forEach(([lines, mkName, col = '#f0b45a'], idx) => {
    const arr = Array.isArray(lines) ? lines : [lines];
    const lineH = size * 1.62;
    const h = Math.max(92, arr.length * lineH + 34);
    const t0 = typeof mkName === 'number' ? mkName : m(mkName);
    const g = G(p, { o: 0, x: 16 });
    mk('rect', { x: 110, y, width: 1380, height: h, rx: 20, fill: '#131f1b', 'fill-opacity': 0.90 }, g);
    mk('rect', { x: 110, y, width: 1380, height: h, rx: 20, fill: col, 'fill-opacity': 0.08, stroke: col, 'stroke-width': 2.5 }, g);
    mk('rect', { x: 1474, y: y + 14, width: 7, height: h - 28, rx: 4, fill: col }, g);
    arr.forEach((ln, li) => {
      storyFit(T(g, ln, { x: 1450, y: y + 40 + li * lineH, size, fill: '#fffaf0', weight: 600, anchor: 'start' }), 1300);
    });
    tw(g, { o: 1, x: 0 }, t0, 0.55);
    y += h + rowGap;
  });
}

/* Arabic poetry verses in two clean hemistich columns (صدر وعجز) */
function storyVerse(p, header, couplets, m, { size = 30, col = '#f3c95c' } = {}) {
  if (header) storyHdr(p, header, 0.15, 92);
  const startY = couplets.length > 6 ? 152 : couplets.length <= 4 ? 210 : 175;
  const stepY = couplets.length > 6 ? 94 : couplets.length <= 4 ? 142 : 114;
  couplets.forEach(([sadr, ajuz, mkName], i) => {
    const y = startY + i * stepY;
    const h = stepY - 16;
    const t0 = typeof mkName === 'number' ? mkName : m(mkName);
    const g = G(p, { o: 0, x: 14 });
    mk('rect', { x: 120, y, width: 1360, height: h, rx: 18, fill: '#131f1b', 'fill-opacity': 0.90 }, g);
    mk('rect', { x: 120, y, width: 1360, height: h, rx: 18, fill: col, 'fill-opacity': 0.08, stroke: col, 'stroke-width': 2.5 }, g);
    storyFit(T(g, sadr, { x: 1440, y: y + h * 0.60, size, fill: '#fffaf0', weight: 700, anchor: 'start' }), 580);
    T(g, '۞', { x: 800, y: y + h * 0.58, size: size * 0.8, fill: col, anchor: 'middle' });
    storyFit(T(g, ajuz, { x: 755, y: y + h * 0.60, size, fill: '#fffaf0', weight: 700, anchor: 'start' }), 580);
    tw(g, { o: 1, x: 0 }, t0, 0.5);
  });
}

/* Vocabulary & synonyms/antonyms cards in crisp 2-column RTL grid */
function storyVocab(p, header, pairs, m) {
  if (header) storyHdr(p, header, 0.15, 92);
  const rows = Math.ceil(pairs.length / 2);
  const cardH = rows <= 2 ? 225 : 158;
  const gapY = rows <= 2 ? 32 : 24;
  const startY = rows <= 2 ? 200 : 175;
  pairs.forEach(([word, meaning, mkName, col = COL.whole], i) => {
    const colIdx = i % 2;
    const rowIdx = Math.floor(i / 2);
    const x = colIdx === 0 ? 830 : 140;
    const y = startY + rowIdx * (cardH + gapY);
    const t0 = typeof mkName === 'number' ? mkName : m(mkName);
    storyCard(p, x, y, 630, cardH, col, t0);
    storyTxt(p, word, x + 595, y + (rows <= 2 ? 82 : 62), t0 + 0.1, { size: rows <= 2 ? 40 : 34, fill: col, weight: 700, anchor: 'start', maxW: 560 });
    storyTxt(p, meaning, x + 595, y + (rows <= 2 ? 156 : 118), t0 + 0.25, { size: rows <= 2 ? 27 : 24, fill: '#fffaf0', weight: 600, anchor: 'start', maxW: 560 });
  });
}

/* Grammar parsing (إعراب) table for Grade 5 */
function storyParse(p, header, sentence, rows, m) {
  if (header) storyHdr(p, header, 0.15, 92);
  storyCard(p, 160, 160, 1280, 96, '#f3c95c', 0.2);
  storyTxt(p, sentence, 800, 222, 0.3, { size: 40, fill: '#fffaf0', weight: 700, anchor: 'middle', maxW: 1210 });
  const rowH = rows.length <= 3 ? 132 : 104;
  const gap = 16;
  rows.forEach(([word, irab, mkName, col = COL.rat], i) => {
    const y = 285 + i * (rowH + gap);
    const t0 = typeof mkName === 'number' ? mkName : m(mkName);
    const g = G(p, { o: 0 });
    mk('rect', { x: 160, y, width: 1280, height: rowH, rx: 18, fill: '#131f1b', 'fill-opacity': 0.90 }, g);
    mk('rect', { x: 160, y, width: 1280, height: rowH, rx: 18, fill: col, 'fill-opacity': 0.09, stroke: col, 'stroke-width': 2.5 }, g);
    mk('line', { x1: 1040, y1: y + 14, x2: 1040, y2: y + rowH - 14, stroke: col, 'stroke-width': 2, 'stroke-opacity': 0.55 }, g);
    storyFit(T(g, word, { x: 1240, y: y + rowH * 0.62, size: 36, fill: col, weight: 700, anchor: 'middle' }), 360);
    storyFit(T(g, irab, { x: 1015, y: y + rowH * 0.60, size: 26, fill: '#fffaf0', weight: 600, anchor: 'start' }), 825);
    show(g, t0, 0.45);
  });
}

/* Full-Page Interactive Lesson Reader & Classroom/Parent Study Board (manual transition to vocab) */
function storyReader(cfg, done) {
  const c = card(SCREEN, 'ar-reader');
  c.setAttribute('dir', 'rtl');
  const key = 'ar_reader_' + (cfg.id || (typeof CHAPTER !== 'undefined' ? CHAPTER.number : 'ch'));
  let saved = { hl: {}, focus: [], reps: 0, fs: 0 };
  try {
    const raw = localStorage.getItem(key);
    if (raw) saved = { ...saved, ...JSON.parse(raw) };
  } catch { }
  const save = () => { try { localStorage.setItem(key, JSON.stringify(saved)); } catch { } };

  let mode = 'read'; // 'read' | 'hl' | 'focus'
  let isolateFocus = false;
  let clozeOn = false;
  let rulerIdx = -1;
  let peekArt = false;
  let fontPx = saved.fs || (cfg.mode === 'poem' ? 29 : 26);

  const shell = document.createElement('div');
  shell.className = 'ar-reader-shell';
  c.append(shell);

  // Header
  const hdr = document.createElement('div');
  hdr.className = 'ar-reader-hdr';
  const hdrText = document.createElement('div');
  hdrText.className = 'ar-reader-titles';
  if (cfg.kicker) {
    const kEl = document.createElement('div');
    kEl.className = 'ar-kicker';
    kEl.textContent = cfg.kicker;
    hdrText.append(kEl);
  }
  const tEl = document.createElement('h2');
  tEl.className = 'ar-title';
  tEl.textContent = cfg.title || 'نَصُّ الدَّرْسِ';
  hdrText.append(tEl);

  const hdrRight = document.createElement('div');
  hdrRight.className = 'ar-hdr-actions';
  const btnAudio = document.createElement('button');
  btnAudio.type = 'button';
  btnAudio.className = 'ar-tool-btn';
  const syncAudioBtn = () => {
    const playing = typeof P === 'object' && P.playing && !P.waiting && !P.done;
    btnAudio.textContent = playing ? 'إِيقَافُ الصَّوْتِ ❚❚' : 'تَشْغِيلُ الصَّوْتِ ▶';
  };
  btnAudio.onclick = () => {
    AR_AUDIO.stopAll({ keepEngine: true });
    if (typeof P === 'object' && P.waiting && typeof seek === 'function') {
      seek(P.i, true);
    } else if ($('bPlay')) {
      $('bPlay').click();
    }
    setTimeout(syncAudioBtn, 30);
  };
  const btnReplay = document.createElement('button');
  btnReplay.type = 'button';
  btnReplay.className = 'ar-tool-btn';
  btnReplay.textContent = 'إِعَادَةُ الْقِرَاءَةِ ↺';
  btnReplay.onclick = () => { AR_AUDIO.stopAll(); if (typeof seek === 'function' && typeof P === 'object') seek(P.i, true); };

  const btnPeek = document.createElement('button');
  btnPeek.type = 'button';
  btnPeek.className = 'ar-tool-btn';
  btnPeek.textContent = 'مُعَايَنَةُ الرَّسْمِ';
  btnPeek.onclick = () => {
    peekArt = !peekArt;
    c.classList.toggle('is-peek', peekArt);
    btnPeek.classList.toggle('on', peekArt);
    btnPeek.textContent = peekArt ? 'إِظْهَارُ النَّصِّ' : 'مُعَايَنَةُ الرَّسْمِ';
  };
  let btnRecite = null;
  let reciteSrc = null;
  if (cfg.reciteAudio) {
    btnRecite = document.createElement('button');
    btnRecite.type = 'button';
    btnRecite.className = 'ar-tool-btn ar-recite-btn';
    btnRecite.textContent = 'اِسْتَمِعْ وَرَدِّدْ مَعَ الْأَطْفَالِ ♫';
    const lang = (typeof CHAPTER !== 'undefined' && CHAPTER.language) || 'ar';
    reciteSrc = `audio/${lang}/${cfg.reciteAudio}`;
    const setReciteUi = (playing) => {
      btnRecite.classList.toggle('on', playing);
      btnRecite.setAttribute('aria-pressed', String(playing));
      btnRecite.textContent = playing ? 'إِيقَافُ التَّرْدِيدِ ❚❚' : 'اِسْتَمِعْ وَرَدِّدْ مَعَ الْأَطْفَالِ ♫';
    };
    btnRecite.onclick = () => {
      const wasOn = btnRecite.classList.contains('on');
      if (wasOn) {
        AR_AUDIO.stopAll();
        setReciteUi(false);
        return;
      }
      AR_AUDIO.play(reciteSrc, {
        onState: (playing) => setReciteUi(playing),
        onEnded: () => setReciteUi(false),
      });
    };
    hdrRight.append(btnRecite);
  }
  hdrRight.append(btnAudio, btnReplay, btnPeek);
  hdr.append(hdrText, hdrRight);

  // Teacher / Parent / Student Study Toolbar
  const toolbar = document.createElement('div');
  toolbar.className = 'ar-toolbar';

  const mkBtn = (label, cls = 'ar-tool-btn') => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = label;
    return b;
  };

  const btnHl = mkBtn('تَمْيِيزُ الْكَلِمَاتِ');
  const btnFocus = mkBtn('تَحْدِيدُ جُمَلِ الْحِفْظِ');
  const btnFocusTools = mkBtn('أَدَوَاتُ الْحِفْظِ ▾', 'ar-tool-btn ar-focus-tools-btn');
  btnFocusTools.hidden = true;
  const btnRuler = mkBtn('مِسْطَرَةُ الْقِرَاءَةِ');
  const btnSmaller = mkBtn('أ−');
  const btnLarger = mkBtn('أ+');

  // Highlight sub-bar (single high-contrast cyan mode + clear all)
  const swatchBar = document.createElement('div');
  swatchBar.className = 'ar-subbar ar-swatches';
  swatchBar.hidden = true;
  const hlHint = document.createElement('span');
  hlHint.className = 'ar-focus-hint';
  hlHint.textContent = 'اِنْقُرْ أَيَّ كَلِمَةٍ لِتَمْيِيزِ حُرُوفِهَا بِالسَّمَاوِيِّ أَوْ لِإِزَالَةِ التَّمْيِيزِ';
  const btnClearHl = mkBtn('مَسْحُ التَّمْيِيزِ', 'ar-swatch');
  btnClearHl.onclick = () => {
    saved.hl = {};
    save();
    body.querySelectorAll('.ar-w').forEach(w => { w.classList.remove('is-hl'); });
  };
  swatchBar.append(hlHint, btnClearHl);

  // Memorization, Cloze Test & Repetition bar (hidden by default below 1400px unless requested)
  const focusBar = document.createElement('div');
  focusBar.className = 'ar-subbar ar-focus-bar';
  const focusHint = document.createElement('span');
  focusHint.className = 'ar-focus-hint';
  const btnIsolate = mkBtn('إِبْرَازُ الْمُحَدَّدِ فَقَطْ', 'ar-swatch');
  const btnCloze = mkBtn('إِخْفَاءُ كَلِمَاتٍ بِالنَّقْرِ', 'ar-swatch');
  const btnRandCloze = mkBtn('إِخْفَاءُ كَلِمَاتٍ عَشْوَائِيَّةٍ', 'ar-swatch');
  const btnRevealCloze = mkBtn('إِظْهَارُ الْكُلِّ', 'ar-swatch');
  const btnRep = mkBtn(`تَرْدِيدٌ (+١): ${saved.reps || 0}`, 'ar-swatch');
  const btnClearFocus = mkBtn('إِلْغَاءُ التَّحْدِيدِ', 'ar-swatch');
  focusBar.append(focusHint, btnIsolate, btnCloze, btnRandCloze, btnRevealCloze, btnRep, btnClearFocus);

  // Reading ruler bar
  const rulerBar = document.createElement('div');
  rulerBar.className = 'ar-subbar ar-ruler-bar';
  rulerBar.hidden = true;
  const btnPrevLine = mkBtn('▲ السَّطْرُ السَّابِقُ', 'ar-swatch');
  const btnNextLine = mkBtn('▼ السَّطْرُ التَّالِي', 'ar-swatch');
  const rulerStatus = document.createElement('span');
  rulerStatus.className = 'ar-focus-hint';
  rulerBar.append(btnPrevLine, btnNextLine, rulerStatus);

  toolbar.append(btnHl, btnFocus, btnFocusTools, btnRuler, btnSmaller, btnLarger);

  // Body (Scrollable RTL reading surface)
  const body = document.createElement('div');
  body.className = 'ar-reader-body';
  body.style.setProperty('--ar-fs', fontPx + 'px');

  let sentCounter = 0;
  let wordCounter = 0;
  const sentEls = [];

  const splitSentences = (text) => {
    const parts = text.split(/(?<=[.!؟؛])\s+/).map(s => s.trim()).filter(Boolean);
    return parts.length ? parts : [text];
  };

  const buildWordRuns = (parent, text) => {
    const tokens = text.split(/(\s+)/);
    tokens.forEach((tok) => {
      if (!tok) return;
      if (/^\s+$/.test(tok)) {
        parent.append(document.createTextNode(' '));
        return;
      }
      const wi = 'w' + (wordCounter++);
      const sp = document.createElement('span');
      sp.className = 'ar-w' + (saved.hl[wi] ? ' is-hl' : '');
      sp.dataset.wi = wi;
      sp.dataset.raw = tok;
      if (/[\u0621-\u064A]/.test(tok)) sp.dataset.arWord = '1';
      sp.textContent = tok;
      sp.onclick = (e) => {
        if (mode === 'hl') {
          e.stopPropagation();
          if (saved.hl[wi]) {
            delete saved.hl[wi];
            sp.classList.remove('is-hl');
          } else {
            saved.hl[wi] = 1;
            sp.classList.add('is-hl');
          }
          save();
          return;
        }
        const row = sp.closest('.ar-sent');
        if (sp.dataset.arWord === '1' && row && row.classList.contains('is-focused') && (clozeOn || mode !== 'focus' || sp.classList.contains('is-cloze'))) {
          e.stopPropagation();
          sp.classList.toggle('is-cloze');
          syncState();
        }
      };
      parent.append(sp);
    });
  };

  const makeSentenceEl = (text, extraCls = '') => {
    const sid = 's' + (sentCounter++);
    const row = document.createElement('span');
    row.className = 'ar-sent' + (extraCls ? ' ' + extraCls : '');
    row.dataset.sid = sid;
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'ar-pin';
    pin.title = 'تَحْدِيدُ هَذِهِ الْجُمْلَةِ لِلْحِفْظِ وَالتَّرْدِيدِ';
    pin.textContent = '★';
    const toggleFocus = (e) => {
      e.stopPropagation();
      const idx = saved.focus.indexOf(sid);
      if (idx >= 0) saved.focus.splice(idx, 1);
      else saved.focus.push(sid);
      save();
      syncState();
    };
    pin.onclick = toggleFocus;
    row.append(pin);
    const txtSpan = document.createElement('span');
    txtSpan.className = 'ar-sent-text';
    buildWordRuns(txtSpan, text);
    row.append(txtSpan);
    row.onclick = () => {
      if (mode === 'focus') {
        const idx = saved.focus.indexOf(sid);
        if (idx >= 0) saved.focus.splice(idx, 1);
        else saved.focus.push(sid);
        save();
        syncState();
      } else if (!rulerBar.hidden) {
        rulerIdx = sentEls.indexOf(row);
        syncState();
      }
    };
    sentEls.push(row);
    return row;
  };

  if (cfg.mode === 'poem') {
    const list = document.createElement('div');
    list.className = 'ar-poem-list';
    (cfg.items || []).forEach((item, idx) => {
      const [sadr, ajuz] = Array.isArray(item) ? item : [item.sadr, item.ajuz];
      const sid = 's' + (sentCounter++);
      const row = document.createElement('div');
      row.className = 'ar-poem-row ar-sent';
      row.dataset.sid = sid;
      const numEl = document.createElement('span');
      numEl.className = 'ar-verse-num';
      numEl.textContent = String(idx + 1);
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'ar-pin';
      pin.title = 'تَحْدِيدُ الْبَيْتِ لِلْحِفْظِ';
      pin.textContent = '★';
      pin.onclick = (e) => {
        e.stopPropagation();
        const k = saved.focus.indexOf(sid);
        if (k >= 0) saved.focus.splice(k, 1); else saved.focus.push(sid);
        save(); syncState();
      };
      const c1 = document.createElement('div');
      c1.className = 'ar-hemistich';
      buildWordRuns(c1, sadr);
      const sep = document.createElement('span');
      sep.className = 'ar-poem-sep';
      sep.textContent = '۞';
      const c2 = document.createElement('div');
      c2.className = 'ar-hemistich';
      buildWordRuns(c2, ajuz);
      row.append(pin, numEl, c1, sep, c2);
      row.onclick = () => {
        if (mode === 'focus') {
          const k = saved.focus.indexOf(sid);
          if (k >= 0) saved.focus.splice(k, 1); else saved.focus.push(sid);
          save(); syncState();
        } else if (!rulerBar.hidden) {
          rulerIdx = sentEls.indexOf(row);
          syncState();
        }
      };
      sentEls.push(row);
      list.append(row);
    });
    body.append(list);
  } else if (cfg.mode === 'play') {
    (cfg.items || []).forEach((blk) => {
      const box = document.createElement('div');
      box.className = 'ar-play-block';
      if (blk.stage) {
        const st = document.createElement('p');
        st.className = 'ar-stage-dir';
        buildWordRuns(st, blk.stage);
        box.append(st);
      }
      if (blk.speaker) {
        const spk = document.createElement('span');
        spk.className = 'ar-speaker-tag';
        spk.textContent = blk.speaker + ': ';
        box.append(spk);
      }
      if (blk.text) {
        splitSentences(blk.text).forEach((s) => {
          box.append(makeSentenceEl(s), document.createTextNode(' '));
        });
      }
      if (blk.couplets) {
        blk.couplets.forEach(([a, b]) => {
          const p = document.createElement('div');
          p.className = 'ar-play-couplet';
          p.append(makeSentenceEl(a + '  ۞  ' + b));
          box.append(p);
        });
      }
      body.append(box);
    });
  } else {
    const cls = cfg.mode === 'quran' ? 'ar-para ar-quran' : 'ar-para';
    (cfg.items || []).forEach((item) => {
      const p = document.createElement('p');
      p.className = cls;
      if (typeof item === 'object' && item.speaker) {
        const spk = document.createElement('span');
        spk.className = 'ar-speaker-tag';
        spk.textContent = item.speaker + ': ';
        p.append(spk);
        splitSentences(item.text).forEach((s) => p.append(makeSentenceEl(s), document.createTextNode(' ')));
      } else {
        const txt = typeof item === 'string' ? item : item.text;
        splitSentences(txt).forEach((s) => p.append(makeSentenceEl(s), document.createTextNode(' ')));
      }
      body.append(p);
    });
  }

  if (cfg.author) {
    const auth = document.createElement('p');
    auth.className = 'ar-author-note';
    auth.textContent = cfg.author;
    body.append(auth);
  }

  // Footer with compact previous + next navigation
  const footer = document.createElement('div');
  footer.className = 'ar-reader-footer';
  const waitHint = document.createElement('span');
  waitHint.className = 'ar-wait-hint';
  waitHint.textContent = 'اِنْقُرْ ★ لِتَحْدِيدِ جُمَلِ الْحِفْظِ، ثُمَّ انْقُرْ أَيَّ كَلِمَةٍ فِيهَا لِإِخْفَائِهَا لِلِاخْتِبَارِ';
  const navGroup = document.createElement('div');
  navGroup.className = 'ar-nav-group';
  const btnPrev = document.createElement('button');
  btnPrev.type = 'button';
  btnPrev.className = 'ar-tool-btn ar-nav-btn ar-prev-btn';
  btnPrev.textContent = 'الصَّفْحَةُ السَّابِقَةُ →';
  if (typeof P !== 'object' || P.i <= 0) btnPrev.disabled = true;
  btnPrev.onclick = () => {
    AR_AUDIO.stopAll();
    if (typeof seek === 'function' && typeof P === 'object' && P.i > 0) seek(P.i - 1, true);
  };
  const btnNext = document.createElement('button');
  btnNext.type = 'button';
  btnNext.className = 'btn go ar-nav-btn ar-next-btn';
  btnNext.append(document.createTextNode(cfg.nextLabel || 'الِانْتِقَالُ إِلَى مَعَانِي الْكَلِمَاتِ ←'), document.createTextNode(' '), kbd('Enter'));
  const finishBeat = () => {
    if (!c.isConnected) return;
    AR_AUDIO.stopAll();
    done();
  };
  btnNext.onclick = finishBeat;
  navGroup.append(btnPrev, btnNext);
  footer.append(waitHint, navGroup);

  shell.append(hdr, toolbar, swatchBar, focusBar, rulerBar, body, footer);

  const shuffleArr = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const hideRandomWords = () => {
    const focusedRows = sentEls.filter(el => saved.focus.includes(el.dataset.sid));
    if (!focusedRows.length) return;
    focusedRows.forEach((row, rIdx) => {
      const words = Array.from(row.querySelectorAll('[data-ar-word="1"]'));
      const n = words.length;
      if (!n) return;
      const quota = Math.max(1, Math.ceil(n / 4));
      const b1 = Math.floor(n / 3);
      const b2 = Math.ceil((2 * n) / 3);
      const bands = [
        shuffleArr(words.slice(0, b1).filter(w => !w.classList.contains('is-cloze'))),
        shuffleArr(words.slice(b1, b2).filter(w => !w.classList.contains('is-cloze'))),
        shuffleArr(words.slice(b2).filter(w => !w.classList.contains('is-cloze')))
      ];
      // Rotate starting band per line & step so initial, middle, and final words are all sampled evenly
      const order = shuffleArr([0, 1, 2]);
      let picked = 0;
      let pass = 0;
      while (picked < quota && pass < n) {
        let progressed = false;
        for (const bi of order) {
          if (picked >= quota) break;
          const b = bands[(bi + rIdx) % 3];
          if (b.length) {
            b.pop().classList.add('is-cloze');
            picked++;
            progressed = true;
          }
        }
        if (!progressed) break;
        pass++;
      }
    });
    clozeOn = true;
    if (mode !== 'read') mode = 'read';
    syncState();
  };

  const syncState = () => {
    btnHl.classList.toggle('on', mode === 'hl');
    swatchBar.hidden = mode !== 'hl';

    btnFocus.classList.toggle('on', mode === 'focus');
    const hasFocus = saved.focus.length > 0;
    focusBar.hidden = !hasFocus;
    if (!hasFocus) focusBar.classList.remove('is-open');
    btnFocusTools.hidden = !hasFocus;
    btnFocusTools.classList.toggle('on', focusBar.classList.contains('is-open'));
    const hiddenCount = body.querySelectorAll('.ar-w.is-cloze').length;
    focusHint.textContent = `الْمُحَدَّدُ: ${saved.focus.length} · الْمَخْفِيُّ: ${hiddenCount}`;
    btnIsolate.hidden = !hasFocus;
    btnCloze.hidden = !hasFocus;
    btnRandCloze.hidden = !hasFocus;
    btnRevealCloze.hidden = !hasFocus || hiddenCount === 0;
    btnRep.hidden = !hasFocus;
    btnClearFocus.hidden = !hasFocus;
    btnIsolate.classList.toggle('on', isolateFocus && hasFocus);
    btnCloze.classList.toggle('on', clozeOn && hasFocus);
    btnRep.textContent = `تَرْدِيدٌ (+١): ${saved.reps || 0}`;

    body.classList.toggle('is-isolating', isolateFocus && hasFocus);
    body.classList.toggle('is-ruling', !rulerBar.hidden && rulerIdx >= 0);

    sentEls.forEach((el, idx) => {
      const isF = saved.focus.includes(el.dataset.sid);
      el.classList.toggle('is-focused', isF);
      el.classList.toggle('is-ruled', !rulerBar.hidden && idx === rulerIdx);
      if (!isF) el.querySelectorAll('.ar-w.is-cloze').forEach(w => w.classList.remove('is-cloze'));
    });

    if (!rulerBar.hidden && sentEls[rulerIdx]) {
      rulerStatus.textContent = `السَّطْرُ ${rulerIdx + 1} مِنْ ${sentEls.length}`;
      sentEls[rulerIdx].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    c.dataset.mode = mode;
    syncAudioBtn();
  };

  btnHl.onclick = () => { mode = mode === 'hl' ? 'read' : 'hl'; if (mode === 'hl') clozeOn = false; syncState(); };
  btnFocus.onclick = () => { mode = mode === 'focus' ? 'read' : 'focus'; syncState(); };
  btnFocusTools.onclick = () => { focusBar.classList.toggle('is-open'); syncState(); };
  btnRuler.onclick = () => {
    const show = rulerBar.hidden;
    rulerBar.hidden = !show;
    btnRuler.classList.toggle('on', show);
    if (show && rulerIdx < 0) rulerIdx = 0;
    syncState();
  };
  btnPrevLine.onclick = () => { if (sentEls.length) { rulerIdx = (rulerIdx - 1 + sentEls.length) % sentEls.length; syncState(); } };
  btnNextLine.onclick = () => { if (sentEls.length) { rulerIdx = (rulerIdx + 1) % sentEls.length; syncState(); } };
  btnLarger.onclick = () => { fontPx = Math.min(44, fontPx + 3); saved.fs = fontPx; save(); body.style.setProperty('--ar-fs', fontPx + 'px'); };
  btnSmaller.onclick = () => { fontPx = Math.max(20, fontPx - 3); saved.fs = fontPx; save(); body.style.setProperty('--ar-fs', fontPx + 'px'); };
  btnIsolate.onclick = () => { isolateFocus = !isolateFocus; syncState(); };
  btnCloze.onclick = () => {
    clozeOn = !clozeOn;
    if (clozeOn && mode !== 'read') mode = 'read';
    syncState();
  };
  btnRandCloze.onclick = hideRandomWords;
  btnRevealCloze.onclick = () => {
    body.querySelectorAll('.ar-w.is-cloze').forEach(w => w.classList.remove('is-cloze'));
    syncState();
  };
  btnRep.onclick = () => { saved.reps = (saved.reps || 0) + 1; save(); syncState(); };
  btnClearFocus.onclick = () => {
    saved.focus = [];
    saved.reps = 0;
    isolateFocus = false;
    clozeOn = false;
    body.querySelectorAll('.ar-w.is-cloze').forEach(w => w.classList.remove('is-cloze'));
    save();
    syncState();
  };

  P.keys = e => {
    if (e.key === 'Enter') { finishBeat(); return true; }
    if (!rulerBar.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      rulerIdx = e.key === 'ArrowDown'
        ? Math.min(sentEls.length - 1, rulerIdx + 1)
        : Math.max(0, rulerIdx - 1);
      syncState();
      return true;
    }
    return false;
  };
  const playPoll = setInterval(() => { if (!c.isConnected) clearInterval(playPoll); else syncAudioBtn(); }, 350);
  P.cleanup.push(() => {
    clearInterval(playPoll);
    AR_AUDIO.stopAll({ keepEngine: true });
  });
  syncState();
}

/* Unified Quiz Progress & Memory Mastery HUD + Single-Channel Quiz Audio + Auto-Advance + Retake Controls */
(function installArabicLearningHUD() {
  if (typeof document === 'undefined' || window.__arHudInstalled) return;
  window.__arHudInstalled = true;
  let autoTimer = null;
  let autoEnabled = true;
  try { autoEnabled = localStorage.getItem('ar_auto_next') !== '0'; } catch { }

  const clearAuto = () => {
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
  };

  const getScoreTotals = () => {
    if (typeof SCORE !== 'object' || !SCORE) return { r: 0, t: 0, pct: 0 };
    let r = 0, t = 0;
    for (const v of Object.values(SCORE)) {
      if (v && typeof v.total === 'number') { r += v.right || 0; t += v.total; }
    }
    return { r, t, pct: t ? Math.round((r * 100) / t) : 0 };
  };

  const getQuizAudioEntry = (kickerText) => {
    if (typeof QUIZ_AUDIO !== 'object' || !QUIZ_AUDIO) return null;
    const beatId = (typeof BEATS !== 'undefined' && typeof P === 'object' && BEATS[P.i]) ? BEATS[P.i].id : '';
    const m = (kickerText || '').match(/(\d+)\s+(?:من|مِنْ)\s+(\d+)/);
    const qNum = m ? Number(m[1]) : 1;
    const entry = QUIZ_AUDIO[`${beatId}#${qNum}`];
    if (!entry) return null;
    const lang = (typeof CHAPTER !== 'undefined' && CHAPTER.language) || 'ar';
    return {
      askSrc: entry.ask ? `audio/${lang}/quiz/${entry.ask}` : null,
      expSrc: entry.exp ? `audio/${lang}/quiz/${entry.exp}` : null,
    };
  };

  const attachQuizAudio = (cardEl, head, fb, onGradeUpdate) => {
    if (!head || head.dataset.arQuizAudioBound) return;
    head.dataset.arQuizAudioBound = '1';
    const kickerEl = head.querySelector('.kicker');
    const promptEl = head.querySelector('.prompt');
    const qAudio = getQuizAudioEntry(kickerEl?.textContent || '');
    let askBtn = null;

    if (qAudio?.askSrc && promptEl && !promptEl.querySelector('.ar-q-audio-btn')) {
      askBtn = document.createElement('button');
      askBtn.type = 'button';
      askBtn.className = 'ar-q-audio-btn';
      askBtn.title = 'إِعَادَةُ سَمَاعِ السُّؤَالِ';
      askBtn.setAttribute('aria-label', 'إِعَادَةُ سَمَاعِ السُّؤَالِ');
      askBtn.textContent = '🔊';
      const syncBtn = (on) => {
        if (!askBtn) return;
        askBtn.classList.toggle('on', !!on);
        askBtn.setAttribute('aria-pressed', String(!!on));
      };
      askBtn.onclick = (e) => {
        e.stopPropagation();
        if (askBtn.classList.contains('on')) {
          AR_AUDIO.stopAll();
          syncBtn(false);
        } else {
          AR_AUDIO.play(qAudio.askSrc, { onState: syncBtn, onEnded: () => syncBtn(false) });
        }
      };
      promptEl.append(askBtn);
      // Auto-read question immediately once mounted (stops intro/beat prompt cleanly)
      if (!(typeof seeking === 'boolean' && seeking)) {
        AR_AUDIO.play(qAudio.askSrc, { onState: syncBtn, onEnded: () => syncBtn(false) });
      }
    }

    // Stop question voice immediately if user interacts with options/buttons
    const stopOnAction = (e) => {
      if (e.target.closest('.ar-q-audio-btn')) return;
      if (e.target.closest('.opt, .acts .btn')) {
        clearAuto();
        AR_AUDIO.stopAll();
      }
    };
    cardEl.addEventListener('click', stopOnAction, true);

    if (fb) {
      const fbObs = new MutationObserver(() => {
        if (!cardEl.isConnected || !fb.isConnected) { fbObs.disconnect(); clearAuto(); return; }
        onGradeUpdate?.();
        const isOk = fb.classList.contains('ok');
        const isNo = fb.classList.contains('no');
        const hasReveal = !isOk && !isNo && fb.textContent.trim().length > 0;
        if (isNo) {
          AR_AUDIO.stopAll();
          return;
        }
        if ((isOk || hasReveal) && !fb.dataset.arHandled) {
          fb.dataset.arHandled = '1';
          const scheduleAuto = (delayMs) => {
            if (!isOk || !autoEnabled) return;
            clearAuto();
            autoTimer = setTimeout(() => {
              if (!cardEl.isConnected || !autoEnabled) return;
              AR_AUDIO.stopAll();
              const nextBtn = cardEl.querySelector('.acts .btn.go:not([hidden])');
              if (nextBtn) nextBtn.click();
            }, delayMs);
          };
          if (isOk && autoEnabled && !fb.querySelector('.pm-auto-note')) {
            const note = document.createElement('span');
            note.className = 'pm-auto-note';
            note.textContent = 'ثَبَتَتِ الْمَعْلُومَةُ — الِانْتِقَالُ التِّلْقَائِيُّ بَعْدَ قَلِيلٍ...';
            fb.appendChild(note);
          }
          if (qAudio?.expSrc) {
            AR_AUDIO.play(qAudio.expSrc, {
              onEnded: () => { if (isOk && autoEnabled) scheduleAuto(350); },
            });
            // Safety fallback if autoplay was blocked or clip fails to emit onended
            setTimeout(() => {
              if (cardEl.isConnected && isOk && autoEnabled && !AR_AUDIO.current) scheduleAuto(900);
            }, 450);
          } else {
            scheduleAuto(1700);
          }
        }
      });
      fbObs.observe(fb, { childList: true, attributes: true, attributeFilter: ['class'] });
    }
  };

  const getQuestionId = (kickerText) => {
    const beat = (typeof BEATS !== 'undefined' && Array.isArray(BEATS) && typeof P === 'object' && P) ? BEATS[P.i] : null;
    const m = (kickerText || '').match(/(\d+)\s+(?:من|مِنْ)\s+(\d+)/);
    const qNum = m ? Number(m[1]) : 1;
    const askSrc = typeof beat?.ask === 'function' ? beat.ask.toString() : '';
    const ids = [];
    const idRe = /(?:^|[{,\s])id\s*:\s*(['"])([^'"]+)\1/g;
    let mm;
    while ((mm = idRe.exec(askSrc))) ids.push(mm[2]);
    return ids[qNum - 1] || `ch${(typeof CHAPTER === 'object' && CHAPTER) ? CHAPTER.number : 0}:${beat?.id || ''}:${qNum}`;
  };

  const deterministicPerm = (len, seedStr) => {
    let h = 2166136261 >>> 0;
    const s = String(seedStr || '0');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    const nextRand = () => {
      h = (h + 0x6D2B79F5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const perm = Array.from({ length: len }, (_, i) => i);
    for (let i = len - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      [perm[i], perm[j]] = [perm[j], perm[i]];
    }
    return perm;
  };

  const shuffleChoiceOptions = (cardEl, qId) => {
    const optsRow = cardEl.querySelector('.body > .opts');
    if (!optsRow || optsRow.dataset.arShuffled) return;
    const btns = Array.from(optsRow.querySelectorAll(':scope > button.opt'));
    if (btns.length < 2) return;
    optsRow.dataset.arShuffled = '1';
    const perm = deterministicPerm(btns.length, qId);
    perm.forEach((origIdx, newIdx) => {
      const btn = btns[origIdx];
      const k = btn.querySelector('kbd');
      if (k) k.textContent = String(newIdx + 1);
      optsRow.appendChild(btn);
    });
    if (typeof P === 'object' && P && typeof P.keys === 'function' && !P.keys.__arShuffledChoice) {
      const origKeys = P.keys;
      const wrappedKeys = (e) => {
        if (e.key >= '1' && e.key <= '9') {
          const idx = +e.key - 1;
          const curBtns = Array.from(optsRow.querySelectorAll(':scope > button.opt'));
          const b = curBtns[idx];
          if (!b || b.disabled) return false;
          b.click();
          return true;
        }
        return origKeys(e);
      };
      wrappedKeys.__arShuffledChoice = true;
      P.keys = wrappedKeys;
    }
  };

  const shufflePickElsTargets = (cardEl, qId) => {
    if (!cardEl.classList.contains('band') || typeof S !== 'object' || !S || !S.q) return;
    const qlayer = S.q;
    if (qlayer.dataset.arShuffled) return;
    const chNum = (typeof CHAPTER === 'object' && CHAPTER) ? String(CHAPTER.number).padStart(2, '0') : '';
    const boxes = S[`ch${chNum}Boxes`];
    const targets = Array.from(qlayer.querySelectorAll(':scope > g.hit'));
    if (!Array.isArray(boxes) || boxes.length < 2 || boxes.length !== targets.length) return;
    qlayer.dataset.arShuffled = '1';
    const origBoxes = boxes.map(b => (b._arOrigBox ??= b.box.slice()));
    const perm = deterministicPerm(boxes.length, qId);
    boxes.forEach((it, origIdx) => {
      const newSlot = perm.indexOf(origIdx);
      const targetSlot = origBoxes[newSlot];
      const dx = targetSlot[0] - origBoxes[origIdx][0];
      const dy = targetSlot[1] - origBoxes[origIdx][1];
      if (typeof put === 'function') put(it.el, { x: dx, y: dy });
      const ring = targets[origIdx].querySelector('rect.ring');
      if (ring) {
        ring.setAttribute('x', String(targetSlot[0]));
        ring.setAttribute('y', String(targetSlot[1]));
        ring.setAttribute('width', String(targetSlot[2]));
        ring.setAttribute('height', String(targetSlot[3]));
      }
    });
    perm.forEach(origIdx => qlayer.appendChild(targets[origIdx]));
    const visualOrder = targets
      .map((g, origIdx) => ({ g, x: origBoxes[perm.indexOf(origIdx)][0] }))
      .sort((a, b) => a.x - b.x)
      .map(item => item.g);
    if (typeof P === 'object' && P && typeof P.keys === 'function' && !P.keys.__arShuffledPick) {
      const origKeys = P.keys;
      let cur = -1;
      const wrappedKeys = (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d && visualOrder.length) {
          const isResolved = !!cardEl.querySelector('.acts .btn.go:not([hidden])');
          if (isResolved) return false;
          const on = visualOrder.indexOf(document.activeElement);
          if (on >= 0) cur = on;
          cur = cur < 0 ? (d > 0 ? 0 : visualOrder.length - 1) : (cur + d + visualOrder.length) % visualOrder.length;
          visualOrder[cur].focus();
          return true;
        }
        return origKeys(e);
      };
      wrappedKeys.__arShuffledPick = true;
      P.keys = wrappedKeys;
    }
  };

  const enhanceQuiz = (cardEl) => {
    const head = cardEl.querySelector('.head');
    const fb = cardEl.querySelector('.fb');
    if (!head) return;
    const kicker = head.querySelector('.kicker')?.textContent || '';
    const qId = getQuestionId(kicker);
    shuffleChoiceOptions(cardEl, qId);
    shufflePickElsTargets(cardEl, qId);
    if (!cardEl.classList.contains('screen')) {
      attachQuizAudio(cardEl, head, fb);
      return;
    }
    if (head.querySelector('.pm-hud')) return;
    clearAuto();

    const m = kicker.match(/(\d+)\s+(?:من|مِنْ)\s+(\d+)/);
    const curK = m ? Number(m[1]) : 1;
    const totalN = m ? Number(m[2]) : 1;
    const pctDone = Math.round((curK * 100) / Math.max(1, totalN));
    const st = getScoreTotals();

    const hud = document.createElement('div');
    hud.className = 'pm-hud';

    const prog = document.createElement('div');
    prog.className = 'pm-prog-wrap';
    const stat = document.createElement('span');
    stat.className = 'pm-stat';
    stat.textContent = st.t ? `تَقَدُّمُكَ: ${curK}/${totalN} · إِتْقَانُ الذَّاكِرَةِ: ${st.pct}%` : `تَقَدُّمُ الْاِخْتِبَارِ: ${curK} مِنْ ${totalN}`;
    const track = document.createElement('div');
    track.className = 'pm-track';
    const fill = document.createElement('div');
    fill.className = 'pm-fill';
    fill.style.width = `${pctDone}%`;
    track.appendChild(fill);
    prog.append(stat, track);

    const tools = document.createElement('div');
    tools.className = 'pm-tools';

    const btnReview = document.createElement('button');
    btnReview.type = 'button';
    btnReview.className = 'pm-pill';
    btnReview.textContent = 'مُرَاجَعَةُ الشَّرْحِ';
    btnReview.onclick = () => {
      clearAuto();
      AR_AUDIO.stopAll();
      if (typeof seek === 'function') seek(Math.min(1, (BEATS?.length || 2) - 1), true);
    };

    const btnAuto = document.createElement('button');
    btnAuto.type = 'button';
    btnAuto.className = 'pm-pill' + (autoEnabled ? ' on' : '');
    btnAuto.textContent = autoEnabled ? 'انْتِقَالٌ تِلْقَائِيٌّ ✓' : 'انْتِقَالٌ يَدَوِيٌّ';
    btnAuto.onclick = () => {
      autoEnabled = !autoEnabled;
      try { localStorage.setItem('ar_auto_next', autoEnabled ? '1' : '0'); } catch { }
      btnAuto.classList.toggle('on', autoEnabled);
      btnAuto.textContent = autoEnabled ? 'انْتِقَالٌ تِلْقَائِيٌّ ✓' : 'انْتِقَالٌ يَدَوِيٌّ';
      if (!autoEnabled) clearAuto();
    };

    tools.append(btnReview, btnAuto);
    hud.append(prog, tools);
    head.prepend(hud);

    attachQuizAudio(cardEl, head, fb, () => {
      const stNow = getScoreTotals();
      stat.textContent = stNow.t ? `تَقَدُّمُكَ: ${curK}/${totalN} · إِتْقَانُ الذَّاكِرَةِ: ${stNow.pct}%` : `تَقَدُّمُ الْاِخْتِبَارِ: ${curK} مِنْ ${totalN}`;
    });
  };

  const enhanceFinish = (finEl) => {
    clearAuto();
    AR_AUDIO.stopAll({ keepEngine: true });
    const wrap = finEl.querySelector('.finwrap');
    if (!wrap || wrap.querySelector('.pm-mastery')) return;
    const st = getScoreTotals();
    const acts = wrap.querySelector('.acts');

    const box = document.createElement('div');
    box.className = 'pm-mastery';
    const level = !st.t ? 'مُتَابَعَةٌ طَيِّبَةٌ!'
      : st.pct >= 90 ? 'مُسْتَوًى مُتَفَوِّقٌ! ذَاكِرَةٌ قَوِيَّةٌ وَإِتْقَانٌ رَائِعٌ!'
        : st.pct >= 70 ? 'مُسْتَوًى جَيِّدٌ جِدّاً! أَعِدِ الِاخْتِبَارَاتِ لِتَصِلَ إِلَى 100%!'
          : 'بِدَايَةٌ طَيِّبَةٌ! أَعِدْ شَرْحَ الدَّرْسِ وَالِاخْتِبَارَاتِ لِتَقْوِيَةِ ذَاكِرَتِكَ!';
    box.innerHTML =
      `<div class="pm-mastery-top"><span>مُسْتَوَى الْفَهْمِ وَالْإِتْقَانِ الْكُلِّيُّ</span><span>${st.t ? `${st.pct}% (${st.r} مِنْ ${st.t})` : '0%'}</span></div>` +
      `<div class="pm-mastery-bar"><div class="pm-mastery-fill" style="width:${st.pct}%"></div></div>` +
      `<p class="pm-mastery-msg">${level}</p>`;

    if (acts) {
      wrap.insertBefore(box, acts);
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'btn quiet';
      retryBtn.textContent = 'أَعِدِ الِاخْتِبَارَاتِ لِتَقْوِيَةِ الذَّاكِرَةِ';
      retryBtn.onclick = () => {
        clearAuto();
        AR_AUDIO.stopAll();
        if (typeof SCORE === 'object' && SCORE) {
          for (const k of Object.keys(SCORE)) delete SCORE[k];
        }
        const qIdx = Array.isArray(BEATS) ? BEATS.findIndex(b => b.ask && b.id !== 'finish') : -1;
        if (typeof seek === 'function') seek(qIdx >= 0 ? qIdx : 0, true);
      };
      acts.appendChild(retryBtn);
    }
  };

  const watchUi = () => {
    const ui = document.getElementById('ui');
    if (!ui) return;
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || typeof t.closest !== 'function') return;
      if (t.closest('#bPrev, #bRestart, .seg, #stage .hit, .card.quiz .acts .btn')) {
        clearAuto();
        AR_AUDIO.stopAll();
      } else if (t.closest('#bPlay')) {
        clearAuto();
        AR_AUDIO.stopAll({ keepEngine: true });
      }
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && document.querySelector('.card.quiz')) {
        clearAuto();
        AR_AUDIO.stopAll();
      }
    }, true);
    const scan = () => {
      ui.querySelectorAll('.card.quiz').forEach(enhanceQuiz);
      ui.querySelectorAll('.card.fin').forEach(enhanceFinish);
    };
    const obs = new MutationObserver(scan);
    obs.observe(ui, { childList: true, subtree: true });
    scan();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', watchUi, { once: true });
  } else {
    setTimeout(watchUi, 0);
  }
})();
