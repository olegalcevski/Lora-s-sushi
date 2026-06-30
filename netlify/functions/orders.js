exports.handler = async () => ({
  statusCode: 200,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    orders: [],
    message: 'Netlify demo orders are stored in browser localStorage after demo payment confirmation.'
  })
});
