const express = require('express');
const mongoose = require('mongoose');
const app = express();

app.use(express.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

mongoose.connect(process.env.MONGO_URL, {
  serverSelectionTimeoutMS: 5000
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB error:', err.message));

const Product = mongoose.model('Product', new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true }
}, { timestamps: true }));

const CartItem = mongoose.model('CartItem', new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }
}, { timestamps: true }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

app.get('/api/ready', (req, res) => {
  const state = mongoose.connection.readyState;
  if (state === 1) {
    res.json({ status: 'ready', db: 'connected' });
  } else {
    res.status(503).json({ status: 'not ready', db: 'disconnected' });
  }
});

app.get('/api/products', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
});

app.post('/api/products', async (req, res) => {
  const { name, description, price } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }
  if (price == null || price <= 0) {
    return res.status(400).json({ error: 'price must be positive' });
  }
  const product = await Product.create({ name: name.trim(), description: (description || '').trim(), price });
  res.status(201).json(product);
});

app.delete('/api/products/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  await CartItem.deleteMany({ productId: req.params.id });
  res.json({ ok: true });
});

app.get('/api/cart', async (req, res) => {
  const items = await CartItem.find().populate('productId').sort({ createdAt: -1 });
  res.json(items);
});

app.post('/api/cart', async (req, res) => {
  const { productId } = req.body;
  if (!productId) {
    return res.status(400).json({ error: 'productId is required' });
  }
  const item = await CartItem.create({ productId });
  const populated = await item.populate('productId');
  res.status(201).json(populated);
});

app.delete('/api/cart/:id', async (req, res) => {
  await CartItem.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

app.listen(3000, () => console.log('API on port 3000'));
