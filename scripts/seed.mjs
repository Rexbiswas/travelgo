/**
 * Controlled Development Database Seed Script
 * Usage: MONGODB_URI="mongodb+srv://..." node scripts/seed.js
 *
 * Safety rules:
 * - Never runs in NODE_ENV=production unless --force is explicitly passed.
 * - Uses upsert with $setOnInsert so existing records are never overwritten.
 * - Never deletes collections.
 */

import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Booking from '../src/models/Booking.js';
import Destination from '../src/models/Destination.js';
import Hotel from '../src/models/Hotel.js';
import Package from '../src/models/Package.js';
import { destinationsData, hotelsData, packagesData } from '../src/data/travelData.js';

async function seed() {
  const isForce = process.argv.includes('--force');
  if (process.env.NODE_ENV === 'production' && !isForce) {
    console.error('Refusing to seed in production without --force flag.');
    process.exit(1);
  }

  const uri = process.env.MONGODB_URI;
  if (!uri || !uri.trim()) {
    console.error('MONGODB_URI is required to run database seeding.');
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  console.log('Connected to MongoDB Atlas for controlled seeding...');

  // Ensure all 5 collections and their indexes exist in MongoDB Atlas
  await Promise.all([
    User.createCollection(),
    Booking.createCollection(),
    Destination.createCollection(),
    Hotel.createCollection(),
    Package.createCollection(),
  ]);
  await Promise.all([
    User.syncIndexes(),
    Booking.syncIndexes(),
    Destination.syncIndexes(),
    Hotel.syncIndexes(),
    Package.syncIndexes(),
  ]);
  console.log('Verified collections & synced indexes for User, Booking, Destination, Hotel, Package.');

  let destInserted = 0;
  for (const d of destinationsData) {
    const res = await Destination.updateOne(
      { slug: d.id.toLowerCase() },
      {
        $setOnInsert: {
          name: d.name,
          slug: d.id.toLowerCase(),
          country: d.country,
          region: d.region || '',
          description: d.description,
          images: [d.image, d.coverImage].filter(Boolean),
          category: 'general',
          popularityStatus: 'popular',
          priceFromINR: d.priceFrom || 0,
          rating: d.rating || 4.5,
          isActive: true,
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) destInserted += 1;
  }

  let hotelInserted = 0;
  for (const h of hotelsData) {
    const slug = h.id ? h.id.toLowerCase() : h.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const res = await Hotel.updateOne(
      { slug },
      {
        $setOnInsert: {
          name: h.name,
          slug,
          location: h.location,
          destinationSlug: (h.destinationId || '').toLowerCase(),
          description: h.description,
          images: h.image ? [h.image] : [],
          amenities: h.amenities || [],
          priceInformation: {
            pricePerNightINR: h.pricePerNight || 0,
            currency: 'INR',
            taxesIncluded: false,
          },
          rating: h.rating || 4.5,
          availabilityStatus: 'demo_only',
          isActive: true,
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) hotelInserted += 1;
  }

  let packageInserted = 0;
  for (const p of packagesData) {
    const slug = p.id ? p.id.toLowerCase() : p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const res = await Package.updateOne(
      { slug },
      {
        $setOnInsert: {
          title: p.title,
          slug,
          description: p.description || `${p.title} demonstration package.`,
          destinations: p.destination ? [p.destination] : [],
          duration: p.duration || '5 Days / 4 Nights',
          price: {
            amountINR: p.price || 0,
            currency: 'INR',
          },
          images: p.image ? [p.image] : [],
          inclusions: p.inclusions || [],
          exclusions: [],
          availabilityStatus: 'demo_only',
          isActive: true,
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) packageInserted += 1;
  }

  console.log(
    `Seed complete (new inserts only): ${destInserted} destinations, ${hotelInserted} hotels, ${packageInserted} packages.`
  );
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  try {
    await mongoose.disconnect();
  } catch {}
  process.exit(1);
});
