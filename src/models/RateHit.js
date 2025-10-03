import mongoose from 'mongoose';

const RateSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, index: true },
    ts: { type: Date, required: true, index: true, expires: 0 }
  },
  { timestamps: false, collection: 'rate_hits' }
);

RateSchema.index({ key: 1, ts: 1 });

export default mongoose.models.RateHit || mongoose.model('RateHit', RateSchema);

