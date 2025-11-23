import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Layout from "../Template/Layout";

function Row({ label, children }) {
  return (
    <div className="flex items-center gap-3">
      <div className="shrink-0 w-48 text-gray-700">{label} :</div>
      <div className="flex-1 bg-gray-200 rounded-full h-9 px-4 flex items-center text-gray-800">
        <span className="truncate w-full">{children}</span>
      </div>
    </div>
  );
}

const TIME_SLOT_LABELS = {
  "06:00-09:00": "6.00 - 9.00 น. (เลี้ยงเช้า)",
  "10:00-13:00": "10.00 - 13.00 น. (เลี้ยงเพล)",
  "15:00-19:00": "15.00 - 19.00 น. (เลี้ยงเย็น)",
};

export default function Summary() {
  const navigate = useNavigate();
  const { state } = useLocation() || {};

  const {
    bookingDate,
    timeSlot = "",
    selectedMenus = [],
    locationLink = null,
    tableCount = 0,
    customerName = "",
    customerPhone = "",
  } = state || {};

  // POPUP states
  const [showConfirmCancel, setShowConfirmCancel] = useState(false);
  const [showCancelSuccess, setShowCancelSuccess] = useState(false);

  // ฟอร์แมตวันที่เป็นไทย
  const formattedDate = useMemo(() => {
    if (!bookingDate) return "ยังไม่ได้ระบุ";
    const d = new Date(bookingDate);
    if (isNaN(d)) return String(bookingDate);
    return d.toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" });
  }, [bookingDate]);

  // ชื่อช่วงเวลา (ไทย)
  const timeSlotLabel = useMemo(() => {
    if (!timeSlot) return "ยังไม่ได้ระบุ";
    return TIME_SLOT_LABELS[timeSlot] || String(timeSlot);
  }, [timeSlot]);

  // ค่าเดินทางตามเงื่อนไข
  const travelCost = useMemo(() => {
    if (tableCount >= 1 && tableCount <= 10) return 2000;
    if (tableCount >= 11 && tableCount <= 20) return 1500;
    return 0;
  }, [tableCount]);

  const onCancelClick = () => setShowConfirmCancel(true);
  const confirmCancelYes = () => {
    setShowConfirmCancel(false);
    setShowCancelSuccess(true);
  };
  const confirmCancelNo = () => setShowConfirmCancel(false);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-6">
        <h1 className="text-center text-2xl md:text-3xl font-bold text-gray-900">สรุปการจองงาน</h1>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* ซ้าย: สถานที่จัดงาน */}
          <div className="border rounded-xl shadow-sm p-4">
            <div className="inline-block px-4 py-1 bg-gray-900 text-white rounded-full text-sm font-semibold">
              สถานที่จัดงาน
            </div>

            <div className="mt-4">
              {!locationLink ? (
                <div className="w-full h-56 border-2 border-dashed rounded-lg flex items-center justify-center text-gray-600">
                  ยังไม่ได้ระบุ
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="w-full h-56 border rounded-lg overflow-hidden">
                    <iframe
                      title="map"
                      src={
                        locationLink.replace(
                          "https://www.google.com/maps?q=",
                          "https://maps.google.com/maps?q="
                        ) + "&output=embed"
                      }
                      className="w-full h-full"
                      loading="lazy"
                    />
                  </div>
                  <a
                    href={locationLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm"
                  >
                    เปิดดูบน Google Maps
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* ขวา: รายละเอียดการจองงาน */}
          <div className="border rounded-xl shadow-sm p-4">
            <div className="inline-block px-4 py-1 bg-gray-900 text-white rounded-full text-sm font-semibold">
              รายละเอียดการจองงาน
            </div>

            <div className="mt-4 space-y-3">
              <Row label="ชื่อ">{customerName || "ยังไม่ได้ระบุ"}</Row>
              <Row label="หมายเลขโทรศัพท์">{customerPhone || "ยังไม่ได้ระบุ"}</Row>
              <Row label="วัน เดือน ปี ที่จัดงาน">{formattedDate}</Row>

              {/* ✅ แสดงเวลาทานเลี้ยงในช่อง (อ่านอย่างเดียว) */}
              <Row label="เวลาทานเลี้ยง">
                <input
                  value={timeSlotLabel}
                  readOnly
                  className="bg-transparent outline-none w-full"
                />
              </Row>

              <Row label="จำนวนโต๊ะ">{tableCount ? `${tableCount} โต๊ะ` : "ยังไม่ได้ระบุ"}</Row>
              <Row label="ค่าเดินทาง">
                {travelCost ? `${travelCost.toLocaleString()} บาท` : "ยังไม่ได้ระบุ"}
              </Row>
              {Array.isArray(selectedMenus) && (
                <Row label="จำนวนเมนูที่เลือก">{selectedMenus.length} รายการ</Row>
              )}
            </div>
          </div>
        </div>

        {/* ปุ่มล่าง */}
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <button
            onClick={onCancelClick}
            className="px-6 py-2 rounded-full bg-red-600 text-white hover:bg-red-700"
          >
            ยกเลิก
          </button>
          <button
            onClick={() =>
              navigate("/History", {
                state: {
                  bookingDate,
                  timeSlot,    // ✅ ส่งต่อไป History
                  selectedMenus,
                  locationLink,
                  tableCount,
                  travelCost,
                  customerName,
                  customerPhone,
                },
              })
            }
            className="px-6 py-2 rounded-full bg-blue-600 text-white hover:bg-blue-700"
          >
            ตกลง
          </button>
        </div>
      </div>

      {/* Popup ยืนยันการยกเลิก */}
      {showConfirmCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-80 text-center">
            <p className="text-lg font-medium text-gray-800 mb-6">
              ต้องการยกเลิกการจองงานใช่มั้ย?
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={confirmCancelYes}
                className="px-4 py-2 rounded-full bg-red-600 text-white hover:bg-red-700"
              >
                ใช่
              </button>
              <button
                onClick={confirmCancelNo}
                className="px-4 py-2 rounded-full bg-gray-300 text-gray-900 hover:bg-gray-400"
              >
                ไม่ใช่
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Popup ยกเลิกสำเร็จ */}
      {showCancelSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-80 text-center">
            <p className="text-lg font-medium text-gray-800 mb-6">
              ยกเลิกการจองเรียบร้อย
            </p>
            <button
              onClick={() => navigate("/")}   // ✅ กลับหน้าแรก
              className="px-6 py-2 rounded-full bg-green-600 text-white hover:bg-green-700"
            >
              ตกลง
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}  