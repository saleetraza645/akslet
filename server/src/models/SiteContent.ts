import { Schema, model } from 'mongoose';

const siteContentSchema = new Schema({
  _id: { type: String, default: 'main' },
  content: { type: Schema.Types.Mixed, required: true },
}, { timestamps: true, versionKey: false });

export const SiteContent = model('SiteContent', siteContentSchema);