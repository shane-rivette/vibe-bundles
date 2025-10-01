const express = require('express');
const bodyParser = require('body-parser');
const crypto = require('crypto');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(bodyParser.json());

const { CLIENT_ID, CLIENT_SECRET, APP_URL } = process.env;
let storeHash, accessToken;

// Verify Webhook
function verifyWebhook(req, res, next) {
  const signature = req.headers['x-bc-signature'];
  const payload = JSON.stringify(req.body);
  const hash = crypto.createHmac('sha256', CLIENT_SECRET).update(payload).digest('base64');
  if (hash !== signature) return res.status(401).send('Invalid signature');
  next();
}

// OAuth callback
app.get('/auth/callback', async (req, res) => {
  const { code, scope, context } = req.query;
  storeHash = context.split('/')[1];
  const tokenRes = await axios.post(
    `https://login.bigcommerce.com/oauth2/token`,
    {
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      redirect_uri: `${APP_URL}/auth/callback`,
      code,
      scope,
      context
    }
  );
  accessToken = tokenRes.data.access_token;
  res.send("✅ App installed!");
});

// Fetch catalog products
app.get('/api/products', async (req, res) => {
  const resp = await axios.get(
    `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/products`,
    { headers: { "X-Auth-Token": accessToken } }
  );
  res.json(resp.data.data);
});

// Create bundle
app.post('/api/bundle', async (req, res) => {
  const { name, components } = req.body;
  const product = {
    name,
    type: "physical",
    price: components.reduce((acc, c) => acc + c.price, 0),
    sku: `BUNDLE-${Date.now()}`,
    inventory_tracking: "simple",
    inventory_level: 100
  };

  const prodRes = await axios.post(
    `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/products`,
    product,
    { headers: { "X-Auth-Token": accessToken, "Content-Type": "application/json" } }
  );

  const metafield = {
    namespace: "bundle",
    key: "components",
    value: JSON.stringify(components),
    permission_set: "read_and_sf_access"
  };

  await axios.post(
    `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/products/${prodRes.data.data.id}/metafields`,
    metafield,
    { headers: { "X-Auth-Token": accessToken, "Content-Type": "application/json" } }
  );

  res.json(prodRes.data.data);
});

// Webhook handler
app.post('/webhooks', verifyWebhook, async (req, res) => {
  const orderId = req.body.data.id;

  const orderRes = await axios.get(
    `https://api.bigcommerce.com/stores/${storeHash}/v2/orders/${orderId}`,
    { headers: { "X-Auth-Token": accessToken } }
  );

  for (const item of orderRes.data.products) {
    const metafields = await axios.get(
      `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/products/${item.product_id}/metafields`,
      { headers: { "X-Auth-Token": accessToken } }
    );

    const bundleField = metafields.data.data.find(m => m.namespace === "bundle");
    if (bundleField) {
      const components = JSON.parse(bundleField.value);
      for (const c of components) {
        await axios.put(
          `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/products/${c.id}`,
          { inventory_level: c.inventory_level - item.quantity },
          { headers: { "X-Auth-Token": accessToken, "Content-Type": "application/json" } }
        );
      }
    }
  }
  res.sendStatus(200);
});

app.listen(3001, () => console.log("🚀 Backend running on http://localhost:3001"));
