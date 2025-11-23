// server.js
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

// routers (จากโฟลเดอร์ src/routes)
import bookingRouter from "./src/routes/booking.route.js";
import menuRouter from "./src/routes/menu.route.js";
import dateRouter from "./src/routes/date.route.js";
import foodmenuRouter from "./src/routes/foodmenu.route.js";
import packageRouter from "./src/routes/package.route.js";

dotenv.config();

const app = express();

// --- CORS: อ่านจาก .env FRONTEND_ORIGINS (comma-separated) ---
const rawOrigins = process.env.FRONTEND_ORIGINS || "";
const allowedOrigins = rawOrigins
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // allow non-browser tools (Postman, curl) with undefined origin
    if (!origin) return callback(null, true);
    if (allowedOrigins.length === 0) return callback(null, true); // ถ้าไม่กำหนดใน .env ให้เปิดไว้ (dev)
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Not allowed by CORS"));
  },
};
app.use(cors(corsOptions));

// body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// static build (serve production front-end from /dist if exists)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ถ้ามีโฟลเดอร์ dist ให้ serve ไฟล์ static
app.use(express.static(path.join(__dirname, "dist")));

// --- mount API routers ---
// NOTE: ให้ตรงกับ path ที่ frontend เรียก เช่น frontend เรียก "/api/menu" ดังนั้น mount ที่ "/api/menu"
app.use("/api/bookings", bookingRouter);
app.use("/api/menu", menuRouter);
app.use("/api/date", dateRouter);
app.use("/api/foodmenu", foodmenuRouter);
app.use("/api/package", packageRouter);

// basic health
app.get("/api/health", (req, res) => res.json({ ok: true, now: new Date().toISOString() }));
app.get("/", (req, res) => {
  // ถ้ามี dist/index.html ให้ส่งหน้า frontend (production)
  const indexPath = path.join(__dirname, "dist", "index.html");
  try {
    return res.sendFile(indexPath);
  } catch {
    return res.send("Hello projecttonnook");
  }
});

// fallback for client side routing (when using SPA build)
app.get("*", (req, res, next) => {
  const indexPath = path.join(__dirname, "dist", "index.html");
  // ส่งเฉพาะเมื่อไฟล์อยู่ (ไม่ขัดขวาง API routes)
  if (req.path.startsWith("/api")) return next();
  return res.sendFile(indexPath, (err) => {
    if (err) return res.status(200).send("Hello projecttonnook");
  });
});

// start server after DB connect
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
