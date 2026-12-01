/* پخش الگوی هجایی (UI-12): هر هجای کوتاه یک واحد و بلند دو واحد؛ هر رکن یک نت (پله) از گام.
 * دکمه: <button class="rp-btn" data-pattern="U--U" data-feet="[0,0,1,1]" data-target="#id" data-notes="#id2">
 * هجاها در target با .syl (جدول تحلیل) یا با پیچیدن حرف‌های U و – در span.rp-s (متن الگو) یافته می‌شوند.
 * data-notes (اختیاری): شناسه‌ی عنصری که نت ریتمیک SVG در آن رسم می‌شود. */
(function () {
  var UNIT = 0.2, SCALE = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
  var ctx = null, timers = [], activeBtn = null, lit = [], oscs = [], LEAD = 0.35;

  function ac() {
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) { return null; }
    if (!ctx) { ctx = new C(); }
    if (ctx.state === 'suspended') { ctx.resume(); }
    return ctx;
  }
  function tone(c, t, f, dur, peak) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(c.destination);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.04, dur));
    o.start(t); o.stop(t + dur + 0.05);
    oscs.push(o);
  }
  function sylls(root) { return root ? Array.prototype.slice.call(root.querySelectorAll('.syl, .rp-s')) : []; }
  function clearLit() { lit.forEach(function (e) { e.classList.remove('rp-on'); }); lit = []; }
  function stop() {
    timers.forEach(clearTimeout); timers = []; clearLit();
    // زمینه‌ی صدا بسته نمی‌شود (ساخت دوباره‌اش چند ده میلی‌ثانیه راه‌اندازی می‌خواهد و نخستین نت‌ها را می‌خورد)؛ فقط نت‌های زمان‌بندی‌شده قطع می‌شوند
    oscs.forEach(function (o) { try { o.stop(0); } catch (e) {} });
    oscs = [];
    if (activeBtn) { activeBtn.classList.remove('rp-playing'); activeBtn.textContent = activeBtn.getAttribute('data-label'); activeBtn = null; }
  }

  // متن الگو (مثل «U--U -U--») را به span.rp-s تبدیل می‌کند تا هجاها قابل رنگ‌شدن باشند
  function wrapPattern(el) {
    if (el.getAttribute('data-rp-wrapped')) { return; }
    var txt = el.textContent, html = '';
    for (var i = 0; i < txt.length; i++) {
      var ch = txt.charAt(i);
      html += (ch === 'U' || ch === '-' || ch === '–' || ch === '∪') ? '<span class="rp-s">' + ch + '</span>' : ch;
    }
    el.innerHTML = html;
    el.setAttribute('data-rp-wrapped', '1');
  }

  function renderNotes(el, pattern, feet) {
    var WL = 38, WS = 20, H = 70, x = 12, y = 44, total = 0, i, svg;
    for (i = 0; i < pattern.length; i++) { total += pattern.charAt(i) === '-' ? WL : WS; if (feet && i > 0 && feet[i] !== feet[i - 1]) { total += 16; } }
    svg = '<svg width="' + (total + 40) + '" height="' + H + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    svg += '<line x1="2" y1="' + y + '" x2="' + (total + 36) + '" y2="' + y + '" stroke="#999" stroke-width="1"/>';
    for (i = 0; i < pattern.length; i++) {
      if (feet && i > 0 && feet[i] !== feet[i - 1]) {
        x += 8; svg += '<line x1="' + x + '" y1="' + (y - 20) + '" x2="' + x + '" y2="' + (y + 20) + '" stroke="#333" stroke-width="1.5"/>'; x += 8;
      }
      var isLong = pattern.charAt(i) === '-';
      svg += '<ellipse cx="' + x + '" cy="' + y + '" rx="6" ry="4.5" transform="rotate(-20 ' + x + ' ' + y + ')" fill="#222"/>';
      svg += '<line x1="' + (x + 5.5) + '" y1="' + y + '" x2="' + (x + 5.5) + '" y2="' + (y - 28) + '" stroke="#222" stroke-width="1.6"/>';
      if (!isLong) { svg += '<path d="M' + (x + 5.5) + ' ' + (y - 28) + ' q 10 6 6 16" fill="none" stroke="#222" stroke-width="1.6"/>'; }
      x += isLong ? WL : WS;
    }
    el.innerHTML = svg + '</svg>';
    el.style.direction = 'ltr'; el.style.overflowX = 'auto';
  }

  function play(btn) {
    var pattern = btn.getAttribute('data-pattern') || '', feet = null, root = document.querySelector(btn.getAttribute('data-target') || '');
    try { feet = JSON.parse(btn.getAttribute('data-feet') || 'null'); } catch (e) { feet = null; }
    if (root && root.hasAttribute('data-rp-text')) { wrapPattern(root); }
    var els = sylls(root), c = ac();
    if (!c || !pattern) { return; }
    activeBtn = btn; btn.classList.add('rp-playing'); btn.textContent = '■ توقف';
    // مرورگر پس از resume() چند میلی‌ثانیه طول می‌کشد تا ساعت صدا راه بیفتد؛ تا آن موقع نت‌ها را زمان‌بندی نمی‌کنیم و بعد هم یک مکث کوتاه (LEAD) می‌دهیم
    var ready = c.state === 'running' ? Promise.resolve() : c.resume();
    var pending = btn;
    ready.then(function () { if (activeBtn === pending) { schedule(btn, c, pattern, feet, els); } }, function () { stop(); });
  }

  function schedule(btn, c, pattern, feet, els) {
    // یک تیک بی‌صدای کوتاه، خروجی صدا را بیدار می‌کند (بعضی دستگاه‌ها در چند ده میلی‌ثانیه‌ی اول صدا را می‌بلعند)
    tone(c, c.currentTime, 30, 0.02, 0.0001);
    var t = c.currentTime + LEAD, last = 0;
    for (var i = 0; i < pattern.length; i++) {
      var isLong = pattern.charAt(i) === '-', dur = isLong ? 2 * UNIT : UNIT;
      var first = !feet || i === 0 || feet[i] !== feet[i - 1];
      var step = feet ? (feet[i] % SCALE.length) : (i % SCALE.length);
      tone(c, t, SCALE[step], dur * 0.95, first ? 0.5 : 0.3);
      (function (k, delay) {
        timers.push(setTimeout(function () { clearLit(); if (els[k]) { els[k].classList.add('rp-on'); lit.push(els[k]); } }, delay));
      })(i, Math.max(0, (t - c.currentTime) * 1000));
      t += dur; last = (t - c.currentTime) * 1000;
    }
    timers.push(setTimeout(stop, last + 150));
  }

  function init() {
    document.querySelectorAll('.rp-btn').forEach(function (b) {
      if (!b.getAttribute('data-label')) { b.setAttribute('data-label', b.textContent); }
      var nt = b.getAttribute('data-notes');
      if (nt) {
        var ne = document.querySelector(nt), f = null;
        try { f = JSON.parse(b.getAttribute('data-feet') || 'null'); } catch (e) { f = null; }
        if (ne) { renderNotes(ne, b.getAttribute('data-pattern') || '', f); }
      }
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        var was = activeBtn === b;
        stop();
        if (!was) { play(b); }
      });
    });
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
