// seed.menus.js
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

// ปรับ path ให้ตรงกับตำแหน่ง model ของโปรเจคคุณ
// ในโปรเจคของคุณ model อยู่ที่ src/model/menu.model.js
import Menu from "./src/model/menu.model.js";

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("MONGO_URI not found in .env");
  process.exit(1);
}

const sampleMenus = [
  { code: "A001", name: "ออเดิร์ฟทะเล", description: "ออเดิร์ฟรวมซีฟู้ด", packagePrice: 1800, price: 180, category: "appetizer", image: "", tags: ["seafood"], active: true },
  { code: "M001", name: "ปลาทอดน้ำปลา", description: "ปลาทอดกรอบราดน้ำปลา", packagePrice: 1800, price: 250, category: "maincourse", image: "", tags: ["fish"], active: true },
  { code: "M002", name: "ผัดผักรวม", description: "ผัดผักรวมสุขภาพ", packagePrice: 1800, price: 120, category: "maincourse", image: "", tags: ["vegan"], active: true },
  { code: "S001", name: "ต้มยำกุ้ง", description: "ต้มยำรสแซ่บ", packagePrice: 1800, price: 150, category: "soup", image: "", tags: ["spicy"], active: true },
  { code: "C001", name: "ข้าวสวย", description: "ข้าวหอมมะลิ", packagePrice: 0, price: 0, category: "carb", image: "", tags: [], active: true },
  { code: "D001", name: "เค้กผลไม้", description: "ของหวานปิดท้าย", packagePrice: 1800, price: 120, category: "dessert", image: "", tags: ["sweet"], active: true }
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB for seeding");

    // ป้องกันการซ้ำ: ลบเฉพาะรายการที่มี code ใน sample
    const codes = sampleMenus.map(m => m.code);
    await Menu.deleteMany({ code: { $in: codes } });

    const inserted = await Menu.insertMany(sampleMenus);
    console.log("Inserted menus:", inserted.length);

    await mongoose.disconnect();
    console.log("Disconnected. Seed completed.");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();