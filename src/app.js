(() => {
  'use strict';
  const UPLOAD_COMPLETE = '✅ 891 photos uploaded';
  const CLUE_BUTTON_LABEL = 'Stop Messing About and Just Give Me The Clue';
  const button = document.getElementById('reveal-button');
  const line = document.getElementById('status-line');
  const fileLine = document.getElementById('scan-file');
  const uploadBar = document.getElementById('upload-bar');
  const announcement = document.getElementById('announcement');
  const title = document.getElementById('home-title');
  const clueLabel = document.getElementById('clue-label');
  const content = document.getElementById('content');
  const actions = document.getElementById('reveal-actions');
  const joke = document.getElementById('joke-line');
  const qrScannerHost = document.getElementById('qr-scanner-host');
  let started = false;
  let awaitingClue = false;
  let startTime = 0;
  let previousPhase = '';

  // Device family only: browsers do not reliably expose the exact hardware model.
  function detectDevice(info) {
    const userAgent = info.userAgent || '';
    const platform = info.userAgentData?.platform || info.platform || '';
    if (/Windows Phone/i.test(userAgent)) return 'Windows phone';
    if (/iPhone/i.test(userAgent)) return 'iPhone';
    if (/iPad/i.test(userAgent) || (/Mac/i.test(platform) && info.maxTouchPoints > 1)) return 'iPad';
    if (/iPod/i.test(userAgent)) return 'iPod';
    if (/Android/i.test(`${userAgent} ${platform}`)) return 'Android device';
    if (/Windows|Win32|Win64/i.test(`${userAgent} ${platform}`)) return 'Windows PC';
    if (/CrOS|Chrome OS/i.test(`${userAgent} ${platform}`)) return 'Chromebook';
    if (/Macintosh|MacIntel|macOS/i.test(`${userAgent} ${platform}`)) return 'Mac';
    if (/Linux/i.test(`${userAgent} ${platform}`)) return 'Linux device';
    return '';
  }
  const device = detectDevice(typeof navigator === 'undefined' ? {} : navigator);
  // Keep one consistent fictional library per visit, including gaps from "deleted" files.
  let photoNumber = 200 + Math.floor(Math.random() * 800);
  const inventedPhotos = Array.from({ length: 891 }, () => {
    photoNumber += Math.random() < .65 ? 1 : 2 + Math.floor(Math.random() * 8);
    return { number: photoNumber, timestamp: 0 };
  });
  let photoTime = Date.now() - 24 * 60 * 60 * 1000;
  for (let index = inventedPhotos.length - 1; index >= 0; index--) {
    inventedPhotos[index].timestamp = photoTime;
    const gapSeconds = Math.random() < .12
      ? 3600 + Math.floor(Math.random() * 18 * 3600)
      : 8 + Math.floor(Math.random() * 600);
    photoTime -= gapSeconds * 1000;
  }

  // Fictional names only, never filenames obtained from the participant's device.
  function photoFilename(number) {
    const index = Math.max(1, Math.min(891, number));
    const photo = inventedPhotos[index - 1];
    if (device === 'Android device') {
      const date = new Date(photo.timestamp);
      const pad = (value) => String(value).padStart(2, '0');
      const day = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
      const time = `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
      return `IMG_${day}_${time}.jpg`;
    }
    const extension = /^(iPhone|iPad|iPod)$/.test(device) ? 'HEIC' : 'JPG';
    return `IMG_${String(photo.number).padStart(4, '0')}.${extension}`;
  }

  function show(text, phase, spokenText) {
    if (phase !== 'scan') fileLine.hidden = true;
    if (phase !== 'upload') uploadBar.hidden = true;
    line.textContent = text;
    line.dataset.phase = phase;
    if (phase !== previousPhase) {
      announcement.textContent = spokenText || text;
      previousPhase = phase;
    }
  }

  function tick(now) {
    const elapsed = now - startTime;
    if (elapsed >= 14000) {
      show(UPLOAD_COMPLETE, 'upload');
      uploadBar.hidden = false;
      uploadBar.value = 100;
      content.dataset.state = 'complete';
      joke.hidden = false;
      actions.hidden = false;
      announcement.textContent = `${joke.textContent} Press ${CLUE_BUTTON_LABEL} to continue.`;
      awaitingClue = true;
      button.textContent = CLUE_BUTTON_LABEL;
      button.disabled = false;
      button.hidden = false;
      button.focus({ preventScroll: true });
      return;
    }
    if (elapsed < 2000) {
      show('Identifying Device...', 'identifying');
    } else if (elapsed < 4000) {
      show(device ? `Device found: ${device}` : 'Device detected', 'device');
    } else {
      // Two seconds identifying, two showing the device, then the eight-second scan/upload.
      const state = HuntSequence.frame(elapsed - 4000);
      if (state.phase === 'folders') {
        show('Scanning for Photos Folder(s)...', 'folders');
      } else if (state.phase === 'folder-found') {
        show('1 Folder Found', 'folder-found');
      } else if (state.phase === 'scan' || state.phase === 'scan-complete') {
        show(`Scanning photos… ${state.photos.toLocaleString('en-GB')} found`, 'scan', 'Scanning photos.');
        fileLine.textContent = photoFilename(state.photos);
        fileLine.hidden = state.photos === 0;
      } else if (state.phase === 'upload-start') {
        show('Starting Upload', 'upload-start');
      } else {
        show(state.upload === 100 ? UPLOAD_COMPLETE : 'Uploading photos…', 'upload', 'Uploading photos.');
        uploadBar.hidden = false;
        uploadBar.value = state.upload;
      }
    }
    requestAnimationFrame(tick);
  }

  button.addEventListener('click', () => {
    if (awaitingClue) {
      awaitingClue = false;
      uploadBar.hidden = true;
      actions.hidden = true;
      joke.hidden = true;
      button.hidden = true;
      button.disabled = true;
      line.hidden = false;
      content.dataset.state = 'clue';
      title.hidden = false;
      clueLabel.hidden = false;
      line.hidden = true;
      const clueContent = document.getElementById('clue-content');
      clueContent.hidden = false;
      window.showClue(clueContent, 'clue1');
      announcement.textContent = 'Secret Santa Treasure Hunt. Clue 1.';
      qrScannerHost.hidden = false;
      window.addQrScanner(qrScannerHost);
      clueLabel.setAttribute('tabindex', '-1');
      clueLabel.focus({ preventScroll: true });
      return;
    }
    if (started) return;
    started = true;
    title.hidden = true;
    actions.hidden = true;
    button.disabled = true;
    button.hidden = true;
    line.hidden = false;
    startTime = performance.now();
    tick(startTime);
    line.focus({ preventScroll: true });
  });
})();
