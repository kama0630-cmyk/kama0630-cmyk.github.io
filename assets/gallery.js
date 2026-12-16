(() => {
  const modal = document.getElementById('plate-modal');
  if (!modal) return;

  const cards = Array.from(document.querySelectorAll('[data-plate-index]'));
  if (!cards.length) return;

  const imgEl = document.getElementById('modal-img');
  const idxEl = document.getElementById('modal-index');
  const titleEl = document.getElementById('modal-title');
  const capEl = document.getElementById('modal-caption');
  const dlEl = document.getElementById('modal-download');
  const closeBtn = document.getElementById('modal-close');
  const prevBtn = document.getElementById('modal-prev');
  const nextBtn = document.getElementById('modal-next');

  const editionBtns = Array.from(document.querySelectorAll('[data-edition]'));
  if (editionBtns.length) {
    editionBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.edition;
        editionBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        cards.forEach((card) => {
          const raw = card.dataset.editions;
          if (!raw) return;
          const map = JSON.parse(raw);
          const ed = map[key];
          if (!ed) return;
          card.dataset.preview = ed.preview;
          card.dataset.original = ed.original;
          card.dataset.download = ed.download;
          card.dataset.dims = ed.dims;
          card.classList.toggle('is-landscape', ed.aspect === 'landscape');
          const thumb = card.querySelector('.frame-viewport img');
          if (thumb) thumb.src = ed.preview;
          const mini = card.querySelector('.btn-save-mini');
          if (mini) {
            mini.href = ed.original;
            mini.setAttribute('download', ed.download);
          }
        });
      });
    });
  }

  let current = 0;

  const render = (idx) => {
    current = (idx + cards.length) % cards.length;
    const card = cards[current];
    imgEl.src = card.dataset.preview;
    imgEl.alt = card.dataset.title;
    idxEl.textContent = `${String(current + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')} · ${card.dataset.dims}`;
    titleEl.textContent = card.dataset.title;
    capEl.textContent = card.dataset.caption;
    dlEl.href = card.dataset.original;
    dlEl.setAttribute('download', card.dataset.download);
  };

  const openAt = (idx) => {
    render(idx);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  cards.forEach((card, i) => {
    const trigger = card.querySelector('.plate-frame-btn');
    if (trigger) {
      trigger.addEventListener('click', () => openAt(i));
    }
  });

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => render(current - 1));
  nextBtn.addEventListener('click', () => render(current + 1));

  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') render(current - 1);
    if (e.key === 'ArrowRight') render(current + 1);
  });

  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.frame-viewport')) {
      e.preventDefault();
    }
  });

  let touchStartX = 0;
  modal.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  modal.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 48) {
      render(dx > 0 ? current - 1 : current + 1);
    }
  }, { passive: true });
})();
