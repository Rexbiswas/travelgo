import mongoose from 'mongoose';

const itineraryDaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    details: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { _id: false }
);

const packageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Package title is required'],
      trim: true,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: [true, 'Package slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 3000,
    },
    destinations: {
      type: [String],
      default: [],
    },
    duration: {
      type: String,
      required: [true, 'Duration is required'],
      trim: true,
      maxlength: 60,
    },
    itinerary: {
      type: [itineraryDaySchema],
      default: [],
    },
    price: {
      amountINR: { type: Number, required: true, min: 0 },
      currency: { type: String, enum: ['INR', 'USD', 'EUR', 'GBP'], default: 'INR' },
    },
    images: {
      type: [String],
      default: [],
    },
    inclusions: {
      type: [String],
      default: [],
    },
    exclusions: {
      type: [String],
      default: [],
    },
    availabilityStatus: {
      type: String,
      enum: ['demo_only', 'provider_pending', 'available', 'unavailable'],
      default: 'demo_only',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

packageSchema.index({ isActive: 1, 'price.amountINR': 1 });

const Package = mongoose.models.Package || mongoose.model('Package', packageSchema);
export default Package;
