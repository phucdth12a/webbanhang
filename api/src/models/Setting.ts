import { Schema, model, InferSchemaType } from 'mongoose';
import { seoSchema } from './common.js';

const settingSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true }, // singleton
    siteName: String,
    companyName: String,
    logo: String,
    favicon: String,
    tagline: String,
    address: String,
    hotline: String,
    zalo: String,
    emails: [String],
    website: String,
    salesContact: String,
    workingHours: String,
    mapEmbedUrl: String,
    socials: {
      facebook: String,
      instagram: String,
      youtube: String,
    },
    footer: {
      description: String,
      commitments: [String],
      copyright: String,
    },
    topBarText: String,
    floatingButtons: {
      zalo: { type: Boolean, default: true },
      phone: { type: Boolean, default: true },
      messenger: { type: Boolean, default: false },
    },
    texts: {
      productCtaTitle: String,
      productCtaDescription: String,
      productCtaBullets: [String],
      contactFormTitle: String,
      contactFormIntro: String,
      quoteFormTitle: String,
      quoteFormIntro: String,
      leadSuccessMessage: String,
    },
    interestOptions: [String], // "Thiết bị / giải pháp quan tâm" của LeadForm
    defaultSeo: seoSchema,
    scripts: {
      head: String,
      body: String,
    },
  },
  { timestamps: true },
);

export type ISetting = InferSchemaType<typeof settingSchema>;
export const Setting = model('Setting', settingSchema);
