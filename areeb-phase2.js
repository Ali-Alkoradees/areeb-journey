/* =====================================================================
   رحلة أريب — المرحلة 2 (ES5 خالص لـ Dansat TV / TV Bro Chrome 83 و iPad)
   1) الشخصية المرافقة (SVG) لـ 4 عوالم × 4 تعبيرات حيّة
   2) مسار التقدّم المتحرك نحو الكنز
   3) لوحة التتبّع بمسار منقّط + نقطة بداية + علم نهاية
   4) صندوق الكنز المتحرك ورشّة النجوم
   5) رسوم SVG موحّدة لملصقات العوالم الـ 24
   لا يعدّل STATE أو الصوت أو PeerJS مطلقاً.
   ===================================================================== */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- أدوات مساعدة ---------- */
  function getCurrentWorld() {
    var cls = (document.body && document.body.className) ? document.body.className : '';
    if (cls.indexOf('world-space') !== -1) { return 'space'; }
    if (cls.indexOf('world-dino') !== -1) { return 'dino'; }
    if (cls.indexOf('world-sea') !== -1) { return 'sea'; }
    return 'cars';
  }

  function hasClass(el, name) {
    if (!el || !el.className || typeof el.className !== 'string') { return false; }
    return (' ' + el.className + ' ').indexOf(' ' + name + ' ') !== -1;
  }

  function addClass(el, name) {
    if (el && !hasClass(el, name)) {
      el.className = (el.className ? el.className + ' ' : '') + name;
    }
  }

  function trimText(s) {
    return String(s || '').replace(/^\s+|\s+$/g, '');
  }

  function normAr(s) {
    return trimText(s).replace(/[\u064B-\u065F\u0670]/g, '');
  }

  function isInsideP2(node) {
    var cur = node;
    while (cur && cur !== document.body) {
      if (cur.getAttribute && cur.getAttribute('data-p2') === '1') { return true; }
      cur = cur.parentNode;
    }
    return false;
  }

  function wrapSvg(inner, vb) {
    return '<svg xmlns="' + NS + '" viewBox="' + (vb || '0 0 64 64') + '" aria-hidden="true">' + inner + '</svg>';
  }

  function starPath(cx, cy, outerR, innerR, pts) {
    var d = '';
    var i, ang, r, x, y;
    for (i = 0; i < pts * 2; i++) {
      ang = (i * Math.PI / pts) - (Math.PI / 2);
      r = (i % 2 === 0) ? outerR : innerR;
      x = cx + Math.cos(ang) * r;
      y = cy + Math.sin(ang) * r;
      d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
    }
    return d + 'Z';
  }

  /* ---------- عناصر المسار الصغيرة ---------- */
  var MINI_STAR_GOLD = wrapSvg('<path d="' + starPath(12, 12, 10, 4.8, 5) + '" fill="#facc15" stroke="#ca8a04" stroke-width="1.6" stroke-linejoin="round"/>', '0 0 24 24');
  var MINI_STAR_DIM = wrapSvg('<path d="' + starPath(12, 12, 9.5, 4.6, 5) + '" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5" stroke-linejoin="round"/>', '0 0 24 24');

  var START_FLAG_SVG = wrapSvg(
    '<rect x="5" y="4" width="3.5" height="22" rx="1.5" fill="#475569"/>' +
    '<path d="M8.5,5 L24,8.5 L24,18 L8.5,14.5 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<circle cx="15.5" cy="11.2" r="2.2" fill="#ffffff"/>',
    '0 0 28 28'
  );

  var MINI_CHEST_SVG = wrapSvg(
    '<rect x="5" y="18" width="30" height="17" rx="4" fill="#b45309" stroke="#78350f" stroke-width="2"/>' +
    '<path d="M5,20 C5,12 10,9 20,9 C30,9 35,12 35,20 Z" fill="#d97706" stroke="#78350f" stroke-width="2"/>' +
    '<rect x="5" y="19" width="30" height="4" fill="#fbbf24"/>' +
    '<rect x="16" y="17" width="8" height="9" rx="2" fill="#fde047" stroke="#92400e" stroke-width="1.6"/>' +
    '<circle cx="20" cy="21" r="1.4" fill="#78350f"/>',
    '0 0 40 40'
  );

  /* أيقونات المركبة/البطل المتحرك على المسار (موجهة لليمين افتراضياً) */
  function getRunnerSvg(world) {
    if (world === 'space') {
      return wrapSvg(
        '<path d="M8,28 L16,22 L16,38 L8,34 Z" fill="#ef4444"/>' +
        '<path d="M4,31 C4,28 11,26 15,31 C11,36 4,34 4,31 Z" fill="#fbbf24"/>' +
        '<path d="M16,20 C34,14 50,22 57,31 C50,40 34,48 16,42 Z" fill="#f8fafc" stroke="#334155" stroke-width="2.5"/>' +
        '<path d="M44,20 C50,23 55,27 57,31 C55,35 50,39 44,42 Z" fill="#ef4444"/>' +
        '<circle cx="33" cy="31" r="6.5" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>' +
        '<circle cx="31" cy="29" r="2" fill="#e0f2fe"/>',
        '0 0 64 64'
      );
    }
    if (world === 'dino') {
      return wrapSvg(
        '<path d="M8,40 C12,34 22,30 28,29 L33,18 C36,12 46,12 52,18 C57,22 56,30 48,32 L42,32 L44,46 C44,50 40,52 36,50 L20,50 C14,50 8,46 8,40 Z" fill="#22c55e" stroke="#15803d" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="45" cy="21" r="3" fill="#0f172a"/>' +
        '<circle cx="46" cy="20" r="1" fill="#ffffff"/>' +
        '<circle cx="24" cy="39" r="3" fill="#fde047"/>' +
        '<circle cx="33" cy="41" r="2.5" fill="#fde047"/>',
        '0 0 64 64'
      );
    }
    if (world === 'sea') {
      return wrapSvg(
        '<path d="M12,32 C12,20 26,15 41,18 C52,20 57,27 57,34 C57,42 48,47 34,47 C20,47 12,41 12,32 Z" fill="#0ea5e9" stroke="#0369a1" stroke-width="2.4"/>' +
        '<path d="M14,34 L4,24 L8,34 L4,44 Z" fill="#0284c7" stroke="#0369a1" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M22,40 C30,45 44,45 53,39 C47,45 34,47 22,40 Z" fill="#e0f2fe"/>' +
        '<circle cx="46" cy="29" r="3" fill="#0f172a"/>' +
        '<circle cx="47" cy="28" r="1" fill="#ffffff"/>' +
        '<path d="M36,15 C34,10 31,9 29,12 M38,15 C40,9 44,9 46,12" stroke="#7dd3fc" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
        '0 0 64 64'
      );
    }
    return wrapSvg(
      '<path d="M12,37 L18,24 C20,20 25,18 33,18 L43,18 C48,18 51,21 53,27 L58,31 C60,33 60,37 57,40 L12,40 C9,40 8,37 12,37 Z" fill="#f97316" stroke="#9a3412" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M23,23 L38,23 L43,31 L20,31 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<rect x="14" y="34" width="38" height="3.5" rx="1.5" fill="#fde047"/>' +
      '<circle cx="21" cy="43" r="7.5" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="21" cy="43" r="3.2" fill="#e2e8f0"/>' +
      '<circle cx="46" cy="43" r="7.5" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="46" cy="43" r="3.2" fill="#e2e8f0"/>',
      '0 0 64 64'
    );
  }

  /* ---------- الشخصيات المرافقة (Buddy Mascots × 4 تعبيرات) ---------- */
  function eyesSvg(lx, rx, y, mood) {
    if (mood === 'happy') {
      return '<g class="p2-eyes">' +
        '<path d="M' + (lx - 4) + ',' + (y + 1) + ' Q' + lx + ',' + (y - 5) + ' ' + (lx + 4) + ',' + (y + 1) + '" fill="none" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round"/>' +
        '<path d="M' + (rx - 4) + ',' + (y + 1) + ' Q' + rx + ',' + (y - 5) + ' ' + (rx + 4) + ',' + (y + 1) + '" fill="none" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round"/>' +
        '</g>';
    }
    var py = (mood === 'think') ? (y - 1.2) : y;
    var px = (mood === 'think') ? 1 : 0;
    return '<g class="p2-eyes">' +
      '<circle cx="' + lx + '" cy="' + y + '" r="4.6" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>' +
      '<circle cx="' + (lx + px) + '" cy="' + py + '" r="2.4" fill="#0f172a"/>' +
      '<circle cx="' + (lx + px + 1) + '" cy="' + (py - 1) + '" r="0.9" fill="#ffffff"/>' +
      '<circle cx="' + rx + '" cy="' + y + '" r="4.6" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>' +
      '<circle cx="' + (rx + px) + '" cy="' + py + '" r="2.4" fill="#0f172a"/>' +
      '<circle cx="' + (rx + px + 1) + '" cy="' + (py - 1) + '" r="0.9" fill="#ffffff"/>' +
      '</g>';
  }

  function mouthSvg(cx, y, mood) {
    if (mood === 'happy') {
      return '<path d="M' + (cx - 8) + ',' + (y - 1) + ' Q' + cx + ',' + (y + 10) + ' ' + (cx + 8) + ',' + (y - 1) + ' Z" fill="#ef4444" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>';
    }
    if (mood === 'encourage') {
      return '<path d="M' + (cx - 6) + ',' + (y + 1) + ' Q' + cx + ',' + (y + 6) + ' ' + (cx + 6) + ',' + (y + 1) + '" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>';
    }
    if (mood === 'think') {
      return '<circle cx="' + (cx + 2) + '" cy="' + (y + 2) + '" r="2.8" fill="none" stroke="#0f172a" stroke-width="2.2"/>';
    }
    return '<path d="M' + (cx - 6) + ',' + y + ' Q' + cx + ',' + (y + 7) + ' ' + (cx + 6) + ',' + y + '" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>';
  }

  function getMascotSparkles(mood) {
    if (mood === 'happy') {
      return '<path d="' + starPath(12, 14, 5.5, 2.5, 4) + '" fill="#facc15"/>' +
        '<path d="' + starPath(68, 12, 6, 2.8, 4) + '" fill="#f472b6"/>';
    }
    if (mood === 'encourage') {
      return '<path d="M64,18 C64,14 69,14 69,18 C69,21 64,24 64,24 C64,24 59,21 59,18 C59,14 64,14 64,18 Z" fill="#fb7185"/>';
    }
    if (mood === 'think') {
      return '<circle cx="66" cy="14" r="3" fill="#38bdf8"/><circle cx="72" cy="8" r="2" fill="#93c5fd"/>';
    }
    return '';
  }

  function getMascotSvg(world, mood) {
    var m = mood || 'idle';
    var sp = getMascotSparkles(m);
    if (world === 'space') {
      return wrapSvg(
        '<circle cx="40" cy="40" r="34" fill="#e0e7ff" stroke="#818cf8" stroke-width="3"/>' +
        '<line x1="40" y1="8" x2="40" y2="19" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="40" cy="8" r="4.5" fill="#fbbf24" stroke="#b45309" stroke-width="1.5"/>' +
        '<rect x="18" y="21" width="44" height="39" rx="18" fill="#ffffff" stroke="#475569" stroke-width="2.8"/>' +
        '<rect x="24" y="28" width="32" height="23" rx="11" fill="#dbeafe" stroke="#3b82f6" stroke-width="2"/>' +
        '<circle cx="26" cy="45" r="3.2" fill="#fda4af" opacity="0.7"/>' +
        '<circle cx="54" cy="45" r="3.2" fill="#fda4af" opacity="0.7"/>' +
        eyesSvg(33, 47, 37, m) +
        mouthSvg(40, 44, m) +
        '<rect x="28" y="60" width="24" height="10" rx="5" fill="#6366f1"/>' +
        sp,
        '0 0 80 80'
      );
    }
    if (world === 'dino') {
      return wrapSvg(
        '<circle cx="40" cy="40" r="34" fill="#dcfce7" stroke="#4ade80" stroke-width="3"/>' +
        '<circle cx="26" cy="18" r="6" fill="#facc15" stroke="#ca8a04" stroke-width="1.8"/>' +
        '<circle cx="40" cy="14" r="7" fill="#facc15" stroke="#ca8a04" stroke-width="1.8"/>' +
        '<circle cx="54" cy="18" r="6" fill="#facc15" stroke="#ca8a04" stroke-width="1.8"/>' +
        '<rect x="17" y="21" width="46" height="43" rx="20" fill="#22c55e" stroke="#15803d" stroke-width="2.8"/>' +
        '<ellipse cx="40" cy="54" rx="15" ry="9" fill="#bbf7d0"/>' +
        '<circle cx="27" cy="45" r="3.5" fill="#fda4af" opacity="0.65"/>' +
        '<circle cx="53" cy="45" r="3.5" fill="#fda4af" opacity="0.65"/>' +
        eyesSvg(31, 49, 36, m) +
        mouthSvg(40, 44, m) +
        sp,
        '0 0 80 80'
      );
    }
    if (world === 'sea') {
      return wrapSvg(
        '<circle cx="40" cy="40" r="34" fill="#cffafe" stroke="#22d3ee" stroke-width="3"/>' +
        '<path d="M40,19 C36,9 28,9 27,15 M40,19 C44,9 52,9 53,15" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M16,42 C16,25 27,20 40,20 C53,20 64,25 64,42 C64,57 54,64 40,64 C26,64 16,57 16,42 Z" fill="#0ea5e9" stroke="#0369a1" stroke-width="2.8"/>' +
        '<ellipse cx="40" cy="54" rx="16" ry="8" fill="#e0f2fe"/>' +
        '<circle cx="25" cy="45" r="3.5" fill="#fda4af" opacity="0.7"/>' +
        '<circle cx="55" cy="45" r="3.5" fill="#fda4af" opacity="0.7"/>' +
        eyesSvg(32, 48, 37, m) +
        mouthSvg(40, 45, m) +
        sp,
        '0 0 80 80'
      );
    }
    return wrapSvg(
      '<circle cx="40" cy="40" r="34" fill="#ffedd5" stroke="#fb923c" stroke-width="3"/>' +
      '<rect x="14" y="54" width="12" height="12" rx="4" fill="#1e293b"/>' +
      '<rect x="54" y="54" width="12" height="12" rx="4" fill="#1e293b"/>' +
      '<path d="M18,37 L23,22 C25,18 30,16 40,16 C50,16 55,18 57,22 L62,37 Z" fill="#f97316" stroke="#9a3412" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M25,24 C27,21 53,21 55,24 L57,36 L23,36 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>' +
      '<rect x="11" y="36" width="58" height="22" rx="9" fill="#fb923c" stroke="#9a3412" stroke-width="2.6"/>' +
      '<rect x="35" y="16" width="10" height="5" rx="2" fill="#fde047"/>' +
      '<circle cx="20" cy="47" r="5" fill="#fef08a" stroke="#ca8a04" stroke-width="1.6"/>' +
      '<circle cx="60" cy="47" r="5" fill="#fef08a" stroke="#ca8a04" stroke-width="1.6"/>' +
      eyesSvg(32, 48, 30, m) +
      mouthSvg(40, 44, m) +
      sp,
      '0 0 80 80'
    );
  }

  function getMascotText(mood, isTrace) {
    if (mood === 'happy') { return 'أحسنت يا أريب! بطل!'; }
    if (mood === 'encourage') { return 'قريب! جرّب مرة ثانية'; }
    if (mood === 'think') { return isTrace ? 'اتّبع النقاط يا بطل!' : 'فكّر بهدوء يا أريب!'; }
    return 'هيا نلعب يا أريب!';
  }

  /* ---------- ملصقات العوالم الـ 24 (SVG موحّدة الأسلوب) ---------- */
  var STICKERS_SVG = {
    'سيارة سباق': wrapSvg(
      '<path d="M6,40 L14,27 C17,23 24,20 35,20 L46,20 C51,20 55,24 58,31 L60,40 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M22,25 L41,25 L45,32 L19,32 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.6"/>' +
      '<path d="M8,33 L13,26 L16,33 Z" fill="#991b1b"/>' +
      '<rect x="10" y="34" width="46" height="4" rx="2" fill="#facc15"/>' +
      '<circle cx="20" cy="44" r="8" fill="#1e293b"/><circle cx="20" cy="44" r="3.5" fill="#e2e8f0"/>' +
      '<circle cx="47" cy="44" r="8" fill="#1e293b"/><circle cx="47" cy="44" r="3.5" fill="#e2e8f0"/>'
    ),
    'سيارة إطفاء': wrapSvg(
      '<rect x="6" y="23" width="38" height="21" rx="4" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.2"/>' +
      '<path d="M44,27 L55,27 C58,27 59,30 59,34 L59,44 L44,44 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.2"/>' +
      '<rect x="46" y="30" width="9" height="7" rx="1.5" fill="#bae6fd"/>' +
      '<rect x="10" y="16" width="30" height="5" rx="2" fill="#f8fafc" stroke="#64748b" stroke-width="1.6"/>' +
      '<line x1="16" y1="16" x2="16" y2="21" stroke="#64748b" stroke-width="1.5"/><line x1="25" y1="16" x2="25" y2="21" stroke="#64748b" stroke-width="1.5"/><line x1="34" y1="16" x2="34" y2="21" stroke="#64748b" stroke-width="1.5"/>' +
      '<rect x="47" y="21" width="6" height="5" rx="2" fill="#38bdf8"/>' +
      '<rect x="8" y="36" width="34" height="3" fill="#fde047"/>' +
      '<circle cx="18" cy="46" r="7.5" fill="#1e293b"/><circle cx="18" cy="46" r="3.2" fill="#e2e8f0"/>' +
      '<circle cx="49" cy="46" r="7.5" fill="#1e293b"/><circle cx="49" cy="46" r="3.2" fill="#e2e8f0"/>'
    ),
    'دورية ذكية': wrapSvg(
      '<path d="M8,39 L15,24 C17,20 22,19 32,19 C42,19 46,20 49,24 L56,39 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<rect x="20" y="30" width="24" height="12" fill="#f8fafc"/>' +
      '<path d="M20,23 L44,23 L47,30 L17,30 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.5"/>' +
      '<rect x="25" y="13" width="7" height="6" rx="2" fill="#ef4444"/><rect x="32" y="13" width="7" height="6" rx="2" fill="#38bdf8"/>' +
      '<path d="' + starPath(32, 36, 4.8, 2.2, 5) + '" fill="#fbbf24"/>' +
      '<circle cx="19" cy="44" r="7.5" fill="#1e293b"/><circle cx="19" cy="44" r="3" fill="#e2e8f0"/>' +
      '<circle cx="46" cy="44" r="7.5" fill="#1e293b"/><circle cx="46" cy="44" r="3" fill="#e2e8f0"/>'
    ),
    'جرّار قوي': wrapSvg(
      '<rect x="40" y="15" width="4" height="14" rx="1.5" fill="#475569"/>' +
      '<circle cx="42" cy="11" r="3.5" fill="#cbd5e1"/><circle cx="48" cy="8" r="2.5" fill="#e2e8f0"/>' +
      '<path d="M12,18 L31,18 L35,31 L35,42 L12,42 Z" fill="#16a34a" stroke="#14532d" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<rect x="17" y="21" width="12" height="10" rx="2" fill="#bae6fd" stroke="#0284c7" stroke-width="1.5"/>' +
      '<rect x="35" y="27" width="19" height="15" rx="4" fill="#22c55e" stroke="#14532d" stroke-width="2.2"/>' +
      '<circle cx="20" cy="44" r="11" fill="#1e293b"/><circle cx="20" cy="44" r="5" fill="#facc15"/>' +
      '<circle cx="48" cy="47" r="7" fill="#1e293b"/><circle cx="48" cy="47" r="3" fill="#facc15"/>'
    ),
    'كأس أريب': wrapSvg(
      '<path d="M18,17 C8,17 8,30 19,31 M46,17 C56,17 56,30 45,31" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M18,12 L46,12 L43,31 C42,39 37,42 32,42 C27,42 22,39 21,31 Z" fill="#facc15" stroke="#b45309" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<rect x="28" y="42" width="8" height="7" fill="#d97706"/>' +
      '<rect x="19" y="48" width="26" height="8" rx="3" fill="#92400e" stroke="#78350f" stroke-width="2"/>' +
      '<path d="' + starPath(32, 25, 7, 3.2, 5) + '" fill="#fffbeb" stroke="#d97706" stroke-width="1.2"/>'
    ),
    'إشارة ذكية': wrapSvg(
      '<rect x="29" y="48" width="6" height="12" rx="2" fill="#475569"/>' +
      '<rect x="20" y="6" width="24" height="44" rx="8" fill="#1e293b" stroke="#0f172a" stroke-width="2.4"/>' +
      '<circle cx="32" cy="17" r="6" fill="#ef4444"/><circle cx="30" cy="15" r="2" fill="#fecaca"/>' +
      '<circle cx="32" cy="29" r="6" fill="#facc15"/><circle cx="30" cy="27" r="2" fill="#fef9c3"/>' +
      '<circle cx="32" cy="41" r="6" fill="#22c55e"/><circle cx="30" cy="39" r="2" fill="#bbf7d0"/>'
    ),
    'صاروخ أريب': wrapSvg(
      '<path d="M26,48 L32,60 L38,48 Z" fill="#fbbf24"/>' +
      '<path d="M28,48 L32,56 L36,48 Z" fill="#ef4444"/>' +
      '<path d="M20,38 L12,48 L22,46 Z M44,38 L52,48 L42,46 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M32,6 C41,14 45,28 43,46 L21,46 C19,28 23,14 32,6 Z" fill="#f8fafc" stroke="#334155" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M24,18 C27,12 29,9 32,6 C35,9 37,12 40,18 Z" fill="#ef4444"/>' +
      '<circle cx="32" cy="29" r="6.5" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>' +
      '<circle cx="30" cy="27" r="2" fill="#e0f2fe"/>'
    ),
    'القمر المنير': wrapSvg(
      '<path d="M38,10 A22,22 0 1,0 52,46 A18,18 0 1,1 38,10 Z" fill="#fde047" stroke="#ca8a04" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<circle cx="26" cy="30" r="2.2" fill="#0f172a"/>' +
      '<path d="M24,38 Q28,42 32,38" fill="none" stroke="#92400e" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="' + starPath(47, 17, 5, 2.2, 4) + '" fill="#facc15"/>' +
      '<path d="' + starPath(53, 30, 3.8, 1.8, 4) + '" fill="#bae6fd"/>'
    ),
    'كوكب زحل': wrapSvg(
      '<ellipse cx="32" cy="34" rx="28" ry="8" transform="rotate(-16 32 34)" fill="none" stroke="#38bdf8" stroke-width="5"/>' +
      '<circle cx="32" cy="32" r="16" fill="#fb923c" stroke="#c2410c" stroke-width="2.2"/>' +
      '<path d="M18,26 Q32,30 46,24" fill="none" stroke="#fed7aa" stroke-width="3.5" opacity="0.8"/>' +
      '<path d="M17,36 Q32,40 47,34" fill="none" stroke="#fde047" stroke-width="3" opacity="0.7"/>' +
      '<path d="M7,39 C18,45 42,38 56,28" fill="none" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round"/>'
    ),
    'رائد فضاء': wrapSvg(
      '<circle cx="32" cy="30" r="21" fill="#f8fafc" stroke="#475569" stroke-width="2.4"/>' +
      '<rect x="17" y="18" width="30" height="22" rx="11" fill="#1e3a8a" stroke="#38bdf8" stroke-width="2.2"/>' +
      '<circle cx="26" cy="28" r="2.2" fill="#e0f2fe"/><circle cx="38" cy="28" r="2.2" fill="#e0f2fe"/>' +
      '<path d="M27,34 Q32,38 37,34" fill="none" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="18" y="49" width="28" height="10" rx="5" fill="#6366f1" stroke="#3730a3" stroke-width="2"/>' +
      '<circle cx="52" cy="14" r="3" fill="#facc15"/>'
    ),
    'مذنب سريع': wrapSvg(
      '<path d="M8,46 Q24,34 44,22 L48,30 Q30,42 12,53 Z" fill="#38bdf8" opacity="0.7"/>' +
      '<path d="M16,42 Q30,32 45,23 L47,28 Q32,38 18,47 Z" fill="#fde047"/>' +
      '<path d="' + starPath(46, 22, 11, 5, 5) + '" fill="#fb923c" stroke="#9a3412" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="' + starPath(46, 22, 6, 3, 5) + '" fill="#fef08a"/>'
    ),
    'نجمة لامعة': wrapSvg(
      '<path d="' + starPath(32, 33, 24, 11.5, 5) + '" fill="#facc15" stroke="#ca8a04" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<circle cx="26" cy="30" r="2.4" fill="#0f172a"/><circle cx="38" cy="30" r="2.4" fill="#0f172a"/>' +
      '<circle cx="21" cy="35" r="2.6" fill="#fb7185" opacity="0.65"/><circle cx="43" cy="35" r="2.6" fill="#fb7185" opacity="0.65"/>' +
      '<path d="M27,37 Q32,42 37,37" fill="none" stroke="#92400e" stroke-width="2" stroke-linecap="round"/>'
    ),
    'تي ريكس': wrapSvg(
      '<path d="M14,48 L22,40 L26,26 C28,16 36,12 48,14 C55,15 58,21 56,28 L44,28 L44,33 L49,36 L44,38 L44,48 C44,54 38,56 34,53 L20,53 C14,53 12,50 14,48 Z" fill="#22c55e" stroke="#15803d" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<circle cx="41" cy="20" r="2.8" fill="#0f172a"/><circle cx="42" cy="19" r="0.9" fill="#ffffff"/>' +
      '<path d="M46,28 L48,31 L51,28 L53,31" fill="none" stroke="#ffffff" stroke-width="1.8"/>' +
      '<circle cx="28" cy="40" r="3" fill="#fde047"/>'
    ),
    'طويل العنق': wrapSvg(
      '<path d="M12,45 C18,40 28,36 34,36 L39,14 C41,9 51,9 53,15 C54,19 50,22 46,22 L44,38 L46,52 C46,54 41,54 40,51 L38,46 L26,46 L25,52 C24,54 19,54 19,51 L19,47 C14,48 10,47 12,45 Z" fill="#14b8a6" stroke="#0f766e" stroke-width="2.3" stroke-linejoin="round"/>' +
      '<circle cx="47" cy="15" r="2.2" fill="#0f172a"/>' +
      '<circle cx="29" cy="41" r="2.8" fill="#99f6e4"/><circle cx="36" cy="41" r="2.4" fill="#99f6e4"/>'
    ),
    'بيضة كنز': wrapSvg(
      '<path d="M32,10 C45,10 53,26 53,40 C53,51 44,56 32,56 C20,56 11,51 11,40 C11,26 19,10 32,10 Z" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>' +
      '<path d="M13,36 L22,29 L29,38 L37,29 L45,38 L52,33" fill="none" stroke="#f59e0b" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<circle cx="25" cy="21" r="3.5" fill="#4ade80"/><circle cx="39" cy="20" r="3" fill="#38bdf8"/><circle cx="30" cy="46" r="4" fill="#fb7185"/>'
    ),
    'نخلة خضراء': wrapSvg(
      '<path d="M30,56 Q33,40 31,24 L37,24 Q39,40 37,56 Z" fill="#92400e" stroke="#78350f" stroke-width="2"/>' +
      '<ellipse cx="34" cy="56" rx="14" ry="4" fill="#4ade80"/>' +
      '<path d="M34,24 C22,12 12,16 10,24 C18,22 26,22 34,24 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.8"/>' +
      '<path d="M34,24 C46,12 56,16 58,24 C50,22 42,22 34,24 Z" fill="#16a34a" stroke="#15803d" stroke-width="1.8"/>' +
      '<path d="M34,23 C25,8 19,6 14,10 C22,12 28,16 34,23 Z" fill="#4ade80" stroke="#15803d" stroke-width="1.8"/>' +
      '<path d="M34,23 C43,8 49,6 54,10 C46,12 40,16 34,23 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.8"/>' +
      '<circle cx="30" cy="26" r="3" fill="#b45309"/><circle cx="37" cy="27" r="3" fill="#b45309"/>'
    ),
    'بركان صغير': wrapSvg(
      '<path d="M24,18 C22,12 31,9 35,14 C40,11 45,17 40,21 Z" fill="#cbd5e1"/>' +
      '<path d="M8,54 L23,24 L41,24 L56,54 Z" fill="#78350f" stroke="#451a03" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M23,24 C26,30 29,28 31,36 C33,31 36,34 39,28 L41,24 Z" fill="#f97316"/>' +
      '<ellipse cx="32" cy="24" rx="9" ry="3.5" fill="#facc15"/>'
    ),
    'أثر قديم': wrapSvg(
      '<circle cx="32" cy="34" r="24" fill="#e7e5e4" stroke="#78716c" stroke-width="2.4"/>' +
      '<ellipse cx="32" cy="40" rx="10" ry="8" fill="#a8a29e"/>' +
      '<ellipse cx="20" cy="28" rx="4.5" ry="6.5" transform="rotate(-18 20 28)" fill="#a8a29e"/>' +
      '<ellipse cx="32" cy="23" rx="4.5" ry="7" fill="#a8a29e"/>' +
      '<ellipse cx="44" cy="28" rx="4.5" ry="6.5" transform="rotate(18 44 28)" fill="#a8a29e"/>'
    ),
    'حوت لطيف': wrapSvg(
      '<path d="M34,20 C32,12 26,11 24,16 M38,20 C40,12 46,11 48,16" fill="none" stroke="#38bdf8" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M10,36 L4,26 L12,30 L12,42 L4,46 Z" fill="#0284c7" stroke="#0369a1" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M12,35 C12,23 26,19 42,21 C53,23 58,30 58,37 C58,45 48,49 34,49 C20,49 12,43 12,35 Z" fill="#0ea5e9" stroke="#0369a1" stroke-width="2.3"/>' +
      '<path d="M22,43 C32,48 45,48 53,42 C46,48 33,49 22,43 Z" fill="#e0f2fe"/>' +
      '<circle cx="47" cy="33" r="2.6" fill="#0f172a"/><circle cx="48" cy="32" r="0.9" fill="#ffffff"/>'
    ),
    'دلفين مرح': wrapSvg(
      '<path d="M8,46 Q20,39 32,46 Q44,53 56,46" fill="none" stroke="#0ea5e9" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M15,38 C18,22 33,14 47,20 C51,22 54,26 57,28 L50,30 C44,24 31,24 25,35 L18,40 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M31,19 L34,12 L39,19 Z" fill="#0284c7"/>' +
      '<circle cx="47" cy="24" r="2" fill="#0f172a"/>'
    ),
    'أخطبوط ذكي': wrapSvg(
      '<path d="M18,40 C12,44 10,54 16,55 C20,56 22,48 24,42 M26,42 C24,52 26,57 30,57 M38,42 C40,52 38,57 34,57 M46,40 C52,44 54,54 48,55 C44,56 42,48 40,42" fill="none" stroke="#ec4899" stroke-width="5.5" stroke-linecap="round"/>' +
      '<circle cx="32" cy="28" r="17" fill="#f472b6" stroke="#be185d" stroke-width="2.4"/>' +
      '<circle cx="26" cy="27" r="3.4" fill="#ffffff"/><circle cx="26" cy="27" r="1.8" fill="#0f172a"/>' +
      '<circle cx="38" cy="27" r="3.4" fill="#ffffff"/><circle cx="38" cy="27" r="1.8" fill="#0f172a"/>' +
      '<path d="M27,34 Q32,39 37,34" fill="none" stroke="#9d174d" stroke-width="2.2" stroke-linecap="round"/>'
    ),
    'سلطعون': wrapSvg(
      '<path d="M12,24 C8,18 14,10 21,15 C19,19 19,21 22,22 C19,25 14,27 12,24 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>' +
      '<path d="M52,24 C56,18 50,10 43,15 C45,19 45,21 42,22 C45,25 50,27 52,24 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>' +
      '<line x1="25" y1="27" x2="25" y2="20" stroke="#991b1b" stroke-width="2.6"/><circle cx="25" cy="18" r="3" fill="#0f172a"/>' +
      '<line x1="39" y1="27" x2="39" y2="20" stroke="#991b1b" stroke-width="2.6"/><circle cx="39" cy="18" r="3" fill="#0f172a"/>' +
      '<ellipse cx="32" cy="39" rx="18" ry="12" fill="#f87171" stroke="#991b1b" stroke-width="2.4"/>' +
      '<path d="M16,44 L10,50 M22,48 L18,54 M48,44 L54,50 M42,48 L46,54" stroke="#b91c1c" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M27,40 Q32,44 37,40" fill="none" stroke="#7f1d1d" stroke-width="2" stroke-linecap="round"/>'
    ),
    'صدفة لؤلؤ': wrapSvg(
      '<path d="M10,36 C10,18 22,10 32,10 C42,10 54,18 54,36 L44,44 L20,44 Z" fill="#fbcfe8" stroke="#be185d" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M32,10 L32,38 M20,16 L27,40 M44,16 L37,40" stroke="#f472b6" stroke-width="2"/>' +
      '<path d="M12,42 C18,54 46,54 52,42 L42,38 L22,38 Z" fill="#f9a8d4" stroke="#be185d" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<circle cx="32" cy="38" r="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>' +
      '<circle cx="29" cy="35" r="2.2" fill="#e0f2fe"/>'
    ),
    'مرساة كنز': wrapSvg(
      '<circle cx="32" cy="14" r="6" fill="none" stroke="#fbbf24" stroke-width="4"/>' +
      '<line x1="32" y1="20" x2="32" y2="52" stroke="#1e3a8a" stroke-width="6" stroke-linecap="round"/>' +
      '<line x1="18" y1="27" x2="46" y2="27" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M12,38 C14,50 22,55 32,55 C42,55 50,50 52,38" fill="none" stroke="#1e3a8a" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M10,41 L14,32 L19,40 Z M54,41 L50,32 L45,40 Z" fill="#fbbf24"/>'
    )
  };

  var STICKERS_NORM = {};
  var sk;
  for (sk in STICKERS_SVG) {
    if (Object.prototype.hasOwnProperty.call(STICKERS_SVG, sk)) {
      STICKERS_NORM[normAr(sk)] = STICKERS_SVG[sk];
    }
  }

  /* ---------- صندوق الكنز الكبير المتحرك ---------- */
  function getSunburstSvg() {
    var rays = '';
    var i, a;
    for (i = 0; i < 12; i++) {
      a = i * 30;
      rays += '<polygon points="95,95 83,2 107,2" fill="#facc15" transform="rotate(' + a + ' 95 95)"/>';
    }
    return wrapSvg(rays, '0 0 190 190');
  }

  function getGrandTreasureSvg() {
    return wrapSvg(
      '<ellipse cx="78" cy="70" rx="46" ry="18" fill="#fef08a"/>' +
      '<circle cx="52" cy="68" r="10" fill="#facc15" stroke="#ca8a04" stroke-width="2.2"/>' +
      '<circle cx="72" cy="64" r="11" fill="#fde047" stroke="#ca8a04" stroke-width="2.2"/>' +
      '<circle cx="94" cy="65" r="11" fill="#facc15" stroke="#ca8a04" stroke-width="2.2"/>' +
      '<circle cx="110" cy="71" r="9" fill="#fde047" stroke="#ca8a04" stroke-width="2.2"/>' +
      '<path d="' + starPath(40, 34, 8, 3.6, 5) + '" fill="#facc15" stroke="#ca8a04" stroke-width="1.4"/>' +
      '<path d="' + starPath(118, 28, 9, 4, 5) + '" fill="#fb7185" stroke="#be123c" stroke-width="1.4"/>' +
      '<path d="' + starPath(78, 20, 10, 4.5, 5) + '" fill="#38bdf8" stroke="#0284c7" stroke-width="1.4"/>' +
      '<g class="p2-chest-lid">' +
      '<path d="M20,66 C20,40 38,32 78,32 C118,32 136,40 136,66 Z" fill="#d97706" stroke="#78350f" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="20" y="60" width="116" height="9" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>' +
      '<rect x="44" y="34" width="12" height="32" fill="#f59e0b" opacity="0.7"/>' +
      '<rect x="100" y="34" width="12" height="32" fill="#f59e0b" opacity="0.7"/>' +
      '</g>' +
      '<rect x="20" y="68" width="116" height="62" rx="10" fill="#b45309" stroke="#78350f" stroke-width="4"/>' +
      '<rect x="20" y="68" width="116" height="12" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>' +
      '<rect x="44" y="76" width="12" height="52" fill="#d97706" stroke="#78350f" stroke-width="1.6"/>' +
      '<rect x="100" y="76" width="12" height="52" fill="#d97706" stroke="#78350f" stroke-width="1.6"/>' +
      '<rect x="66" y="72" width="24" height="26" rx="5" fill="#fde047" stroke="#92400e" stroke-width="3"/>' +
      '<circle cx="78" cy="83" r="4" fill="#78350f"/>' +
      '<rect x="75.5" y="84" width="5" height="8" rx="1.5" fill="#78350f"/>',
      '0 0 156 156'
    );
  }

  function buildConfettiHtml() {
    var colors = ['#facc15', '#fb7185', '#38bdf8', '#4ade80', '#fb923c', '#c084fc'];
    var h = '<div class="p2-confetti-layer" data-p2="1">';
    var i, leftPct, delay, col, cls;
    for (i = 0; i < 12; i++) {
      leftPct = 6 + (i * 8);
      delay = ((i % 4) * 0.45).toFixed(2);
      col = colors[i % colors.length];
      cls = (i % 2 === 0) ? 'p2-confetti star' : 'p2-confetti';
      h += '<span class="' + cls + '" style="left:' + leftPct + '%;background-color:' + col + ';-webkit-animation-delay:' + delay + 's;animation-delay:' + delay + 's;"></span>';
    }
    return h + '</div>';
  }

  /* ---------- رشّة نجوم صغيرة عند الإجابة الصحيحة ---------- */
  function fireStarBurst(anchorTarget) {
    if (!anchorTarget || !anchorTarget.parentNode) { return; }
    var holder = document.createElement('div');
    holder.className = 'p2-burst-anchor';
    holder.setAttribute('data-p2', '1');
    var dirs = [
      { tx: '-88px', ty: '-64px', c: '#facc15' },
      { tx: '-46px', ty: '-92px', c: '#4ade80' },
      { tx: '0px',   ty: '-102px', c: '#38bdf8' },
      { tx: '46px',  ty: '-92px', c: '#fb7185' },
      { tx: '88px',  ty: '-64px', c: '#fb923c' },
      { tx: '-24px', ty: '-54px', c: '#c084fc' }
    ];
    var h = '', i;
    for (i = 0; i < dirs.length; i++) {
      h += '<span class="p2-burst-star" style="--tx:' + dirs[i].tx + ';--ty:' + dirs[i].ty + ';">' +
        wrapSvg('<path d="' + starPath(12, 12, 10, 4.6, 5) + '" fill="' + dirs[i].c + '"/>', '0 0 24 24') +
        '</span>';
    }
    holder.innerHTML = h;
    anchorTarget.parentNode.insertBefore(holder, anchorTarget);
    setTimeout(function () {
      if (holder && holder.parentNode) { holder.parentNode.removeChild(holder); }
    }, 1050);
  }

  /* ---------- 1) تحديث أيقونة الشريط العلوي ---------- */
  function enhanceBrandIcon(world) {
    var bi = document.getElementById('brandIcon');
    if (!bi) { return; }
    if (bi.getAttribute('data-p2-world') === world) { return; }
    bi.setAttribute('data-p2-world', world);
    addClass(bi, 'p2-brand-svg');
    bi.innerHTML = getMascotSvg(world, 'idle');
  }

  /* ---------- 2) ترقية شريط التقدّم إلى مسار رحلة ---------- */
  function parsePct(fill) {
    if (!fill) { return 0; }
    var raw = (fill.style && fill.style.width) ? fill.style.width : '';
    var m = raw.match(/(\d+(?:\.\d+)?)\s*%/);
    var n = m ? parseFloat(m[1]) : 0;
    if (n < 0) { n = 0; }
    if (n > 100) { n = 100; }
    return n;
  }

  function enhanceProgress(stage, world, isLtr) {
    var pWrap = stage.querySelector('.progress-wrap');
    if (!pWrap) { return; }
    var fill = pWrap.querySelector('.progress-fill');
    var pct = parsePct(fill);
    var pctKey = String(Math.round(pct)) + '|' + world + '|' + (isLtr ? 'l' : 'r');

    var track = pWrap.parentNode;
    if (!hasClass(track, 'p2-journey-track')) {
      track = document.createElement('div');
      track.className = 'p2-journey-track' + (isLtr ? ' p2-ltr' : '');
      track.setAttribute('data-p2', '1');
      pWrap.parentNode.insertBefore(track, pWrap);

      var startEl = document.createElement('div');
      startEl.className = 'p2-start-flag';
      startEl.innerHTML = START_FLAG_SVG;
      track.appendChild(startEl);

      track.appendChild(pWrap);

      var goalEl = document.createElement('div');
      goalEl.className = 'p2-goal-chest';
      goalEl.innerHTML = MINI_CHEST_SVG;
      track.appendChild(goalEl);

      var dashes = document.createElement('div');
      dashes.className = 'p2-road-dashes';
      pWrap.appendChild(dashes);

      var stops = [20, 40, 60, 80];
      var sIdx;
      for (sIdx = 0; sIdx < stops.length; sIdx++) {
        var st = document.createElement('span');
        st.className = 'p2-mile-star';
        st.setAttribute('data-stop', String(stops[sIdx]));
        st.innerHTML = MINI_STAR_DIM;
        if (isLtr) { st.style.left = stops[sIdx] + '%'; }
        else { st.style.right = stops[sIdx] + '%'; }
        pWrap.appendChild(st);
      }

      var runner = document.createElement('span');
      runner.className = 'p2-runner' + (isLtr ? '' : ' p2-flip');
      runner.innerHTML = '<span class="p2-runner-bob">' + getRunnerSvg(world) + '</span>';
      pWrap.appendChild(runner);
    }

    if (pWrap.getAttribute('data-p2-state') === pctKey) { return; }
    pWrap.setAttribute('data-p2-state', pctKey);

    var runnerEl = pWrap.querySelector('.p2-runner');
    if (runnerEl) {
      runnerEl.className = 'p2-runner' + (isLtr ? '' : ' p2-flip');
      if (runnerEl.getAttribute('data-p2-world') !== world) {
        runnerEl.setAttribute('data-p2-world', world);
        runnerEl.innerHTML = '<span class="p2-runner-bob">' + getRunnerSvg(world) + '</span>';
      }
      if (isLtr) { runnerEl.style.right = 'auto'; runnerEl.style.left = pct + '%'; }
      else { runnerEl.style.left = 'auto'; runnerEl.style.right = pct + '%'; }
    }

    var starEls = pWrap.querySelectorAll('.p2-mile-star');
    var i;
    for (i = 0; i < starEls.length; i++) {
      var stopVal = parseInt(starEls[i].getAttribute('data-stop'), 10);
      var lit = pct >= stopVal;
      starEls[i].className = 'p2-mile-star' + (lit ? ' lit' : '');
      starEls[i].innerHTML = lit ? MINI_STAR_GOLD : MINI_STAR_DIM;
    }

    var goal = track.querySelector('.p2-goal-chest');
    if (goal) { goal.className = 'p2-goal-chest' + (pct >= 80 ? ' near' : ''); }
  }

  /* ---------- 3) الشخصية المرافقة داخل كل مسرح نشاط ---------- */
  function enhanceMascot(stage, world, isTreasure) {
    if (isTreasure) { return; }
    var isTrace = !!stage.querySelector('.trace-canvas');
    var fb = stage.querySelector('.feedback-box');
    var mood = 'idle';
    if (fb && hasClass(fb, 'ok')) { mood = 'happy'; }
    else if (fb && hasClass(fb, 'nudge')) { mood = 'encourage'; }
    else if (isTrace || stage.querySelector('.ten-frame') || stage.querySelector('.nl-cell') || stage.querySelector('.word-slot')) {
      mood = 'think';
    }

    var bar = stage.querySelector('.p2-mascot-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'p2-mascot-bar';
      bar.setAttribute('data-p2', '1');
      bar.innerHTML = '<div class="p2-mascot-avatar"></div><div class="p2-mascot-bubble"></div>';
      var anchor = stage.querySelector('.p2-journey-track') || stage.querySelector('.progress-wrap');
      if (anchor && anchor.nextSibling) {
        stage.insertBefore(bar, anchor.nextSibling);
      } else {
        stage.insertBefore(bar, stage.firstChild);
      }
    }

    var prevMood = bar.getAttribute('data-p2-mood');
    var prevWorld = bar.getAttribute('data-p2-world');
    if (prevMood !== mood || prevWorld !== world) {
      bar.setAttribute('data-p2-mood', mood);
      bar.setAttribute('data-p2-world', world);
      var av = bar.querySelector('.p2-mascot-avatar');
      var bb = bar.querySelector('.p2-mascot-bubble');
      if (av) { av.innerHTML = getMascotSvg(world, mood); }
      if (bb) { bb.textContent = getMascotText(mood, isTrace); }
      if (mood === 'happy' && prevMood !== 'happy' && fb) {
        fireStarBurst(fb);
      }
    }
  }

  /* ---------- 4) ترقية لوحة التتبّع بمسار منقّط وأسهم وبداية/نهاية ---------- */
  function enhanceTrace(stage, isLtr) {
    var wrap = stage.querySelector('.trace-wrap');
    if (!wrap) { return; }
    if (wrap.getAttribute('data-p2-trace') === '1') { return; }
    wrap.setAttribute('data-p2-trace', '1');
    addClass(wrap, 'p2-trace-enhanced');

    var badge = stage.querySelector('.dir-badge');
    var badgeTxt = badge ? (badge.textContent || '') : '';
    var dir = (badgeTxt.indexOf('Left') !== -1 || badgeTxt.indexOf('اليسار إلى') !== -1 || isLtr) ? 'ltr' : 'rtl';
    if (badgeTxt.indexOf('اليمين') !== -1) { dir = 'rtl'; }

    var guide = document.createElement('div');
    guide.className = 'p2-trace-guide-bar' + (dir === 'ltr' ? ' p2-ltr' : '');
    guide.setAttribute('data-p2', '1');
    var arrows = (dir === 'rtl') ? '◀  •  ◀  •  ◀' : '▶  •  ▶  •  ▶';
    var startLabel = (dir === 'rtl') ? 'ابدأ هنا' : 'Start';
    var endLabel = (dir === 'rtl') ? 'النهاية' : 'Finish';
    guide.innerHTML =
      '<span class="p2-trace-pill p2-trace-start"><span class="p2-trace-dot"></span>' + startLabel + '</span>' +
      '<span class="p2-trace-track-mid">' + arrows + '</span>' +
      '<span class="p2-trace-pill p2-trace-finish">🏁 ' + endLabel + '</span>';
    wrap.parentNode.insertBefore(guide, wrap);

    var canvas = wrap.querySelector('canvas');
    var cw = (canvas && canvas.width) ? canvas.width : 320;
    var ch = (canvas && canvas.height) ? canvas.height : 320;
    var startX = (dir === 'rtl') ? (cw - 24) : 24;
    var endX = (dir === 'rtl') ? 24 : (cw - 24);
    var arrowPts = (dir === 'rtl')
      ? (cw - 44) + ',18 ' + (cw - 58) + ',24 ' + (cw - 44) + ',30'
      : '44,18 58,24 44,30';

    var overlay = document.createElement('div');
    overlay.className = 'p2-trace-overlay';
    overlay.setAttribute('data-p2', '1');
    overlay.innerHTML = wrapSvg(
      '<line x1="12" y1="' + Math.round(ch * 0.28) + '" x2="' + (cw - 12) + '" y2="' + Math.round(ch * 0.28) + '" stroke="#93c5fd" stroke-width="1.5" stroke-dasharray="6 6" opacity="0.5"/>' +
      '<line x1="12" y1="' + Math.round(ch * 0.54) + '" x2="' + (cw - 12) + '" y2="' + Math.round(ch * 0.54) + '" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="8 8" opacity="0.45"/>' +
      '<line x1="12" y1="' + Math.round(ch * 0.78) + '" x2="' + (cw - 12) + '" y2="' + Math.round(ch * 0.78) + '" stroke="#fb7185" stroke-width="2" opacity="0.42"/>' +
      '<line x1="' + startX + '" y1="24" x2="' + endX + '" y2="24" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 7" opacity="0.55"/>' +
      '<polygon points="' + arrowPts + '" fill="#16a34a" opacity="0.8"/>' +
      '<circle cx="' + startX + '" cy="24" r="10" fill="#22c55e" stroke="#ffffff" stroke-width="2.5" opacity="0.9"/>' +
      '<rect x="' + (endX - 8) + '" y="16" width="8" height="8" fill="#0f172a" opacity="0.72"/>' +
      '<rect x="' + endX + '" y="16" width="8" height="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" opacity="0.9"/>' +
      '<rect x="' + (endX - 8) + '" y="24" width="8" height="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" opacity="0.9"/>' +
      '<rect x="' + endX + '" y="24" width="8" height="8" fill="#0f172a" opacity="0.72"/>',
      '0 0 ' + cw + ' ' + ch
    );
    wrap.appendChild(overlay);
  }

  /* ---------- 5) صندوق الكنز المتحرك في شاشة إتمام الجلسة ---------- */
  function isTreasureStage(stage) {
    if (stage.querySelector('.choice-btn') || stage.querySelector('.trace-canvas') ||
        stage.querySelector('.ten-frame') || stage.querySelector('.nl-cell') ||
        stage.querySelector('.word-slot')) {
      return false;
    }
    var txt = stage.textContent || '';
    return /صُنْدُوق|صندوق الكنز|مَبْرُوك|فَتَحْتَ|رَبِحْتَ/.test(txt);
  }

  function enhanceTreasure(stage) {
    if (stage.getAttribute('data-p2-treasure') === '1') { return; }
    stage.setAttribute('data-p2-treasure', '1');

    var kids = stage.children;
    var i, kt;
    for (i = 0; i < kids.length; i++) {
      kt = trimText(kids[i].textContent);
      if (kt.length > 0 && kt.length <= 4 && !/[\u0600-\u06FFa-zA-Z0-9]/.test(kt) && kids[i].children.length === 0) {
        kids[i].style.display = 'none';
      }
    }

    var confetti = document.createElement('div');
    confetti.innerHTML = buildConfettiHtml();
    stage.insertBefore(confetti.firstChild, stage.firstChild);

    var hero = document.createElement('div');
    hero.className = 'p2-treasure-hero';
    hero.setAttribute('data-p2', '1');
    hero.innerHTML =
      '<div class="p2-sunburst">' + getSunburstSvg() + '</div>' +
      '<div class="p2-chest-wrap">' + getGrandTreasureSvg() + '</div>';
    stage.insertBefore(hero, stage.firstChild.nextSibling);
  }

  /* ---------- 6) ترقية ملصقات العوالم الـ 24 إلى SVG ---------- */
  function enhanceStickers() {
    var items = document.querySelectorAll('.sticker-item');
    var i, lb, em, key;
    for (i = 0; i < items.length; i++) {
      if (items[i].getAttribute('data-p2-stk') === '1') { continue; }
      lb = items[i].querySelector('.lb');
      em = items[i].querySelector('.em');
      if (!lb || !em) { continue; }
      key = normAr(lb.textContent);
      if (Object.prototype.hasOwnProperty.call(STICKERS_NORM, key)) {
        items[i].setAttribute('data-p2-stk', '1');
        addClass(em, 'p2-sticker-svg');
        em.innerHTML = STICKERS_NORM[key];
      }
    }
  }

  /* ---------- المراقب الذكي الخفيف بدون حلقات لا نهائية ---------- */
  var enhancing = false;
  var scheduled = false;

  function runEnhance() {
    scheduled = false;
    if (enhancing) { return; }
    enhancing = true;
    try {
      var world = getCurrentWorld();
      enhanceBrandIcon(world);

      var stages = document.querySelectorAll('.stage-box');
      var i, stage, isLtr, isTr;
      for (i = 0; i < stages.length; i++) {
        stage = stages[i];
        isLtr = hasClass(stage, 'is-ltr');
        isTr = isTreasureStage(stage);
        if (isTr) {
          enhanceTreasure(stage);
        } else {
          enhanceProgress(stage, world, isLtr);
          enhanceMascot(stage, world, false);
          enhanceTrace(stage, isLtr);
        }
      }

      enhanceStickers();
    } catch (e) {
      /* صامت للحفاظ على استقرار التطبيق الأساسي */
    } finally {
      enhancing = false;
    }
  }

  function scheduleEnhance() {
    if (enhancing || scheduled) { return; }
    scheduled = true;
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(runEnhance);
    } else {
      setTimeout(runEnhance, 16);
    }
  }

  function startObserver() {
    runEnhance();
    if (!window.MutationObserver) { return; }
    var mo = new MutationObserver(function (mutations) {
      if (enhancing) { return; }
      var i, m;
      for (i = 0; i < mutations.length; i++) {
        m = mutations[i];
        if (isInsideP2(m.target)) { continue; }
        scheduleEnhance();
        return;
      }
    });
    if (document.body) {
      mo.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style']
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver);
  } else {
    startObserver();
  }
})();
