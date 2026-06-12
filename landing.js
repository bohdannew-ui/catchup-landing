/* CatchUP landing — vanilla interactions */
(function () {
  // restore saved theme early (tweaks-app also does; avoids a flash)
  try {
    var saved = JSON.parse(localStorage.getItem('catchup-tweaks') || '{}');
    if (saved && saved.theme) document.documentElement.dataset.theme = saved.theme;
  } catch (e) {}

  var doc = document.documentElement;

  // sticky nav hairline
  var nav = document.getElementById('nav');
  var onScroll = function () {
    if (window.scrollY > 8) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  function startReveal() {
    function reveal() {
      var h = window.innerHeight || doc.clientHeight;
      var remaining = false;
      els.forEach(function (el) {
        if (el.classList.contains('in')) return;
        var top = el.getBoundingClientRect().top;
        if (top < h * 0.92) {
          var sibs = Array.prototype.slice.call((el.parentElement || {}).children || []);
          var i = Math.max(0, sibs.indexOf(el));
          el.style.transitionDelay = Math.min(i * 70, 280) + 'ms';
          el.classList.add('in');
        } else { remaining = true; }
      });
      if (!remaining) {
        window.removeEventListener('scroll', onTick);
        window.removeEventListener('resize', onTick);
      }
    }
    var ticking = false;
    function onTick() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; reveal(); });
    }
    window.addEventListener('scroll', onTick, { passive: true });
    window.addEventListener('resize', onTick, { passive: true });
    reveal();
    requestAnimationFrame(reveal);
    setTimeout(reveal, 300);
  }

  // If motion is reduced, just keep content visible (drop the gate).
  if (reduce) { doc.classList.remove('anim'); return; }

  // Probe whether CSS transitions actually advance in this context. If they do
  // (a real browser), keep the gate and run the scroll reveal. If they don't
  // (some offscreen preview/capture contexts freeze transitions), drop the gate
  // so content is simply shown instead of being trapped at opacity:0.
  var probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;left:-9999px;top:-9999px;width:4px;height:4px;opacity:0;transition:opacity .06s linear;';
  document.body.appendChild(probe);
  void probe.offsetWidth;
  probe.style.opacity = '1';
  setTimeout(function () {
    var v = parseFloat(getComputedStyle(probe).opacity);
    probe.parentNode && probe.parentNode.removeChild(probe);
    if (v > 0.02 && v < 0.999) {
      startReveal();            // transitions tick → animate
    } else {
      doc.classList.remove('anim'); // frozen or instant → show everything
    }
  }, 30);
})();
