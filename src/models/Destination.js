import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination name is required'],
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: [true, 'Destination slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
      maxlength: 80,
    },
    state: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    region: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 2000,
    },
    images: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      enum: ['beach', 'mountain', 'city', 'heritage', 'adventure', 'luxury', 'general'],
      default: 'general',
    },
    popularityStatus: {
      type: String,
      enum: ['trending', 'popular', 'featured', 'standard'],
      default: 'standard',
    },
    priceFromINR: {
      type: Number,
      min: 0,
      default: 0,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.5,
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

// Search-friendly indexes (slug already has unique index)
destinationSchema.index({ country: 1, city: 1 });
destinationSchema.index({ isActive: 1, popularityStatus: 1 });

const Destination =
  mongoose.models.Destination || mongoose.model('Destination', destinationSchema);
export default Destination;
