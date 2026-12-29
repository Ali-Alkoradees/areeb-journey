/* Areeb Journey - Smart Letter Tracing Engine (ES5) */
(function (win, doc) {
  'use strict';

  var GLYPHS = {"ا":[["p",[["L",0.5,0.2,0.5,0.72]]]],"أ":[["p",[["L",0.5,0.37,0.5,0.72]]],["p",[["Q",0.56,0.14,0.43,0.13,0.45,0.21],["Q",0.45,0.21,0.5,0.23,0.58,0.22],["L",0.58,0.22,0.41,0.29]]]],"إ":[["p",[["L",0.5,0.2,0.5,0.61]]],["p",[["Q",0.56,0.7,0.43,0.69,0.45,0.77],["Q",0.45,0.77,0.5,0.79,0.58,0.78],["L",0.58,0.78,0.41,0.86]]]],"آ":[["p",[["L",0.5,0.35,0.5,0.72]]],["p",[["Q",0.32,0.24,0.42,0.12,0.5,0.2],["Q",0.5,0.2,0.58,0.27,0.68,0.16]]]],"ب":[["p",[["Q",0.8,0.48,0.8,0.68,0.68,0.7],["L",0.68,0.7,0.32,0.7],["Q",0.32,0.7,0.2,0.68,0.2,0.48]]],["d",0.5,0.84]],"ت":[["p",[["Q",0.8,0.48,0.8,0.68,0.68,0.7],["L",0.68,0.7,0.32,0.7],["Q",0.32,0.7,0.2,0.68,0.2,0.48]]],["d",0.58,0.47],["d",0.42,0.47]],"ث":[["p",[["Q",0.8,0.48,0.8,0.68,0.68,0.7],["L",0.68,0.7,0.32,0.7],["Q",0.32,0.7,0.2,0.68,0.2,0.48]]],["d",0.58,0.5],["d",0.42,0.5],["d",0.5,0.36]],"ج":[["p",[["Q",0.32,0.36,0.42,0.27,0.56,0.32],["L",0.56,0.32,0.7,0.34],["Q",0.7,0.34,0.33,0.44,0.29,0.64],["C",0.29,0.64,0.28,0.83,0.52,0.87,0.69,0.79]]],["d",0.51,0.62]],"ح":[["p",[["Q",0.32,0.36,0.42,0.27,0.56,0.32],["L",0.56,0.32,0.7,0.34],["Q",0.7,0.34,0.33,0.44,0.29,0.64],["C",0.29,0.64,0.28,0.83,0.52,0.87,0.69,0.79]]]],"خ":[["p",[["Q",0.32,0.4,0.42,0.31,0.56,0.36],["L",0.56,0.36,0.7,0.38],["Q",0.7,0.38,0.33,0.47,0.29,0.65],["C",0.29,0.65,0.28,0.83,0.52,0.87,0.69,0.79]]],["d",0.5,0.2]],"د":[["p",[["Q",0.46,0.34,0.68,0.45,0.65,0.68],["L",0.65,0.68,0.34,0.7]]]],"ذ":[["p",[["Q",0.46,0.38,0.68,0.48,0.65,0.68],["L",0.65,0.68,0.34,0.7]]],["d",0.57,0.23]],"ر":[["p",[["Q",0.63,0.4,0.66,0.63,0.55,0.74],["Q",0.55,0.74,0.44,0.84,0.29,0.81]]]],"ز":[["p",[["Q",0.63,0.42,0.66,0.64,0.55,0.74],["Q",0.55,0.74,0.44,0.84,0.29,0.81]]],["d",0.59,0.24]],"س":[["p",[["Q",0.84,0.46,0.84,0.65,0.76,0.65],["Q",0.76,0.65,0.68,0.65,0.68,0.46],["Q",0.68,0.46,0.68,0.65,0.6,0.65],["Q",0.6,0.65,0.52,0.65,0.52,0.46],["C",0.52,0.46,0.52,0.86,0.19,0.87,0.18,0.56]]]],"ش":[["p",[["Q",0.84,0.49,0.84,0.66,0.76,0.66],["Q",0.76,0.66,0.68,0.66,0.68,0.49],["Q",0.68,0.49,0.68,0.66,0.6,0.66],["Q",0.6,0.66,0.52,0.66,0.52,0.49],["C",0.52,0.49,0.52,0.86,0.19,0.87,0.18,0.58]]],["d",0.76,0.36],["d",0.6,0.36],["d",0.68,0.23]],"ص":[["p",[["C",0.47,0.65,0.58,0.37,0.86,0.4,0.84,0.6],["Q",0.84,0.6,0.78,0.68,0.47,0.65],["C",0.47,0.65,0.43,0.89,0.16,0.87,0.18,0.56]]]],"ض":[["p",[["C",0.47,0.65,0.58,0.37,0.86,0.4,0.84,0.6],["Q",0.84,0.6,0.78,0.68,0.47,0.65],["C",0.47,0.65,0.43,0.89,0.16,0.87,0.18,0.56]]],["d",0.68,0.26]],"ط":[["p",[["C",0.37,0.68,0.48,0.41,0.78,0.43,0.79,0.62],["Q",0.79,0.62,0.76,0.69,0.24,0.68]]],["p",[["L",0.45,0.2,0.45,0.67]]]],"ظ":[["p",[["C",0.37,0.68,0.48,0.41,0.78,0.43,0.79,0.62],["Q",0.79,0.62,0.76,0.69,0.24,0.68]]],["p",[["L",0.45,0.2,0.45,0.67]]],["d",0.66,0.3]],"ع":[["p",[["C",0.64,0.28,0.44,0.18,0.34,0.36,0.5,0.44],["Q",0.5,0.44,0.6,0.46,0.66,0.43],["C",0.66,0.43,0.27,0.48,0.27,0.75,0.42,0.84],["Q",0.42,0.84,0.56,0.9,0.73,0.79]]]],"غ":[["p",[["C",0.64,0.34,0.44,0.24,0.34,0.41,0.5,0.48],["Q",0.5,0.48,0.6,0.5,0.66,0.47],["C",0.66,0.47,0.27,0.51,0.27,0.76,0.42,0.84],["Q",0.42,0.84,0.56,0.9,0.73,0.79]]],["d",0.51,0.16]],"ف":[["p",[["C",0.68,0.52,0.55,0.54,0.52,0.33,0.65,0.34],["C",0.65,0.34,0.78,0.35,0.8,0.56,0.72,0.66],["Q",0.72,0.66,0.5,0.7,0.29,0.68],["Q",0.29,0.68,0.18,0.66,0.19,0.5]]],["d",0.64,0.19]],"ق":[["p",[["C",0.66,0.5,0.54,0.52,0.51,0.32,0.64,0.33],["C",0.64,0.33,0.77,0.34,0.77,0.58,0.66,0.74],["C",0.66,0.74,0.52,0.88,0.22,0.86,0.23,0.57]]],["d",0.71,0.19],["d",0.56,0.19]],"ك":[["p",[["L",0.72,0.21,0.72,0.63],["Q",0.72,0.63,0.72,0.7,0.58,0.7],["L",0.58,0.7,0.26,0.7],["Q",0.26,0.7,0.19,0.68,0.2,0.54]]],["p",[["Q",0.54,0.35,0.43,0.34,0.45,0.42],["Q",0.45,0.42,0.49,0.44,0.55,0.43],["L",0.55,0.43,0.41,0.5]]]],"ل":[["p",[["L",0.68,0.18,0.68,0.62],["C",0.68,0.62,0.68,0.88,0.24,0.88,0.25,0.57]]]],"م":[["p",[["C",0.46,0.52,0.5,0.3,0.74,0.33,0.72,0.5],["Q",0.72,0.5,0.68,0.56,0.46,0.52],["Q",0.46,0.52,0.34,0.52,0.34,0.62],["L",0.34,0.62,0.34,0.86]]]],"ن":[["p",[["C",0.72,0.44,0.77,0.87,0.23,0.87,0.26,0.44]]],["d",0.49,0.34]],"ه":[["p",[["C",0.5,0.32,0.72,0.32,0.74,0.68,0.5,0.68],["C",0.5,0.68,0.26,0.68,0.28,0.32,0.5,0.32]]]],"ة":[["p",[["C",0.5,0.39,0.7,0.39,0.72,0.7,0.5,0.7],["C",0.5,0.7,0.28,0.7,0.3,0.39,0.5,0.39]]],["d",0.58,0.24],["d",0.42,0.24]],"و":[["p",[["C",0.66,0.5,0.5,0.53,0.48,0.3,0.62,0.31],["C",0.62,0.31,0.74,0.32,0.74,0.58,0.59,0.74],["Q",0.59,0.74,0.45,0.85,0.27,0.8]]]],"ي":[["p",[["C",0.67,0.31,0.45,0.27,0.4,0.48,0.62,0.49],["Q",0.62,0.49,0.78,0.51,0.72,0.66],["C",0.72,0.66,0.6,0.83,0.23,0.8,0.25,0.54]]],["d",0.56,0.89],["d",0.42,0.89]],"ى":[["p",[["C",0.67,0.31,0.45,0.27,0.4,0.48,0.62,0.49],["Q",0.62,0.49,0.78,0.51,0.72,0.66],["C",0.72,0.66,0.6,0.83,0.23,0.8,0.25,0.54]]]],"A":[["p",[["L",0.5,0.2,0.24,0.72]]],["p",[["L",0.5,0.2,0.76,0.72]]],["p",[["L",0.33,0.54,0.67,0.54]]]],"B":[["p",[["L",0.3,0.2,0.3,0.72]]],["p",[["C",0.3,0.2,0.7,0.19,0.7,0.46,0.3,0.46],["C",0.3,0.46,0.74,0.46,0.74,0.73,0.3,0.72]]]],"C":[["p",[["C",0.74,0.3,0.6,0.14,0.25,0.2,0.25,0.46],["C",0.25,0.46,0.25,0.72,0.6,0.78,0.74,0.62]]]],"D":[["p",[["L",0.3,0.2,0.3,0.72]]],["p",[["C",0.3,0.2,0.8,0.18,0.8,0.74,0.3,0.72]]]],"E":[["p",[["L",0.3,0.2,0.3,0.72]]],["p",[["L",0.3,0.2,0.72,0.2]]],["p",[["L",0.3,0.46,0.64,0.46]]],["p",[["L",0.3,0.72,0.72,0.72]]]],"F":[["p",[["L",0.3,0.2,0.3,0.72]]],["p",[["L",0.3,0.2,0.72,0.2]]],["p",[["L",0.3,0.46,0.64,0.46]]]],"G":[["p",[["C",0.74,0.3,0.6,0.14,0.24,0.2,0.24,0.46],["C",0.24,0.46,0.24,0.72,0.58,0.78,0.74,0.6]]],["p",[["L",0.5,0.48,0.74,0.48],["L",0.74,0.48,0.74,0.63]]]],"H":[["p",[["L",0.28,0.2,0.28,0.72]]],["p",[["L",0.72,0.2,0.72,0.72]]],["p",[["L",0.28,0.46,0.72,0.46]]]],"I":[["p",[["L",0.5,0.2,0.5,0.72]]],["p",[["L",0.34,0.2,0.66,0.2]]],["p",[["L",0.34,0.72,0.66,0.72]]]],"J":[["p",[["L",0.62,0.2,0.62,0.56],["C",0.62,0.56,0.62,0.76,0.3,0.76,0.28,0.58]]],["p",[["L",0.36,0.2,0.74,0.2]]]],"K":[["p",[["L",0.3,0.2,0.3,0.72]]],["p",[["L",0.7,0.2,0.32,0.48]]],["p",[["L",0.44,0.41,0.72,0.72]]]],"L":[["p",[["L",0.3,0.2,0.3,0.72]]],["p",[["L",0.3,0.72,0.72,0.72]]]],"M":[["p",[["L",0.22,0.2,0.22,0.72]]],["p",[["L",0.22,0.2,0.5,0.56],["L",0.5,0.56,0.78,0.2]]],["p",[["L",0.78,0.2,0.78,0.72]]]],"N":[["p",[["L",0.26,0.2,0.26,0.72]]],["p",[["L",0.26,0.2,0.74,0.72]]],["p",[["L",0.74,0.2,0.74,0.72]]]],"O":[["p",[["C",0.5,0.2,0.18,0.2,0.18,0.72,0.5,0.72],["C",0.5,0.72,0.82,0.72,0.82,0.2,0.5,0.2]]]],"P":[["p",[["L",0.3,0.2,0.3,0.72]]],["p",[["C",0.3,0.2,0.76,0.18,0.76,0.49,0.3,0.48]]]],"Q":[["p",[["C",0.5,0.2,0.18,0.2,0.18,0.72,0.5,0.72],["C",0.5,0.72,0.82,0.72,0.82,0.2,0.5,0.2]]],["p",[["L",0.55,0.58,0.76,0.78]]]],"R":[["p",[["L",0.3,0.2,0.3,0.72]]],["p",[["C",0.3,0.2,0.75,0.18,0.75,0.48,0.3,0.47]]],["p",[["L",0.47,0.47,0.74,0.72]]]],"S":[["p",[["C",0.7,0.28,0.58,0.14,0.28,0.18,0.28,0.33],["C",0.28,0.33,0.28,0.48,0.74,0.44,0.74,0.6],["C",0.74,0.6,0.74,0.75,0.38,0.78,0.25,0.63]]]],"T":[["p",[["L",0.22,0.2,0.78,0.2]]],["p",[["L",0.5,0.2,0.5,0.72]]]],"U":[["p",[["L",0.26,0.2,0.26,0.5],["C",0.26,0.5,0.26,0.78,0.74,0.78,0.74,0.5],["L",0.74,0.5,0.74,0.2]]]],"V":[["p",[["L",0.24,0.2,0.5,0.72]]],["p",[["L",0.5,0.72,0.76,0.2]]]],"W":[["p",[["L",0.16,0.2,0.32,0.72],["L",0.32,0.72,0.5,0.38]]],["p",[["L",0.5,0.38,0.68,0.72],["L",0.68,0.72,0.84,0.2]]]],"X":[["p",[["L",0.26,0.2,0.74,0.72]]],["p",[["L",0.74,0.2,0.26,0.72]]]],"Y":[["p",[["L",0.24,0.2,0.5,0.48]]],["p",[["L",0.76,0.2,0.5,0.48]]],["p",[["L",0.5,0.48,0.5,0.72]]]],"Z":[["p",[["L",0.24,0.2,0.76,0.2]]],["p",[["L",0.76,0.2,0.24,0.72]]],["p",[["L",0.24,0.72,0.76,0.72]]]]};

  var WORLD_COLORS = {
    cars:  { primary: '#2563eb', accent: '#f59e0b', track: 'rgba(37, 99, 235, 0.14)', pen: ['#2563eb', '#0284c7', '#7c3aed', '#0d9488'] },
    space: { primary: '#7c3aed', accent: '#06b6d4', track: 'rgba(124, 58, 237, 0.16)', pen: ['#7c3aed', '#06b6d4', '#ec4899', '#3b82f6'] },
    dino:  { primary: '#059669', accent: '#f59e0b', track: 'rgba(5, 150, 105, 0.15)', pen: ['#059669', '#ea580c', '#0284c7', '#ca8a04'] },
    sea:   { primary: '#0284c7', accent: '#14b8a6', track: 'rgba(2, 132, 199, 0.15)', pen: ['#0284c7', '#14b8a6', '#6366f1', '#f97316'] }
  };

  var SESSIONS = {};
  var CACHE_POINTS = {};

  function getWorldColors(worldId) {
    if (worldId && WORLD_COLORS[worldId]) { return WORLD_COLORS[worldId]; }
    var cls = (doc.body && doc.body.className) ? doc.body.className : '';
    if (cls.indexOf('world-space') !== -1) { return WORLD_COLORS.space; }
    if (cls.indexOf('world-dino') !== -1) { return WORLD_COLORS.dino; }
    if (cls.indexOf('world-sea') !== -1) { return WORLD_COLORS.sea; }
    return WORLD_COLORS.cars;
  }

  function isNightMode() {
    return !!(doc.body && doc.body.className && doc.body.className.indexOf('theme-night') !== -1);
  }

  function normalizeGlyph(ch) {
    if (!ch || typeof ch !== 'string') { return ''; }
    var s = ch.replace(/^\s+|\s+$/g, '');
    if (GLYPHS[s]) { return s; }
    if (s.length > 0 && GLYPHS[s.charAt(0)]) { return s.charAt(0); }
    var up = s.toUpperCase();
    if (GLYPHS[up]) { return up; }
    if (up.length > 0 && GLYPHS[up.charAt(0)]) { return up.charAt(0); }
    return s;
  }

  function isRtlGlyph(ch) {
    if (!ch) { return false; }
    var code = ch.charCodeAt(0);
    return (code >= 0x0600 && code <= 0x06FF);
  }

  function hasGlyph(ch) {
    return !!GLYPHS[normalizeGlyph(ch)];
  }

  function getStrokeCount(ch) {
    var k = normalizeGlyph(ch);
    return GLYPHS[k] ? GLYPHS[k].length : 0;
  }

  function sampleSeg(seg, steps) {
    var out = [];
    var kind = seg[0];
    var i, t, mt, x, y;
    for (i = 0; i <= steps; i++) {
      t = i / steps;
      mt = 1 - t;
      if (kind === 'L') {
        x = seg[1] + (seg[3] - seg[1]) * t;
        y = seg[2] + (seg[4] - seg[2]) * t;
      } else if (kind === 'Q') {
        x = mt * mt * seg[1] + 2 * mt * t * seg[3] + t * t * seg[5];
        y = mt * mt * seg[2] + 2 * mt * t * seg[4] + t * t * seg[6];
      } else {
        x = mt * mt * mt * seg[1] + 3 * mt * mt * t * seg[3] + 3 * mt * t * t * seg[5] + t * t * t * seg[7];
        y = mt * mt * mt * seg[2] + 3 * mt * mt * t * seg[4] + 3 * mt * t * t * seg[6] + t * t * t * seg[8];
      }
      out.push({ x: x, y: y });
    }
    return out;
  }

  function buildStrokeSamples(glyph) {
    var k = normalizeGlyph(glyph);
    if (CACHE_POINTS[k]) { return CACHE_POINTS[k]; }
    var raw = GLYPHS[k];
    if (!raw) { return null; }
    var res = [];
    var si, st, ki, seg, dense, pts, totalLen, d, j, dx, dy, dists, cpStep, cpCount, c, targetD, idx, segT;
    for (si = 0; si < raw.length; si++) {
      st = raw[si];
      if (st[0] === 'd') {
        res.push({
          type: 'd', x: st[1], y: st[2], len: 0,
          pts: [{ x: st[1], y: st[2] }],
          checkpoints: [{ x: st[1], y: st[2] }]
        });
      } else {
        dense = [];
        for (ki = 0; ki < st[1].length; ki++) {
          seg = sampleSeg(st[1][ki], 18);
          for (j = (ki === 0 ? 0 : 1); j < seg.length; j++) { dense.push(seg[j]); }
        }
        dists = [0];
        totalLen = 0;
        for (j = 1; j < dense.length; j++) {
          dx = dense[j].x - dense[j - 1].x;
          dy = dense[j].y - dense[j - 1].y;
          totalLen += Math.sqrt(dx * dx + dy * dy);
          dists.push(totalLen);
        }
        pts = [];
        var visCount = Math.max(12, Math.round(totalLen * 65));
        for (c = 0; c <= visCount; c++) {
          targetD = (c / visCount) * totalLen;
          idx = 1;
          while (idx < dists.length - 1 && dists[idx] < targetD) { idx++; }
          d = dists[idx] - dists[idx - 1];
          segT = d > 0.00001 ? (targetD - dists[idx - 1]) / d : 0;
          pts.push({
            x: dense[idx - 1].x + (dense[idx].x - dense[idx - 1].x) * segT,
            y: dense[idx - 1].y + (dense[idx].y - dense[idx - 1].y) * segT
          });
        }
        cpStep = 0.078;
        cpCount = Math.max(4, Math.round(totalLen / cpStep));
        var cps = [];
        for (c = 0; c <= cpCount; c++) {
          targetD = (c / cpCount) * totalLen;
          idx = 1;
          while (idx < dists.length - 1 && dists[idx] < targetD) { idx++; }
          d = dists[idx] - dists[idx - 1];
          segT = d > 0.00001 ? (targetD - dists[idx - 1]) / d : 0;
          cps.push({
            x: dense[idx - 1].x + (dense[idx].x - dense[idx - 1].x) * segT,
            y: dense[idx - 1].y + (dense[idx].y - dense[idx - 1].y) * segT
          });
        }
        res.push({ type: 'p', segs: st[1], len: totalLen, pts: pts, checkpoints: cps });
      }
    }
    CACHE_POINTS[k] = res;
    return res;
  }

  function traceSegPath(ctx, segs, w, h) {
    var i, s;
    ctx.beginPath();
    for (i = 0; i < segs.length; i++) {
      s = segs[i];
      if (i === 0) { ctx.moveTo(s[1] * w, s[2] * h); }
      if (s[0] === 'L') {
        ctx.lineTo(s[3] * w, s[4] * h);
      } else if (s[0] === 'Q') {
        ctx.quadraticCurveTo(s[3] * w, s[4] * h, s[5] * w, s[6] * h);
      } else {
        ctx.bezierCurveTo(s[3] * w, s[4] * h, s[5] * w, s[6] * h, s[7] * w, s[8] * h);
      }
    }
  }

  function drawNotebookLines(ctx, w, h) {
    var night = isNightMode();
    ctx.save();
    ctx.strokeStyle = night ? 'rgba(96, 165, 250, 0.25)' : 'rgba(59, 130, 246, 0.26)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(w * 0.06, h * 0.20); ctx.lineTo(w * 0.94, h * 0.20); ctx.stroke();

    ctx.strokeStyle = night ? 'rgba(251, 191, 36, 0.26)' : 'rgba(245, 158, 11, 0.34)';
    ctx.setLineDash([4, 7]);
    ctx.beginPath(); ctx.moveTo(w * 0.06, h * 0.46); ctx.lineTo(w * 0.94, h * 0.46); ctx.stroke();

    ctx.setLineDash([]);
    ctx.strokeStyle = night ? 'rgba(248, 113, 113, 0.42)' : 'rgba(239, 68, 68, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(w * 0.06, h * 0.72); ctx.lineTo(w * 0.94, h * 0.72); ctx.stroke();

    ctx.strokeStyle = night ? 'rgba(148, 163, 184, 0.22)' : 'rgba(100, 116, 139, 0.22)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 8]);
    ctx.beginPath(); ctx.moveTo(w * 0.06, h * 0.87); ctx.lineTo(w * 0.94, h * 0.87); ctx.stroke();
    ctx.restore();
  }

  function drawChevron(ctx, x, y, angle, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2.5, size * 0.28);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-size * 0.55, -size * 0.55);
    ctx.lineTo(size * 0.45, 0);
    ctx.lineTo(-size * 0.55, size * 0.55);
    ctx.stroke();
    ctx.restore();
  }

  function drawBadge(ctx, x, y, num, radius, bgColor, borderColor, pulseAmt) {
    ctx.save();
    var r = radius * (1 + (pulseAmt || 0));
    if (pulseAmt && pulseAmt > 0) {
      ctx.beginPath();
      ctx.arc(x, y, r + 5 + pulseAmt * 18, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(34, 197, 94, ' + Math.max(0, 0.28 - pulseAmt * 0.9).toFixed(2) + ')';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.lineWidth = Math.max(2, radius * 0.18);
    ctx.strokeStyle = borderColor || '#ffffff';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + Math.round(radius * 1.15) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), x, y + 0.5);
    ctx.restore();
  }

  function drawFallbackGuide(ctx, w, h, glyph) {
    drawNotebookLines(ctx, w, h);
    var night = isNightMode();
    var rtl = isRtlGlyph(glyph);
    ctx.save();
    ctx.fillStyle = night ? 'rgba(148, 163, 184, 0.28)' : 'rgba(100, 116, 139, 0.24)';
    ctx.font = 'bold ' + Math.round(Math.min(w, h) * 0.58) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph || 'أ', w * 0.5, h * 0.49);
    var sx = rtl ? w * 0.78 : w * 0.22;
    var ex = rtl ? w * 0.22 : w * 0.78;
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 7]);
    ctx.beginPath(); ctx.moveTo(sx, h * 0.12); ctx.lineTo(ex, h * 0.12); ctx.stroke();
    ctx.setLineDash([]);
    drawBadge(ctx, sx, h * 0.12, 1, 11, '#22c55e', '#ffffff', 0);
    drawChevron(ctx, ex, h * 0.12, rtl ? Math.PI : 0, 8, '#22c55e');
    ctx.restore();
  }

  function drawGuide(ctx, w, h, glyph, state, worldId) {
    var strokes = buildStrokeSamples(glyph);
    if (!strokes) { drawFallbackGuide(ctx, w, h, glyph); return; }
    var m = Math.min(w, h);
    var night = isNightMode();
    var wc = getWorldColors(worldId);
    var activeIdx = (state && typeof state.activeIdx === 'number') ? state.activeIdx : 0;
    var doneFlags = (state && state.doneFlags) ? state.doneFlags : [];
    var pulsePhase = (state && typeof state.pulse === 'number') ? state.pulse : 0;
    var pulse = (Math.sin(pulsePhase) * 0.5 + 0.5);
    var allDone = !!(state && state.allDone);
    var nudgeBoost = (state && state.nudgeTimer > 0) ? 0.16 : 0;
    var trackWidth = Math.max(22, m * 0.115);
    var si, st, isDone, isActive, midIdx, ang;

    drawNotebookLines(ctx, w, h);

    for (si = 0; si < strokes.length; si++) {
      st = strokes[si];
      isDone = !!doneFlags[si];
      if (st.type === 'p') {
        ctx.save();
        traceSegPath(ctx, st.segs, w, h);
        ctx.strokeStyle = isDone
          ? 'rgba(16, 185, 129, 0.22)'
          : (night ? 'rgba(148, 163, 184, 0.22)' : wc.track);
        ctx.lineWidth = trackWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, Math.max(14, m * 0.052), 0, Math.PI * 2);
        ctx.fillStyle = isDone
          ? '#10b981'
          : (night ? 'rgba(148, 163, 184, 0.22)' : wc.track);
        ctx.fill();
        ctx.restore();
      }
    }

    for (si = 0; si < strokes.length; si++) {
      st = strokes[si];
      isDone = !!doneFlags[si];
      isActive = (!allDone && si === activeIdx);

      if (st.type === 'p') {
        ctx.save();
        traceSegPath(ctx, st.segs, w, h);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (isDone) {
          var grad = ctx.createLinearGradient(0, 0, w, h);
          grad.addColorStop(0, '#10b981');
          grad.addColorStop(1, '#06b6d4');
          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(12, m * 0.062);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.lineWidth = Math.max(3, m * 0.015);
          ctx.stroke();
        } else if (isActive) {
          ctx.strokeStyle = night ? '#60a5fa' : wc.primary;
          ctx.lineWidth = Math.max(4, m * 0.017);
          ctx.setLineDash([Math.round(m * 0.025), Math.round(m * 0.032)]);
          if (state && typeof state.pulse === 'number') { ctx.lineDashOffset = -(state.pulse * 4.5); }
          ctx.stroke();
        } else {
          ctx.strokeStyle = night ? 'rgba(148, 163, 184, 0.45)' : 'rgba(100, 116, 139, 0.42)';
          ctx.lineWidth = Math.max(2.5, m * 0.011);
          ctx.setLineDash([4, 9]);
          ctx.stroke();
        }
        ctx.restore();

        if (isActive && st.pts && st.pts.length >= 6) {
          var p0 = st.pts[1], p1 = st.pts[4];
          ang = Math.atan2((p1.y - p0.y) * h, (p1.x - p0.x) * w);
          var leadPt = st.pts[Math.min(st.pts.length - 1, 4)];
          drawChevron(ctx, leadPt.x * w, leadPt.y * h, ang, Math.max(7, m * 0.026), wc.accent);
          if (st.len > 0.32) {
            midIdx = Math.floor(st.pts.length * 0.55);
            var mp0 = st.pts[midIdx - 1], mp1 = st.pts[Math.min(st.pts.length - 1, midIdx + 2)];
            var mang = Math.atan2((mp1.y - mp0.y) * h, (mp1.x - mp0.x) * w);
            drawChevron(ctx, st.pts[midIdx].x * w, st.pts[midIdx].y * h, mang, Math.max(6, m * 0.022), night ? '#fbbf24' : wc.accent);
          }
        }
      } else {
        var dr = Math.max(12, m * 0.044);
        ctx.save();
        if (isDone) {
          ctx.beginPath();
          ctx.arc(st.x * w, st.y * h, dr * 0.92, 0, Math.PI * 2);
          ctx.fillStyle = '#10b981';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(st.x * w - dr * 0.28, st.y * h - dr * 0.28, dr * 0.22, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
          ctx.fill();
        } else if (isActive) {
          ctx.beginPath();
          ctx.arc(st.x * w, st.y * h, dr * (1.06 + pulse * 0.14 + nudgeBoost), 0, Math.PI * 2);
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 3;
          ctx.setLineDash([5, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.beginPath();
          ctx.arc(st.x * w, st.y * h, dr * 0.85, 0, Math.PI * 2);
          ctx.strokeStyle = night ? 'rgba(148, 163, 184, 0.5)' : 'rgba(100, 116, 139, 0.45)';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    if (!allDone && state && state.cpHit && strokes[activeIdx] && strokes[activeIdx].type === 'p') {
      var cps = strokes[activeIdx].checkpoints;
      var hits = state.cpHit[activeIdx] || [];
      for (si = 0; si < cps.length; si++) {
        if (hits[si]) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cps[si].x * w, cps[si].y * h, Math.max(4, m * 0.014), 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(16, 185, 129, 0.82)';
          ctx.fill();
          ctx.restore();
        }
      }
    }

    if (!allDone) {
      for (si = 0; si < strokes.length; si++) {
        if (doneFlags[si] || si === activeIdx) { continue; }
        st = strokes[si];
        var sx = (st.type === 'd' ? st.x : st.pts[0].x) * w;
        var sy = (st.type === 'd' ? st.y : st.pts[0].y) * h;
        drawBadge(ctx, sx, sy, si + 1, Math.max(9, m * 0.030), night ? '#475569' : '#64748b', '#ffffff', 0);
      }
      if (strokes[activeIdx] && !doneFlags[activeIdx]) {
        st = strokes[activeIdx];
        var ax = (st.type === 'd' ? st.x : st.pts[0].x) * w;
        var ay = (st.type === 'd' ? st.y : st.pts[0].y) * h;
        drawBadge(ctx, ax, ay, activeIdx + 1, Math.max(12, m * 0.041), '#22c55e', '#ffffff', pulse * 0.08 + nudgeBoost);
      }
    }
  }

  function getAnimPoint(glyph, w, h, p) {
    var strokes = buildStrokeSamples(glyph);
    if (!strokes || strokes.length === 0) {
      var rtl = isRtlGlyph(glyph);
      return {
        x: (rtl ? (0.78 - p * 0.56) : (0.22 + p * 0.56)) * w,
        y: (0.45 + Math.sin(p * Math.PI * 2) * 0.08) * h,
        isDot: false, drawing: true, strokeIdx: 0
      };
    }
    var weights = [];
    var totalW = 0;
    var i, wt;
    for (i = 0; i < strokes.length; i++) {
      wt = strokes[i].type === 'd' ? 0.22 : Math.max(0.28, strokes[i].len);
      weights.push(wt);
      totalW += wt;
    }
    var target = Math.max(0, Math.min(1, p)) * totalW;
    var acc = 0;
    for (i = 0; i < strokes.length; i++) {
      if (target <= acc + weights[i] || i === strokes.length - 1) {
        var local = (target - acc) / weights[i];
        var st = strokes[i];
        if (st.type === 'd') {
          return { x: st.x * w, y: st.y * h, isDot: true, drawing: local < 0.78, strokeIdx: i, localP: local };
        }
        var drawP = Math.min(1, local / 0.84);
        var idxF = drawP * (st.pts.length - 1);
        var idx0 = Math.floor(idxF);
        var idx1 = Math.min(st.pts.length - 1, idx0 + 1);
        var f = idxF - idx0;
        return {
          x: (st.pts[idx0].x + (st.pts[idx1].x - st.pts[idx0].x) * f) * w,
          y: (st.pts[idx0].y + (st.pts[idx1].y - st.pts[idx0].y) * f) * h,
          isDot: false, drawing: local <= 0.86, strokeIdx: i, localP: drawP
        };
      }
      acc += weights[i];
    }
    return { x: w * 0.5, y: h * 0.5, isDot: false, drawing: false, strokeIdx: 0 };
  }

  function createTracker(glyph, w, h) {
    var strokes = buildStrokeSamples(glyph);
    var doneFlags = [];
    var cpHit = [];
    var totalCps = 0;
    var i, j;
    if (strokes) {
      for (i = 0; i < strokes.length; i++) {
        doneFlags.push(false);
        var arr = [];
        for (j = 0; j < strokes[i].checkpoints.length; j++) {
          arr.push(false);
          totalCps++;
        }
        cpHit.push(arr);
      }
    }

    var state = {
      activeIdx: 0, doneFlags: doneFlags, cpHit: cpHit,
      totalStrokes: strokes ? strokes.length : 0,
      allDone: false, offPathStreak: 0, nudgeTimer: 0, pulse: 0, pct: 0
    };

    function recomputePct() {
      if (totalCps === 0) { state.pct = 0; return; }
      var hit = 0, a, b;
      for (a = 0; a < cpHit.length; a++) {
        if (doneFlags[a]) { hit += cpHit[a].length; }
        else { for (b = 0; b < cpHit[a].length; b++) { if (cpHit[a][b]) { hit++; } } }
      }
      state.pct = Math.min(100, Math.round((hit / totalCps) * 100));
    }

    function advanceStroke() {
      while (state.activeIdx < strokes.length && doneFlags[state.activeIdx]) { state.activeIdx++; }
      if (state.activeIdx >= strokes.length) { state.allDone = true; state.pct = 100; }
    }

    return {
      state: state, hasStrokes: !!strokes, strokes: strokes,
      reset: function () {
        var a, b;
        state.activeIdx = 0; state.allDone = false; state.offPathStreak = 0; state.nudgeTimer = 0; state.pct = 0;
        for (a = 0; a < doneFlags.length; a++) {
          doneFlags[a] = false;
          for (b = 0; b < cpHit[a].length; b++) { cpHit[a][b] = false; }
        }
      },
      processPoint: function (px, py, isStart) {
        var res = { hit: false, completedStroke: false, allDone: false, nudge: false, sparklePts: [], strokeIdx: state.activeIdx, isDot: false, pct: state.pct };
        if (!strokes || state.allDone) { return res; }
        var st = strokes[state.activeIdx];
        if (!st) { return res; }
        var nx = px / w, ny = py / h;
        var hitRadius = (st.type === 'd') ? 0.11 : 0.135;
        var dx, dy, dist;

        if (st.type === 'd') {
          res.isDot = true;
          dx = nx - st.x; dy = ny - st.y;
          dist = Math.sqrt(dx * dx + dy * dy);
          if (dist <= hitRadius) {
            cpHit[state.activeIdx][0] = true;
            doneFlags[state.activeIdx] = true;
            res.hit = true; res.completedStroke = true;
            res.sparklePts.push({ x: st.x * w, y: st.y * h });
            state.offPathStreak = 0;
            advanceStroke(); recomputePct();
            res.allDone = state.allDone; res.pct = state.pct;
          } else if (isStart) {
            state.nudgeTimer = 28; res.nudge = true;
          }
          return res;
        }

        var cps = st.checkpoints;
        var hits = cpHit[state.activeIdx];
        var firstUnhit = 0;
        while (firstUnhit < cps.length && hits[firstUnhit]) { firstUnhit++; }
        var maxIdx = Math.min(cps.length - 1, firstUnhit + 4);
        var bestIdx = -1, bestDist = 999, ci;
        for (ci = Math.max(0, firstUnhit - 1); ci <= maxIdx; ci++) {
          dx = nx - cps[ci].x; dy = ny - cps[ci].y;
          dist = Math.sqrt(dx * dx + dy * dy);
          if (dist <= hitRadius && dist < bestDist) { bestDist = dist; bestIdx = ci; }
        }
        if (bestIdx !== -1) {
          for (ci = 0; ci <= bestIdx; ci++) {
            if (!hits[ci]) {
              hits[ci] = true; res.hit = true;
              res.sparklePts.push({ x: cps[ci].x * w, y: cps[ci].y * h });
            }
          }
          state.offPathStreak = 0;
          var hitCount = 0;
          for (ci = 0; ci < hits.length; ci++) { if (hits[ci]) { hitCount++; } }
          var ratio = hitCount / hits.length;
          var nearEnd = hits[hits.length - 1] || (hits.length >= 2 && hits[hits.length - 2]);
          if ((ratio >= 0.80 && nearEnd) || ratio >= 0.90) {
            doneFlags[state.activeIdx] = true;
            res.completedStroke = true;
            var mid = cps[Math.floor(cps.length / 2)];
            var end = cps[cps.length - 1];
            res.sparklePts.push({ x: mid.x * w, y: mid.y * h });
            res.sparklePts.push({ x: end.x * w, y: end.y * h });
            advanceStroke();
            res.allDone = state.allDone;
          }
          recomputePct(); res.pct = state.pct;
        } else if (!isStart) {
          var minAny = 999;
          for (ci = 0; ci < cps.length; ci++) {
            dx = nx - cps[ci].x; dy = ny - cps[ci].y;
            dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < minAny) { minAny = dist; }
          }
          if (minAny > 0.19) {
            state.offPathStreak++;
            if (state.offPathStreak >= 7) {
              state.offPathStreak = 0; state.nudgeTimer = 30; res.nudge = true;
            }
          }
        }
        return res;
      }
    };
  }

  function spawnParticles(list, x, y, count, colors) {
    var i, ang, spd;
    for (i = 0; i < count; i++) {
      ang = (Math.PI * 2 * i) / count + Math.random() * 0.6;
      spd = 1.4 + Math.random() * 2.8;
      list.push({
        x: x, y: y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.8,
        life: 1.0, size: 3 + Math.random() * 4.5,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function drawStar(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.beginPath();
    var i, a, rr;
    for (i = 0; i < 10; i++) {
      a = (i * Math.PI) / 5 - Math.PI / 2;
      rr = (i % 2 === 0) ? r : r * 0.45;
      if (i === 0) { ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      else { ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  function pulseDoneButton(canvas) {
    var parent = canvas.closest ? canvas.closest('.card, .act-card, .panel, main') : doc;
    if (!parent) { parent = doc; }
    var btns = parent.querySelectorAll('button');
    var i, txt, cls;
    for (i = 0; i < btns.length; i++) {
      if (btns[i].className && btns[i].className.indexOf('tr-replay-btn') !== -1) { continue; }
      txt = (btns[i].textContent || '').replace(/\s+/g, ' ');
      cls = btns[i].className || '';
      if (/(تم|أحسنت|التالي|إرسال|تحقق|Done|Finish|Next|Check|Submit)/i.test(txt) ||
          /(primary|success|done)/i.test(cls)) {
        if (cls.indexOf('tr-done-pulse') === -1) {
          btns[i].className = (cls + ' tr-done-pulse').replace(/^\s+/, '');
        }
        return btns[i];
      }
    }
    return null;
  }

  function clearDonePulse() {
    var nodes = doc.querySelectorAll('.tr-done-pulse');
    var i;
    for (i = 0; i < nodes.length; i++) {
      nodes[i].className = nodes[i].className.replace(/\s*tr-done-pulse/g, '');
    }
  }

  function ensureHud(canvas, lang, onReplay) {
    var hudId = 'trHud_' + (canvas.id || 'main');
    var existing = doc.getElementById(hudId);
    if (existing && existing.parentNode) { existing.parentNode.removeChild(existing); }
    if (!canvas.parentNode) { return null; }
    var hud = doc.createElement('div');
    hud.id = hudId; hud.className = 'tr-hud';
    hud.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

    var textWrap = doc.createElement('span'); textWrap.className = 'tr-hud-text';
    var badge = doc.createElement('span'); badge.className = 'tr-step-badge'; badge.textContent = '1';
    var label = doc.createElement('span'); label.className = 'tr-hud-label';
    var dots = doc.createElement('span'); dots.className = 'tr-stroke-dots';
    textWrap.appendChild(badge); textWrap.appendChild(label); textWrap.appendChild(dots);

    var barWrap = doc.createElement('div'); barWrap.className = 'tr-bar-wrap';
    var barFill = doc.createElement('div'); barFill.className = 'tr-bar-fill';
    barWrap.appendChild(barFill);

    var replay = doc.createElement('button');
    replay.type = 'button'; replay.className = 'tr-replay-btn';
    replay.textContent = lang === 'ar' ? '▶ تلميح' : '▶ Hint';
    replay.onclick = function (ev) {
      if (ev && ev.stopPropagation) { ev.stopPropagation(); }
      if (onReplay) { onReplay(); }
    };

    hud.appendChild(textWrap); hud.appendChild(barWrap); hud.appendChild(replay);
    canvas.parentNode.insertBefore(hud, canvas);
    return { root: hud, badge: badge, label: label, dots: dots, bar: barFill, replay: replay };
  }

  function updateHud(hud, tracker, lang) {
    if (!hud || !tracker || !tracker.hasStrokes) { return; }
    var st = tracker.state;
    var isAr = (lang === 'ar');
    if (st.allDone) {
      hud.root.className = 'tr-hud tr-hud-done';
      hud.badge.textContent = '✓';
      hud.label.textContent = isAr ? 'أحسنت يا أريب! اضغط تم' : 'Awesome, Areeb! Tap Done';
      hud.bar.style.width = '100%';
    } else {
      hud.root.className = 'tr-hud';
      var cur = st.activeIdx + 1, tot = st.totalStrokes;
      var curObj = tracker.strokes[st.activeIdx];
      var isDot = !!(curObj && curObj.type === 'd');
      hud.badge.textContent = String(cur);
      if (isDot) {
        hud.label.textContent = isAr ? ('اضغط النقطة ' + cur) : ('Tap dot ' + cur);
      } else {
        hud.label.textContent = isAr ? ('الخطوة ' + cur + ' من ' + tot) : ('Step ' + cur + ' of ' + tot);
      }
      hud.bar.style.width = st.pct + '%';
    }
    while (hud.dots.firstChild) { hud.dots.removeChild(hud.dots.firstChild); }
    var i, d;
    for (i = 0; i < st.totalStrokes; i++) {
      d = doc.createElement('span');
      d.className = 'tr-stroke-dot' + (st.doneFlags[i] ? ' is-done' : (i === st.activeIdx && !st.allDone ? ' is-active' : ''));
      hud.dots.appendChild(d);
    }
  }

  function createSession(canvas, opts) {
    if (!canvas || !canvas.getContext) { return null; }
    opts = opts || {};
    var id = canvas.id || ('anon_' + Math.random());
    if (SESSIONS[id]) { SESSIONS[id].destroy(); }

    var ctx = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;
    var glyph = opts.glyph || 'أ';
    var lang = opts.lang || (isRtlGlyph(glyph) ? 'ar' : 'en');
    var worldId = opts.worldId || '';
    var wc = getWorldColors(worldId);

    var inkCanvas = doc.createElement('canvas');
    inkCanvas.width = w; inkCanvas.height = h;
    var inkCtx = inkCanvas.getContext('2d');

    var tracker = createTracker(glyph, w, h);
    var particles = [];
    var animP = -1, animStartTs = 0;
    var animDur = Math.max(1800, getStrokeCount(glyph) * 1100);
    var rafId = null, destroyed = false, lastDrawPt = null, hud = null, celebratoryFired = false;

    function playHint() { animP = 0; animStartTs = 0; }

    if (opts.showHud !== false && tracker.hasStrokes) {
      hud = ensureHud(canvas, lang, playHint);
      updateHud(hud, tracker, lang);
    }

    function renderFrame(ts) {
      if (destroyed) { return; }
      if (!doc.body.contains(canvas)) { destroy(); return; }
      tracker.state.pulse += 0.11;
      if (tracker.state.nudgeTimer > 0) { tracker.state.nudgeTimer--; }

      ctx.clearRect(0, 0, w, h);
      drawGuide(ctx, w, h, glyph, tracker.state, worldId);
      ctx.drawImage(inkCanvas, 0, 0);

      if (animP >= 0) {
        if (!animStartTs) { animStartTs = ts || Date.now(); }
        animP = ((ts || Date.now()) - animStartTs) / animDur;
        if (animP >= 1) {
          animP = -1;
        } else {
          var ti, tp, pt;
          for (ti = 5; ti >= 1; ti--) {
            tp = animP - ti * 0.018;
            if (tp >= 0) {
              pt = getAnimPoint(glyph, w, h, tp);
              if (pt.drawing) {
                ctx.save();
                ctx.fillStyle = 'rgba(250, 204, 21, ' + (0.55 - ti * 0.09).toFixed(2) + ')';
                ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(4, 11 - ti * 1.4), 0, Math.PI * 2); ctx.fill();
                ctx.restore();
              }
            }
          }
          var ap = getAnimPoint(glyph, w, h, animP);
          ctx.save();
          ctx.beginPath(); ctx.arc(ap.x, ap.y, ap.isDot ? 15 : 12, 0, Math.PI * 2);
          ctx.fillStyle = '#facc15'; ctx.fill();
          ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
          ctx.restore();
          drawStar(ctx, ap.x, ap.y, ap.isDot ? 8 : 6.5, '#ffffff', 0.95);
        }
      }

      var pi, p;
      for (pi = particles.length - 1; pi >= 0; pi--) {
        p = particles[pi];
        p.x += p.vx; p.y += p.vy; p.vy += 0.09; p.life -= 0.032;
        if (p.life <= 0) { particles.splice(pi, 1); }
        else { drawStar(ctx, p.x, p.y, p.size * p.life, p.color, p.life); }
      }
      rafId = win.requestAnimationFrame(renderFrame);
    }

    function destroy() {
      destroyed = true;
      if (rafId && win.cancelAnimationFrame) { win.cancelAnimationFrame(rafId); rafId = null; }
      if (hud && hud.root && hud.root.parentNode) { hud.root.parentNode.removeChild(hud.root); }
      if (SESSIONS[id] === api) { delete SESSIONS[id]; }
    }

    function fireCompletion() {
      if (celebratoryFired) { return; }
      celebratoryFired = true;
      var k;
      for (k = 0; k < 4; k++) {
        spawnParticles(particles, w * (0.28 + Math.random() * 0.44), h * (0.26 + Math.random() * 0.44), 10, ['#facc15', '#10b981', '#06b6d4', '#f472b6', '#ffffff']);
      }
      try { if (win.navigator && win.navigator.vibrate) { win.navigator.vibrate(25); } } catch (e) {}
      pulseDoneButton(canvas);
      if (opts.onAllDone) { opts.onAllDone(); }
    }

    function handleOutcome(out) {
      if (!out) { return; }
      var si;
      if (out.sparklePts && out.sparklePts.length > 0) {
        for (si = 0; si < out.sparklePts.length; si++) {
          spawnParticles(particles, out.sparklePts[si].x, out.sparklePts[si].y, out.completedStroke ? 12 : 4, ['#facc15', '#22c55e', '#38bdf8']);
        }
      }
      if (out.completedStroke && !out.allDone) {
        try { if (win.navigator && win.navigator.vibrate) { win.navigator.vibrate(14); } } catch (e) {}
      }
      if (hud) { updateHud(hud, tracker, lang); }
      if (out.allDone) { fireCompletion(); }
    }

    var api = {
      id: id, tracker: tracker, playHint: playHint, destroy: destroy,
      onStart: function (pt) {
        lastDrawPt = pt;
        var out = tracker.processPoint(pt.x, pt.y, true);
        if (out.isDot && out.hit) {
          inkCtx.save();
          inkCtx.fillStyle = wc.pen[out.strokeIdx % wc.pen.length];
          inkCtx.beginPath(); inkCtx.arc(pt.x, pt.y, Math.max(10, Math.min(w, h) * 0.036), 0, Math.PI * 2); inkCtx.fill();
          inkCtx.restore();
        }
        handleOutcome(out);
        return out;
      },
      onMove: function (pt) {
        if (lastDrawPt) {
          var colorIdx = Math.min(tracker.state.activeIdx, wc.pen.length - 1);
          inkCtx.save();
          inkCtx.strokeStyle = wc.pen[colorIdx % wc.pen.length];
          inkCtx.lineWidth = Math.max(14, Math.min(w, h) * 0.048);
          inkCtx.lineCap = 'round'; inkCtx.lineJoin = 'round';
          inkCtx.beginPath(); inkCtx.moveTo(lastDrawPt.x, lastDrawPt.y); inkCtx.lineTo(pt.x, pt.y); inkCtx.stroke();
          inkCtx.restore();
        }
        lastDrawPt = pt;
        var out = tracker.processPoint(pt.x, pt.y, false);
        handleOutcome(out);
        return out;
      },
      onEnd: function () { lastDrawPt = null; },
      reset: function () {
        inkCtx.clearRect(0, 0, w, h);
        tracker.reset(); particles = []; animP = -1; celebratoryFired = false;
        clearDonePulse();
        if (hud) { updateHud(hud, tracker, lang); }
      }
    };

    SESSIONS[id] = api;
    canvas._areebTraceSession = api;
    if (win.requestAnimationFrame) { rafId = win.requestAnimationFrame(renderFrame); }
    else { ctx.clearRect(0, 0, w, h); drawGuide(ctx, w, h, glyph, tracker.state, worldId); }
    return api;
  }

  function resetCanvas(canvasId) {
    if (SESSIONS[canvasId]) { SESSIONS[canvasId].reset(); return true; }
    clearDonePulse();
    return false;
  }

  function getSession(canvasId) { return SESSIONS[canvasId] || null; }

  function destroyAll() {
    var k;
    for (k in SESSIONS) { if (SESSIONS.hasOwnProperty(k)) { SESSIONS[k].destroy(); } }
    clearDonePulse();
  }

  win.AREEB_TRACE = {
    version: '1.0',
    hasGlyph: hasGlyph,
    isRtl: isRtlGlyph,
    getStrokeCount: getStrokeCount,
    drawGuide: drawGuide,
    getAnimPoint: getAnimPoint,
    createSession: createSession,
    getSession: getSession,
    resetCanvas: resetCanvas,
    destroyAll: destroyAll
  };
})(window, document);
