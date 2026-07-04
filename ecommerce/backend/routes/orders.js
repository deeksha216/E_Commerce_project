const express = require('express');
const db = require('../utils/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

function uuidv4() {
  return 'o_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
}

router.use(authMiddleware);

// POST /api/orders/checkout - convert current cart into an order
router.post('/checkout', (req, res) => {
  const users = db.getUsers();
  const userIndex = users.findIndex((u) => u.id === req.user.id);
  if (userIndex === -1) return res.status(404).json({ message: 'User not found.' });

  const cart = users[userIndex].cart || [];
  if (cart.length === 0) {
    return res.status(400).json({ message: 'Your cart is empty.' });
  }

  const products = db.getProducts();
  const orderItems = [];

  // Validate stock and build order line items
  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      return res.status(400).json({ message: `Product ${item.productId} no longer exists.` });
    }
    if (product.stock < item.quantity) {
      return res.status(400).json({ message: `Not enough stock for "${product.name}".` });
    }
    orderItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      subtotal: Number((product.price * item.quantity).toFixed(2)),
    });
  }

  // Deduct stock
  const updatedProducts = products.map((p) => {
    const orderedItem = cart.find((c) => c.productId === p.id);
    if (orderedItem) {
      return { ...p, stock: p.stock - orderedItem.quantity };
    }
    return p;
  });
  db.saveProducts(updatedProducts);

  const total = Number(orderItems.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));

  const newOrder = {
    id: uuidv4(),
    userId: req.user.id,
    items: orderItems,
    total,
    status: 'placed', // placed | shipped | delivered | cancelled
    createdAt: new Date().toISOString(),
  };

  const orders = db.getOrders();
  orders.push(newOrder);
  db.saveOrders(orders);

  // Clear the user's cart
  users[userIndex].cart = [];
  db.saveUsers(users);

  res.status(201).json(newOrder);
});

// GET /api/orders - order history for the logged-in user
router.get('/', (req, res) => {
  const orders = db.getOrders().filter((o) => o.userId === req.user.id);
  res.json(orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// GET /api/orders/all - ALL orders, admin only (order management)
router.get('/all', (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' });
  }
  const orders = db.getOrders();
  res.json(orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// PUT /api/orders/:id/status - update order status, admin only
router.put('/:id/status', (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' });
  }
  const { status } = req.body;
  const validStatuses = ['placed', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status.' });
  }

  const orders = db.getOrders();
  const index = orders.findIndex((o) => o.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Order not found.' });

  orders[index].status = status;
  db.saveOrders(orders);
  res.json(orders[index]);
});

module.exports = router;
