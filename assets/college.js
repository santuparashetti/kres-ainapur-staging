(() => {
 const nav=document.querySelector('#site-nav'),menu=document.querySelector('.menu-toggle'),mq=matchMedia('(max-width:74.99rem)');
 document.documentElement.classList.add('js');
 const reset=()=>{nav.hidden=mq.matches;menu.setAttribute('aria-expanded','false')};
 reset();mq.addEventListener('change',reset);
 menu.addEventListener('click',()=>{nav.hidden=!nav.hidden;menu.setAttribute('aria-expanded',String(!nav.hidden))});
 menu.closest('.common-top-header').addEventListener('keydown',e=>{if(e.key==='Escape'&&mq.matches){reset();menu.focus()}});
 const area=document.querySelector('[data-ranks]');if(!area)return;
 const slides=[...area.querySelectorAll('.rank-slide')], controls=area.querySelector('.slide-controls'),status=area.querySelector('.rank-status');
 if(slides.length<2)return;
 let at=0, x=0;
 const select=(i)=>{at=(i+slides.length)%slides.length;slides.forEach((el,n)=>el.hidden=at!==n);status.textContent=(at+1)+' / '+slides.length+' · '+slides[at].getAttribute('aria-label')};
 controls.hidden=false;select(0);
 area.querySelector('[data-prev]').addEventListener('click',()=>select(at-1));
 area.querySelector('[data-next]').addEventListener('click',()=>select(at+1));
 area.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(at+(e.key==='ArrowLeft'?-1:1))}});
 area.addEventListener('touchstart',e=>x=e.changedTouches[0].clientX,{passive:true});
 area.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-x;if(Math.abs(d)>45)select(at+(d<0?1:-1))},{passive:true});
})();

(() => {
 const dialog=document.querySelector('.lightbox');
 if(!dialog||!dialog.showModal)return;
 const links=[...document.querySelectorAll('[data-photo-gallery] a')],img=dialog.querySelector('img'),count=dialog.querySelector('[data-count]');
 let current=0, previousFocus=null, activeLinks=links;
 const show=(index)=>{current=(index+activeLinks.length)%activeLinks.length;img.src=activeLinks[current].href;img.alt=activeLinks[current].querySelector('img')?.alt||'Campus photo';count.textContent=(current+1)+' of '+activeLinks.length;};
 links.forEach(link=>link.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();previousFocus=link;const gallery=link.closest('[data-photo-gallery="visible"]');activeLinks=gallery?[...gallery.querySelectorAll('a:not([hidden])')]:links;show(activeLinks.indexOf(link));dialog.showModal();dialog.querySelector('[data-close]').focus();}));
 dialog.querySelector('[data-previous]').addEventListener('click',()=>show(current-1));dialog.querySelector('[data-next-photo]').addEventListener('click',()=>show(current+1));dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(current+(e.key==='ArrowLeft'?-1:1));}});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>previousFocus?.focus());
})();

