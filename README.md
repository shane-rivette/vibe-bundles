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
