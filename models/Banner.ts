import mongoose, { Schema, Document } from 'mongoose';

export interface IBannerDoc extends Document {
  title?: string;
  subtitle?: string;
  image: string;
  ctaText?: string;
  ctaLink?: string;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BannerSchema = new Schema<IBannerDoc>(
  {
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    image: { type: String, required: true },
    ctaText: { type: String, default: 'See Collections' },
    ctaLink: { type: String, default: '/shop' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

BannerSchema.index({ isActive: 1, order: 1 });

export default mongoose.models.Banner || mongoose.model<IBannerDoc>('Banner', BannerSchema);
