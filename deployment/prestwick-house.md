# Prestwick House Buyer Portal cutover

The production asset host is:

`https://pwh-buyer-portal-production.up.railway.app/`

The build uses stable entrypoint names (`VITE_DISABLE_BUILD_HASH=TRUE`). Do not
change the live storefront from Hosted to Custom until both assets return 200
and the custom portal has been tested with a signed-in Prestwick House account.

## Script Manager

At cutover, replace the existing `B2BEdition Header Script` and
`B2BEdition Footer Script` with the custom portal scripts below. Configure both
for all pages in the Essential category.

### Header

```html
<script>
  var b2bHideBodyStyle = document.createElement('style');
  b2bHideBodyStyle.id = 'b2b-account-page-hide-body';
  {{#if customer.id}}
    {{#contains page_type "account"}}
      b2bHideBodyStyle.innerHTML = 'body { display: none !important }';
      document.head.appendChild(b2bHideBodyStyle);
    {{/contains}}
  {{/if}}
  {{#if page_type "login"}}
    b2bHideBodyStyle.innerHTML = 'body { display: none !important }';
    document.head.appendChild(b2bHideBodyStyle);
  {{/if}}
</script>
```

### Footer

```html
<script>
  window.b3CheckoutConfig = {
    routes: {
      dashboard: '/account.php?action=order_status',
    },
  };
  window.B3 = {
    setting: {
      store_hash: '{{settings.store_hash}}',
      channel_id: {{settings.channel_id}},
      platform: 'bigcommerce',
    },
    before_login_goto_page: '/account.php?action=order_status',
    checkout_super_clear_session: 'true',
    'dom.checkoutRegisterParentElement': '#checkout-app',
    'dom.registerElement':
      '[href^="/login.php"], #checkout-customer-login, [href="/login.php"] .navUser-item-loginLabel, #checkout-customer-returning .form-legend-container [href="#"]',
    'dom.openB3Checkout': 'checkout-customer-continue',
    'dom.navUserLoginElement': '.navUser-item.navUser-item--account',
  };
</script>
<script
  type="module"
  crossorigin=""
  src="https://pwh-buyer-portal-production.up.railway.app/index.js"
></script>
<script
  nomodule=""
  crossorigin=""
  src="https://pwh-buyer-portal-production.up.railway.app/polyfills.js"
></script>
```

## B2B Edition

In the B2B Edition dashboard, select the Prestwick House storefront channel and
change Buyer Portal from **Hosted** to **Custom**. Verify My orders, Quotes,
Shopping lists, Quick order, Digital products, and Account settings before
ending the cutover window.

If validation fails, return the channel to **Hosted** and restore the previous
two Script Manager entries.
