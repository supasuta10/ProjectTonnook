// src/routes/foodmenu.route.js
import express from "express";
import FoodMenu from "../model/foodmenu.model.js"; // ปรับ path ตามจริงถ้าจำเป็น

const router = express.Router();

// ตัวอย่าง: GET /api/foodmenu
router.get("/", async (req, res) => {
  try {
    const items = await FoodMenu.find({ active: true }).lean().exec();
    res.json({ ok: true, items });
  } catch (err) {
    console.error("GET /api/foodmenu error:", err);
    res.status(500).json({ ok: false, error: "Internal server error" });
  }
});

// ตัวอย่าง route เพิ่มเติม (แก้/ลบได้ตามต้องการ)
// router.post("/", async (req, res) => { ... });

export default router;