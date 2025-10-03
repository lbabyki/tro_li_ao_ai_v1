import mongoose from 'mongoose';

const AnswerSchema = new mongoose.Schema({
  qid: String,
  answer: mongoose.Schema.Types.Mixed,
  updatedAt: { type: Date, default: Date.now }
}, { _id: false });

const AssessmentSessionSchema = new mongoose.Schema({
  tenantId: { type: String, index: true, required: true },
  studentId: { type: String, index: true, required: true },
  moduleId: { type: mongoose.Schema.Types.ObjectId, index: true, required: true },
  status: { type: String, enum: ['started', 'submitted', 'graded'], default: 'started', index: true },
  version: { type: Number, default: 0 }, // optimistic concurrency for autosave
  answers: { type: [AnswerSchema], default: [] },
  score: { type: Number, default: null },
  result: { type: Object, default: null }
}, { timestamps: true, collection: 'assessment_sessions' });

AssessmentSessionSchema.index({ tenantId: 1, studentId: 1, moduleId: 1, status: 1 });

export default mongoose.models.AssessmentSession || mongoose.model('AssessmentSession', AssessmentSessionSchema);

