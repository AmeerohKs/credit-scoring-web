import { useEffect, useState } from "react";
import { FileCheck2, PieChart, Activity, LogOut, UserCircle2, Settings } from "lucide-react";
import { checkApiHealth, evaluateCreditApplication } from "./services/api";
import CreditForm from "./components/CreditForm";
import EvaluationResult from "./components/EvaluationResult";
import PortfolioDashboard from "./components/PortfolioDashboard";
import LoginPage from "./components/LoginPage";
import RulesSettings from "./components/RulesSettings";

const AUTH_STORAGE_KEY = "credit_scoring_user";

function getStoredUser() {
  try {
    const raw =
      localStorage.getItem(AUTH_STORAGE_KEY) ||
      sessionStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const [activePage, setActivePage] = useState("evaluate");
  const [apiStatus, setApiStatus] = useState({ online: false, threshold: null });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [evalResult, setEvalResult] = useState(null);
  const [lastInput, setLastInput] = useState(null);

  const handleLoginSuccess = (userSession, rememberMe) => {
    const serialized = JSON.stringify(userSession);
    if (rememberMe) {
      localStorage.setItem(AUTH_STORAGE_KEY, serialized);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      sessionStorage.setItem(AUTH_STORAGE_KEY, serialized);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
    setCurrentUser(userSession);
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    setCurrentUser(null);
    setEvalResult(null);
    setLastInput(null);
    setErrorMsg("");
    setActivePage("evaluate");
  };

  useEffect(() => {
    checkApiHealth()
      .then((data) => {
        setApiStatus({
          online: true,
          threshold: (data.optimal_threshold * 100).toFixed(2),
        });
      })
      .catch(() => {
        setApiStatus({ online: false, threshold: null });
      });
  }, []);

  const handleEvaluate = async (payload, rawFormData) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const response = await evaluateCreditApplication(payload);
      setEvalResult(response);
      setLastInput(rawFormData);
    } catch (err) {
      setErrorMsg(err.message);
      setEvalResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F4F7F9]">
      {/* แถบเมนูด้านข้าง (Sidebar) */}
      <aside className="w-full md:w-64 bg-[#0B2545] text-white flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-white/10">
            <div className="text-xs uppercase tracking-wider text-teal-300 font-semibold">
              Islamic Finance System
            </div>
            <h1 className="text-lg font-bold mt-1 leading-snug">
              ระบบประเมินความเสี่ยงสินเชื่อสหกรณ์อิสลาม
            </h1>
          </div>

          <nav className="p-4 space-y-1.5">
            <button
              type="button"
              onClick={() => setActivePage("evaluate")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition ${
                activePage === "evaluate"
                  ? "bg-teal-600 text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <FileCheck2 className="w-4 h-4" />
              ประเมินสินเชื่อรายบุคคล
            </button>

            <button
              type="button"
              onClick={() => setActivePage("dashboard")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition ${
                activePage === "dashboard"
                  ? "bg-teal-600 text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <PieChart className="w-4 h-4" />
              ภาพรวมพอร์ตสินเชื่อ
            </button>

            <button
              type="button"
              onClick={() => setActivePage("rules")}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition ${
                activePage === "rules"
                  ? "bg-teal-600 text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Settings className="w-4 h-4" />
              ตั้งค่าระเบียบสหกรณ์
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 text-xs text-slate-300 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Activity className={`w-3.5 h-3.5 ${apiStatus.online ? "text-teal-400" : "text-red-400"}`} />
              <span>สถานะ API: {apiStatus.online ? "เชื่อมต่อปกติ" : "ขาดการเชื่อมต่อ"}</span>
            </div>
            {apiStatus.threshold && (
              <div className="text-slate-400">เกณฑ์เฝ้าระวัง: &ge; {apiStatus.threshold}%</div>
            )}
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <UserCircle2 className="w-4 h-4 text-teal-300 shrink-0" />
              <div className="truncate">
                <div className="font-medium text-white truncate">{currentUser.name}</div>
                <div className="text-[11px] text-slate-400 truncate">{currentUser.role}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="ออกจากระบบ"
              className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* พื้นที่ทำงานหลัก (Main Content) */}
      <main className="flex-1 p-6 md:p-8 max-w-6xl mx-auto w-full">
        <header className="bg-gradient-to-r from-[#0B2545] to-[#134E4A] text-white rounded-lg p-6 mb-6 border-l-4 border-teal-400 shadow-xs">
          <h2 className="text-xl font-bold">
            ระบบสนับสนุนการตัดสินใจและประเมินความเสี่ยงสินเชื่อ (Islamic Credit Scoring)
          </h2>
          <p className="text-sm text-teal-100 mt-1">
            คัดกรองคุณสมบัติตามระเบียบสหกรณ์และวิเคราะห์ความเสี่ยงด้วยแบบจำลองทางสถิติ
          </p>
        </header>

        {errorMsg && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 text-sm">
            <strong>ข้อผิดพลาด:</strong> {errorMsg}
          </div>
        )}

        {activePage === "evaluate" ? (
          <>
            <CreditForm onSubmit={handleEvaluate} isLoading={isLoading} />
            <EvaluationResult result={evalResult} applicantInput={lastInput} />
          </>
        ) : activePage === "dashboard" ? (
          <PortfolioDashboard />
        ) : (
          <RulesSettings coopId="default" />
        )}
      </main>
    </div>
  );
}