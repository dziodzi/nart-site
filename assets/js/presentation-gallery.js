(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-carousel]').forEach(carousel => {
    const track = carousel.querySelector('.pitch-carousel__track');
    const slides = Array.from(track.children);
    let index = 0;
    let visible = false;
    let pointerInside = false;
    let timer;

    function restart() {
      clearTimeout(timer);
      if (reducedMotion.matches || !visible || document.hidden || pointerInside || carousel.contains(document.activeElement) || document.querySelector('dialog[open]')) return;
      timer = setTimeout(() => {
        if (!document.querySelector('dialog[open]')) advance(1);
      }, 7000);
    }

    function advance(direction) {
      index = (index + direction + slides.length) % slides.length;
      track.scrollTo({ left: slides[index].offsetLeft, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      restart();
    }

    carousel.querySelector('.pitch-carousel__prev').addEventListener('click', () => advance(-1));
    carousel.querySelector('.pitch-carousel__next').addEventListener('click', () => advance(1));
    track.addEventListener('scroll', () => {
      index = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
      restart();
    }, { passive: true });
    track.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      advance(event.key === 'ArrowLeft' ? -1 : 1);
    });
    carousel.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') { pointerInside = true; restart(); }
    });
    carousel.addEventListener('pointerleave', () => { pointerInside = false; restart(); });
    carousel.addEventListener('focusin', restart);
    carousel.addEventListener('focusout', () => requestAnimationFrame(restart));
    document.addEventListener('visibilitychange', restart);
    document.addEventListener('close', restart, true);
    reducedMotion.addEventListener('change', restart);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; restart(); }, { threshold: .35 }).observe(carousel);
  });
})();
