import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import Layout from "../Template/Layout";

const bookedDates = ["2025-02-28", "2025-03-05", "2025-03-10"];
const DAILY_LIMIT = 2;
const MIN_TABLES = 5;

const TIME_SLOTS = [
  { value: "06:00-09:00", label: "6.00 - 9.00 น. (เลี้ยงเช้า)" },
  { value: "10:00-13:00", label: "10.00 - 13.00 น. (เลี้ยงเพล)" },
  { value: "15:00-19:00", label: "15.00 - 19.00 น. (เลี้ยงเย็น)" },
];

const formatDateLocal = (date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const DateSelection = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("");
  const [tableCount, setTableCount] = useState("");
  const [showDatePopup, setShowDatePopup] = useState(false);
  const [showMinTablePopup, setShowMinTablePopup] = useState(false);

  const bookedCountMap = useMemo(() => {
    return bookedDates.reduce((acc, d) => {
      acc[d] = (acc[d] || 0) + 1;
      return acc;
    }, {});
  }, []);

  const getBookedCount = (dateStr) => bookedCountMap[dateStr] || 0;

  const handleBooking = () => {
    if (!selectedDate) {
      setShowDatePopup(true);
      return;
    }
    if (!selectedTimeSlot) {
      alert("กรุณาเลือกช่วงเวลาทานอาหาร");
      return;
    }
    // ตรวจจำนวนโต๊ะเมื่อกดจอง — ถ้าน้อยกว่า MIN_TABLES ให้แจ้ง popup แล้วหยุด
    if (!tableCount || Number(tableCount) < MIN_TABLES) {
      setShowMinTablePopup(true);
      return;
    }

    const formattedDate = formatDateLocal(selectedDate);
    if (getBookedCount(formattedDate) >= DAILY_LIMIT) {
      alert("วันดังกล่าวเต็มโควต้าแล้ว (รับได้ 2 งานต่อวัน) กรุณาเลือกวันอื่น");
      return;
    }

    navigate("/MenuSelection", {
      state: {
        bookingDate: formattedDate,
        timeSlot: selectedTimeSlot,
        tableCount: Number(tableCount),
      },
    });
  };

  const tileClassName = ({ date, view }) => {
    if (view === "month") {
      const formattedDate = formatDateLocal(date);
      const count = getBookedCount(formattedDate);
      if (count >= DAILY_LIMIT) return "fully-booked";
      if (count > 0) return "partially-booked";
    }
    return "";
  };

  // อนุญาตให้พิมพ์ค่าได้ทุกค่า (แต่จะตรวจตอนกดจอง) — ป้องกันค่าลบ/ไม่ใช่ตัวเลข
  const onChangeTables = (e) => {
    const val = e.target.value;
    if (val === "") {
      setTableCount("");
      return;
    }
    // ถ้าพิมพ์ตัวอักษรที่ไม่ใช่ตัวเลข ให้ไม่อัพเดต
    const num = Number(val);
    if (Number.isNaN(num)) return;
    // เก็บเป็นจำนวนเต็ม (ไม่อนุญาตทศนิยม)
    setTableCount(String(Math.max(0, Math.trunc(num))));
  };

  return (
    <Layout>
      <div className="flex flex-col items-center py-8 px-4 bg-white rounded-lg">
        <h1 className="text-2xl font-bold text-green-900 bg-green-100 px-6 py-2 rounded-full mb-6">
          ตารางงานของร้านชัยเจริญโภชนา(เอ๋)นครปฐม
        </h1>

        <p className="text-gray-700 mb-8 text-center max-w-xl">
          หากคุณต้องการจองงาน สามารถกรอกรายละเอียดของงาน ดังนี้
        </p>

        <div className="flex flex-col lg:flex-row gap-10 items-start justify-center">
          {/* ปฏิทิน */}
          <div className="p-4 rounded-lg shadow border border-gray-200">
            <Calendar
              onChange={(date) => setSelectedDate(date)}
              value={selectedDate}
              tileClassName={tileClassName}
              minDate={new Date()}
            />
            <div className="text-sm text-gray-600 mt-3 space-y-1">
              <div className="flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-sm bg-red-500" />
                <span>เต็มโควต้าแล้ว (2 งาน)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-sm bg-yellow-400" />
                <span>มีการจองแล้วบางส่วน</span>
              </div>
            </div>
          </div>

          {/* ฟอร์มข้อมูล */}
          <div className="flex flex-col space-y-4 w-72">
            <div>
              <label className="block text-green-900 font-semibold mb-1">
                วัน เดือน ปี ที่ต้องการจอง
              </label>
              <input
                type="date"
                value={selectedDate ? formatDateLocal(selectedDate) : ""}
                onChange={(e) => setSelectedDate(new Date(e.target.value))}
                className="w-full p-2 rounded-full border border-green-500 focus:outline-none text-center"
                min={formatDateLocal(new Date())}
              />
            </div>

            <div>
              <label className="block text-green-900 font-semibold mb-1">
                เวลาทานอาหาร
              </label>
              <select
                value={selectedTimeSlot}
                onChange={(e) => setSelectedTimeSlot(e.target.value)}
                className="w-full p-2 rounded-full border border-green-500 focus:outline-none text-center bg-white"
              >
                <option value="">-- เลือกช่วงเวลา --</option>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot.value} value={slot.value}>
                    {slot.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-green-900 font-semibold mb-1">
                จำนวนโต๊ะที่ต้องการ
              </label>
              <input
                type="number"
                // ปรับให้สามารถพิมพ์ค่าต่ำกว่า MIN_TABLES แต่จะถูกตรวจตอนกดจอง
                placeholder={`ขั้นต่ำ ${MIN_TABLES} โต๊ะ`}
                value={tableCount}
                onChange={onChangeTables}
                className="w-full p-2 rounded-full border border-green-500 focus:outline-none text-center"
              />
            </div>

            <button
              onClick={handleBooking}
              className="bg-red-600 text-white rounded-full py-2 text-lg font-semibold mt-4 hover:bg-red-700 transition-all"
            >
              จอง
            </button>
          </div>
        </div>
      </div>

      {/* Popup: ยังไม่ได้เลือกวัน */}
      {showDatePopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-80 text-center">
            <p className="text-lg font-medium text-gray-800 mb-4">
              กรุณาเลือกวันที่ที่ต้องการจอง
            </p>
            <button
              onClick={() => setShowDatePopup(false)}
              className="bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700"
            >
              ตกลง
            </button>
          </div>
        </div>
      )}

      {/* Popup: จำนวนน้อยกว่า MIN_TABLES (แสดงเมื่อกดจอง) */}
      {showMinTablePopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-80 text-center">
            <p className="text-lg font-medium text-gray-800 mb-4">
              ไม่สามารถระบุจำนวนโต๊ะได้น้อยกว่า {MIN_TABLES} โต๊ะ
            </p>
            <p className="text-sm text-gray-600 mb-4">
              หมายเหตุ: ราคายังไม่รวมค่าเดินทาง
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setShowMinTablePopup(false)}
                className="bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700"
              >
                ตกลง
              </button>
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          .fully-booked {
            background: #ef4444 !important;
            color: white !important;
            border-radius: 50%;
          }
          .partially-booked {
            background: #f59e0b !important;
            color: white !important;
            border-radius: 50%;
          }
          .react-calendar {
            border-radius: 12px;
            overflow: hidden;
            border: none;
          }
          .react-calendar__tile--active {
            background: #16a34a !important;
            color: white !important;
          }
        `}
      </style>
    </Layout>
  );
};

export default DateSelection;