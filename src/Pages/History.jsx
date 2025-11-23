import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../Template/Layout";

const History = () => {
  const navigate = useNavigate();
  const [bookingHistory, setBookingHistory] = useState([]);

  useEffect(() => {
    // ดึงข้อมูลจาก localStorage เมื่อโหลดหน้า History
    const savedBookings =
      JSON.parse(localStorage.getItem("bookingHistory")) || [];
    setBookingHistory(savedBookings);
  }, []);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-6">
        <h1 className="text-center text-2xl md:text-3xl font-bold text-gray-900 mb-6">
          ประวัติการจองงาน
        </h1>

        {bookingHistory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-400 text-center text-sm md:text-base">
              <thead className="bg-gray-200">
                <tr>
                  <th className="border border-gray-400 px-4 py-2">วันที่ เดือน ปี</th>
                  <th className="border border-gray-400 px-4 py-2">สถานที่</th>
                  <th className="border border-gray-400 px-4 py-2">จำนวนโต๊ะ</th>
                  <th className="border border-gray-400 px-4 py-2">ราคาต่อโต๊ะ</th>
                  <th className="border border-gray-400 px-4 py-2">รายการอาหาร</th>
                </tr>
              </thead>
              <tbody>
                {bookingHistory.map((booking, index) => (
                  <tr key={index} className="hover:bg-gray-100">
                    <td className="border border-gray-400 px-4 py-2">
                      {booking.date}
                    </td>
                    <td className="border border-gray-400 px-4 py-2">
                      {booking.location || "ยังไม่ได้ระบุ"}
                    </td>
                    <td className="border border-gray-400 px-4 py-2">
                      {booking.tableCount || "-"}
                    </td>
                    <td className="border border-gray-400 px-4 py-2">
                      {booking.pricePerTable
                        ? `${booking.pricePerTable.toLocaleString()}`
                        : "-"}
                    </td>
                    <td className="border border-gray-400 px-4 py-2">
                      {booking.menu?.length > 0 ? (
                        <ul className="list-disc list-inside text-left">
                          {booking.menu.map((item, i) => (
                            <li key={i}>
                              {item.name} - {item.menuPrice} บาท
                            </li>
                          ))}
                        </ul>
                      ) : (
                        "ยังไม่ได้ระบุ"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center">ไม่มีประวัติการจอง</p>
        )}

        {/* ปุ่มควบคุม */}
        <div className="mt-6 flex justify-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2 rounded-full bg-blue-600 text-white hover:bg-blue-700"
          >
            กลับหน้าหลัก
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default History;