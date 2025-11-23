// routes/menu.route.js
import express from "express";
// ปรับ fallback path ถ้าโฟลเดอร์ของคุณชื่อ "model" ไม่ใช่ "models"
import Menu from "../model/menu.model.js"; // <-- ถ้าโฟลเดอร์ชื่อ models ให้เปลี่ยนเป็น "../models/menu.model.js"

const router = express.Router();

/**
 * GET /api/menu?maxPrice=1800&category=maincourse
 * - จะค้นหา menu ที่ active = true
 * - ถ้ามี maxPrice จะค้นทั้ง packagePrice หรือ price ที่ <= maxPrice
 * - ถ้ามี category จะกรองตาม category
 * - ก่อน return จะเรียงตามหมวดที่กำหนด และเรียงชื่อภายในหมวด (localeCompare "th")
 */
router.get("/", async (req, res) => {
  try {
    const { maxPrice, category } = req.query;
    console.log("GET /api/menu query:", req.query);

    const filter = { active: true };

    if (maxPrice !== undefined) {
      const n = Number(maxPrice);
      if (!Number.isFinite(n)) {
        return res.status(400).json({ ok: false, error: "maxPrice must be a number" });
      }
      // คืน item ที่มี packagePrice หรือ price น้อยกว่าหรือเท่ากับ n
      filter.$or = [
        { packagePrice: { $lte: n } },
        { price: { $lte: n } }
      ];
    }

    if (category) filter.category = category;

    // ดึงข้อมูลจาก DB
    const items = await Menu.find(filter).lean().limit(200).exec();
    console.log("Found items:", items.length);

    // เรียงหมวดตามลำดับที่ต้องการ แล้วเรียงชื่อภายในหมวด (ภาษาไทย)
    const CATEGORY_ORDER = ["appetizer", "maincourse", "carb", "soup", "dessert"];
    const orderMap = CATEGORY_ORDER.reduce((acc, c, i) => (acc[c] = i, acc), {});
    const getOrderIndex = (cat) => (orderMap.hasOwnProperty(cat) ? orderMap[cat] : CATEGORY_ORDER.length);

    items.sort((a, b) => {
      const ia = getOrderIndex(a.category);
      const ib = getOrderIndex(b.category);
      if (ia !== ib) return ia - ib;
      // ถ้าอยู่หมวดเดียวกัน ให้เรียงตามชื่อ (รองรับภาษาไทย)
      return String(a.name || "").localeCompare(String(b.name || ""), "th");
    });

    return res.json({ ok: true, items });
  } catch (err) {
    // log stack trace ให้ชัดใน terminal เพื่อ debug
    console.error("GET /api/menu error stack:", err && err.stack ? err.stack : err);
    return res.status(500).json({ ok: false, error: "Internal server error (check server log)" });
  }
});

export default router;