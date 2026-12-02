(() => {
  const notice = document.getElementById('cookie-notice');
  const storageKey = 'nart-cookie-notice-dismissed';
  try {
    if (sessionStorage.getItem(storageKey)) return;
  } catch {
    // The notice also works when browser storage is unavailable.
  }
  notice.querySelector('button').addEventListener('click', () => {
    notice.hidden = true;
    try {
      sessionStorage.setItem(storageKey, '1');
    } catch {
      // Dismissal still applies to the current page.
    }
  });
  setTimeout(() => { notice.hidden = false; }, 2500);
})();
