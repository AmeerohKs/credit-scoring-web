import { useEffect, useState } from "react";
import { FileCheck2, PieChart, Activity } from "lucide-react";
import { checkApiHealth, evaluateCreditApplication } from "./services/api";
import CreditForm from "./components/CreditForm";
import EvaluationResult from "./components/EvaluationResult";
import PortfolioDashboard from "./components/PortfolioDashboard";

export default function App() {
  const [activePage, setActivePage] = useState("evaluate");
  const [apiStatus, setApiStatus] = useState({ online: false, threshold: null });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [evalResult, setEvalResult] = useState(null);
  const [lastInput, setLastInput] = useState(null);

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
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 text-xs text-slate-300 space-y-1.5">
          <div className="flex items-center gap-2">
            <Activity className={`w-3.5 h-3.5 ${apiStatus.online ? "text-teal-400" : "text-red-400"}`} />
            <span>สถานะ API: {apiStatus.online ? "เชื่อมต่อปกติ" : "ขาดการเชื่อมต่อ"}</span>
          </div>
          {apiStatus.threshold && (
            <div className="text-slate-400">เกณฑ์เฝ้าระวัง: &ge; {apiStatus.threshold}%</div>
          )}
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
        ) : (
          <PortfolioDashboard />
        )}
      </main>
    </div>
  );
}