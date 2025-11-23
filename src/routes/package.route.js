// routes/packages.js
import express from "express";
import MealPackage from "../model/mealPackage.model.js";

const router = express.Router();

// POST /api/packages
router.post("/", async (req, res) => {
  try {
    const { code, price, meals } = req.body;
    if (!code || price == null) return res.status(400).json({ ok:false, error:"code/price required" });
    const doc = await MealPackage.create({ code, price, meals });
    res.status(201).json({ ok:true, item: doc });
  } catch (e) {
    console.error(e);
    if (e.code === 11000) return res.status(409).json({ ok:false, error:"code exists" });
    res.status(500).json({ ok:false, error: String(e) });
  }
});

// GET /api/packages
router.get("/", async (req, res) => {
  try {
    const { limit = 50, skip = 0 } = req.query;
    const items = await MealPackage.find({}).skip(Number(skip)).limit(Number(limit)).lean();
    res.json({ ok:true, count: items.length, items });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok:false, error: String(e) });
  }
});

// GET /api/packages/:code
router.get("/:code", async (req, res) => {
  try {
    const item = await MealPackage.findOne({ code: req.params.code }).lean();
    if (!item) return res.status(404).json({ ok:false, error:"not found" });
    res.json({ ok:true, item });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok:false, error: String(e) });
  }
});

// PUT /api/packages/:code
router.put("/:code", async (req, res) => {
  try {
    const updates = req.body;
    const item = await MealPackage.findOneAndUpdate({ code: req.params.code }, { $set: updates }, { new: true });
    if (!item) return res.status(404).json({ ok:false, error:"not found" });
    res.json({ ok:true, item });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok:false, error: String(e) });
  }
});

// DELETE /api/packages/:code
router.delete("/:code", async (req, res) => {
  try {
    const item = await MealPackage.findOneAndDelete({ code: req.params.code });
    if (!item) return res.status(404).json({ ok:false, error:"not found" });
    res.json({ ok:true, message:"deleted" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok:false, error: String(e) });
  }
});

export default router;
