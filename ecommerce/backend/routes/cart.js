const express = require('express');
const db = require('../utils/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

function enrichCart(cart) {
  const products = db.getProducts();
  return cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
        quantity: item.quantity,
        subtotal: Number((product.price * item.quantity).toFixed(2)),
      };
    })
    .filter(Boolean);
}

// GET /api/cart - view current user's cart (with product details)
router.get('/', (req, res) => {
  const users = db.getUsers();
  const user = users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });

  const items = enrichCart(user.cart || []);
  const total = Number(items.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));

  res.json({ items, total });
});

// POST /api/cart - add a product to the cart (or increase quantity)
router.post('/', (req, res) => {
  const { productId, quantity } = req.body;
  const qty = Number(quantity) > 0 ? Number(quantity) : 1;

  const product = db.getProducts().find((p) => p.id === productId);
  if (!product) return res.status(404).json({ message: 'Product not found.' });

  const users = db.getUsers();
  const userIndex = users.findIndex((u) => u.id === req.user.id);
  if (userIndex === -1) return res.status(404).json({ message: 'User not found.' });

  const cart = users[userIndex].cart || [];
  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({ productId, quantity: qty });
  }

  users[userIndex].cart = cart;
  db.saveUsers(users);

  const items = enrichCart(cart);
  const total = Number(items.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));
  res.status(201).json({ items, total });
});

// PUT /api/cart/:productId - update quantity for a cart item
router.put('/:productId', (req, res) => {
  const { quantity } = req.body;
  if (quantity === undefined || Number(quantity) < 1) {
    return res.status(400).json({ message: 'Quantity must be at least 1.' });
  }

  const users = db.getUsers();
  const userIndex = users.findIndex((u) => u.id === req.user.id);
  if (userIndex === -1) return res.status(404).json({ message: 'User not found.' });

  const cart = users[userIndex].cart || [];
  const item = cart.find((i) => i.productId === req.params.productId);
  if (!item) return res.status(404).json({ message: 'Item not in cart.' });

  item.quantity = Number(quantity);
  users[userIndex].cart = cart;
  db.saveUsers(users);

  const items = enrichCart(cart);
  const total = Number(items.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));
  res.json({ items, total });
});

// DELETE /api/cart/:productId - remove an item from the cart
router.delete('/:productId', (req, res) => {
  const users = db.getUsers();
  const userIndex = users.findIndex((u) => u.id === req.user.id);
  if (userIndex === -1) return res.status(404).json({ message: 'User not found.' });

  const cart = (users[userIndex].cart || []).filter((i) => i.productId !== req.params.productId);
  users[userIndex].cart = cart;
  db.saveUsers(users);

  const items = enrichCart(cart);
  const total = Number(items.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));
  res.json({ items, total });
});

module.exports = router;
