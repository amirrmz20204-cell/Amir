// امتیازدهی (UI-05)، کپی لینک و تصویر قابل اشتراک (FEAT-10) برای کارت نتیجه
(function () {
  var box = document.getElementById('share-box');
  if (!box) { return; }
  var code = box.getAttribute('data-code');
  var url = box.getAttribute('data-url');
  var msg = document.getElementById('fb-msg');

  function say(text, ok) {
    if (!msg) { return; }
    msg.textContent = text;
    msg.className = 'small mt-1 ' + (ok ? 'text-success' : 'text-danger');
  }

  function send(vote, suggested) {
    var body = new URLSearchParams();
    body.append('code', code);
    body.append('vote', vote);
    if (suggested) { body.append('suggested', suggested); }
    var pm = /[?&]pron=([^&]+)/.exec(location.search);
    if (pm) { body.append('pron', decodeURIComponent(pm[1])); }
    fetch('feedback.php', { method: 'POST', body: body, credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        say(j.message || (j.ok ? 'ثبت شد' : 'خطا'), j.ok);
        if (j.ok) { document.getElementById('fb-fix').style.display = 'none'; }
      })
      .catch(function () { say('ارتباط با سرور برقرار نشد.', false); });
  }

  var yes = document.getElementById('fb-yes');
  var no = document.getElementById('fb-no');
  if (yes) { yes.addEventListener('click', function () { document.getElementById('fb-fix').style.display = 'none'; send(1); }); }
  if (no) { no.addEventListener('click', function () { document.getElementById('fb-fix').style.display = 'block'; }); }
  var submit = document.getElementById('fb-submit');
  if (submit) { submit.addEventListener('click', function () { send(-1, document.getElementById('fb-meter').value); }); }

  // کپی لینک
  var copy = document.getElementById('sh-copy');
  if (copy) {
    copy.addEventListener('click', function () {
      function done() { copy.textContent = 'کپی شد ✓'; setTimeout(function () { copy.textContent = 'کپی لینک'; }, 2000); }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(done);
      } else {
        var t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); done(); } catch (e) { window.prompt('لینک:', url); }
        document.body.removeChild(t);
      }
    });
  }

  // تصویر اشتراکی با canvas (شکل‌دهی حروف فارسی را خود مرورگر انجام می‌دهد)
  function drawCard() {
    var W = 1200, H = 630;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    var dark = false;
    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, dark ? '#16222e' : '#e8f6fd'); g.addColorStop(1, dark ? '#1f3a4d' : '#c6e9f7');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = dark ? '#2b9fd0' : '#1ca4df'; x.fillRect(0, 0, W, 14);
    x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
    var fg = dark ? '#f1f5f8' : '#1d2b36', soft = dark ? '#a8bccb' : '#4d6577';
    var f = 'IRANSans, Tahoma, Arial, sans-serif';

    function fit(text, size, weight, maxW) {
      do { x.font = weight + ' ' + size + 'px ' + f; size -= 2; } while (x.measureText(text).width > maxW && size > 14);
    }
    var p1 = box.getAttribute('data-p1'), p2 = box.getAttribute('data-p2');
    var meter = box.getAttribute('data-meter'), arkan = '(' + box.getAttribute('data-arkan') + ')';
    x.fillStyle = soft; x.font = '500 26px ' + f; x.fillText('وبگاه عروض — prosody.ir', W / 2, 60);
    x.fillStyle = fg;
    fit(p1, 46, '600', W - 120); x.fillText(p1, W / 2, 190);
    fit(p2, 46, '600', W - 120); x.fillText(p2, W / 2, 270);
    x.strokeStyle = soft; x.globalAlpha = 0.4; x.beginPath(); x.moveTo(300, 330); x.lineTo(W - 300, 330); x.stroke(); x.globalAlpha = 1;
    x.fillStyle = dark ? '#6ccaf0' : '#0a77a8';
    fit(meter, 44, '700', W - 120); x.fillText(meter, W / 2, 395);
    x.fillStyle = soft;
    fit(arkan, 32, '400', W - 120); x.fillText(arkan, W / 2, 455);
    x.fillStyle = fg; x.font = '500 28px ' + f;
    x.fillText('احتمال صحت وزن: ' + box.getAttribute('data-fitness') + '٪', W / 2, 525);
    x.fillStyle = soft; x.font = '400 22px ' + f; x.direction = 'ltr';
    x.fillText(url.replace(/^https?:\/\//, ''), W / 2, 590);
    return c;
  }

  var img = document.getElementById('sh-image');
  if (img) {
    img.addEventListener('click', function () {
      var go = function () {
        drawCard().toBlob(function (blob) {
          if (!blob) { return; }
          var file = null;
          try { file = new File([blob], 'prosody-' + code + '.png', { type: 'image/png' }); } catch (e) {}
          if (file && navigator.canShare && navigator.canShare({ files: [file] }) && /Mobi|Android/i.test(navigator.userAgent)) {
            navigator.share({ files: [file], title: 'وزن عروضی', url: url }).catch(function () {});
            return;
          }
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob); a.download = 'prosody-' + code + '.png';
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
        }, 'image/png');
      };
      if (document.fonts && document.fonts.load) {
        Promise.all([document.fonts.load('600 40px IRANSans'), document.fonts.load('700 40px IRANSans'), document.fonts.load('400 20px IRANSans')]).then(go, go);
      } else { go(); }
    });
  }

  // انتخاب تلفظ هر کلمه (FEAT-04): وضعیت کامل در پارامتر pron آدرس نگه‌داری می‌شود (قابل اشتراک)
  var LABELS = {
    izafe: 'کسره‌ی اضافه بعد از کلمه',
    short: 'مصوت بلند پایانی کوتاه خوانده شود',
    yshort: 'هجای کوتاه پیش از «یا» (تلفظ کلاسیک)',
    ishba: 'مصوت کوتاه پایانی کشیده خوانده شود (اشباع)',
    glottal: 'همزه‌ی آغاز کلمه با نفس‌بند (ء) خوانده شود'
  };
  var pop = null;
  function closePop() { if (pop && pop.parentNode) { pop.parentNode.removeChild(pop); } pop = null; }

  function currentSpec() {
    var spec = {};
    var els = document.querySelectorAll('.syl-word.pron');
    for (var i = 0; i < els.length; i++) {
      var t = els[i].getAttribute('data-cur');
      if (t) { spec[els[i].getAttribute('data-part') + '.' + els[i].getAttribute('data-w')] = t; }
    }
    return spec;
  }

  function go(spec) {
    var parts = [];
    for (var k in spec) { if (spec[k]) { parts.push(k + '.' + spec[k]); } }
    location.href = 'analysis.php?c=' + encodeURIComponent(code) + '&pron=' + encodeURIComponent(parts.length ? parts.join(',') : '-');
  }

  function openPop(el) {
    closePop();
    var key = el.getAttribute('data-part') + '.' + el.getAttribute('data-w');
    var cur = el.getAttribute('data-cur') || '';
    var types = el.getAttribute('data-types').split(',');
    pop = document.createElement('div');
    pop.id = 'pron-pop';
    var head = document.createElement('div');
    head.style.cssText = 'font-weight:bold;margin:2px 6px 4px';
    head.textContent = 'تلفظ «' + el.textContent + '»';
    pop.appendChild(head);
    function add(label, type) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      if (type === cur) { b.className = 'sel'; }
      b.addEventListener('click', function () {
        var spec = currentSpec();
        if (type) { spec[key] = type; } else { delete spec[key]; }
        go(spec);
      });
      pop.appendChild(b);
    }
    add('تلفظ معمول (بدون تغییر)', '');
    for (var i = 0; i < types.length; i++) { if (LABELS[types[i]]) { add(LABELS[types[i]], types[i]); } }
    document.body.appendChild(pop);
    var r = el.getBoundingClientRect();
    pop.style.top = (window.scrollY + r.bottom + 4) + 'px';
    var left = window.scrollX + r.left + r.width / 2 - pop.offsetWidth / 2;
    pop.style.left = Math.max(8, Math.min(left, window.scrollX + document.documentElement.clientWidth - pop.offsetWidth - 8)) + 'px';
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('.syl-word.pron') : null;
    if (el) { e.stopPropagation(); openPop(el); return; }
    if (pop && !pop.contains(e.target)) { closePop(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closePop(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('pron')) { e.preventDefault(); openPop(e.target); }
  });
})();
