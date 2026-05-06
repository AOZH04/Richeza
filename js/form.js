const form = document.querySelector('.cta_form');
const modalOverlay = document.querySelector('.modal_overlay');
const modalClose = document.querySelector('.modal_close');

function showModal() {
  modalOverlay?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function hideModal() {
  modalOverlay?.classList.remove('open');
  document.body.style.overflow = '';
}

function validatePhone(phone) {
  return /^\+?[\d\s\-()]{9,}$/.test(phone.trim());
}

function setError(input, errorEl, message) {
  input.classList.add('error');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add('visible');
  }
}

function clearError(input, errorEl) {
  input.classList.remove('error');
  errorEl?.classList.remove('visible');
}

form?.addEventListener('submit', (e) => {
  e.preventDefault();

  const nameInput  = form.querySelector('[name="name"]');
  const phoneInput = form.querySelector('[name="phone"]');
  const nameError  = form.querySelector('[data-error="name"]');
  const phoneError = form.querySelector('[data-error="phone"]');
  let valid = true;

  if (!nameInput.value.trim()) {
    setError(nameInput, nameError, 'Введите ваше имя');
    valid = false;
  } else {
    clearError(nameInput, nameError);
  }

  if (!validatePhone(phoneInput.value)) {
    setError(phoneInput, phoneError, 'Введите корректный номер телефона');
    valid = false;
  } else {
    clearError(phoneInput, phoneError);
  }

  if (valid) {
    // Скрыть резюме корзины после отправки
    const summaryBlock = document.querySelector('.cart_summary_block');
    summaryBlock?.classList.remove('visible');
    // Очистить корзину после успешной заявки
    localStorage.removeItem('5el_cart');
    form.reset();
    showModal();
  }
});

form?.querySelectorAll('.form_input').forEach(input => {
  input.addEventListener('input', () => {
    const errorEl = form.querySelector(`[data-error="${input.name}"]`);
    clearError(input, errorEl);
  });
});

modalClose?.addEventListener('click', hideModal);
modalOverlay?.addEventListener('click', (e) => {
  if (e.target === modalOverlay) hideModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') hideModal();
});
