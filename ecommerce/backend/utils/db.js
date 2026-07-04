// Simple JSON-file based data store, acting as our "database".
// Each collection (users, products, orders) lives in its own JSON file.
// This lets you learn full-stack data modeling (schemas, relationships,
// queries) without needing to install/configure MySQL, PostgreSQL, or
// MongoDB locally. Swap this out for a real database later — see the
// README for guidance on migrating to MongoDB/PostgreSQL/MySQL.

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

const SEED_PRODUCTS = [
  {
    id: 'p_1001',
    name: 'Wireless Headphones',
    description: 'Over-ear wireless headphones with noise cancellation and 30-hour battery life.',
    price: 79.99,
    category: 'Electronics',
    stock: 25,
    image: 'https://placehold.co/400x400/6366f1/white?text=Headphones',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'p_1002',
    name: 'Running Shoes',
    description: 'Lightweight breathable running shoes with cushioned sole for daily training.',
    price: 54.5,
    category: 'Footwear',
    stock: 40,
    image: 'https://placehold.co/400x400/16a34a/white?text=Shoes',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'p_1003',
    name: 'Stainless Steel Water Bottle',
    description: 'Insulated 750ml water bottle, keeps drinks cold for 24 hours or hot for 12.',
    price: 18.99,
    category: 'Home & Kitchen',
    stock: 100,
    image: 'https://placehold.co/400x400/0891b2/white?text=Bottle',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'p_1004',
    name: 'Mechanical Keyboard',
    description: 'Compact 65% mechanical keyboard with hot-swappable switches and RGB lighting.',
    price: 89.0,
    category: 'Electronics',
    stock: 15,
    image: 'https://placehold.co/400x400/dc2626/white?text=Keyboard',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'p_1005',
    name: 'Canvas Backpack',
    description: 'Durable canvas backpack with padded laptop sleeve, fits up to 15-inch laptops.',
    price: 42.0,
    category: 'Accessories',
    stock: 30,
    image: 'https://placehold.co/400x400/ca8a04/white?text=Backpack',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'p_1006',
    name: 'Yoga Mat',
    description: 'Non-slip 6mm yoga mat with carrying strap, ideal for home workouts.',
    price: 24.99,
    category: 'Sports & Fitness',
    stock: 60,
    image: 'https://placehold.co/400x400/9333ea/white?text=Yoga+Mat',
    createdAt: new Date().toISOString(),
  },
];

function ensureFile(filePath, defaultData) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
  }
}

ensureFile(USERS_FILE, []);
ensureFile(PRODUCTS_FILE, SEED_PRODUCTS);
ensureFile(ORDERS_FILE, []);

function readJSON(filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  return raw ? JSON.parse(raw) : [];
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

module.exports = {
  getUsers: () => readJSON(USERS_FILE),
  saveUsers: (users) => writeJSON(USERS_FILE, users),
  getProducts: () => readJSON(PRODUCTS_FILE),
  saveProducts: (products) => writeJSON(PRODUCTS_FILE, products),
  getOrders: () => readJSON(ORDERS_FILE),
  saveOrders: (orders) => writeJSON(ORDERS_FILE, orders),
};
