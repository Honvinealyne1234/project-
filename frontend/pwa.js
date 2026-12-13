(() => {
  const installButton = document.getElementById('installApp');
  const updateButton = document.getElementById('updateApp');
  let installPrompt = null;
  let refreshing = false;
  let hasController = Boolean(navigator.serviceWorker?.controller);

  const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isInstalled() && installButton) installButton.hidden = true;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
    if (installButton) installButton.hidden = isInstalled();
  });

  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    if (installButton) installButton.hidden = true;
  });

  installButton?.addEventListener('click', async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      return;
    }

    const isAppleMobile = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    window.alert(isAppleMobile
      ? 'To install Bank Loan Management System, tap Share and choose "Add to Home Screen".'
      : 'To install Bank Loan Management System, use your browser menu and choose "Install app".');
  });

  const showUpdate = () => {
    if (updateButton) updateButton.hidden = false;
  };

  updateButton?.addEventListener('click', async () => {
    updateButton.disabled = true;
    updateButton.querySelector('span').textContent = 'Updating…';
    const registration = await navigator.serviceWorker.getRegistration();
    registration?.waiting?.postMessage({ type: 'SKIP_WAITING' });
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hasController && !refreshing) {
        refreshing = true;
        window.location.reload();
      }
      hasController = true;
    });

    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('/service-worker.js', { updateViaCache: 'none' });
        if (registration.waiting && navigator.serviceWorker.controller) showUpdate();

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          installing?.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) showUpdate();
          });
        });

        registration.update().catch(() => {});
      } catch (error) {
        console.error('Bank Loan Management System offline support could not be enabled:', error);
      }
    }, { once: true });
  }
})();
