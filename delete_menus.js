// delete_menus.js
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import Menu from "./src/model/menu.model.js"; // ปรับ path ถ้าโฟลเดอร์จริงชื่อ models

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("MONGO_URI not found in .env");
  process.exit(1);
}

// รายการ code ที่ต้องการลบ
const codesToDelete = ["A001","M001","M002","S001","C001","D001"];

async function run() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    const res = await Menu.deleteMany({ code: { $in: codesToDelete } });
    console.log("deleteMany result:", res); // shows { deletedCount: X, ... }

    await mongoose.disconnect();
    console.log("Disconnected. Done.");
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

run();
