import mongoose from "mongoose";
const { Schema } = mongoose;

const MealItemSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number }
}, { _id: false });

const MealPackageSchema = new Schema({
  code: { type: String, required: true, unique: true },
  price: { type: Number, required: true },
  meals: {
    appetizer: [MealItemSchema],
    soup: [MealItemSchema],
    maincourse: [MealItemSchema],
    carb: [MealItemSchema],
    dessert: [MealItemSchema]
  }
}, { timestamps: true });

export default mongoose.models.MealPackage || mongoose.model("MealPackage", MealPackageSchema);