import { Router } from 'express';
import mongoose from 'mongoose';
import Sale from '../models/Sale.js';
import AuditLog from '../models/AuditLog.js';
import { MENU, ITEMS } from '../menu.js';

const r = Router();

const clean = (s, max = 60) => String(s ?? '').trim().slice(0, max);

function decode(v) {
  try { return decodeURIComponent(v || ''); } catch { return v || ''; }
}

function who(req) {
  return {
    deviceId: clean(req.get('x-device-id') || req.body?.deviceId, 80),
    deviceName: clean(decode(req.get('x-device-name')) || req.body?.deviceName) || 'Unknown device',
    userAgent: clean(req.get('user-agent'), 300),
    ip: clean(req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress, 60),
  };
}

// from/to are ISO strings computed in the phone's local timezone
function range(q) {
  const from = q.from ? new Date(q.from) : new Date(Date.now() - 24 * 3600e3);
  const to = q.to ? new Date(q.to) : new Date();
  if (isNaN(from) || isNaN(to)) throw Object.assign(new Error('Bad date range'), { status: 400 });
  return { $gte: from, $lt: to };
}

r.get('/menu', (_req, res) => res.json(MENU));

r.post('/sales', async (req, res) => {
  const item = ITEMS[req.body?.itemId];
  if (!item) return res.status(400).json({ error: 'Unknown item' });
  const payment = req.body.payment === 'cash' ? 'cash' : 'online';
  const qty = Math.min(Math.max(parseInt(req.body.qty, 10) || 1, 1), 50);
  const w = who(req);

  const sale = await Sale.create({
    itemId: item.id,
    itemName: item.name,
    category: item.category,
    price: item.price,
    qty,
    amount: item.price * qty,
    payment,
    deviceId: w.deviceId,
    deviceName: w.deviceName,
  });
  await AuditLog.create({
    action: 'ADD',
    saleId: sale._id,
    itemName: sale.itemName,
    category: sale.category,
    qty,
    amount: sale.amount,
    payment,
    ...w,
  });
  res.status(201).json(sale);
});

r.get('/sales', async (req, res) => {
  const sales = await Sale.find({ deleted: false, createdAt: range(req.query) })
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();
  res.json(sales);
});

r.delete('/sales/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Bad id' });
  const w = who(req);
  const sale = await Sale.findOneAndUpdate(
    { _id: req.params.id, deleted: false },
    { deleted: true, deletedBy: w.deviceName, deletedAt: new Date() },
    { returnDocument: 'after' }
  );
  if (!sale) return res.status(404).json({ error: 'Sale not found' });
  await AuditLog.create({
    action: 'DELETE',
    saleId: sale._id,
    itemName: sale.itemName,
    category: sale.category,
    qty: sale.qty,
    amount: sale.amount,
    payment: sale.payment,
    ...w,
  });
  res.json({ ok: true });
});

r.get('/summary', async (req, res) => {
  const match = { deleted: false, createdAt: range(req.query) };
  const [totals, byItem] = await Promise.all([
    Sale.aggregate([
      { $match: match },
      { $group: { _id: '$payment', amount: { $sum: '$amount' }, qty: { $sum: '$qty' }, orders: { $sum: 1 } } },
    ]),
    Sale.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$itemId',
          itemName: { $first: '$itemName' },
          category: { $first: '$category' },
          qty: { $sum: '$qty' },
          amount: { $sum: '$amount' },
          cash: { $sum: { $cond: [{ $eq: ['$payment', 'cash'] }, '$amount', 0] } },
          online: { $sum: { $cond: [{ $eq: ['$payment', 'online'] }, '$amount', 0] } },
        },
      },
      { $sort: { amount: -1 } },
    ]),
  ]);
  const pick = (p) => totals.find((t) => t._id === p) || { amount: 0, qty: 0, orders: 0 };
  const cash = pick('cash');
  const online = pick('online');
  res.json({
    total: cash.amount + online.amount,
    cash: cash.amount,
    online: online.amount,
    qty: cash.qty + online.qty,
    orders: cash.orders + online.orders,
    byItem,
  });
});

r.get('/audit', async (req, res) => {
  const logs = await AuditLog.find({ createdAt: range(req.query) })
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();
  res.json(logs);
});

export default r;
