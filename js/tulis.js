'use strict';
// =========================================================================
// 9. LETTER STROKES, TRACER & FREEHAND VALIDATOR (FOR TULIS SUKU KATA)
// =========================================================================
function arcPts(cx, cy, rx, ry, startDeg, endDeg, steps = 16) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const rad = ((startDeg + (endDeg - startDeg) * (i / steps)) * Math.PI) / 180;
    pts.push([+(cx + rx * Math.cos(rad)).toFixed(1), +(cy + ry * Math.sin(rad)).toFixed(1)]);
  }
  return pts;
}

const STROKES = {
  A: [[[50,18],[24,82]], [[50,18],[76,82]], [[33,60],[67,60]]],
  B: [[[28,18],[28,82]], [[28,18],[52,18],...arcPts(52,34,18,16,-90,90,12),[28,50]], [[28,50],[54,50],...arcPts(54,66,20,16,-90,90,12),[28,82]]],
  C: [arcPts(54,50,26,32,-42,-318,20)],
  D: [[[28,18],[28,82]], [[28,18],[46,18],...arcPts(46,50,28,32,-90,90,16),[28,82]]],
  E: [[[30,18],[30,82]], [[30,18],[72,18]], [[30,50],[64,50]], [[30,82],[72,82]]],
  F: [[[30,18],[30,82]], [[30,18],[72,18]], [[30,50],[64,50]]],
  G: [[...arcPts(52,50,26,32,-42,-360,22), [52,50]]],
  H: [[[28,18],[28,82]], [[72,18],[72,82]], [[28,50],[72,50]]],
  I: [[[50,18],[50,82]], [[34,18],[66,18]], [[34,82],[66,82]]],
  J: [[[62,18],[62,64],...arcPts(45,64,17,18,0,175,12)], [[38,18],[74,18]]],
  K: [[[30,18],[30,82]], [[72,18],[30,54]], [[44,44],[74,82]]],
  L: [[[30,18],[30,82],[72,82]]],
  M: [[[22,18],[22,82]], [[22,18],[50,58],[78,18]], [[78,18],[78,82]]],
  N: [[[26,18],[26,82]], [[26,18],[74,82]], [[74,18],[74,82]]],
  O: [arcPts(50,50,26,32,-90,-450,24)],
  P: [[[30,18],[30,82]], [[30,18],[52,18],...arcPts(52,36,20,18,-90,90,12),[30,54]]],
  Q: [arcPts(50,48,26,30,-90,-450,24), [[56,64],[78,84]]],
  R: [[[30,18],[30,82]], [[30,18],[52,18],...arcPts(52,35,20,17,-90,90,12),[30,52]], [[46,52],[74,82]]],
  S: [[...arcPts(50,34,21,16,-25,-270,14), ...arcPts(50,66,21,16,-90,165,14)]],
  T: [[[22,18],[78,18]], [[50,18],[50,82]]],
  U: [[[26,18],[26,58],...arcPts(50,58,24,24,180,0,14),[74,18]]],
  V: [[[24,18],[50,82],[76,18]]],
  W: [[[18,18],[32,82],[50,44],[68,82],[82,18]]],
  X: [[[24,18],[76,82]], [[76,18],[24,82]]],
  Y: [[[24,18],[50,50]], [[76,18],[50,50],[50,82]]],
  Z: [[[24,18],[76,18],[24,82],[76,82]]],

  a: [arcPts(48,62,20,20,-20,-340,18), [[68,42],[68,82]]],
  b: [[[32,18],[32,82]], arcPts(52,62,20,20,180,540,20)],
  c: [arcPts(54,62,21,20,-40,-320,16)],
  d: [arcPts(48,62,20,20,-20,-340,18), [[68,18],[68,82]]],
  e: [[[30,62],[70,62],...arcPts(50,62,20,20,0,-320,18)]],
  f: [[...arcPts(58,30,14,12,-20,-180,10),[44,82]], [[30,48],[62,48]]],
  g: [arcPts(48,54,19,18,-20,-340,18), [[67,36],[67,74],...arcPts(49,74,18,14,0,165,12)]],
  h: [[[30,18],[30,82]], [...arcPts(50,56,20,14,180,360,12),[70,82]]],
  i: [[[50,42],[50,82]], [[48,25],[52,25]]],
  j: [[[54,42],[54,74],...arcPts(40,74,14,13,0,165,10)], [[52,25],[56,25]]],
  k: [[[32,18],[32,82]], [[68,42],[32,62]], [[45,55],[70,82]]],
  l: [[[50,18],[50,82]]],
  m: [[[20,42],[20,82]], [...arcPts(35,54,15,12,180,360,10),[50,82]], [...arcPts(65,54,15,12,180,360,10),[80,82]]],
  n: [[[30,42],[30,82]], [...arcPts(50,56,20,14,180,360,12),[70,82]]],
  o: [arcPts(50,62,21,20,-90,-450,20)],
  p: [[[32,40],[32,90]], arcPts(52,58,20,18,180,540,20)],
  q: [arcPts(48,58,20,18,-20,-340,18), [[68,40],[68,90]]],
  r: [[[36,42],[36,82]], arcPts(54,56,18,14,180,325,10)],
  s: [[...arcPts(50,51,17,11,-25,-270,12), ...arcPts(50,72,17,11,-90,165,12)]],
  t: [[[48,22],[48,74],...arcPts(58,74,10,8,180,30,8)], [[34,44],[64,44]]],
  u: [[[30,42],[30,66],...arcPts(50,66,20,16,180,0,12),[70,42]], [[70,42],[70,82]]],
  v: [[[28,42],[50,82],[72,42]]],
  w: [[[20,42],[34,82],[50,52],[66,82],[80,42]]],
  x: [[[30,42],[70,82]], [[70,42],[30,82]]],
  y: [[[30,42],[50,70]], [[70,42],[40,90]]],
  z: [[[30,42],[70,42],[30,82],[70,82]]]
};

function sampleStrokeCheckpoints(poly) {
  const cps = [];
  for (let i = 0; i < poly.length - 1; i++) {
    const [x1, y1] = poly[i], [x2, y2] = poly[i + 1];
    const steps = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 3.8));
    for (let s = 0; s <= steps; s++) {
      if (i > 0 && s === 0) continue;
      const t = s / steps;
      cps.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t, hit: false });
    }
  }
  if (!cps.length && poly.length) cps.push({ x: poly[0][0], y: poly[0][1], hit: false });
  return cps;
}

function createSequentialTracer(canvas, opts) {
  const ctx = canvas.getContext('2d');
  let charKey = 'K', strokes = STROKES.K, activeStrokeIdx = 0;
  let strokeCheckpoints = strokes.map(sampleStrokeCheckpoints);
  let completedUserStrokes = [], activeDraftStrokes = [], currentStrokePts = [];
  let isDrawing = false, isComplete = false, brushColor = opts.defaultColor || '#6FA3C7';
  let showGuide = true, ghostHintActive = false, ghostHintTimer = null, demoAnimId = null, lastSparkle = 0;

  function cancelDemo() { if (demoAnimId) { cancelAnimationFrame(demoAnimId); demoAnimId = null; } }
  function setChar(ch) {
    cancelDemo(); clearTimeout(ghostHintTimer); ghostHintActive = false;
    charKey = ch; strokes = STROKES[ch] || STROKES.K; activeStrokeIdx = 0;
    strokeCheckpoints = strokes.map(sampleStrokeCheckpoints);
    completedUserStrokes = []; activeDraftStrokes = []; currentStrokePts = [];
    isDrawing = false; isComplete = false; notifyProgress(); draw();
  }
  function setColor(hex, shouldRedraw = true) { brushColor = hex; if (shouldRedraw) draw(); }
  function setShowGuide(flag) { showGuide = flag; draw(); }
  function clear() { setChar(charKey); }
  function getUserStrokes() { return completedUserStrokes.slice(); }
  function flashGhostHint(ms = 2200) {
    ghostHintActive = true; draw(); clearTimeout(ghostHintTimer);
    ghostHintTimer = setTimeout(() => { ghostHintActive = false; draw(); }, ms);
  }
  function notifyProgress() {
    if (opts.onProgress) opts.onProgress({ activeStroke: activeStrokeIdx + 1, totalStrokes: strokes.length, isComplete });
  }
  function resize() { if (ensureCanvasSize(canvas, ctx)) draw(); }

  function drawArrow(x1, y1, x2, y2, size, color) {
    ctx.save(); ctx.translate(x2, y2); ctx.rotate(Math.atan2(y2 - y1, x2 - x1));
    ctx.beginPath(); ctx.moveTo(-size, -size * 0.65); ctx.lineTo(0, 0); ctx.lineTo(-size, size * 0.65);
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(2, size * 0.35); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  }
  function drawStar(cx, cy, r, fill, stroke) {
    ctx.save(); ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45, a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      else ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
  }

  function draw(demoDot = null) {
    const dims = ensureCanvasSize(canvas, ctx);
    if (!dims) return;
    const { w, h } = dims, light = isLightMode();
    ctx.fillStyle = light ? '#F8F5EE' : '#1E2430'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = light ? 'rgba(74,92,122,0.14)' : 'rgba(220,228,240,0.13)';
    ctx.lineWidth = 1.5; ctx.setLineDash([6, 6]);
    [0.18, 0.50, 0.82].forEach(ry => { ctx.beginPath(); ctx.moveTo(w * 0.08, h * ry); ctx.lineTo(w * 0.92, h * ry); ctx.stroke(); });
    ctx.setLineDash([]);
    const sx = x => (x / 100) * w, sy = y => (y / 100) * h;

    if (!showGuide && ghostHintActive) {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([7, 7]);
      ctx.lineWidth = Math.max(3, w * 0.02); ctx.strokeStyle = 'rgba(217, 119, 102, 0.58)';
      strokes.forEach(poly => { ctx.beginPath(); ctx.moveTo(sx(poly[0][0]), sy(poly[0][1])); for (let i = 1; i < poly.length; i++) ctx.lineTo(sx(poly[i][0]), sy(poly[i][1])); ctx.stroke(); });
      ctx.restore();
    }
    if (showGuide) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      strokes.forEach((poly, si) => {
        ctx.beginPath(); ctx.moveTo(sx(poly[0][0]), sy(poly[0][1]));
        for (let i = 1; i < poly.length; i++) ctx.lineTo(sx(poly[i][0]), sy(poly[i][1]));
        ctx.lineWidth = w * 0.115;
        ctx.strokeStyle = si === activeStrokeIdx && !isComplete ? 'rgba(111,163,199,0.27)' : 'rgba(74,92,122,0.09)';
        ctx.stroke();
      });
      strokes.forEach((poly, si) => {
        if (si < activeStrokeIdx) return;
        ctx.beginPath(); ctx.moveTo(sx(poly[0][0]), sy(poly[0][1]));
        for (let i = 1; i < poly.length; i++) ctx.lineTo(sx(poly[i][0]), sy(poly[i][1]));
        ctx.lineWidth = Math.max(2, w * 0.011); ctx.setLineDash([7, 7]);
        ctx.strokeStyle = si === activeStrokeIdx && !isComplete ? 'rgba(55,78,108,0.68)' : 'rgba(74,92,122,0.22)';
        ctx.stroke();
      });
      ctx.setLineDash([]);
      if (!isComplete && strokes[activeStrokeIdx]) {
        const cps = strokeCheckpoints[activeStrokeIdx];
        if (cps && cps.length >= 4) {
          [Math.floor(cps.length * 0.35), Math.floor(cps.length * 0.68)].forEach(idx => {
            if (idx > 0 && idx < cps.length) drawArrow(sx(cps[idx - 1].x), sy(cps[idx - 1].y), sx(cps[idx].x), sy(cps[idx].y), Math.max(6, w * 0.025), '#4A5C7A');
          });
        }
      }
    }
    [...completedUserStrokes, ...activeDraftStrokes].forEach(st => {
      if (st.pts.length < 2) return;
      ctx.beginPath(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = w * 0.072; ctx.strokeStyle = st.color;
      ctx.moveTo(sx(st.pts[0].x), sy(st.pts[0].y));
      for (let i = 1; i < st.pts.length; i++) ctx.lineTo(sx(st.pts[i].x), sy(st.pts[i].y));
      ctx.stroke();
    });
    if (currentStrokePts.length >= 2) {
      ctx.beginPath(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = w * 0.072; ctx.strokeStyle = brushColor;
      ctx.moveTo(sx(currentStrokePts[0].x), sy(currentStrokePts[0].y));
      for (let i = 1; i < currentStrokePts.length; i++) ctx.lineTo(sx(currentStrokePts[i].x), sy(currentStrokePts[i].y));
      ctx.stroke();
    }
    if (showGuide && !isComplete && strokes[activeStrokeIdx]) {
      const poly = strokes[activeStrokeIdx], startPt = poly[0], endPt = poly[poly.length - 1];
      const isTinyDot = Math.hypot(endPt[0] - startPt[0], endPt[1] - startPt[1]) < 6 && poly.length <= 2;
      if (!isTinyDot) drawStar(sx(endPt[0]), sy(endPt[1]), Math.max(10, w * 0.036), '#E6C567', '#333B48');
      const rad = Math.max(11, w * 0.042);
      ctx.beginPath(); ctx.arc(sx(startPt[0]), sy(startPt[1]), rad, 0, Math.PI * 2);
      ctx.fillStyle = '#E6C567'; ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#242D3B'; ctx.font = `bold ${Math.round(rad * 1.15)}px system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(activeStrokeIdx + 1), sx(startPt[0]), sy(startPt[1]) + 0.5);
    }
    if (demoDot) {
      ctx.beginPath(); ctx.arc(sx(demoDot[0]), sy(demoDot[1]), w * 0.048, 0, Math.PI * 2);
      ctx.fillStyle = '#E6C567'; ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.stroke();
    }
  }

  function getPt100(e) {
    const r = canvas.getBoundingClientRect();
    return { x: Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)), y: Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)) };
  }
  function evaluateHit(pt) {
    if (!showGuide || isComplete) return;
    const cps = strokeCheckpoints[activeStrokeIdx];
    if (!cps || !cps.length) return;
    const isTinyDot = cps.length <= 3 && Math.hypot(cps[cps.length - 1].x - cps[0].x, cps[cps.length - 1].y - cps[0].y) < 7;
    const hitRadius = isTinyDot ? 14 : 11.5;
    let maxHitIdx = -1;
    for (let i = 0; i < cps.length; i++) if (cps[i].hit) maxHitIdx = i;
    let changed = false;
    for (let i = 0; i <= Math.min(cps.length - 1, maxHitIdx + 7); i++) {
      if (!cps[i].hit && Math.hypot(cps[i].x - pt.x, cps[i].y - pt.y) <= hitRadius) { cps[i].hit = true; changed = true; }
    }
    if (isTinyDot && Math.hypot(cps[0].x - pt.x, cps[0].y - pt.y) <= hitRadius) { cps.forEach(c => c.hit = true); changed = true; }
    if (!changed) return;
    const hitCount = cps.filter(c => c.hit).length;
    const lastPt = cps[cps.length - 1];
    // Pastikan anak menarik garis dari awal sampai menyentuh bintang (tanpa gagal karena kursor terlewat sedikit di ujung)
    const reachedEnd = isTinyDot ? lastPt.hit : (lastPt.hit || Math.hypot(lastPt.x - pt.x, lastPt.y - pt.y) <= hitRadius * 1.1);
    if (hitCount / cps.length >= 0.85 && reachedEnd) {
      completedUserStrokes.push({ color: brushColor, pts: strokes[activeStrokeIdx].map(p => ({ x: p[0], y: p[1] })) });
      activeDraftStrokes = []; currentStrokePts = []; isDrawing = false; activeStrokeIdx += 1;
      if (activeStrokeIdx >= strokes.length) { isComplete = true; notifyProgress(); draw(); if (opts.onComplete) opts.onComplete(charKey); }
      else { sfx.strokeDone(); notifyProgress(); draw(); }
    } else notifyProgress();
  }

  canvas.addEventListener('pointerdown', e => {
    if (isComplete) return;
    cancelDemo(); ensureCanvasSize(canvas, ctx);
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    isDrawing = true; const pt = getPt100(e); currentStrokePts = [pt, pt];
    if (!showGuide) completedUserStrokes.push({ color: brushColor, pts: currentStrokePts });
    else evaluateHit(pt);
    draw();
  });
  canvas.addEventListener('pointermove', e => {
    if (!isDrawing || isComplete) return;
    const pt = getPt100(e); currentStrokePts.push(pt);
    if (showGuide) evaluateHit(pt);
    const now = performance.now();
    if (now - lastSparkle > 130) { sfx.sparkle(); lastSparkle = now; }
    draw();
  });
  function endPointer() {
    if (!isDrawing) return;
    isDrawing = false;
    if (showGuide && !isComplete && currentStrokePts.length >= 2) activeDraftStrokes.push({ color: brushColor, pts: currentStrokePts.slice() });
    currentStrokePts = []; draw();
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  function playDemo() {
    cancelDemo();
    const samples = [];
    (isComplete ? strokes : [strokes[activeStrokeIdx]]).forEach(poly => {
      for (let i = 0; i < poly.length - 1; i++) {
        const [x1, y1] = poly[i], [x2, y2] = poly[i + 1];
        const steps = Math.max(8, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2));
        for (let s = 0; s <= steps; s++) samples.push([x1 + (x2 - x1) * (s / steps), y1 + (y2 - y1) * (s / steps)]);
      }
    });
    let idx = 0;
    (function tick() {
      if (idx >= samples.length) { demoAnimId = null; draw(null); return; }
      draw(samples[idx++]); demoAnimId = requestAnimationFrame(tick);
    })();
  }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => resize()).observe(canvas);
  return { setChar, setColor, setShowGuide, clear, resize, draw, playDemo, cancelDemo, getUserStrokes, flashGhostHint };
}

// Freehand Handwritten Letter Validator
const EXTRA_VARIANTS = {
  I: [[[[50,18],[50,82]]]],
  J: [[[[62,18],[62,64],...arcPts(45,64,17,18,0,175,12)]]],
  t: [[[[50,22],[50,82]], [[32,44],[68,44]]]],
  u: [[[[30,42],[30,66],...arcPts(50,66,20,16,180,0,12),[70,42]]]]
};
const _rc = document.createElement('canvas'); _rc.width = 32; _rc.height = 32;
const _rctx = _rc.getContext('2d', { willReadFrequently: true });
const _tplCache = {};
function dilate32(mask) {
  const out = new Uint8Array(1024);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    if (!mask[y * 32 + x]) continue;
    for (let dy = -2; dy <= 2; dy++) {
      const ny = y + dy; if (ny < 0 || ny >= 32) continue;
      for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx; if (nx < 0 || nx >= 32) continue;
        if (dx * dx + dy * dy <= 5) out[ny * 32 + nx] = 1;
      }
    }
  }
  return out;
}
function rasterPolys(polys) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, totalLen = 0;
  polys.forEach(p => p.forEach((pt, i) => {
    if (pt[0] < minX) minX = pt[0]; if (pt[0] > maxX) maxX = pt[0];
    if (pt[1] < minY) minY = pt[1]; if (pt[1] > maxY) maxY = pt[1];
    if (i > 0) totalLen += Math.hypot(pt[0] - p[i - 1][0], pt[1] - p[i - 1][1]);
  }));
  if (!isFinite(minX)) return null;
  const bw = Math.max(8, maxX - minX), bh = Math.max(8, maxY - minY);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, sc = 24 / Math.max(bw, bh);
  _rctx.clearRect(0, 0, 32, 32); _rctx.strokeStyle = '#000'; _rctx.fillStyle = '#000';
  _rctx.lineCap = 'round'; _rctx.lineJoin = 'round'; _rctx.lineWidth = 3.2;
  polys.forEach(p => {
    if (!p.length) return;
    _rctx.beginPath(); _rctx.moveTo(16 + (p[0][0] - cx) * sc, 16 + (p[0][1] - cy) * sc);
    for (let i = 1; i < p.length; i++) _rctx.lineTo(16 + (p[i][0] - cx) * sc, 16 + (p[i][1] - cy) * sc);
    _rctx.stroke();
  });
  const d = _rctx.getImageData(0, 0, 32, 32).data, mask = new Uint8Array(1024); let cnt = 0;
  for (let i = 0; i < 1024; i++) if (d[i * 4 + 3] > 60) { mask[i] = 1; cnt++; }
  return { mask, dil: dilate32(mask), count: Math.max(1, cnt), ar: bw / bh, totalLen };
}
function validateFreehandLetter(targetChar, userStrokes) {
  const polys = (userStrokes || []).filter(s => s.pts && s.pts.length >= 2).map(s => s.pts.map(p => [p.x, p.y]));
  if (!polys.length) return { ok: false, reason: 'empty', confusedWith: null };
  const u = rasterPolys(polys);
  if (!u || u.totalLen < 16) return { ok: false, reason: 'empty', confusedWith: null };
  const isLower = targetChar === targetChar.toLowerCase() && targetChar !== targetChar.toUpperCase();
  const alpha = (isLower ? 'abcdefghijklmnopqrstuvwxyz' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ').split('');
  const scoreCh = ch => {
    if (!_tplCache[ch]) {
      const list = [];
      if (STROKES[ch]) list.push(rasterPolys(STROKES[ch]));
      if (EXTRA_VARIANTS[ch]) EXTRA_VARIANTS[ch].forEach(v => list.push(rasterPolys(v)));
      _tplCache[ch] = list.filter(Boolean);
    }
    let best = { score: 0, prec: 0, rec: 0 };
    _tplCache[ch].forEach(t => {
      let rH = 0, pH = 0;
      for (let i = 0; i < 1024; i++) { if (t.mask[i] && u.dil[i]) rH++; if (u.mask[i] && t.dil[i]) pH++; }
      const rec = rH / t.count, prec = pH / u.count, f1 = (prec + rec > 0) ? (2 * prec * rec) / (prec + rec) : 0;
      const arDiff = Math.abs(Math.log((u.ar + 0.18) / (t.ar + 0.18)));
      const sc = f1 * Math.max(0.55, 1 - Math.max(0, arDiff - 0.35) * 0.45);
      if (sc > best.score) best = { score: sc, prec, rec };
    });
    return best;
  };
  const tRes = scoreCh(targetChar);
  let bChar = null, bScore = 0;
  alpha.forEach(c => { if (c === targetChar) return; const s = scoreCh(c); if (s.score > bScore) { bScore = s.score; bChar = c; } });
  const ok = tRes.score >= 0.56 && tRes.prec >= 0.52 && tRes.rec >= 0.52 && tRes.score >= bScore - 0.04;
  const confusedWith = (!ok && bScore >= 0.58 && bScore > tRes.score + 0.05) ? bChar : null;
  return { ok, reason: ok ? 'match' : (confusedWith ? 'wrong_letter' : 'unclear'), confusedWith };
}
