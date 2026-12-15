// Service worker registration and the "Install app" button.
{
  const installBtn = document.getElementById('install');
  const iosHint = document.getElementById('ioshint');
  const standalone = matchMedia('(display-mode: standalone)').matches ||
    matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(err => console.warn('Service worker not registered:', err));
    });
  }

  // Chrome, Edge and Android: offer our own install button.
  let deferred = null;
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferred = e;
    if (!standalone) installBtn.hidden = false;
  });
  installBtn.addEventListener('pointerdown', e => e.stopPropagation());
  installBtn.addEventListener('click', async e => {
    e.stopPropagation();
    if (!deferred) return;
    installBtn.hidden = true;
    deferred.prompt();
    try { await deferred.userChoice; } catch (_) {}
    deferred = null;
  });
  addEventListener('appinstalled', () => { installBtn.hidden = true; deferred = null; });

  // iPhone / iPad Safari has no install prompt: show how to add it to the Home Screen.
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  if (isIOS && isSafari && !standalone) iosHint.hidden = false;
}
