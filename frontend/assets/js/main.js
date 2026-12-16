const $=(s,root=document)=>root.querySelector(s);const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const body=document.body;
// Current page navigation state
const current=body.dataset.page;const navMap={home:'home',association:'association',activities:'activities',agenda:'agenda',shop:'shop',contact:'contact',festival:'festival',faq:'faq',gallery:'gallery',members:'members'};
const navKey=navMap[current];if(navKey){const link=$(`[data-nav="${navKey}"]`);if(link)link.classList.add('active');}
const authEnabled=window.ATPLUS_CONFIG?.authEnabled===true;$$('[data-auth-nav]').forEach(link=>{link.hidden=!authEnabled;});
// Mobile navigation
const menuButton=$('.menu-toggle');menuButton?.addEventListener('click',()=>{const open=body.classList.toggle('menu-open');menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');});
$$('.main-nav a').forEach(a=>a.addEventListener('click',()=>{body.classList.remove('menu-open');menuButton?.setAttribute('aria-expanded','false');}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){body.classList.remove('menu-open');menuButton?.setAttribute('aria-expanded','false');closeModal();}});
// Header compacting on scroll
const header=$('.site-header');const onScroll=()=>header?.classList.toggle('scrolled',window.scrollY>24);window.addEventListener('scroll',onScroll,{passive:true});onScroll();
// Scroll reveal, with a safe fallback
const revealItems=$$('.reveal');if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.12,rootMargin:'0px 0px -35px 0px'});revealItems.forEach(el=>observer.observe(el));}else revealItems.forEach(el=>el.classList.add('is-visible'));
const circleRevealSections=$$('.event-band,.values-section,.newsletter-section,.closing-cta');if(circleRevealSections.length&&'IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const circleRevealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('circle-reveal-open');circleRevealObserver.unobserve(entry.target);}}),{threshold:.12});circleRevealSections.forEach(section=>{const background=document.createElement('span');background.className='circle-reveal-background';background.setAttribute('aria-hidden','true');section.prepend(background);section.classList.add('circle-reveal-section','circle-reveal-ready');getComputedStyle(background).clipPath;circleRevealObserver.observe(section);});}
// Activity category filter
const activityFilters=$$('[data-activity-filter]');if(activityFilters.length){activityFilters.forEach(button=>button.addEventListener('click',()=>{activityFilters.forEach(b=>b.classList.toggle('active',b===button));const value=button.dataset.activityFilter;$$('.activity-row').forEach(card=>card.classList.toggle('is-hidden',value!=='all'&&card.dataset.category!==value));}));}
// Shared registration modal
const modal=$('#registration-modal');const activityInput=$('#modal-activity');const openModal=(activity='')=>{if(!modal)return;if(activityInput)activityInput.value=activity;modal.classList.add('open');modal.setAttribute('aria-hidden','false');body.classList.add('modal-open');setTimeout(()=>$('input',modal)?.focus(),150);};function closeModal(){if(!modal)return;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');body.classList.remove('modal-open');}
$$('[data-open-modal]').forEach(button=>button.addEventListener('click',()=>openModal(button.dataset.activity||'')));$$('[data-close-modal]').forEach(button=>button.addEventListener('click',closeModal));
// Toast utility used by the other modules
window.atplusToast=(message)=>{const toast=$('.toast');if(!toast)return;toast.textContent=message;toast.classList.add('show');clearTimeout(window.__atToastTimer);window.__atToastTimer=setTimeout(()=>toast.classList.remove('show'),3200);};
// Year stamp
$$('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
