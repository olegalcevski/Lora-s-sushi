exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json(405, { message: 'Method not allowed.' });
  }

  try {
    const order = JSON.parse(event.body || '{}');
    const validation = validateOrder(order);
    if (validation) return json(422, { message: validation });

    const mode = process.env.WOLT_MODE || 'mock';
    const orderId = `NETLIFY-${Date.now()}`;
    const normalized = { ...order, id: orderId, status: mode === 'live' ? 'checkout_created' : 'demo_checkout_created' };

    if (mode === 'live') {
      const checkoutUrl = await createLiveWoltCheckout(normalized);
      return json(200, { order: normalized, checkoutUrl, mode: 'live' });
    }

    return json(200, {
      order: normalized,
      checkoutUrl: `/checkout.html?order=${encodeURIComponent(orderId)}&mode=mock`,
      mode: 'mock'
    });
  } catch (error) {
    return json(500, { message: error.message || 'Checkout failed.' });
  }
};

function validateOrder(order) {
  if (!Array.isArray(order.items) || !order.items.length) return 'Order must contain at least one item.';
  if (!order.customer?.name || !order.customer?.phone || !order.customer?.address) return 'Customer name, phone, and address are required.';
  if (!order.totals?.grandTotal) return 'Order total is missing.';
  return '';
}

async function createLiveWoltCheckout(order) {
  const endpoint = process.env.WOLT_CHECKOUT_ENDPOINT;
  const token = process.env.WOLT_API_TOKEN;
  const merchantId = process.env.WOLT_MERCHANT_ID;
  if (!endpoint || !token || !merchantId) {
    throw new Error('Wolt live mode is enabled, but WOLT_CHECKOUT_ENDPOINT, WOLT_API_TOKEN, or WOLT_MERCHANT_ID is missing.');
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      merchantId,
      order,
      returnUrl: process.env.SITE_URL ? `${process.env.SITE_URL}/checkout.html` : undefined
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Wolt rejected checkout with ${response.status}.`);
  const checkoutUrl = data.checkoutUrl || data.checkout_url || data.paymentUrl || data.payment_url;
  if (!checkoutUrl) throw new Error('Wolt response did not include a checkout URL.');
  return checkoutUrl;
}

function json(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}
