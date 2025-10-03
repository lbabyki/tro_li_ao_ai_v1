import mongoose from 'mongoose';

const MediaSchema = new mongoose.Schema({
  tenantId: { type: String, index: true, required: true },
  ownerId: { type: String, index: true, required: true },
  path: { type: String, required: true },
  contentType: { type: String },
  size: { type: Number },
  meta: { type: Object, default: {} }
}, { timestamps: true, collection: 'media' });

MediaSchema.index({ tenantId: 1, ownerId: 1, createdAt: -1 });

export default mongoose.models.Media || mongoose.model('Media', MediaSchema);

