import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Layout from '../Template/Layout';
import { Search } from 'lucide-react';

const FoodMenu = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { bookingDate } = location.state || { bookingDate: "" };

  const [searchPrice, setSearchPrice] = useState('');
  const [showPopup, setShowPopup] = useState(false);

  // ราคาที่มีในระบบ
  const validPrices = [1800, 2000];

  // ฟังก์ชันเมื่อคลิกค้นหา
  const handleSearch = () => {
    if (searchPrice.trim() === "") return; // ป้องกันกรณีไม่กรอก

    const priceNumber = Number(searchPrice);
    if (validPrices.includes(priceNumber)) {
      navigate('/SearchMenu', { state: { bookingDate, price: priceNumber } });
    } else {
      setShowPopup(true); // แสดง popup เมื่อไม่พบราคา
    }
  };

  return (
    <Layout>
      <h1 className="text-5xl font-bold mb-6 text-green-900">รายการอาหาร</h1>
      <hr />

      <h2 className="text-xl mt-4">
        📅 วันที่จอง: {bookingDate ? bookingDate : "ยังไม่ได้เลือกวันที่"}
      </h2>

      {/* ช่องค้นหาราคา */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <label className="text-lg font-medium flex items-center gap-2">
          เลือกราคาสำหรับดูรายการอาหาร :
          <div className="relative flex items-center">
            <input
              type="number"
              placeholder="ใส่ราคาที่ต้องการค้นหา..."
              value={searchPrice}
              onChange={(e) => setSearchPrice(e.target.value)}
              className="border border-gray-300 rounded-full px-4 py-1 pl-8 focus:ring-2 focus:ring-green-500 outline-none"
            />
            <Search className="absolute left-2 top-1.5 text-gray-500 w-4 h-4" />

            <button
              onClick={handleSearch}
              disabled={!searchPrice.trim()}
              className={`ml-2 px-4 py-1 rounded-full text-white ${
                searchPrice.trim()
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              ค้นหา
            </button>
          </div>
        </label>
      </div>

      {/* Popup แจ้งเตือนเมื่อไม่พบราคา */}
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

      {/* ส่วนเมนูแนะนำ (ตัวอย่างเดิม) */}
      <h2 className="text-green-800 text-xl font-bold mb-3">เมนูแนะนำ</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow hover:shadow-md transition overflow-hidden">
          <img src="/images/menu1.jpg" alt="กุ้งแช่น้ำปลา" className="w-full h-32 object-cover" />
          <p className="text-center py-2 font-medium">กุ้งแช่น้ำปลา</p>
        </div>
        <div className="bg-white rounded-lg shadow hover:shadow-md transition overflow-hidden">
          <img src="/images/menu2.jpg" alt="ปลากระพงนึ่งมะนาว" className="w-full h-32 object-cover" />
          <p className="text-center py-2 font-medium">ปลากระพงนึ่งมะนาว</p>
        </div>
      </div>
    </Layout>
  );
};

export default FoodMenu;