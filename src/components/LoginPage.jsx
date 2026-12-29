import { useState } from "react";
import { Lock, User, Eye, EyeOff, LogIn, ShieldCheck, AlertCircle } from "lucide-react";

const DEMO_USERS = [
  { username: "officer", password: "123456", name: "เจ้าหน้าที่สินเชื่อ (สาขาหลัก)", role: "Credit Officer" },
  { username: "admin", password: "admin123", name: "ผู้ดูแลระบบ", role: "Administrator" },
];

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setError("กรุณากรอกชื่อผู้ใช้และรหัสผ่านให้ครบถ้วน");
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const matched = DEMO_USERS.find(
        (u) => u.username === trimmedUser && u.password === password
      );

      if (!matched) {
        setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
        setIsSubmitting(false);
        return;
      }

      const userSession = {
        username: matched.username,
        name: matched.name,
        role: matched.role,
      };

      onLoginSuccess(userSession, rememberMe);
      setIsSubmitting(false);
    }, 250);
  };

  const handleFillDemo = () => {
    setUsername("officer");
    setPassword("123456");
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#F4F7F9] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* ส่วนหัว */}
        <div className="bg-gradient-to-r from-[#0B2545] to-[#134E4A] text-white p-6 border-b-4 border-teal-400">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-teal-300 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            Islamic Finance System
          </div>
          <h1 className="text-xl font-bold mt-2 leading-snug">
            เข้าสู่ระบบประเมินความเสี่ยงสินเชื่อ
          </h1>
          <p className="text-xs text-teal-100 mt-1">
            ระบบสนับสนุนการตัดสินใจสำหรับเจ้าหน้าที่สหกรณ์อิสลาม
          </p>
        </div>

        {/* ฟอร์มเข้าสู่ระบบ */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-3 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-1">
              ชื่อผู้ใช้ / รหัสเจ้าหน้าที่
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="เช่น officer"
                className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
              รหัสผ่าน
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่าน"
                className="w-full rounded-md border border-slate-300 pl-9 pr-10 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-teal-600 rounded"
              />
              จดจำการเข้าสู่ระบบ
            </label>
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-teal-700 hover:text-teal-800 font-medium underline underline-offset-2"
            >
              ใช้บัญชีทดลอง
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold py-2.5 px-4 rounded-md shadow-xs transition disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            {isSubmitting ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
          </button>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 text-center">
            บัญชีทดลอง: <span className="font-mono text-slate-700">officer / 123456</span> หรือ{" "}
            <span className="font-mono text-slate-700">admin / admin123</span>
          </div>
        </form>
      </div>
    </div>
  );
}
