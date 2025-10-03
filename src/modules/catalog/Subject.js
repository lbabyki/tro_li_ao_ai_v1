import mongoose from 'mongoose';

const SubjectSchema = new mongoose.Schema(
  {
    tenantId: { type: String, index: true, required: true },
    name: { type: String, required: true, index: 'text' },
    description: String,
    accessLevel: { type: String, enum: ['free', 'premium'], default: 'free', index: true }
  },
  { timestamps: true, collection: 'subjects' }
);

SubjectSchema.index({ tenantId: 1, name: 1 }, { unique: true });

export default mongoose.models.Subject || mongoose.model('Subject', SubjectSchema);

