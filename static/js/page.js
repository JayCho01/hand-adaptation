(function () {
  document.documentElement.classList.add('js');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clips = Array.from(document.querySelectorAll('video.clip'));

  function play(v) { var p = v.play(); if (p) p.catch(function () { v.controls = true; }); }

  if (still || !('IntersectionObserver' in window)) {
    clips.forEach(function (v) { v.controls = true; });
  } else {
    // Clips in a data-sync group restart together so that they stay comparable.
    document.querySelectorAll('[data-sync]').forEach(function (g) {
      var vs = Array.from(g.querySelectorAll('video'));
      vs.forEach(function (v) {
        v.dataset.group = '1';
        v.addEventListener('ended', function () {
          if (vs.every(function (x) { return x.ended || x.paused; })) {
            setTimeout(function () {
              if (vs.every(function (x) { return x.ended || x.paused; })) vs.forEach(function (x) { x.currentTime = 0; play(x); });
            }, 900);
          }
        });
      });
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { if (!e.target.ended) play(e.target); } else e.target.pause(); });
    }, { threshold: 0.15 });
    clips.forEach(function (v) { if (!v.dataset.group) v.loop = true; io.observe(v); });
  }

  var ex = document.getElementById('explore'), rates = JSON.parse(document.getElementById('rates').textContent);
  var cur = { task: 'peginhole', level: 'hard' };
  ex.querySelectorAll('.pick button').forEach(function (b) {
    b.addEventListener('click', function () {
      var kind = b.dataset.task ? 'task' : 'level';
      cur[kind] = b.dataset[kind];
      b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var id = cur.task + '_' + cur.level;
      ex.querySelectorAll('video').forEach(function (v) {
        var m = v.dataset.m, cap = v.nextElementSibling;
        v.poster = 'static/posters/cmp_' + id + '.jpg';
        v.src = 'static/videos/cmp_' + id + '_' + m + '.mp4';
        cap.querySelector('[data-a]').textContent = rates[id][m][0];
        cap.querySelector('[data-d]').textContent = rates[id][m][1];
        if (!still) play(v);
      });
    });
  });

  var ob = document.getElementById('objects'), names = JSON.parse(document.getElementById('names').textContent);
  ob.querySelectorAll('.pick button').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.dataset.scene;
      b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      ob.querySelectorAll('video').forEach(function (v, i) {
        var id = 'obj_' + t + '_' + v.dataset.o;
        v.poster = 'static/posters/' + id + '.jpg';
        v.src = 'static/videos/' + id + '.mp4';
        v.parentNode.querySelector('[data-n]').textContent = names[t][i];
        if (!still) play(v);
      });
    });
  });

  var box = document.getElementById('zoom'), big = box.querySelector('video');
  document.querySelectorAll('video.zoom').forEach(function (v) {
    v.tabIndex = 0;
    function open() { big.src = v.getAttribute('src'); box.showModal(); play(big); }
    v.addEventListener('click', open);
    v.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(); });
  });
  box.querySelector('button').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  box.addEventListener('close', function () { big.pause(); });

  var tabs = Array.from(document.querySelectorAll('[role=tab]'));
  function select(t) {
    tabs.forEach(function (b) {
      var on = b === t;
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
      document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); }
    });
  });
  select(tabs[0]);

  var copy = document.getElementById('copy');
  copy.addEventListener('click', function () {
    navigator.clipboard.writeText(document.getElementById('bibtex-code').textContent.trim())
      .then(function () { copy.textContent = 'Copied'; }, function () { copy.textContent = 'Select the text to copy'; });
    setTimeout(function () { copy.textContent = 'Copy'; }, 1800);
  });
})();
