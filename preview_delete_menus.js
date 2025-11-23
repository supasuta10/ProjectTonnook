// preview_delete_menus.js
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import Menu from "./src/model/menu.model.js";

const codes = ["A001","M001","M002","S001","C001","D001"];

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected. Previewing menus for codes:", codes.join(", "));
    const docs = await Menu.find({ code: { $in: codes } }).lean();
    if (docs.length === 0) {
      console.log("No matching documents found.");
    } else {
      docs.forEach(d => {
        console.log(`${d.code} | ${d.name} | category: ${d.category} | packagePrice: ${d.packagePrice}`);
      });
    }
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    try { await mongoose.disconnect(); } catch(e){}
    process.exit(1);
  }
}
run();
