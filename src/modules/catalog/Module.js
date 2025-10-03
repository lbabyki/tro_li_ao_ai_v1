import mongoose from 'mongoose';

const VersionSchema = new mongoose.Schema(
  {
    version: { type: Number, required: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    content: { type: Object, default: {} }
  },
  { _id: false }
);

const ModuleSchema = new mongoose.Schema(
  {
    tenantId: { type: String, index: true, required: true },
    topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', index: true },
    title: { type: String, required: true, index: 'text' },
    accessLevel: { type: String, enum: ['free', 'premium'], default: 'free', index: true },
    versions: { type: [VersionSchema], default: [] },
    publishedVersion: { type: Number, default: null }
  },
  { timestamps: true, collection: 'modules' }
);

ModuleSchema.index({ tenantId: 1, title: 1 });

export default mongoose.models.Module || mongoose.model('Module', ModuleSchema);

