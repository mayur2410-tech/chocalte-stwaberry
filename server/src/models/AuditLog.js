import mongoose from 'mongoose';

const auditSchema = new mongoose.Schema(
  {
    action: { type: String, enum: ['ADD', 'DELETE'], required: true },
    saleId: mongoose.Schema.Types.ObjectId,
    itemName: String,
    category: String,
    qty: Number,
    amount: Number,
    payment: String,
    deviceId: String,
    deviceName: String,
    userAgent: String,
    ip: String,
  },
  { timestamps: true }
);
auditSchema.index({ createdAt: -1 });

export default mongoose.model('AuditLog', auditSchema);
