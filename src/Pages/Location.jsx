import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Layout from "../Template/Layout";

const Location = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedMenus, bookingDate, timeSlot, tableCount } = location.state || {}; // ✅ ดึงค่าที่ส่งมาจาก MenuSelection

  const [placeName, setPlaceName] = useState("");
  const [map, setMap] = useState(null);
  const [marker, setMarker] = useState(null);
  const [mapLink, setMapLink] = useState("");

  // ✅ โหลด Google Maps API
  useEffect(() => {
    const initMap = () => {
      const defaultCenter = { lat: 13.736717, lng: 100.523186 };
      const mapObj = new window.google.maps.Map(document.getElementById("map"), {
        center: defaultCenter,
        zoom: 13,
      });
      setMap(mapObj);

      mapObj.addListener("click", (e) => {
        placeMarker(e.latLng, mapObj);
      });
    };

    if (window.google && window.google.maps) {
      initMap();
    } else {
      const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
      if (!existingScript) {
        const script = document.createElement("script");
        script.src = `https://maps.googleapis.com/maps/api/js?key=${
          import.meta.env.VITE_GOOGLE_MAPS_API_KEY
        }&libraries=places`;
        script.async = true;
        script.defer = true;
        script.onload = initMap;
        document.body.appendChild(script);
      } else {
        existingScript.addEventListener("load", initMap);
      }
    }
  }, []);

  // ✅ ฟังก์ชันค้นหาสถานที่
  const handleSearch = () => {
    if (!placeName.trim() || !map) return;

    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address: placeName }, (results, status) => {
      if (status === "OK" && results[0]) {
        map.setCenter(results[0].geometry.location);
        placeMarker(results[0].geometry.location, map);
      } else {
        alert("ไม่พบสถานที่ กรุณาลองอีกครั้ง");
      }
    });
  };

  // ✅ ปักหมุด
  const placeMarker = (location, mapObj) => {
    if (marker) marker.setMap(null);

    const newMarker = new window.google.maps.Marker({
      position: location,
      map: mapObj,
    });

    setMarker(newMarker);
    setMapLink(`https://www.google.com/maps?q=${location.lat()},${location.lng()}`);
  };

  // ✅ ปุ่มยืนยัน
  const handleConfirm = () => {
    if (!mapLink) {
      alert("กรุณาปักหมุดสถานที่ก่อนยืนยัน");
      return;
    }

    navigate("/Summary", {
      state: { bookingDate, timeSlot, tableCount, selectedMenus, locationLink: mapLink }, // ✅ ส่งครบ
    });
  };

  // ✅ ปุ่มข้าม (ไม่ต้องปักหมุดก็ไปได้)
  const handleSkip = () => {
    navigate("/Summary", {
      state: { bookingDate, timeSlot, tableCount, selectedMenus, locationLink: null }, // ✅ ส่งครบ
    });
  };

  return (
    <Layout>
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4 text-green-900">
          เลือกสถานที่ที่ต้องการจัดงาน
        </h1>
        <p className="text-gray-700 mb-6">
          คุณสามารถปักหมุดสถานที่จริง หรือข้ามขั้นตอนนี้ไปหน้าสรุปการจองงานได้เลย
        </p>

        {/* 🔍 ช่องค้นหา */}
        <div className="flex justify-center mb-6">
          <input
            type="text"
            placeholder="พิมพ์ชื่อสถานที่ เช่น หอประชุมโรงเรียน..."
            value={placeName}
            onChange={(e) => setPlaceName(e.target.value)}
            className="border border-gray-300 rounded-full px-4 py-2 w-80 focus:ring-2 focus:ring-green-500 outline-none"
          />
          <button
            onClick={handleSearch}
            disabled={!placeName.trim()}
            className={`ml-2 px-5 py-2 rounded-full text-white ${
              placeName.trim()
                ? "bg-green-600 hover:bg-green-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            ค้นหา
          </button>
        </div>

        {/* 🗺️ แผนที่ */}
        <div
          id="map"
          className="w-full max-w-2xl h-96 mx-auto border-2 border-gray-300 rounded-xl shadow"
        ></div>

        {/* ปุ่มควบคุม */}
        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={handleConfirm}
            className="px-6 py-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition"
          >
            ยืนยัน
          </button>

          <button
            onClick={handleSkip}
            className="px-6 py-2 bg-gray-600 text-white rounded-full hover:bg-gray-700 transition"
          >
            ข้าม
          </button>

          <button
            onClick={() =>
              navigate("/MenuSelection", {
                state: { bookingDate, timeSlot, tableCount, selectedMenus }, // ✅ ส่งกลับครบ
              })
            }
            className="px-6 py-2 bg-gray-500 text-white rounded-full hover:bg-gray-600 transition"
          >
            ย้อนกลับ
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default Location;