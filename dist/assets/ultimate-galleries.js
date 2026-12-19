for (const gallery of document.querySelectorAll('.ultimate-photo-gallery')) {
  const track = gallery.querySelector('.ultimate-photo-gallery-track');
  const controls = gallery.querySelector('.ultimate-photo-gallery-controls');
  const status = controls.querySelector('[role="status"]');
  const previous = controls.querySelector('[data-step="-1"]');
  const next = controls.querySelector('[data-step="1"]');
  const lastIndex = track.children.length - 1;

  const currentIndex = () => Math.round(track.scrollLeft / track.clientWidth);

  function updateControls() {
    const index = currentIndex();
    const label = `Photo ${index + 1} of ${lastIndex + 1}`;
    if (status.textContent !== label) status.textContent = label;
    previous.setAttribute('aria-disabled', index === 0);
    next.setAttribute('aria-disabled', index === lastIndex);
  }

  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-step]');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    track.scrollTo({ left: (currentIndex() + Number(button.dataset.step)) * track.clientWidth });
    updateControls();
  });

  track.addEventListener('scroll', updateControls, { passive: true });
  track.classList.add('has-controls');
  updateControls();
  controls.hidden = false;
}
