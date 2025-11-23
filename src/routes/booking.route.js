// src/routes/booking.route.js
import express from "express";
import Booking from "../model/booking.model.js"; // <- จาก src/routes ย้อนไป src/model

const router = express.Router();

// สร้าง booking
router.post("/", async (req, res) => {
  try {
    const booking = new Booking(req.body);
    const saved = await booking.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ดึง booking ทั้งหมด
router.get("/", async (req, res) => {
  try {
    const items = await Booking.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ดึง booking โดย id
router.get("/:id", async (req, res) => {
  try {
    const item = await Booking.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// update booking by id
router.put("/:id", async (req, res) => {
  try {
    const updated = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// delete booking by id
router.delete("/:id", async (req, res) => {
  try {
    const removed = await Booking.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted", id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/bookings?page=1&limit=10&name=สมชาย
router.get("/", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 20);
    const filter = {};
    if (req.query.name) filter.name = new RegExp(req.query.name, "i");

    const items = await Booking.find(filter)
      .skip((page-1)*limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Booking.countDocuments(filter);
    res.json({ page, limit, total, items });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
