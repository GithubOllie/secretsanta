(() => {
  'use strict';

  function addScanner() {
    const clue = document.querySelector('.clue-page');
    if (clue) window.addQrScanner(clue);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addScanner, { once: true });
  else addScanner();
})();
