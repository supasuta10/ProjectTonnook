import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

// ถ้า backend รันที่ port 4000 (http://localhost:4000)
const BACKEND_URL = "http://localhost:3000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // พอร์ต dev ของคุณ (ไม่ต้องเปลี่ยนถ้าตั้งไว้แล้ว)
    proxy: {
      // ทุก request ที่ขึ้นต้นด้วย /api จะถูกย้ายไปที่ BACKEND_URL
      "/api": {
        target: BACKEND_URL,
        changeOrigin: true,
        secure: false,
        // ไม่จำเป็นต้อง rewrite ถ้า backend route เป็น /api/...
        // ถ้า backend path ต่าง ให้แก้เป็น: rewrite: (path) => path.replace(/^\/api/, "")
        // rewrite: (path) => path.replace(/^\/api/, "")
      },
    },
  },
});
