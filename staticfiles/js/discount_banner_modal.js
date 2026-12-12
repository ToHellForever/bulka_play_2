document.addEventListener('DOMContentLoaded', function() {
  const modal = document.getElementById('discountOfferModal');
  const reopenButton = document.getElementById('discountOfferReopen');
  const dialog = modal
    ? modal.querySelector('.discount-offer-dialog')
    : null;

  if (!modal || !reopenButton || !dialog) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const closeAnimationDuration = reducedMotion ? 0 : 920;
  let closeAnimationTimeout;
  let previousBodyOverflow = '';

  function openModal() {
    window.clearTimeout(closeAnimationTimeout);
    modal.classList.remove('is-minimizing');
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    reopenButton.classList.remove('is-visible');
    reopenButton.setAttribute('aria-expanded', 'true');
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.focus({ preventScroll: true });
  }

  function finishClosing() {
    modal.classList.remove('is-minimizing');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = previousBodyOverflow;
    reopenButton.classList.add('is-visible');
    reopenButton.setAttribute('aria-expanded', 'false');
  }

  function closeModal() {
    if (!modal.classList.contains('is-open')) return;

    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');

    if (closeAnimationDuration === 0) {
      finishClosing();
      return;
    }

    modal.classList.add('is-minimizing');
    closeAnimationTimeout = window.setTimeout(finishClosing, closeAnimationDuration);
  }

  modal.querySelectorAll('[data-discount-modal-close]').forEach(function(element) {
    element.addEventListener('click', closeModal);
  });
  reopenButton.addEventListener('click', openModal);

  document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  if (modal.dataset.autoOpen === 'true') {
    window.requestAnimationFrame(openModal);
  } else {
    reopenButton.classList.add('is-visible');
  }
});
