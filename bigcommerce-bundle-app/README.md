# BigCommerce Bundle Builder App

This app lets merchants create **bundle products** in BigCommerce, represented as new catalog products. When a bundle is purchased, the app automatically deducts inventory from the component products.

---

## 🚀 Getting Started

### 1. Setup Backend
```bash
cd backend
cp .env.example .env
# Fill in CLIENT_ID, CLIENT_SECRET, APP_URL
npm install
npm run dev
```

Use **ngrok** to expose backend:
```bash
ngrok http 3001
```

### 2. Setup Frontend
```bash
cd frontend
npm install
npm start
```

### 3. BigCommerce Setup
- Create an **API app** in BigCommerce Developer Portal.  
- Add your **ngrok URL** for OAuth redirect + webhooks.  
- Install app into your store.  

### 4. Webhooks
Register webhook for `store/cart/converted` pointing to:
```
https://<ngrok-id>.ngrok.io/webhooks
```
