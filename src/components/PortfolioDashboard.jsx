import { useEffect, useState } from "react";
import { fetchPortfolioSummary } from "../services/api";

export default function PortfolioDashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPortfolioSummary()
      .then((data) => setSummary(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">กำลังโหลดข้อมูลสถิติพอร์ตสินเชื่อ...</div>;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 text-sm">
        {error} (กรุณาตรวจสอบว่าเซิร์ฟเวอร์ Backend API เปิดทำงานอยู่)
      </div>
    );
  }

  if (!summary || !summary.total_accounts) {
    return <div className="p-8 text-center text-sm text-slate-500">ไม่พบข้อมูลในระบบ</div>;
  }

  const occEntries = Object.entries(summary.npf_by_occupation || {});
  const maxNpfCount = Math.max(...occEntries.map(([, val]) => val), 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <div className="text-sm text-slate-500">จำนวนบัญชีสินเชื่อในฐานข้อมูล</div>
          <div className="text-2xl font-bold text-[#0B2545] mt-1">
            {summary.total_accounts.toLocaleString("th-TH")} ราย
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <div className="text-sm text-slate-500">อัตราส่วนหนี้ที่ไม่ก่อให้เกิดรายได้ (NPF)</div>
          <div className="text-2xl font-bold text-red-600 mt-1">{summary.npf_rate_percent}%</div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <div className="text-sm text-slate-500">มูลค่าสินเชื่อรวมทั้งพอร์ต</div>
          <div className="text-2xl font-bold text-teal-700 mt-1">
            {summary.total_financing_amount.toLocaleString("th-TH")} บาท
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs">
        <h3 className="text-base font-semibold text-[#0B2545] border-b border-slate-100 pb-3 mb-4">
          จำนวนบัญชีหนี้เสียจำแนกตามกลุ่มอาชีพ
        </h3>
        <div className="space-y-4">
          {occEntries.map(([occ, count]) => {
            const widthPct = (count / maxNpfCount) * 100;
            return (
              <div key={occ} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-slate-700">{occ}</span>
                  <span className="font-semibold text-[#0B2545]">{count.toLocaleString("th-TH")} ราย</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0B2545] rounded-full transition-all duration-300"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}