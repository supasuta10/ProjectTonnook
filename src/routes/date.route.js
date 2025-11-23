import express from "express";
const router = express.Router();

// ตัวอย่าง route
router.get("/health", (req, res) => res.json({ ok: true, name: "date route" }));

// ส่ง default export แบบ router
export default router;
