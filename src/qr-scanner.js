(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.addQrScanner = api.addQrScanner;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  let decoderPromise;

  function toSafeHttpUrl(rawValue, baseUrl) {
    try {
      if (!/^[a-z][a-z\d+.-]*:/i.test(rawValue)) return null;
      const url = new URL(rawValue);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
    } catch {
      return null;
    }
  }

  function loadQrDecoder(environment, document) {
    if (environment.jsQR) return Promise.resolve(environment.jsQR);
    if (decoderPromise) return decoderPromise;

    decoderPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'vendor/jsQR.js';
      script.onload = () => environment.jsQR ? resolve(environment.jsQR) : reject(new Error('QR decoder did not load'));
      script.onerror = () => reject(new Error('QR decoder did not load'));
      document.head.append(script);
    }).catch((error) => {
      decoderPromise = undefined;
      throw error;
    });
    return decoderPromise;
  }

  function addQrScanner(container, environment = window) {
    const { document } = environment;
    const browserNavigator = environment.navigator || (typeof navigator === 'undefined' ? {} : navigator);
    const scanButton = document.createElement('button');
    scanButton.type = 'button';
    scanButton.className = 'scan-qr';
    scanButton.dataset.scanQr = '';
    scanButton.textContent = 'Scan QR';

    const cameraOverlay = document.createElement('section');
    cameraOverlay.className = 'camera-overlay';
    cameraOverlay.hidden = true;

    const cameraClose = document.createElement('button');
    cameraClose.type = 'button';
    cameraClose.className = 'camera-close';
    cameraClose.dataset.cameraClose = '';
    cameraClose.setAttribute('aria-label', 'Close camera');
    cameraClose.textContent = '×';

    const cameraPreview = document.createElement('video');
    cameraPreview.className = 'camera-preview';
    cameraPreview.dataset.cameraPreview = '';
    cameraPreview.autoplay = true;
    cameraPreview.playsInline = true;
    cameraPreview.hidden = true;

    const cameraStatus = document.createElement('p');
    cameraStatus.className = 'camera-status';
    cameraStatus.setAttribute('aria-live', 'polite');

    const frameCanvas = document.createElement('canvas');
    const frameContext = frameCanvas.getContext?.('2d', { willReadFrequently: true });
    container.append(scanButton);
    cameraOverlay.append(cameraClose, cameraPreview, cameraStatus);
    document.body.append(cameraOverlay);

    let stream;
    let detector;
    try {
      detector = 'BarcodeDetector' in environment ? new environment.BarcodeDetector({ formats: ['qr_code'] }) : null;
    } catch {
      detector = null;
    }
    let decoder;
    let cameraAttempt = 0;

    const closeCamera = () => {
      cameraAttempt++;
      stream?.getTracks().forEach((track) => track.stop());
      stream = undefined;
      cameraPreview.srcObject = null;
      cameraOverlay.hidden = true;
      cameraPreview.hidden = true;
      scanButton.textContent = 'Scan QR';
      scanButton.disabled = false;
      cameraStatus.textContent = '';
      scanButton.focus();
    };

    const scanFrames = async (attempt) => {
      if (attempt !== cameraAttempt || !stream || cameraOverlay.hidden || (!detector && !decoder)) return;
      try {
        let rawValue;
        if (detector) {
          const [code] = await detector.detect(cameraPreview);
          rawValue = code?.rawValue;
        } else if (cameraPreview.videoWidth && frameContext) {
          frameCanvas.width = cameraPreview.videoWidth;
          frameCanvas.height = cameraPreview.videoHeight;
          frameContext.drawImage(cameraPreview, 0, 0, frameCanvas.width, frameCanvas.height);
          rawValue = decoder(frameContext.getImageData(0, 0, frameCanvas.width, frameCanvas.height).data, frameCanvas.width, frameCanvas.height, { inversionAttempts: 'dontInvert' })?.data;
        }
        const destination = rawValue && toSafeHttpUrl(rawValue, environment.location.href);
        if (attempt === cameraAttempt && !cameraOverlay.hidden && destination) environment.location.assign(destination);
      } catch {
        if (attempt === cameraAttempt && detector && !decoder) {
          detector = null;
          try {
            decoder = await loadQrDecoder(environment, document);
          } catch {
            cameraStatus.textContent = 'QR scanning could not start. Please close and try again.';
          }
        }
      }
      if (attempt === cameraAttempt && !cameraOverlay.hidden) environment.requestAnimationFrame?.(() => scanFrames(attempt));
    };

    cameraClose.addEventListener('click', closeCamera);
    scanButton.addEventListener('click', async () => {
      if (scanButton.disabled) return;
      const attempt = ++cameraAttempt;
      cameraOverlay.hidden = false;
      scanButton.disabled = true;
      scanButton.textContent = 'Opening camera…';
      cameraClose.focus();
      if (!browserNavigator.mediaDevices?.getUserMedia) {
        cameraStatus.textContent = 'Camera access is not available in this browser.';
        return;
      }
      try {
        const openedStream = await browserNavigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
        if (attempt !== cameraAttempt || cameraOverlay.hidden) {
          openedStream.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = openedStream;
        cameraPreview.srcObject = stream;
        cameraPreview.hidden = false;
        await cameraPreview.play();
        decoder = detector ? null : await loadQrDecoder(environment, document);
        cameraStatus.textContent = 'Point your camera at the next QR code.';
        scanFrames(attempt);
      } catch {
        if (attempt === cameraAttempt) cameraStatus.textContent = stream ? 'QR scanning could not start. Please close and try again.' : 'Please allow camera access to scan a QR code.';
      }
    });
    environment.addEventListener?.('pagehide', closeCamera);
  }

  return { addQrScanner, toSafeHttpUrl };
});
