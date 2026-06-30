const table = document.querySelector('#orders-table');
const configAdmin = window.LORAS_CONFIG || {};

function renderOrders(orders) {
  table.innerHTML = orders.length ? orders.map((order) => `
    <article class="order-row">
      <header><span>${order.customer?.name || order.customer_name || 'Customer'}</span><span>${order.status || 'new'}</span></header>
      <div>${order.customer?.phone || order.customer_phone || ''}</div>
      <div>${order.customer?.address || order.customer_address || ''}</div>
      <div>${(order.items || []).map((item) => `${item.quantity}x ${item.name}`).join(', ')}</div>
      <strong>${order.totals?.grandTotal || order.grand_total || 0} ${order.currency || 'MKD'}</strong>
    </article>
  `).join('') : '<p class="empty">No orders yet.</p>';
}

async function loadOrders() {
  const demoOrders = JSON.parse(localStorage.getItem('loras_demo_orders') || '[]');
  if (window.location.protocol === 'file:' || window.location.hostname.includes('netlify.app') || demoOrders.length) {
    renderOrders(demoOrders);
    return;
  }

  const token = document.querySelector('#admin-token').value.trim();
  let response = await fetch(`${configAdmin.apiBase}/orders`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok && !window.location.hostname.includes('netlify')) {
    response = await fetch(`${configAdmin.apiBase}/orders.php`, { headers: { Authorization: `Bearer ${token}` } });
  }
  const data = await response.json();
  if (!response.ok) {
    table.innerHTML = `<p class="status">${data.message || 'Could not load orders.'}</p>`;
    return;
  }
  renderOrders(data.orders || []);
}

document.querySelector('#load-orders').addEventListener('click', loadOrders);
loadOrders();
