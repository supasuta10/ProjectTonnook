// models/booking.model.js
import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: String,
  email: String,
  eventDate: { type: Date },
  tableCount: { type: Number, default: 1 },
  menuPackage: String,
  status: { type: String, enum: ["pending","confirmed","cancelled"], default: "pending" },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Booking", BookingSchema);
