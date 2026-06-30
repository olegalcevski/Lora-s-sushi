window.LORAS_CONFIG = {
  apiBase: window.location.hostname.includes('netlify.app') ? '/.netlify/functions' : '/api/public',
  mode: 'auto',
  allowBrowserDemoFallback: true,
  currency: 'MKD',
  restaurantName: "Lora's Sushi",
  restaurantAddress: 'ul. Naum Ohridski 35, Skopje',
  woltRestaurantUrl: 'https://wolt.com/en/mkd/skopje/restaurant/loras-sushi'
};
