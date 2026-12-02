import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

try {
  await connectDatabase();

  await Event.deleteMany({});
  await User.deleteMany({});

  const passwordHash = await bcrypt.hash("seed123", 10);
  const seedUser = await User.create({
    name: "Seed Kullanıcısı",
    email: "seed@kampus.local",
    passwordHash
  });

  const eventsWithOwner = seedEvents.map((event) => ({
    ...event,
    owner: seedUser._id
  }));

  const created = await Event.insertMany(eventsWithOwner);
  console.log(`Seed kullanicisi olusturuldu: ${seedUser.email}`);
  console.log(`${created.length} etkinlik eklendi`);
} catch (err) {
  console.error(`Seed hatasi: ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
