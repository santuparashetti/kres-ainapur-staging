/* Detect a deployed update without interrupting gallery or form interaction. */
(() => {
  const current = document.querySelector('meta[name="site-release"]')?.content;
  const endpoint = new URL('../version.json', document.currentScript.src);
  if (!/^[a-f0-9]{40}$/.test(current || '')) return;
  let checking = false;
  let lastActivity = Date.now();
  const isBusy = () => document.hidden
    || document.querySelector('dialog[open], .common-top-menu[aria-expanded="true"]')
    || document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')
    || Date.now() - lastActivity < 2000;
  for (const event of ['pointerdown', 'keydown', 'scroll'])
    window.addEventListener(event, () => { lastActivity = Date.now(); }, { passive: true });
  async function check() {
    if (checking || isBusy()) return;
    checking = true;
    try {
      const url = new URL(endpoint);
      url.searchParams.set('check', String(Date.now()));
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) return;
      const { version } = await response.json();
      if (!/^[a-f0-9]{40}$/.test(version || '') || current === version) return;
      const target = new URL(location.href);
      target.searchParams.set('release', version);
      // Verify that the new document itself is available before navigating.
      const fresh = await fetch(target, { cache: 'no-store' });
      if (!fresh.ok) return;
      const html = new DOMParser().parseFromString(await fresh.text(), 'text/html');
      if (html.querySelector('meta[name="site-release"]')?.content !== version || isBusy()) return;
      const key = 'kres-refresh-attempt-' + version;
      try {
        if (Date.now() - Number(sessionStorage.getItem(key) || 0) < 120000) return;
        sessionStorage.setItem(key, String(Date.now()));
      } catch { if (location.href === target.href) return; }
      location.replace(target.href);
    } catch { /* Offline or a deploy in progress: keep the current page. */ }
    finally { checking = false; }
  }
  setTimeout(check, 2500);
  setInterval(check, 60000);
  window.addEventListener('focus', () => setTimeout(check, 2500));
  window.addEventListener('pageshow', () => setTimeout(check, 2500));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(check, 2500); });
  document.addEventListener('close', () => setTimeout(check, 2500), true);
})();
