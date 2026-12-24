function setupCatalog(catalog) {
  const filterBar = catalog.querySelector('[data-filters]');
  const search = catalog.querySelector('#search');
  const status = catalog.querySelector('#status');
  const count = catalog.querySelector('#count');
  const empty = catalog.querySelector('.empty');
  const buttons = [...catalog.querySelectorAll('[data-category]')];
  const cards = [...catalog.querySelectorAll('[data-project]')];
  let category = '';
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const searchable = cards.map(card => normalize(card.dataset.search));
  const refresh = () => {
    const query = normalize(search.value.trim());
    let visible = 0;
    cards.forEach((card, index) => {
      card.hidden = Boolean(
        (category && category !== card.dataset.categoryValue) ||
        (status.value && status.value !== card.dataset.statusValue) ||
        !searchable[index].includes(query),
      );
      if (!card.hidden) visible++;
    });
    for (const button of buttons) {
      const active = button.dataset.category === category;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    empty.hidden = visible > 0;
    count.textContent = count.dataset.count.replace('{count}', visible);
  };
  for (const button of buttons) {
    button.addEventListener('click', () => { category = button.dataset.category; refresh(); });
  }
  search.addEventListener('input', refresh);
  status.addEventListener('change', refresh);
  catalog.querySelector('#reset').addEventListener('click', () => {
    category = search.value = status.value = '';
    refresh();
    search.focus();
  });
  filterBar.inert = false;
  refresh();
}

function setupGallery(section) {
  const links = [...section.querySelectorAll('[data-slide]')];
  const slides = [...new Map(links.map(link => [link.href, link])).values()];
  const dialog = section.querySelector('dialog');
  const image = dialog.querySelector('img');
  const title = dialog.querySelector('#media-title');
  const count = dialog.querySelector('.media-nav span');
  const previous = dialog.querySelector('[data-prev]');
  const next = dialog.querySelector('[data-next]');
  const close = dialog.querySelector('[data-close]');
  let index = 0;
  let trigger;
  let touchStart;
  let backdropDown = false;
  const outside = event => {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
  };
  const show = position => {
    if (position < 0 || position >= slides.length) return;
    index = position;
    const slide = slides[index];
    image.src = slide.href;
    image.alt = title.textContent = slide.dataset.caption;
    count.textContent = (index + 1) + ' / ' + slides.length;
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
  };
  previous.hidden = next.hidden = slides.length < 2;
  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      trigger.focus({ preventScroll: true });
      show(slides.findIndex(slide => slide.href === link.href));
      dialog.showModal();
      if (event.isTrusted) dialog.dispatchEvent(new CustomEvent('portfolio:gallery-open', { bubbles: true }));
    });
  }
  previous.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  close.addEventListener('click', () => dialog.close());
  close.addEventListener('touchend', event => {
    const point = event.changedTouches[0];
    if (event.touches.length || !close.contains(document.elementFromPoint(point.clientX, point.clientY))) return;
    event.preventDefault();
    dialog.close();
  }, { passive: false });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(index + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  dialog.addEventListener('pointerdown', event => { backdropDown = event.target === dialog && outside(event); });
  dialog.addEventListener('click', event => {
    if (backdropDown && event.target === dialog && outside(event)) dialog.close();
    backdropDown = false;
  });
  dialog.addEventListener('close', () => {
    touchStart = undefined;
    const origin = trigger;
    requestAnimationFrame(() => { if (!dialog.open) origin?.focus({ preventScroll: true }); });
    trigger = undefined;
  });
  image.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  image.addEventListener('touchcancel', () => { touchStart = undefined; }, { passive: true });
  image.addEventListener('touchend', event => {
    if (!touchStart || event.touches.length || (visualViewport?.scale ?? 1) > 1) return;
    const end = event.changedTouches[0];
    const x = end.clientX - touchStart.clientX;
    const y = end.clientY - touchStart.clientY;
    touchStart = undefined;
    if (Math.abs(x) > 45 && Math.abs(x) > 1.5 * Math.abs(y)) show(index + (x < 0 ? 1 : -1));
  }, { passive: true });
  const video = section.querySelector('video');
  if (video) {
    const onError = () => { section.querySelector('[data-video-error]').hidden = false; };
    video.addEventListener('error', onError);
    if (video.error) onError();
  }
}

const catalog = document.querySelector('[data-catalog]');
if (catalog) setupCatalog(catalog);
const gallery = document.querySelector('[data-gallery]');
if (gallery) setupGallery(gallery);
const printButton = document.querySelector('#print');
if (printButton) {
  printButton.inert = false;
  printButton.addEventListener('click', () => window.print());
}
const track = document.querySelector('#track');
if (track) {
  const links = document.querySelectorAll('[data-cv-event]');
  const updateLinks = () => {
    const option = track.selectedOptions[0];
    for (const link of links) {
      link.href = option.value;
      link.dataset.cvId = option.dataset.cvId;
      link.dataset.cvRevision = option.dataset.cvRevision;
      link.inert = false;
    }
  };
  updateLinks();
  track.inert = false;
  track.addEventListener('change', updateLinks);
  window.addEventListener('pageshow', updateLinks);
}
