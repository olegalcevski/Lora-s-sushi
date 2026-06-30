const order = JSON.parse(localStorage.getItem('loras_pending_order') || localStorage.getItem('loras_last_order') || 'null');
const summary = document.querySelector('#checkout-summary');

if (!order) {
  summary.innerHTML = '<p>No demo order was found. Return to the shop and create an order first.</p>';
  document.querySelector('#confirm-demo-payment').disabled = true;
} else {
  summary.innerHTML = `
    <div><strong>Customer</strong><span>${order.customer?.name || 'Guest'}</span></div>
    <div><strong>Phone</strong><span>${order.customer?.phone || '-'}</span></div>
    <div><strong>Address</strong><span>${order.customer?.address || '-'}</span></div>
    <div><strong>Items</strong><span>${(order.items || []).map((item) => `${item.quantity}x ${item.name}`).join(', ')}</span></div>
    <div><strong>Total</strong><span>${order.totals?.grandTotal || 0} ${order.currency || 'MKD'}</span></div>
  `;
}

document.querySelector('#confirm-demo-payment').addEventListener('click', () => {
  const paidOrder = { ...order, status: 'demo_paid', paidAt: new Date().toISOString() };
  const orders = JSON.parse(localStorage.getItem('loras_demo_orders') || '[]');
  orders.unshift(paidOrder);
  localStorage.setItem('loras_demo_orders', JSON.stringify(orders));
  localStorage.setItem('loras_cart_v2', '[]');
  document.querySelector('#payment-result').hidden = false;
});
