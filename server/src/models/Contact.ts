import { Schema, model } from 'mongoose';

const contactSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  phone: { type: String, trim: true, maxlength: 40 },
  type: { type: String, required: true, trim: true, maxlength: 120 },
  message: { type: String, required: true, trim: true, maxlength: 5000 },
  answers: { type: Map, of: String, default: {} },
}, { timestamps: true, versionKey: false });

export const Contact = model('Contact', contactSchema);