# Lora's Sushi Wolt-Ready Ordering System

This package is a complete responsive ordering website with:

- polished customer shop
- cart and delivery checkout
- Wolt checkout adapter
- Netlify demo support
- zemi.mk/cPanel PHP + MySQL production support
- kitchen/admin order dashboard
- database schema
- setup files for demo and production

## What Works Immediately

Open `index.html` locally or deploy the folder to Netlify. The full demo flow works in mock mode:

1. Customer adds items.
2. Customer enters delivery details.
3. Customer clicks `Pay with Wolt`.
4. The backend creates a checkout session.
5. The customer is sent to `checkout.html`, a Wolt-style demo checkout page.
6. Demo payment confirmation stores the order for the demo kitchen dashboard.

Mock mode is for client demos only. It does not charge money and does not submit to real Wolt.

## What Is Needed For Real Wolt Payment

Ask Wolt or your Wolt merchant manager this exact request:

> We need external checkout/order creation API access for Lora's Sushi, so our website can send a prepared cart and customer details to Wolt and receive a Wolt payment checkout URL.

Ask Wolt for:

- Wolt merchant or venue ID
- API token/client credentials
- external checkout/order creation endpoint
- required request schema for items, totals, delivery address, and customer phone
- webhook or callback documentation for paid/cancelled order status
- sandbox/test credentials if available

When Wolt gives those values, set:

```env
WOLT_MODE=live
WOLT_CHECKOUT_ENDPOINT=https://the-endpoint-wolt-gives-you
WOLT_API_TOKEN=the-secret-token
WOLT_MERCHANT_ID=the-venue-or-merchant-id
```

The frontend does not store secrets. The Netlify function or PHP backend sends the secure Wolt request.

If Wolt does not provide this external checkout API, the exact "website cart -> Wolt payout" flow is not technically available. The official public alternative is Wolt Drive: customer pays on your website, then your backend creates a Wolt delivery.

## Netlify Demo Deployment

1. Upload this folder to a GitHub repository.
2. In Netlify, create a new site from that repository.
3. Build command: leave empty.
4. Publish directory: `.`
5. Functions directory is already set in `netlify.toml`.
6. For mock demo, no environment variables are needed.

For live Wolt on Netlify, add these environment variables in Netlify:

```env
SITE_URL=https://your-netlify-site.netlify.app
WOLT_MODE=live
WOLT_CHECKOUT_ENDPOINT=
WOLT_API_TOKEN=
WOLT_MERCHANT_ID=
```

Netlify demo orders are kept in browser storage after demo payment confirmation. Production orders should use MySQL on cPanel.

## zemi.mk / cPanel Production Deployment

The hosting plan you sent is cPanel-style hosting with PHP and MySQL/MariaDB, so this package uses a PHP backend for production.

1. Log in to cPanel.
2. Open `MySQL Databases`.
3. Create a database, for example `cpaneluser_loras`.
4. Create a database user and password.
5. Add the user to the database with all privileges.
6. Open `phpMyAdmin`.
7. Import `database/schema.sql`.
8. Upload all files in this package to `public_html`.
9. In `api/config`, copy `env.example.php` to `env.php`.
10. Edit `env.php` with your database values, site URL, admin token, and Wolt values.

Example production `api/config/env.php`:

```php
<?php
return [
    'site_url' => 'https://your-domain.com',
    'admin_token' => 'make-this-long-random-and-private',

    'db_host' => 'localhost',
    'db_name' => 'cpaneluser_loras',
    'db_user' => 'cpaneluser_loras',
    'db_pass' => 'your-database-password',

    'wolt_mode' => 'live',
    'wolt_checkout_endpoint' => 'https://the-endpoint-wolt-gives-you',
    'wolt_api_token' => 'your-secret-wolt-token',
    'wolt_merchant_id' => 'your-wolt-merchant-id',
];
```

Keep `api/config/env.php` private. Do not publish it in GitHub.

## File Map

- `index.html` - customer website
- `checkout.html` - mock checkout/sandbox confirmation screen
- `admin.html` - kitchen dashboard
- `assets/app.js` - cart and customer checkout logic
- `assets/config.js` - frontend API path and restaurant settings
- `netlify/functions/create-checkout.js` - Netlify checkout adapter
- `api/public/.htaccess` - cPanel route mapping for `/api/public/create-checkout`
- `api/public/create-checkout.php` - cPanel checkout adapter
- `api/public/orders.php` - cPanel order dashboard API
- `api/lib/wolt.php` - Wolt live/mock adapter
- `database/schema.sql` - MySQL orders table

## Testing Checklist

Before showing a client:

1. Open the website on mobile and desktop.
2. Add at least two products.
3. Add a gift box.
4. Open cart.
5. Enter name, phone, and delivery address.
6. Click `Pay with Wolt`.
7. Confirm the mock checkout page opens.
8. Click `Confirm demo payment`.
9. Open `admin.html` and check the order appears in demo mode.

Before real launch:

1. Import MySQL schema.
2. Fill `api/config/env.php`.
3. Set `wolt_mode` to `mock` first and test.
4. Set `wolt_mode` to `live` only after Wolt credentials are confirmed.
5. Place a Wolt sandbox/test order.
6. Verify Wolt returns a payment URL.
7. Verify paid/cancelled order status with Wolt webhook/callback docs.

## Official References

- Wolt Developer Docs: https://developer.wolt.com/docs
- Wolt Order API: https://developer.wolt.com/docs/api/order
- Wolt Drive API: https://developer.wolt.com/docs/api/wolt-drive
- Netlify Functions: https://docs.netlify.com/functions/overview/
- cPanel MySQL Databases: https://docs.cpanel.net/cpanel/databases/mysql-databases/

## Important Limitation

This system is built to connect to Wolt correctly, but Wolt must provide the real external checkout API access. Without those credentials and endpoint, any "Pay with Wolt" flow can only be a mock demo or a link to the Wolt restaurant page.
