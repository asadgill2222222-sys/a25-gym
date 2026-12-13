'use strict';

const header = document.querySelector('header');
const hero = document.querySelector('.hero');
const opener = header.querySelector('.toggle');
const menu = document.querySelector('#menu');
const floating = document.querySelector('a.float');
const wide = matchMedia('(min-width:768px)');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');

function enableDialog(panel) {
  const dismiss = panel.querySelector('.dismiss');
  let origin;
  dismiss.addEventListener('click', () => panel.close());
  panel.addEventListener('click', e => {
    if (e.target === panel && e.clientX < panel.getBoundingClientRect().left) panel.close();
  });
  panel.addEventListener('close', () => {
    if (origin.hasAttribute('aria-expanded')) origin.setAttribute('aria-expanded','false');
    origin.focus({preventScroll:true});
  });
  panel.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const stops = [...panel.querySelectorAll('a,button:enabled')].filter(el => el.getClientRects().length);
    const current = stops.indexOf(document.activeElement);
    const target = current + (e.shiftKey ? -1 : 1);
    if (target < 0 || target >= stops.length) {
      e.preventDefault();
      stops.at(target < 0 ? -1 : 0).focus();
    }
  });
  return source => {
    origin = source;
    if (source.hasAttribute('aria-expanded')) source.setAttribute('aria-expanded','true');
    panel.showModal();
    panel.scrollTop = 0;
    dismiss.focus({preventScroll:true});
  };
}

const showMenu = enableDialog(menu);
opener.addEventListener('click', () => showMenu(opener));
opener.hidden = false;

function setHeader(entries) {
  const past = entries.at(-1).boundingClientRect.bottom <= 0;
  header.classList.toggle('past-hero',past);
  if (floating && floating.hidden === past) {
    floating.inert = !past;
    floating.hidden = !past;
  }
}
new IntersectionObserver(setHeader,{threshold:[0,.000001]}).observe(hero);
const image = hero.querySelector('[data-wide-alt]');
if (image) {
  const syncAlt = () => { image.alt = wide.matches ? image.dataset.wideAlt : image.parentElement.dataset.alt; };
  wide.addEventListener('change',syncAlt);
  syncAlt();
}

// The notes use native snap points. The buttons read the same offsets as a swipe.
const notes = document.querySelector('.reel');
if (notes) {
  const pager = notes.nextElementSibling;
  const [back,next] = pager.querySelectorAll('button');
  const status = pager.querySelector('.position');
  const pages = Array.from(notes.children);
  const interval = () => pages[1].offsetLeft - pages[0].offsetLeft;
  const index = () => Math.max(0,Math.min(pages.length-1,Math.round(notes.scrollLeft/interval())));
  let current;
  function showPosition(i) {
    if (i === current) return;
    current = i;
    back.disabled = i === 0;
    next.disabled = i === pages.length-1;
    status.textContent = (i+1)+' of '+pages.length;
  }
  const updateNotes = () => showPosition(notes.scrollLeft ? index() : 0);
  function go(by) {
    notes.scrollTo({left:(index()+by)*interval(),behavior:reduced.matches?'instant':'smooth'});
  }
  // Populate the counter before the first layout. Restore a scrolled position on resize.
  showPosition(0);
  pager.querySelector('.turn').hidden = false;
  next.addEventListener('click', () => go(1));
  back.addEventListener('click', () => go(-1));
  notes.addEventListener('scroll',updateNotes,{passive:true});
  notes.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    go(e.key === 'ArrowLeft' ? -1 : 1);
  });
  new ResizeObserver(updateNotes).observe(notes);
}

// Each photograph belongs to one figure. Move it into the enlarged view until dismissed.
const viewer = document.querySelector('#viewer');
if (viewer) {
  const showViewer = enableDialog(viewer);
  const studies = Array.from(document.querySelectorAll('figure.study'));
  const display = viewer.querySelector('figure');
  const [previous,next] = viewer.querySelectorAll('.turn button');
  let active;
  function restorePhoto() {
    const photo = display.querySelector('picture');
    if (!photo) return;
    photo.querySelector('img').sizes = photo.dataset.sizes;
    studies[active].prepend(photo);
    studies[active].style.removeProperty('min-height');
  }
  function select(n) {
    restorePhoto();
    active = (n+studies.length)%studies.length;
    const study = studies[active];
    const photo = study.querySelector('picture');
    const img = photo.querySelector('img');
    study.style.minHeight = study.offsetHeight+'px';
    photo.dataset.sizes = img.sizes;
    img.sizes = '(min-width:768px) 800px, 96vw';
    display.prepend(photo);
    display.querySelector('figcaption').textContent = study.querySelector('figcaption span').textContent;
  }
  studies.forEach((study,i) => {
    const expand = study.querySelector('.zoom');
    expand.hidden = false;
    expand.addEventListener('click', () => {
      showViewer(expand);
      select(i);
    });
    study.querySelector('picture').addEventListener('click', () => {
      if (!viewer.open) expand.click();
    });
  });
  viewer.querySelector('.turn').hidden = false;
  previous.addEventListener('click', () => select(active-1));
  next.addEventListener('click', () => select(active+1));
  viewer.addEventListener('keydown', e => {
    if (e.key==='ArrowLeft') select(active-1);
    if (e.key==='ArrowRight') select(active+1);
  });
  viewer.addEventListener('close',restorePhoto);
}
