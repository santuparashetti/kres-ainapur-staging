
(() => {
 const entries = [...document.querySelectorAll('.ncte-entry')];
 const viewer = document.querySelector('.ncte-viewer');
 if (!entries.length || !viewer) return;
 const stage = viewer.querySelector('.ncte-stage'), scan = viewer.querySelector('.ncte-scan');
 const status = viewer.querySelector('.ncte-status'), download = viewer.querySelector('.ncte-download');
 const prev = viewer.querySelector('[data-step="-1"]'), next = viewer.querySelector('[data-step="1"]');
 const out = viewer.querySelector('[data-zoom="-1"]'), into = viewer.querySelector('[data-zoom="1"]');
 const expand = viewer.querySelector('[data-expand]'), dialog = document.querySelector('.ncte-full');
 let index = 0, scale = 1;
 const setScale = n => {
   scale = Math.max(.75, Math.min(2.75, n));
   stage.style.setProperty('--zoom', scale);
   out.disabled = scale <= .75; into.disabled = scale >= 2.75;
 };
 const show = (n, setHash = true) => {
   const pos = Math.max(0, Math.min(entries.length - 1, n));
   index = pos;
   entries.forEach((e,i) => i === pos ? e.setAttribute('aria-current','true') : e.removeAttribute('aria-current'));
   const chosen = entries[pos];
   scan.src = chosen.href;
   scan.alt = 'Scan ' + (pos + 1) + ': ' + chosen.dataset.label;
   status.textContent = 'Scan ' + (pos + 1) + ' of ' + entries.length;
   download.href = chosen.href;
   prev.disabled = pos === 0; next.disabled = pos === entries.length - 1;
   setScale(1); stage.scrollTop = 0; stage.scrollLeft = 0;
   if (setHash && /^#(?:scan-\d+)?$/.test(location.hash || '#')) history.replaceState(null,'','#scan-'+(pos+1));
 };
 entries.forEach((e,i) => e.addEventListener('click', ev => {
   if (ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
   ev.preventDefault(); show(i);
   if (matchMedia('(max-width:650px)').matches && ev.detail > 0) viewer.scrollIntoView({block:'start',behavior:'instant'});
 }));
 prev.addEventListener('click', () => show(index-1));
 next.addEventListener('click', () => show(index+1));
 out.addEventListener('click', () => setScale(scale-.25));
 into.addEventListener('click', () => setScale(scale+.25));
 if (dialog && dialog.showModal) {
   expand.disabled = false;
   expand.addEventListener('click', () => {
     dialog.querySelector('[data-full-scan]').src = scan.src;
     dialog.querySelector('[data-full-scan]').alt = scan.alt;
     dialog.querySelector('[data-full-label]').textContent = status.textContent;
     dialog.showModal();
   });
   dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
 } else {
   expand.disabled = false; expand.addEventListener('click', () => location.href = scan.src);
 }
 viewer.addEventListener('keydown', e => {
   if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement || e.altKey || e.ctrlKey || e.metaKey) return;
   if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(index + (e.key === 'ArrowRight' ? 1 : -1)); }
 });
 stage.tabIndex = 0;
 const fromHash = () => {
   const m = /^#scan-(\d+)$/.exec(location.hash);
   show(m ? Number(m[1])-1 : 0, false);
 };
 window.addEventListener('hashchange',fromHash);
 fromHash();
})();

