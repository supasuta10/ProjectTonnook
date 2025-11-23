import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Layout from "../Template/Layout";
import { Search } from "lucide-react";

// 👉 ช่วยแปลงค่าอะไรก็ได้ให้กลายเป็น number ที่สะอาด
const toNum = (raw) => {
  if (raw == null) return NaN;
  if (typeof raw === "number") return raw;
  const s = String(raw).trim().replace(/[^\d.]/g, ""); // ตัดทุกอย่างที่ไม่ใช่เลข/จุดทศนิยม
  const n = s === "" ? NaN : Number(s);
  return Number.isFinite(n) ? n : NaN;
};

// ตัวอย่างข้อมูล (ของจริงคุณดึงจาก DB ได้เลย)
const rawMenuItems = [
  { name: "ทะเลนึ่งซีฟู้ด", menuPrice: 2000, description: "ทะเล" },
  { name: "ยำสามกรอบ", menuPrice: 1800, description: "ยำ" },
  { name: "ข้าวผัดปู", menuPrice: 1800, description: "ข้าว" },
  { name: "ต้มยำทะเล", menuPrice: 2000, description: "ต้มยำ" },
  { name: "ปลากระพงนึ่งมะนาว", menuPrice: 1800, description: "ปลา" },
  { name: "เต้าหู้นมสด", menuPrice: 1800, description: "ของหวาน" },
];

const SearchMenu = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { bookingDate, price } = location.state || { bookingDate: "", price: "" };

  const [searchPrice, setSearchPrice] = useState(price ? String(price) : "");
  const [filteredMenu, setFilteredMenu] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // ✅ บังคับให้รายการจาก DB มีฟิลด์ตัวเลขไว้เทียบเสมอ
  const menuItems = useMemo(
    () =>
      rawMenuItems.map((it) => ({
        ...it,
        menuPriceNum: toNum(it.menuPrice),
      })),
    []
  );

  useEffect(() => {
    // ถ้ามี price ส่งมาหน้าเดิม ให้เติมลงช่อง (ไม่ต้องเรียก handleSearch ตรง ๆ)
    if (price != null && String(price).trim() !== "") {
      setSearchPrice(String(price));
    }
  }, [price]);

  // ค้นหาใหม่ทุกครั้งที่แก้ราคา
  useEffect(() => {
    if (String(searchPrice).trim() === "") {
      setFilteredMenu([]);
      setShowPopup(false);
      setHasSearched(false);
      return;
    }
    handleSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchPrice, menuItems]);

  // 🔎 ค้นหา: แสดงรายการที่ราคา <= ค่าที่กรอก
  const handleSearch = () => {
    const val = toNum(searchPrice); // แปลง input ให้เป็นตัวเลขชัวร์
    setHasSearched(true);

    if (Number.isNaN(val) || val < 0) {
      setFilteredMenu([]);
      setShowPopup(false);
      return;
    }

    const result = menuItems
      .filter((item) => item.menuPriceNum <= val) // เงื่อนไขหลัก
      .sort((a, b) => a.menuPriceNum - b.menuPriceNum); // เรียงถูก→แพง

    if (result.length > 0) {
      setFilteredMenu(result);
      setShowPopup(false);
    } else {
      setFilteredMenu([]);
      setShowPopup(true);
    }
  };

  const handleClear = () => {
    setSearchPrice("");
    setFilteredMenu([]);
    setHasSearched(false);
    setShowPopup(false);
  };

  return (
    <Layout>
      <h1 className="text-5xl font-bold mb-6 text-green-900">รายการอาหาร</h1>
      <hr />

      <h2 className="text-xl mt-4">
        📅 วันที่จอง: {bookingDate || "ยังไม่ได้เลือกวันที่"}
      </h2>

      {/* 🔍 ช่องค้นหาราคา */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <label className="text-lg font-medium flex items-center gap-2">
          เลือกราคาสำหรับดูรายการอาหาร (แสดงรายการที่ราคา ≤ ค่าที่ค้นหา):
          <div className="relative flex items-center">
            {/* ใช้ text + inputMode numeric เผื่ออนาคตเผลอมีตัวอักษรปน */}
            <input
              type="text"
              inputMode="numeric"
              placeholder="เช่น 2000"
              value={searchPrice}
              onChange={(e) => setSearchPrice(e.target.value)}
              className="border border-gray-300 rounded-full px-4 py-1 pl-8 focus:ring-2 focus:ring-green-500 outline-none w-72"
            />
            <Search className="absolute left-2 top-1.5 text-gray-500 w-4 h-4" />
            <button
              onClick={handleSearch}
              disabled={String(searchPrice).trim() === ""}
              className={`ml-2 px-4 py-1 rounded-full text-white ${
                String(searchPrice).trim() !== ""
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              ค้นหา
            </button>
            <button
              onClick={handleClear}
              className="ml-2 bg-gray-400 hover:bg-gray-500 text-white px-4 py-1 rounded-full"
            >
              ล้างค่า
            </button>
          </div>
        </label>
      </div>

      {/* 📊 สรุปผลลัพธ์ */}
      {hasSearched && !Number.isNaN(toNum(searchPrice)) && (
        <p className="text-sm text-gray-600 mb-2">
          ผลลัพธ์ราคา ≤ {toNum(searchPrice).toLocaleString()} บาท: {filteredMenu.length} รายการ
        </p>
      )}

      {/* 📋 แสดงผลลัพธ์เมนู */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-8">
        {filteredMenu.length > 0 ? (
          filteredMenu.map((item, index) => (
            <div
              key={`${item.name}-${index}`}
              className="bg-white rounded-lg shadow hover:shadow-md transition overflow-hidden"
            >
              <img
                src={`/images/food${(index % 6) + 1}.jpg`}
                alt={item.name}
                className="w-full h-32 object-cover"
              />
              <p className="text-center py-2 font-medium">{item.name}</p>
              <p className="text-center text-sm text-gray-600 mb-2">
                ราคา: {item.menuPriceNum.toLocaleString()} บาท
              </p>
            </div>
          ))
        ) : (
          <p className="text-gray-600 col-span-full text-center mt-4">
            {hasSearched ? "ไม่พบรายการที่ตรงเงื่อนไข" : "กรุณาใส่ราคาที่ต้องการค้นหา"}
          </p>
        )}
      </div>

      {/* ⚠️ Popup เมื่อไม่พบราคา */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 text-center w-80">
            <h2 className="text-lg font-semibold text-red-600 mb-4">
              ไม่พบราคารายการอาหารที่คุณเลือก
            </h2>
            <button
              onClick={() => setShowPopup(false)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md"
            >
              ตกลง
            </button>
          </div>
        </div>
      )}

      {/* 🔘 ปุ่มควบคุม */}
      <div className="mt-6 flex gap-4 justify-center">
        <button
          onClick={() => navigate("/FoodMenu", { state: { bookingDate } })}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
        >
          ย้อนกลับ
        </button>
      </div>
    </Layout>
  );
};

export default SearchMenu;