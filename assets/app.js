const menuItems = [
  { id: 'california-roll', name: 'California Roll', category: 'Rolls', price: 260, desc: 'Surimi crab, avocado, cucumber, mayo, cream cheese, sesame.', accent: '#e54c3c' },
  { id: 'crunchy-roll', name: 'Crunchy Roll', category: 'Rolls', price: 280, desc: 'Surimi crab, cucumber, cream cheese, spicy mayo, teriyaki, crispy onion.', accent: '#c8932d' },
  { id: 'smoked-salmon-roll', name: 'Smoked Salmon Roll', category: 'Rolls', price: 340, desc: 'Smoked salmon, cream cheese, cucumber, sesame.', accent: '#ff7a68' },
  { id: 'really-spicy-roll', name: 'Really Spicy Roll', category: 'Rolls', price: 320, desc: 'Shrimp tempura, cucumber, cream cheese, spicy mayo, sriracha.', accent: '#b92e24' },
  { id: 'shrimpy-peanut-roll', name: 'Shrimpy Peanut Roll', category: 'Rolls', price: 340, desc: 'Shrimp tempura, cucumber, cream cheese, sweet chili, crushed peanut.', accent: '#9f7d34' },
  { id: 'truffy-roll', name: 'Truffy Roll', category: 'Rolls', price: 360, desc: 'Smoked salmon, cucumber, cream cheese, truffle mayo, chives.', accent: '#5b4a2c' },
  { id: 'crispy-dumplings', name: 'Crispy Dumplings', category: 'Sides', price: 220, desc: 'Pan-fried gyoza with soy-sesame dipping sauce.', accent: '#3f6f5d' },
  { id: 'tempura-shrimps', name: 'Crunchy Tempura Shrimps', category: 'Sides', price: 250, desc: 'Panko shrimp with sweet chili dip.', accent: '#d47a2c' },
  { id: 'signature-combo-24', name: 'Signature Combo 24 pcs', category: 'Combos', price: 890, desc: 'California, Crunchy, and Smoked Salmon rolls.', accent: '#2f2b22' }
];

let cart = JSON.parse(localStorage.getItem('loras_cart_v2') || '[]');
let activeCategory = 'All';

const $ = (selector) => document.querySelector(selector);
const config = window.LORAS_CONFIG || {};

function money(value) {
  return `${value.toLocaleString('en-US')} ${config.currency || 'MKD'}`;
}

function saveCart() {
  localStorage.setItem('loras_cart_v2', JSON.stringify(cart));
}

function cartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function addToCart(item, quantity = 1, meta = null) {
  const id = meta ? `${item.id}-${Date.now()}` : item.id;
  const existing = !meta && cart.find((entry) => entry.id === id);
  if (existing) existing.quantity += quantity;
  else cart.push({ ...item, id, quantity, meta });
  saveCart();
  renderCart();
  openCart();
}

function updateQuantity(id, delta) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.quantity += delta;
  cart = cart.filter((entry) => entry.quantity > 0);
  saveCart();
  renderCart();
}

function renderFilters() {
  const categories = ['All', ...new Set(menuItems.map((item) => item.category))];
  $('#filters').innerHTML = categories.map((category) => `
    <button class="${category === activeCategory ? 'active' : ''}" type="button" data-category="${category}">${category}</button>
  `).join('');
  document.querySelectorAll('[data-category]').forEach((button) => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category;
      renderFilters();
      renderMenu();
    });
  });
}

function renderMenu() {
  const visible = activeCategory === 'All' ? menuItems : menuItems.filter((item) => item.category === activeCategory);
  $('#menu-grid').innerHTML = visible.map((item) => `
    <article class="menu-card">
      <div class="roll-art" style="--accent:${item.accent}">
        <span></span><span></span><span></span>
      </div>
      <div class="menu-card-body">
        <div>
          <p>${item.category}</p>
          <h3>${item.name}</h3>
          <small>${item.desc}</small>
        </div>
        <div class="menu-card-footer">
          <strong>${money(item.price)}</strong>
          <button class="btn compact" type="button" data-add="${item.id}">Add</button>
        </div>
      </div>
    </article>
  `).join('');
  document.querySelectorAll('[data-add]').forEach((button) => {
    button.addEventListener('click', () => addToCart(menuItems.find((item) => item.id === button.dataset.add)));
  });
}

function renderCart() {
  $('#cart-count').textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  $('#cart-total').textContent = money(cartTotal());
  $('#cart-items').innerHTML = cart.length ? cart.map((item) => `
    <div class="cart-line">
      <div>
        <strong>${item.name}</strong>
        <small>${item.meta?.message ? item.meta.message : item.desc}</small>
        <span>${money(item.price)}</span>
      </div>
      <div class="stepper">
        <button type="button" data-qty="${item.id}" data-delta="-1">-</button>
        <b>${item.quantity}</b>
        <button type="button" data-qty="${item.id}" data-delta="1">+</button>
      </div>
    </div>
  `).join('') : '<p class="empty">Your cart is empty. Add sushi from the menu.</p>';
  document.querySelectorAll('[data-qty]').forEach((button) => {
    button.addEventListener('click', () => updateQuantity(button.dataset.qty, Number(button.dataset.delta)));
  });
}

function openCart() {
  $('#cart-panel').classList.add('open');
  $('#cart-panel').setAttribute('aria-hidden', 'false');
}

function closeCart() {
  $('#cart-panel').classList.remove('open');
  $('#cart-panel').setAttribute('aria-hidden', 'true');
}

function buildOrderPayload() {
  return {
    source: 'loras-sushi-web',
    currency: config.currency || 'MKD',
    customer: {
      name: $('#customer-name').value.trim(),
      phone: $('#customer-phone').value.trim(),
      address: $('#customer-address').value.trim(),
      notes: $('#customer-notes').value.trim()
    },
    restaurant: {
      name: config.restaurantName,
      address: config.restaurantAddress
    },
    items: cart.map((item) => ({
      id: item.id,
      menuId: item.id.replace(/-\d+$/, ''),
      name: item.name,
      unitPrice: item.price,
      quantity: item.quantity,
      total: item.price * item.quantity,
      notes: item.meta?.message || ''
    })),
    totals: {
      subtotal: cartTotal(),
      grandTotal: cartTotal()
    },
    createdAt: new Date().toISOString()
  };
}

async function submitCheckout(event) {
  event.preventDefault();
  const status = $('#checkout-status');
  if (!cart.length) {
    status.textContent = 'Add at least one item before checkout.';
    return;
  }
  const payload = buildOrderPayload();
  if (!payload.customer.name || !payload.customer.phone || !payload.customer.address) {
    status.textContent = 'Name, phone, and delivery address are required.';
    return;
  }
  status.textContent = 'Creating checkout...';
  $('#pay-wolt').disabled = true;
  localStorage.setItem('loras_pending_order', JSON.stringify(payload));

  try {
    const data = await createCheckout(payload);
    if (data.order) localStorage.setItem('loras_last_order', JSON.stringify(data.order));
    if (data.checkoutUrl) {
      window.location.href = data.checkoutUrl;
      return;
    }
    throw new Error('Checkout URL missing from server response.');
  } catch (error) {
    status.textContent = error.message;
    $('#pay-wolt').disabled = false;
  }
}

async function createCheckout(payload) {
  if (window.location.protocol === 'file:') {
    return createLocalDemoCheckout(payload);
  }

  try {
    return await postCheckout(`${config.apiBase}/create-checkout`, payload);
  } catch (error) {
    if (!window.location.hostname.includes('netlify')) {
      try {
        return await postCheckout(`${config.apiBase}/create-checkout.php`, payload);
      } catch (_) {
        // Fall through to local/demo handling or the original error.
      }
    }
    if (config.allowBrowserDemoFallback && (
      window.location.hostname.includes('netlify.app') ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1'
    )) {
      return createLocalDemoCheckout(payload);
    }
    throw error;
  }
}

async function postCheckout(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Checkout could not be created.');
  return data;
}

function createLocalDemoCheckout(payload) {
  const order = { ...payload, id: `LOCAL-${Date.now()}`, status: 'demo_checkout_created' };
  localStorage.setItem('loras_last_order', JSON.stringify(order));
  return {
    order,
    checkoutUrl: `checkout.html?order=${encodeURIComponent(order.id)}&mode=mock`,
    mode: 'mock'
  };
}

function setupGiftBox() {
  $('#gift-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const [price, pieces] = $('#gift-size').value.split('|').map(Number);
    const message = $('#gift-message').value.trim();
    addToCart({
      id: 'custom-gift-box',
      name: `Custom Gift Box ${pieces} pcs`,
      category: 'Gift Box',
      price,
      desc: 'Custom sushi gift box',
      accent: '#2f2b22'
    }, 1, { pieces, message });
    $('#gift-message').value = '';
  });
}

function init() {
  renderFilters();
  renderMenu();
  renderCart();
  setupGiftBox();
  $('#open-cart').addEventListener('click', openCart);
  $('#close-cart').addEventListener('click', closeCart);
  $('#close-cart-backdrop').addEventListener('click', closeCart);
  $('#checkout-form').addEventListener('submit', submitCheckout);
}

init();
