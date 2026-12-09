(function (root) {
  'use strict';
  async function showClue(container, key) {
    try {
      const response = await fetch('clues.json');
      if (!response.ok) throw new Error('Configuration unavailable');
      const clue = (await response.json())[key];
      if (!clue || typeof clue.content !== 'string' || !clue.content.trim()) throw new Error('Invalid clue');
      let element;
      if (clue.type === 'text') {
        element = document.createElement('p');
        element.textContent = clue.content;
      } else if (clue.type === 'image' || clue.type === 'sound') {
        const url = new URL(clue.content, document.baseURI);
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid media URL');
        element = document.createElement(clue.type === 'image' ? 'img' : 'audio');
        element.src = url.href;
        if (clue.type === 'image') element.alt = clue.alt || 'Clue image';
        else { element.controls = true; element.preload = 'none'; }
      } else throw new Error('Unknown clue type');
      element.className = 'clue-content';
      if (typeof clue.hint === 'string' && clue.hint.trim()) {
        const hint = document.createElement('p');
        hint.className = 'clue-hint';
        hint.textContent = `Hint: ${clue.hint}`;
        container.replaceChildren(element, hint);
      } else {
        container.replaceChildren(element);
      }
    } catch (error) {
      console.error('Could not load clue configuration:', error);
    }
  }
  root.showClue = showClue;
})(window);
