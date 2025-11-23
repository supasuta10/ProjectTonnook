// src/model/foodmenu.model.js
import mongoose from "mongoose";
const { Schema } = mongoose;

const FoodMenuSchema = new Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, default: "" },
  price: { type: Number, default: 0 },
  packagePrice: { type: Number, default: 0 },
  category: { type: String, enum: ["appetizer","maincourse","soup","carb","dessert","other"], required: true },
  image: { type: String, default: "" },
  tags: { type: [String], default: [] },
  active: { type: Boolean, default: true }
}, { timestamps: true });

// default export ให้ตรงกับ import ใน route
export default mongoose.models.FoodMenu || mongoose.model("FoodMenu", FoodMenuSchema);