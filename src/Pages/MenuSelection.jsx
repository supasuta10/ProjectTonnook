// MenuSelection.jsx (แก้ไขแล้ว)
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Layout from "../Template/Layout";

const categoryLimit = {
  appetizer: 2,
  maincourse: 3,
  carb: 1,
  soup: 1,
  dessert: 1,
};

const CATEGORY_LABEL = {
  appetizer: "ออเดิร์ฟ",
  maincourse: "จานหลัก",
  carb: "ข้าว/เส้น",
  soup: "ซุป",
  dessert: "ของหวาน",
};

const BASE_ALLOWED = 8;
const MAX_ALLOWED = 10;
const EXTRA_FEE_PER_ITEM = 200;
const MIN_TABLES = 5; // เพิ่มคงที่นี้ให้ตรงกับ DateSelection

// ลำดับหมวดที่ต้องการให้แสดงเสมอ
const CATEGORY_ORDER = ["appetizer", "maincourse", "carb", "soup", "dessert"];
const ORDER_MAP = CATEGORY_ORDER.reduce((acc, c, i) => ((acc[c] = i), acc), {});

const MenuSelection = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // รับค่าจากปฏิทิน (DateSelection)
  const { bookingDate, timeSlot, tableCount: incomingTableCount, price: incomingPrice } = location.state || {};

  const [menus, setMenus] = useState([]); // โหลดจาก API (filtered by price)
  const [selectedPrice, setSelectedPrice] = useState(null);
  const [selectedMenus, setSelectedMenus] = useState([]);
  const [showLimitPopup, setShowLimitPopup] = useState(false);
  const [showMaxPopup, setShowMaxPopup] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const lastPriceRef = useRef(null);

  // local copy of tableCount (so we can change it here e.g. "ตั้งเป็นขั้นต่ำ")
  const [localTableCount, setLocalTableCount] = useState(incomingTableCount ?? "");

  // ถ้าปฏิทินส่ง price มา ให้ preselect อัตโนมัติ
  useEffect(() => {
    if (incomingPrice) {
      setSelectedPrice(incomingPrice);
      lastPriceRef.current = null; // ให้ reload ถ้าเท่ากับเดิม
    }
  }, [incomingPrice]);

  // ถ้าค่าจาก previous page เปลี่ยน ให้ sync local table count
  useEffect(() => {
    setLocalTableCount(incomingTableCount ?? "");
  }, [incomingTableCount]);

  // โหลดเมนูเมื่อเลือกราคา
  useEffect(() => {
    if (!selectedPrice) {
      setMenus([]);
      return;
    }

    if (lastPriceRef.current === selectedPrice) return;
    lastPriceRef.current = selectedPrice;

    const controller = new AbortController();
    const signal = controller.signal;

    async function loadFiltered() {
      try {
        setLoading(true);
        const url = `/api/menu?maxPrice=${encodeURIComponent(selectedPrice)}`;
        const res = await fetch(url, { signal });
        const data = await res.json();
        if (data.ok) {
          // ให้เรียงตาม CATEGORY_ORDER ก่อน แล้วเรียงชื่อภายในหมวด (ภาษาไทย)
          const sorted = (data.items || []).sort((a, b) => {
            const ia = ORDER_MAP[a.category] ?? CATEGORY_ORDER.length;
            const ib = ORDER_MAP[b.category] ?? CATEGORY_ORDER.length;
            if (ia !== ib) return ia - ib;
            return String(a.name || "").localeCompare(String(b.name || ""), "th");
          });
          setMenus(sorted);
          setSelectedMenus([]);
        } else {
          setMenus([]);
          setErrorMessage("ไม่พบเมนูจากเซิร์ฟเวอร์");
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("❌ Fetch menus error:", err);
          setErrorMessage("เกิดข้อผิดพลาดในการดึงข้อมูลเมนู");
          setMenus([]);
        }
      } finally {
        setLoading(false);
      }
    }

    loadFiltered();
    return () => controller.abort();
  }, [selectedPrice]);

  // สร้าง grouped object แต่แสดงผลตาม CATEGORY_ORDER ก่อน แล้วหมวดอื่นๆ ตามหลัง
  const grouped = menus.reduce((acc, it) => {
    const cat = it.category || "other";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(it);
    return acc;
  }, {});

  // สร้างลำดับหมวดที่จะนำมาแสดง (รวมหมวดที่ไม่มีใน CATEGORY_ORDER ไว้ข้างหลัง)
  const orderedCategories = [
    ...CATEGORY_ORDER.filter((c) => grouped[c] && grouped[c].length > 0),
    ...Object.keys(grouped).filter((c) => !CATEGORY_ORDER.includes(c)),
  ];

  const getCategoryCount = (category) =>
    selectedMenus.filter((m) => m.category === category).length;

  const totalSelected = selectedMenus.length;
  const extraCount = Math.max(0, totalSelected - BASE_ALLOWED);
  const extraFee = extraCount * EXTRA_FEE_PER_ITEM;
  const totalAmount = Number(selectedPrice || 0) + extraFee;

  useEffect(() => {
    if (!errorMessage) return;
    const t = setTimeout(() => setErrorMessage(""), 3500);
    return () => clearTimeout(t);
  }, [errorMessage]);

  const handleSelectPrice = (price) => {
    setErrorMessage("");
    setShowLimitPopup(false);
    setShowMaxPopup(false);
    setSelectedPrice(price);
  };

  const handleSelectMenu = (menu) => {
    setErrorMessage("");
    const already = selectedMenus.find((m) => String(m._id) === String(menu._id));
    if (already) {
      setSelectedMenus(selectedMenus.filter((m) => String(m._id) !== String(menu._id)));
      return;
    }

    const total = selectedMenus.length;
    const catCount = getCategoryCount(menu.category);
    const limit = categoryLimit[menu.category] ?? 99;

    if (catCount >= limit) {
      setErrorMessage(`คุณเลือกเมนูหมวด "${CATEGORY_LABEL[menu.category] || menu.category}" ครบ ${limit} รายการแล้ว`);
      return;
    }

    if (total >= MAX_ALLOWED) {
      setShowMaxPopup(true);
      return;
    }

    if (total >= BASE_ALLOWED) {
      setShowLimitPopup(true);
    }

    setSelectedMenus([...selectedMenus, menu]);
  };

  // ฟังก์ชันตรวจความถูกต้องก่อนเปิด modal ยืนยัน
  const openConfirm = () => {
    if (!selectedPrice) {
      setErrorMessage("กรุณาเลือกแพ็กเกจก่อน");
      return;
    }
    if (selectedMenus.length < 1) {
      setErrorMessage("กรุณาเลือกเมนูอย่างน้อย 1 รายการ");
      return;
    }
    const countNum = Number(localTableCount || 0);
    if (countNum < MIN_TABLES) {
      setErrorMessage(`จำนวนโต๊ะต้องไม่ต่ำกว่า ${MIN_TABLES} โต๊ะ กรุณาตั้งค่าก่อนดำเนินการ`);
      return;
    }
    if (totalSelected > MAX_ALLOWED) {
      setShowMaxPopup(true);
      return;
    }
    setShowConfirmModal(true);
  };

  // กดยืนยันและไปหน้า Location — ส่ง localTableCount (เป็น Number)
  const confirmAndProceed = () => {
    setShowConfirmModal(false);
    navigate("/Location", {
      state: {
        bookingDate,
        timeSlot,
        tableCount: Number(localTableCount || MIN_TABLES),
        selectedMenus,
        selectedPrice,
        extraCount,
        extraFee,
        totalAmount,
      },
    });
  };

  // ปุ่มช่วยให้ตั้งค่าเป็นขั้นต่ำ (เมื่อผู้ใช้มาจากหน้า Date แล้วยังไม่ได้ตั้ง)
  const setToMinimumTables = () => {
    setLocalTableCount(String(MIN_TABLES));
    setErrorMessage("");
  };

  return (
    <Layout>
      <div className="container mx-auto p-6">
        <h1 className="text-4xl font-bold mb-6 text-green-900">🍽️ เลือกรายการอาหาร</h1>

        {/* ถ้า tableCount ยังน้อยกว่า MIN_TABLES ให้แสดงแบนเนอร์เตือนพร้อมปุ่มตั้งค่า */}
        {Number(localTableCount || 0) < MIN_TABLES && (
          <div className="mb-4 p-4 bg-yellow-100 border border-yellow-300 rounded-lg flex items-center justify-between">
            <div className="text-sm text-gray-800">
              จำนวนโต๊ะที่ระบุ ({localTableCount || "ไม่ได้ระบุ"}) น้อยกว่าขั้นต่ำ {MIN_TABLES} โต๊ะ — กรุณาตั้งค่าให้ถูกต้องก่อนเลือกเมนูหรือกดปุ่มด้านขวาเพื่อใช้ค่าขั้นต่ำ
            </div>
            <div className="flex items-center gap-3">
              <button onClick={setToMinimumTables} className="px-4 py-2 bg-green-600 text-white rounded">ตั้งเป็นขั้นต่ำ {MIN_TABLES} โต๊ะ</button>
              <button onClick={() => navigate("/DateSelection", { state: { bookingDate, timeSlot, tableCount: localTableCount }})} className="px-4 py-2 bg-gray-200 rounded">กลับไปแก้วันที่/จำนวนโต๊ะ</button>
            </div>
          </div>
        )}

        <div className="mb-4 flex flex-wrap gap-3">
          {[1800, 2000, 3500].map((price) => (
            <button
              key={price}
              onClick={() => handleSelectPrice(price)}
              className={`px-6 py-2 border-2 rounded-lg text-lg font-semibold transition ${
                selectedPrice === price
                  ? "bg-green-600 text-white border-green-700"
                  : "bg-white text-gray-800 border-gray-300 hover:bg-gray-100"
              }`}
            >
              {price.toLocaleString()} บาท
            </button>
          ))}
        </div>

        {selectedPrice && (
          <>
            <p className="text-gray-700 mb-4">
              แสดงรายการอาหารที่ราคา ≤ <span className="font-bold">{selectedPrice}</span> บาท
            </p>

            {errorMessage && <div className="text-red-600 mb-3">{errorMessage}</div>}
            {loading && <div className="text-gray-600 mb-3">กำลังโหลดเมนู...</div>}

            <div className="space-y-6">
              {orderedCategories.length === 0 && !loading && (
                <div className="text-gray-600">ไม่มีรายการอาหารในช่วงราคานี้</div>
              )}

              {orderedCategories.map((cat) => {
                const items = grouped[cat] || [];
                return (
                  <div key={cat}>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold">{CATEGORY_LABEL[cat] || cat}</h3>
                      <div className="text-sm text-gray-500">จำกัด: {categoryLimit[cat] ?? "ไม่จำกัด"}</div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                      {items.map((item) => {
                        const checked = selectedMenus.some((m) => String(m._id) === String(item._id));
                        const displayPrice = item.packagePrice ?? item.price ?? 0;
                        return (
                          <div
                            key={item._id}
                            onClick={() => handleSelectMenu(item)}
                            className={`bg-white rounded-lg shadow hover:shadow-md transition cursor-pointer border-4 ${checked ? "border-green-500" : "border-transparent"}`}
                          >
                            <div className="w-full h-32 bg-gray-100 overflow-hidden">
                              {item.image ? (
                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">No image</div>
                              )}
                            </div>

                            <div className="p-2 text-center">
                              <div className="font-medium">{item.name}</div>
                              <div className="text-sm text-gray-600">{item.description}</div>
                              <div className="text-sm text-gray-700 mt-2">ราคา: {displayPrice.toLocaleString()} ฿</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 p-4 border rounded bg-gray-50">
              <div className="flex justify-between">
                <div>จำนวนที่เลือก: <strong>{totalSelected}</strong></div>
                <div>เกณฑ์ปกติ: <strong>{BASE_ALLOWED}</strong> รายการ</div>
              </div>

              {extraCount > 0 ? (
                <div className="mt-2 text-sm text-orange-700">
                  หมายเหตุ: เกิน {BASE_ALLOWED} จำนวน {extraCount} รายการ → คิดเพิ่ม {EXTRA_FEE_PER_ITEM} บาท/รายการ
                  <div className="mt-1">ค่าบวกรวม: <strong>{extraFee.toLocaleString()} ฿</strong></div>
                </div>
              ) : (
                <div className="mt-2 text-sm text-gray-600">ไม่มีค่าบวกเพิ่ม</div>
              )}
            </div>
          </>
        )}

        {showLimitPopup && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white rounded-lg shadow-lg p-6 text-center w-96">
              <h2 className="text-lg font-semibold text-red-600 mb-4">เกินจำนวนเมนูที่กำหนด</h2>
              <p className="text-gray-700 mb-4">
                หากต้องการเพิ่มรายการอย่างที่ 9 รายการอาหารจะบวกเพิ่มอีก <b>{EXTRA_FEE_PER_ITEM} บาทต่อรายการ</b> (สูงสุด {MAX_ALLOWED} รายการ)
              </p>
              <button onClick={() => setShowLimitPopup(false)} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md">ตกลง</button>
            </div>
          </div>
        )}

        {showMaxPopup && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white rounded-lg shadow-lg p-6 text-center w-96">
              <h2 className="text-lg font-semibold text-red-600 mb-4">คุณเลือกรายการครบแล้ว</h2>
              <p className="text-gray-700 mb-4">สามารถเลือกได้สูงสุด {MAX_ALLOWED} รายการเท่านั้น</p>
              <button onClick={() => setShowMaxPopup(false)} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md">ตกลง</button>
            </div>
          </div>
        )}

        {/* ปุ่มตกลง (เฉพาะเมื่อมีรายการถูกเลือก) */}
        {selectedMenus.length > 0 && (
          <div className="flex justify-center mt-6">
            <button onClick={openConfirm} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">ตกลง</button>
          </div>
        )}

        {/* Modal ยืนยัน */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
            <div className="bg-white rounded-lg shadow-lg w-11/12 md:w-2/5 p-6">
              <h2 className="text-xl font-semibold mb-4">ยืนยันการเลือกเมนู</h2>

              <div className="text-sm text-gray-700 mb-3">
                แพ็กเกจ: <strong>{selectedPrice?.toLocaleString() ?? "-"} ฿</strong>
              </div>

              <div className="text-sm text-gray-700 mb-3">
                จำนวนที่เลือก: <strong>{totalSelected}</strong>
              </div>

              {extraCount > 0 && (
                <div className="text-sm text-orange-700 mb-3">
                  ค่าบวก: {extraCount} × {EXTRA_FEE_PER_ITEM} = <strong>{extraFee.toLocaleString()} ฿</strong>
                </div>
              )}

              <div className="text-lg font-semibold mb-4">
                ยอดรวมที่ต้องชำระ: <span className="text-blue-600">{totalAmount.toLocaleString()} ฿</span>
              </div>

              <div className="max-h-40 overflow-auto mb-4 border p-2">
                <div className="text-sm font-medium mb-2">รายการที่เลือก:</div>
                <ul className="list-disc pl-5 text-sm">
                  {selectedMenus.map((m) => (
                    <li key={m._id}>{m.name} ({CATEGORY_LABEL[m.category] || m.category})</li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-3 justify-end">
                <button onClick={() => setShowConfirmModal(false)} className="px-4 py-2 border rounded">ยกเลิก</button>
                <button onClick={confirmAndProceed} className="px-4 py-2 bg-green-600 text-white rounded">ยืนยันและต่อไป</button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-4 justify-center">
          <button onClick={() => navigate("/date", { state: { bookingDate, timeSlot, tableCount: localTableCount } })} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition">ย้อนกลับ</button>
        </div>
      </div>
    </Layout>
  );
};

export default MenuSelection;
