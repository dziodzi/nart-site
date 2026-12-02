(() => {
  const triggers = document.querySelectorAll('[data-archive-map]');
  if (!triggers.length) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'archive-map';
  dialog.setAttribute('aria-labelledby', 'archive-map-title');
  dialog.innerHTML = `
    <header>
      <h2 id="archive-map-title">Ленинград, 1939</h2>
      <form method="dialog"><button type="submit" class="archive-map-close" aria-label="Закрыть карту" autofocus>×</button></form>
    </header>
    <div class="archive-map-body">
      <figure>
        <img src="assets/img/archive-1939.png" width="371" height="430" alt="Фрагмент карты Ленинграда с подписью «Комбинат № 4 (овощн.)»">
        <span class="archive-map-annotation" aria-hidden="true"></span>
      </figure>
      <p>Рамкой выделены корпуса и подпись «Комбинат № 4 (овощн.)». Это район нынешней Софийской, 60, к западу от железнодорожных путей. Современный адрес на фрагменте ещё не указан.</p>
      <small>Фрагмент карты из исторической подборки НАРТ</small>
    </div>`;
  document.body.append(dialog);
  triggers.forEach(button => button.addEventListener('click', () => dialog.showModal()));
  let startedOutside = false;
  function outside(event) {
    const rect = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom);
  }
  dialog.addEventListener('pointerdown', event => { startedOutside = outside(event); });
  dialog.addEventListener('click', event => {
    if (startedOutside && outside(event)) dialog.close();
    startedOutside = false;
  });
})();
