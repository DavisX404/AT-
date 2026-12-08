// Gallery lightbox for Agenda page
const galleryGrid=document.querySelector('#gallery-grid');const modal=document.querySelector('#gallery-modal');const modalImg=document.querySelector('#gallery-modal-img');const modalCaption=document.querySelector('.gallery-modal-caption');const closeBtn=document.querySelector('.gallery-modal-close');const prevBtn=document.querySelector('[data-gallery-prev]');const nextBtn=document.querySelector('[data-gallery-next]');if(!galleryGrid||!modal) throw new Error('Gallery elements not found');
let images=[];let currentIndex=0;
galleryGrid.querySelectorAll('[data-gallery]').forEach((tile,idx)=>{const img=tile.querySelector('img');const full=img.dataset.full;const caption=tile.querySelector('span')?.textContent||'';images.push({src:full,caption,thumb:img.src});tile.style.cursor='zoom-in';tile.addEventListener('click',()=>openModal(idx));});
function openModal(idx){currentIndex=idx;updateModal();modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
function closeModal(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';}
function updateModal(){const item=images[currentIndex];modalImg.src=item.src;modalImg.alt=item.caption;modalCaption.textContent=item.caption;}
function showPrev(){currentIndex=(currentIndex-1+images.length)%images.length;updateModal();}
function showNext(){currentIndex=(currentIndex+1)%images.length;updateModal();}
closeBtn?.addEventListener('click',closeModal);prevBtn?.addEventListener('click',showPrev);nextBtn?.addEventListener('click',showNext);modal.querySelector('.modal-backdrop')?.addEventListener('click',closeModal);
document.addEventListener('keydown',e=>{if(!modal.classList.contains('open'))return;if(e.key==='Escape')closeModal();if(e.key==='ArrowLeft')showPrev();if(e.key==='ArrowRight')showNext();});