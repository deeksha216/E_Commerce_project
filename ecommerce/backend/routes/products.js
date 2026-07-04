const express = require('express');
const db = require('../utils/db');
const authMiddleware = require('../middleware/auth');
const adminOnly = require('../middleware/admin');

const router = express.Router();

function uuidv4() {
  return 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
}

// GET /api/products - public product catalog (no login required)
router.get('/', (req, res) => {
  const { category, search } = req.query;
  let products = db.getProducts();

  if (category) {
    products = products.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const term = search.toLowerCase();
    products = products.filter(
      (p) => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term)
    );
  }

  res.json(products);
});

// GET /api/products/:id - single product detail
router.get('/:id', (req, res) => {
  const product = db.getProducts().find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  res.json(product);
});

// Everything below requires login + admin role
router.use(authMiddleware, adminOnly);

// POST /api/products - create a new product (admin only)
router.post('/', (req, res) => {
  const { name, description, price, category, stock, image } = req.body;

  if (!name || price === undefined) {
    return res.status(400).json({ message: 'Product name and price are required.' });
  }

  const products = db.getProducts();
  const newProduct = {
    id: uuidv4(),
    name,
    description: description || '',
    price: Number(price),
    category: category || 'General',
    stock: Number(stock) || 0,
    image: image || 'https://placehold.co/400x400/6b7280/white?text=Product',
    createdAt: new Date().toISOString(),
  };

  products.push(newProduct);
  db.saveProducts(products);
  res.status(201).json(newProduct);
});

// PUT /api/products/:id - update a product (admin only)
router.put('/:id', (req, res) => {
  const products = db.getProducts();
  const index = products.findIndex((p) => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Product not found.' });

  const { name, description, price, category, stock, image } = req.body;
  products[index] = {
    ...products[index],
    ...(name !== undefined && { name }),
    ...(description !== undefined && { description }),
    ...(price !== undefined && { price: Number(price) }),
    ...(category !== undefined && { category }),
    ...(stock !== undefined && { stock: Number(stock) }),
    ...(image !== undefined && { image }),
  };

  db.saveProducts(products);
  res.json(products[index]);
});

// DELETE /api/products/:id - delete a product (admin only)
router.delete('/:id', (req, res) => {
  const products = db.getProducts();
  const index = products.findIndex((p) => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Product not found.' });

  const [removed] = products.splice(index, 1);
  db.saveProducts(products);
  res.json({ message: 'Product deleted.', id: removed.id });
});

module.exports = router;
