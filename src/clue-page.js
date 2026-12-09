(() => {
  'use strict';

  function loadClue() {
    const clue = document.querySelector('.clue-page');
    if (clue) {
      window.showClue(document.getElementById('clue-content'), `clue${clue.querySelector('.clue-label').textContent.match(/\d+/)[0]}`);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadClue, { once: true });
  else loadClue();
})();
