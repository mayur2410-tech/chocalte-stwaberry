import mongoose from 'mongoose';

const saleSchema = new mongoose.Schema(
  {
    itemId: { type: String, required: true },
    itemName: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    amount: { type: Number, required: true },
    payment: { type: String, enum: ['cash', 'online'], required: true },
    deviceId: String,
    deviceName: String,
    deleted: { type: Boolean, default: false },
    deletedBy: String,
    deletedAt: Date,
  },
  { timestamps: true }
);
saleSchema.index({ createdAt: -1 });

export default mongoose.model('Sale', saleSchema);
