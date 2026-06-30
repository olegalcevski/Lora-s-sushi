# Netlify Setup For Lora's Sushi Demo

Use this guide when you want to show the website to a demo client on Netlify.

## Best Method: GitHub + Netlify

This is the recommended method because it deploys the Netlify Functions too.

1. Create a GitHub repository, for example `loras-sushi-demo`.
2. Upload everything inside this folder to the repository:
   - `index.html`
   - `checkout.html`
   - `admin.html`
   - `assets/`
   - `netlify/`
   - `netlify.toml`
   - `api/`
   - `database/`
   - docs files
3. Go to Netlify.
4. Click `Add new site`.
5. Choose `Import an existing project`.
6. Connect GitHub.
7. Select the repository.
8. Build command: leave empty.
9. Publish directory: `.`
10. Deploy.

## If Your Repo Contains This Folder Inside A Bigger Project

If the repo root is not this folder, set:

- Base directory: `outputs/loras-wolt-system`
- Build command: leave empty
- Publish directory: `.`

## Environment Variables

For demo mode, you do not need any variables.

For real Wolt checkout later, add these in Netlify:

```env
SITE_URL=https://your-netlify-site.netlify.app
WOLT_MODE=live
WOLT_CHECKOUT_ENDPOINT=the_endpoint_wolt_gives_you
WOLT_API_TOKEN=the_secret_token_wolt_gives_you
WOLT_MERCHANT_ID=the_merchant_or_venue_id_wolt_gives_you
```

Keep Wolt tokens private. Never put them in `assets/config.js`.

## Demo Test

After deploy:

1. Open the Netlify URL.
2. Add sushi items to cart.
3. Add a gift box.
4. Enter name, phone, address.
5. Click `Pay with Wolt`.
6. You should land on `checkout.html`.
7. Click `Confirm demo payment`.
8. Open `/admin.html`.
9. The order should appear in the dashboard in the same browser.

## Drag And Drop Deploy

You can drag the folder into Netlify Drop for a quick static preview. This will not deploy Netlify Functions, but the frontend has a browser fallback so the mock checkout can still be shown.

For the proper demo with serverless functions, use GitHub + Netlify.

## What To Tell The Client

Say:

> This is the full customer flow and dashboard demo. The Wolt payment handoff is wired through an adapter. Real Wolt payment is activated by adding official Wolt checkout credentials in Netlify environment variables.

