import mongoose from 'mongoose';

const passengerDetailSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    age: { type: Number, min: 0, max: 120 },
    gender: { type: String, enum: ['male', 'female', 'other', 'unspecified'], default: 'unspecified' },
    seatPreference: { type: String, trim: true, maxlength: 40 },
  },
  { _id: false }
);

const fareBreakdownSchema = new mongoose.Schema(
  {
    baseFare: { type: Number, required: true, min: 0 },
    taxesAndFees: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ['INR', 'USD', 'EUR', 'GBP'], default: 'INR' },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      required: [true, 'Booking reference is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    transportType: {
      type: String,
      required: [true, 'Transport type is required'],
      enum: ['bus', 'train', 'flight', 'hotel', 'package', 'multimodal'],
    },
    title: {
      type: String,
      required: [true, 'Booking title is required'],
      trim: true,
      maxlength: 140,
    },
    origin: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
      maxlength: 120,
    },
    travelDate: {
      type: Date,
      required: [true, 'Travel date is required'],
    },
    returnDate: {
      type: Date,
      default: null,
    },
    passengerDetails: {
      type: [passengerDetailSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one passenger is required',
      },
    },
    fareBreakdown: {
      type: fareBreakdownSchema,
      required: [true, 'Fare breakdown is required'],
    },
    bookingStatus: {
      type: String,
      enum: ['pending', 'awaiting_provider', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'pending', 'paid', 'refunded', 'failed'],
      default: 'unpaid',
    },
    providerReference: {
      type: String,
      trim: true,
      default: '',
    },
    contactEmail: {
      type: String,
      required: [true, 'Contact email is required'],
      lowercase: true,
      trim: true,
    },
    contactName: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Compound indexes tailored for user trip dashboards and status filtering
bookingSchema.index({ userId: 1, bookingStatus: 1, createdAt: -1 });
bookingSchema.index({ contactEmail: 1, createdAt: -1 });
bookingSchema.index({ transportType: 1, travelDate: 1 });

const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
export default Booking;
