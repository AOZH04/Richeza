const STORAGE_KEY = '5el_cart';

const PRODUCT_IMAGES = {
  'syrup-strawberry':  'img/card1.jpg',
  'syrup-caramel':     'img/card2.jpg',
  'syrup-vanilla':     'img/card3.jpg',
  'topping-chocolate': 'img/card4.jpg',
  'syrup-sugar':       'img/card5.jpg',
  'syrup-mango':       'img/card6.jpg',
  'concentrate-lemon': 'img/card7.jpg',
  'coffee-espresso':   'img/card8.jpg',
};

let cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function getTotalCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function getTotalPrice() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function formatPrice(val) {
  return val.toLocaleString('ru-RU') + ' сум';
}

// --- Обновление бейджа ---
function updateBadge() {
  const count = getTotalCount();
  const badge = document.querySelector('.cart_badge');
  if (!badge) return;
  badge.textContent = count;
  badge.classList.toggle('visible', count > 0);
}

// --- Добавить товар ---
function addItem(id, name, price, img) {
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, img: img || '', qty: 1 });
  }
  saveCart();
  updateBadge();
  renderCartPanel();
}

// --- Изменить кол-во ---
function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }
  saveCart();
  updateBadge();
  renderCartPanel();
}

// --- Удалить товар ---
function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateBadge();
  renderCartPanel();
}

// --- Рендер панели корзины ---
function renderCartPanel() {
  const body = document.querySelector('.cart_panel_body');
  const footer = document.querySelector('.cart_panel_footer');
  const countEl = document.querySelector('.cart_panel_count');
  if (!body || !footer) return;

  const totalCount = getTotalCount();
  const totalPrice = getTotalPrice();

  if (countEl) {
    countEl.textContent = totalCount > 0 ? `(${totalCount})` : '';
  }

  if (cart.length === 0) {
    body.innerHTML = `
      <div class="cart_empty_state">
        <span class="cart_empty_icon">🛒</span>
        <p class="cart_empty_text">Корзина пуста</p>
        <p class="cart_empty_sub">Добавьте товары из каталога</p>
      </div>`;
    footer.style.display = 'none';
    return;
  }

  footer.style.display = 'flex';

  const itemsHtml = cart.map(item => `
    <div class="cart_item" data-id="${item.id}">
      <div class="cart_item_image">${item.img ? `<img src="${item.img}" alt="${item.name}">` : ''}</div>
      <div class="cart_item_info">
        <div class="cart_item_name">${item.name}</div>
        <div class="cart_item_price">${formatPrice(item.price * item.qty)}</div>
      </div>
      <div class="cart_item_controls">
        <button class="cart_qty_btn cart_qty_btn--minus" data-id="${item.id}" data-delta="-1">−</button>
        <span class="cart_item_qty">${item.qty}</span>
        <button class="cart_qty_btn" data-id="${item.id}" data-delta="1">+</button>
        <button class="cart_item_delete" data-id="${item.id}" aria-label="Удалить">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
          </svg>
        </button>
      </div>
    </div>`).join('');

  body.innerHTML = `<div class="cart_items">${itemsHtml}</div>`;

  const totalEl = footer.querySelector('.cart_total_value');
  if (totalEl) totalEl.textContent = formatPrice(totalPrice);
}

// --- Открыть/закрыть панель ---
function openCart() {
  renderCartPanel();
  document.querySelector('.cart_overlay')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.querySelector('.cart_overlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

// --- Заполнить форму данными корзины ---
function fillFormWithCart() {
  closeCart();

  const ctaSection = document.querySelector('#cta');
  if (ctaSection) {
    ctaSection.scrollIntoView({ behavior: 'smooth' });
  }

  const summaryBlock = document.querySelector('.cart_summary_block');
  const summaryList = document.querySelector('.cart_summary_list');
  const summaryTotal = document.querySelector('.cart_summary_total span:last-child');

  if (!summaryBlock || !summaryList) return;

  if (cart.length === 0) {
    summaryBlock.classList.remove('visible');
    return;
  }

  summaryList.innerHTML = cart.map(item => `
    <div class="cart_summary_item">
      <span>${item.name} × ${item.qty}</span>
      <span>${formatPrice(item.price * item.qty)}</span>
    </div>`).join('');

  if (summaryTotal) {
    summaryTotal.textContent = formatPrice(getTotalPrice());
  }

  summaryBlock.classList.add('visible');

  // Сохранить в скрытое поле если есть
  const hiddenCart = document.querySelector('[name="cart_data"]');
  if (hiddenCart) {
    hiddenCart.value = cart.map(i => `${i.name} × ${i.qty}`).join(', ');
  }
}

// --- Обработчики событий ---

// Кнопка открытия корзины
document.querySelector('.cart_btn')?.addEventListener('click', openCart);

// Закрытие по оверлею
document.querySelector('.cart_overlay')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeCart();
});

// Закрытие по кнопке X
document.querySelector('.cart_panel_close')?.addEventListener('click', closeCart);

// Кнопки внутри панели (делегирование)
document.querySelector('.cart_panel_body')?.addEventListener('click', (e) => {
  const qtyBtn = e.target.closest('.cart_qty_btn');
  const deleteBtn = e.target.closest('.cart_item_delete');

  if (qtyBtn) {
    const id = qtyBtn.dataset.id;
    const delta = parseInt(qtyBtn.dataset.delta, 10);
    changeQty(id, delta);
  }

  if (deleteBtn) {
    const id = deleteBtn.dataset.id;
    removeItem(id);
  }
});

// Кнопка "Оформить заявку" в панели
document.querySelector('.cart_go_form_btn')?.addEventListener('click', fillFormWithCart);

// Добавление товаров через кнопки на странице
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.add_to_cart_btn');
  if (!btn) return;

  const card = btn.closest('.product_card');
  if (!card) return;

  const id = card.dataset.id || '';
  const name = card.querySelector('.product_card_title')?.textContent?.trim() || '';
  const priceText = card.querySelector('.product_card_price')?.childNodes[0]?.textContent?.trim() || '0';
  const price = parseInt(priceText.replace(/\D/g, '')) || 0;
  const img = PRODUCT_IMAGES[id] || card.querySelector('.product_card_image_wrap img')?.getAttribute('src') || '';

  addItem(id, name, price, img);

  // Визуальная обратная связь
  btn.classList.add('added');
  btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
  setTimeout(() => {
    btn.classList.remove('added');
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>`;
  }, 1600);
});

// Закрытие по Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeCart();
});

// Инициализация
updateBadge();
