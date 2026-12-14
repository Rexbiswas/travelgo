import mongoose from 'mongoose';

const hotelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hotel name is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: [true, 'Hotel slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: 120,
    },
    address: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
    destinationSlug: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 2500,
    },
    images: {
      type: [String],
      default: [],
    },
    amenities: {
      type: [String],
      default: [],
    },
    priceInformation: {
      pricePerNightINR: { type: Number, required: true, min: 0 },
      currency: { type: String, enum: ['INR', 'USD', 'EUR', 'GBP'], default: 'INR' },
      taxesIncluded: { type: Boolean, default: false },
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.5,
    },
    availabilityStatus: {
      type: String,
      enum: ['demo_only', 'provider_pending', 'available', 'sold_out'],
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

hotelSchema.index({ location: 1, isActive: 1 });
hotelSchema.index({ 'priceInformation.pricePerNightINR': 1, rating: -1 });

const Hotel = mongoose.models.Hotel || mongoose.model('Hotel', hotelSchema);
export default Hotel;
