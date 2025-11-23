// seed_menu2000_runner.js
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import Menu from "./src/model/menu.model.js";
import { menus2000 } from "./src/seed_menu2000.js"; // ปรับ path ให้ถูก

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("MONGO_URI not found");
  process.exit(1);
}

async function run() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    let upserted = 0;
    for (const m of menus2000) {
      const filter = { code: m.code };
      const update = { $set: { ...m, active: true } };
      const opts = { upsert: true, new: true };
      await Menu.updateOne(filter, update, { upsert: true });
      upserted++;
    }

    console.log("Upserted items:", upserted);
    await mongoose.disconnect();
    console.log("Done.");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

run();
