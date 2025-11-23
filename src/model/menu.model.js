// models/menu.model.js
import mongoose from "mongoose";
const { Schema } = mongoose;

const MenuSchema = new Schema(
  {
    code: { type: String, required: true, unique: true }, // รหัสเมนู (เช่น M001)
    name: { type: String, required: true },
    description: { type: String, default: "" },
    // price = ราคาปกติ (optional)
    price: { type: Number, default: 0 },
    // packagePrice = ราคาที่เป็นเงื่อนไขของแพ็กเกจ (ใช้สำหรับกรองเมื่อลูกค้าเลือกแพ็กเกจ)
    packagePrice: { type: Number, default: 0 },
    category: {
      type: String,
      enum: ["appetizer", "maincourse", "soup", "carb", "dessert", "other"],
      required: true,
    },
    image: { type: String, default: "" }, // ถ้ามีรูปเก็บเป็น URL/path
    tags: { type: [String], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Menu || mongoose.model("Menu", MenuSchema);
