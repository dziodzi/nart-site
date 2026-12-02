(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-carousel]').forEach(carousel => {
    const track = carousel.querySelector('.pitch-carousel__track');
    const slides = Array.from(track.children);
    if (slides.length < 2) return;

    const firstClone = slides[0].cloneNode(true);
    const lastClone = slides.at(-1).cloneNode(true);
    [firstClone, lastClone].forEach(clone => {
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelector('img').loading = 'eager';
    });
    track.prepend(lastClone);
    track.append(firstClone);

    let index = 1;
    let settling;
    let moving = false;
    let trackWidth = 0;
    let visible = false;
    const interval = 5000;
    let nextAdvance = 0;
    let timer;

    function restart() {
      clearTimeout(timer);
      if (moving || reducedMotion.matches || !visible || document.hidden || carousel.matches(':has(:focus-visible)') || document.querySelector('dialog[open]')) return;
      const remaining = nextAdvance - performance.now();
      timer = setTimeout(() => {
        if (!document.querySelector('dialog[open]')) advance(1);
      }, remaining > 0 ? remaining : interval);
    }

    function jumpTo(position, behavior = 'instant') {
      track.scrollTo({ left: track.clientWidth * position, behavior });
    }

    function settle() {
      const current = Math.round(track.scrollLeft / track.clientWidth);
      index = current === 0 ? slides.length : current === slides.length + 1 ? 1 : current;
      if (current !== index) jumpTo(index);
      moving = false;
      restart();
    }

    function advance(direction) {
      if (moving) return;
      clearTimeout(timer);
      nextAdvance = performance.now() + interval;
      index += direction;
      moving = true;
      jumpTo(index, reducedMotion.matches ? 'instant' : 'smooth');
      clearTimeout(settling);
      settling = setTimeout(settle, 180);
    }

    carousel.querySelector('.pitch-carousel__prev').addEventListener('click', () => advance(-1));
    carousel.querySelector('.pitch-carousel__next').addEventListener('click', () => advance(1));
    track.addEventListener('scroll', () => {
      moving = true;
      clearTimeout(timer);
      clearTimeout(settling);
      settling = setTimeout(settle, 140);
    }, { passive: true });

    new ResizeObserver(() => {
      if (!track.clientWidth || trackWidth === track.clientWidth) return;
      trackWidth = track.clientWidth;
      index = ((index - 1 + slides.length) % slides.length) + 1;
      jumpTo(index);
    }).observe(track);
    track.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      advance(event.key === 'ArrowLeft' ? -1 : 1);
    });
    carousel.addEventListener('focusin', restart);
    carousel.addEventListener('focusout', () => requestAnimationFrame(restart));
    document.addEventListener('visibilitychange', restart);
    document.addEventListener('close', restart, true);
    reducedMotion.addEventListener('change', restart);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; restart(); }, { threshold: .35 }).observe(carousel);
  });
})();
