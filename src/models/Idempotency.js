import mongoose from 'mongoose';

const IdemSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    response: { type: Object },
    expiresAt: { type: Date, expires: 0, index: true }
  },
  { timestamps: true, collection: 'idempotency' }
);

export default mongoose.models.Idempotency || mongoose.model('Idempotency', IdemSchema);

