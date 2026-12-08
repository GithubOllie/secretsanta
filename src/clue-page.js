(() => {
  'use strict';

  function addScanner() {
    const clue = document.querySelector('.clue-page');
    if (clue) {
      window.showClue(document.getElementById('clue-content'), `clue${clue.querySelector('.clue-label').textContent.match(/\d+/)[0]}`);
      if (clue.dataset.final !== 'true') window.addQrScanner(clue);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addScanner, { once: true });
  else addScanner();
})();
