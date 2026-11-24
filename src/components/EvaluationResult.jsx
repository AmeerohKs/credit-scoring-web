import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileText,
  Download,
  BarChart2,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function EvaluationResult({ result, applicantInput }) {
  const [activeTab, setActiveTab] = useState("summary");
  const [showRawShap, setShowRawShap] = useState(false);
  const [officerDecision, setOfficerDecision] = useState("สอดคล้องตามระบบประเมิน");
  const [officerNotes, setOfficerNotes] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  if (!result) return null;

  // กรณีไม่ผ่านกฎเหล็ก 4 ข้อ (REJECTED_RULE)
  if (result.status === "REJECTED_RULE") {
    return (
      <div className="mt-6 bg-red-50 border border-red-200 border-l-4 border-l-red-600 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <XCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-lg font-semibold text-red-900">
              ไม่ผ่านเกณฑ์คุณสมบัติเบื้องต้นตามระเบียบสหกรณ์
            </h3>
            <p className="text-sm text-red-700 mt-1">
              ระบบยุติการส่งประเมินความเสี่ยงเนื่องจากไม่เข้าเงื่อนไขขั้นต่ำดังนี้:
            </p>
            <ul className="list-disc list-inside text-sm text-red-800 mt-3 space-y-1 font-medium">
              {result.reject_reasons.map((reason, idx) => (
                <li key={idx}>{reason}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // กรณีผ่านเกณฑ์เบื้องต้นและได้รับการประเมินจาก AI (EVALUATED)
  const { financial_metrics: m, ai_assessment: ai, shap_explanation: shap, flags } = result;
  const isHighRisk = ai.risk_level === "HIGH";

  // กำหนดสีแถบ Net DTI
  const dtiColorMap = {
    SAFE: { bar: "bg-teal-600", text: "text-teal-700" },
    WARNING: { bar: "bg-amber-500", text: "text-amber-700" },
    DANGER: { bar: "bg-red-600", text: "text-red-700" },
  };
  const dtiStyle = dtiColorMap[m.dti_status_level] || dtiColorMap.SAFE;

  // สร้างเนื้อหาเอกสารรายงาน (.txt)
  const reportContent = `====================================================================
เอกสารสรุปผลการประเมินความเสี่ยงสินเชื่อ (CREDIT ASSESSMENT REPORT)
ระบบสนับสนุนการตัดสินใจและประเมินความเสี่ยงสินเชื่อสหกรณ์อิสลาม
====================================================================
[1. ข้อมูลผู้ขอสินเชื่อ]
- อายุ: ${applicantInput.age} ปี | อาชีพ: ${applicantInput.occupation} | สมาชิกครอบครัว: ${applicantInput.family_members} คน
- รายได้รวม: ${Number(applicantInput.monthly_income).toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท/เดือน
- รายได้สุทธิหลังหักค่าใช้จ่าย: ${m.net_monthly_income.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท/เดือน
- วงเงินที่ขอ: ${Number(applicantInput.financing_amount).toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท (ระยะเวลา ${applicantInput.financing_tenure_months} งวด)
- ประเภทสินเชื่อ: ${applicantInput.financing_type} | หลักประกัน: ${applicantInput.guarantor_type} (เกรด ${m.guarantor_quality})
- ทุนเรือนหุ้นสะสม: ${Number(applicantInput.share_capital).toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท
- สัดส่วน LTV: ${m.ltv_percent}% | ภาระหนี้สุทธิ Net DTI: ${m.net_dti_percent}%

[2. ผลการวิเคราะห์จากระบบประเมินความเสี่ยง]
- เกณฑ์คุณสมบัติเบื้องต้น 4 ข้อ: ผ่านเกณฑ์ตามระเบียบ
- โอกาสเกิดหนี้เสีย (NPF Probability): ${ai.npf_probability_percent}%
- เกณฑ์มาตรฐานเฝ้าระวัง: ${ai.optimal_threshold_percent}%
- คำแนะนำจากระบบ: ${ai.recommendation}

[3. ความเห็นเพิ่มเติมของเจ้าหน้าที่สินเชื่อ]
- ผลการพิจารณา: ${officerDecision}
- บันทึกเพิ่มเติม: ${officerNotes.trim() ? officerNotes : "ไม่มีหมายเหตุเพิ่มเติม"}
====================================================================`;

  const handleDownloadReport = () => {
    const blob = new Blob([reportContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Credit_Report_${applicantInput.monthly_income}_${applicantInput.financing_amount}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-6 space-y-4">
      {/* แจ้งเตือนข้อสังเกตพิเศษ (Flags) */}
      {flags && flags.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 border-l-4 border-l-amber-500 rounded-md p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <div className="text-sm text-amber-900">
            <span className="font-semibold">ข้อสังเกตพิเศษประกอบการพิจารณา: </span>
            {flags.join(" | ")}
          </div>
        </div>
      )}

      {/* แถบเมนูแท็บ (Tabs Navigation) */}
      <div className="bg-slate-200/80 p-1.5 rounded-lg grid grid-cols-1 sm:grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("summary")}
          className={`py-2.5 px-4 rounded-md text-sm font-semibold transition ${
            activeTab === "summary"
              ? "bg-[#0B2545] text-white shadow-xs"
              : "bg-slate-100 text-slate-700 hover:bg-white"
          }`}
        >
          สรุปผลการประเมินและเกณฑ์ภาระหนี้
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("factors")}
          className={`py-2.5 px-4 rounded-md text-sm font-semibold transition ${
            activeTab === "factors"
              ? "bg-[#0B2545] text-white shadow-xs"
              : "bg-slate-100 text-slate-700 hover:bg-white"
          }`}
        >
          ปัจจัยประกอบการพิจารณาเชิงลึก
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("report")}
          className={`py-2.5 px-4 rounded-md text-sm font-semibold transition ${
            activeTab === "report"
              ? "bg-[#0B2545] text-white shadow-xs"
              : "bg-slate-100 text-slate-700 hover:bg-white"
          }`}
        >
          บันทึกความเห็นเจ้าหน้าที่และรายงาน
        </button>
      </div>

      {/* แท็บที่ 1: สรุปผลการประเมินและเกณฑ์ภาระหนี้ */}
      {activeTab === "summary" && (
        <div className="space-y-4">
          <div
            className={`rounded-lg p-5 border border-l-4 ${
              isHighRisk
                ? "bg-red-50 border-red-200 border-l-red-600 text-red-900"
                : "bg-teal-50 border-teal-200 border-l-teal-600 text-teal-950"
            }`}
          >
            <div className="flex items-start gap-3">
              {isHighRisk ? (
                <ShieldAlert className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-6 h-6 text-teal-600 shrink-0 mt-0.5" />
              )}
              <div>
                <h4 className="text-lg font-bold">
                  ผลการประเมินความเสี่ยง: {isHighRisk ? "เสี่ยงสูง" : "ผ่านเกณฑ์มาตรฐาน"} ({ai.npf_probability_percent}%)
                </h4>
                <p className="text-sm mt-1 opacity-90">
                  {ai.recommendation} (เกณฑ์เฝ้าระวังมาตรฐานอยู่ที่ {ai.optimal_threshold_percent}%)
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* การ์ด Net DTI */}
            <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
              <h5 className="text-sm font-semibold text-[#0B2545] border-b border-slate-100 pb-2.5 mb-4">
                สัดส่วนภาระหนี้ต่อรายได้สุทธิ (Net DTI)
              </h5>
              <div className={`text-3xl font-bold ${dtiStyle.text}`}>{m.net_dti_percent}%</div>
              <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden my-3">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${dtiStyle.bar}`}
                  style={{ width: `${Math.min(m.net_dti_percent, 100)}%` }}
                />
              </div>
              <p className="text-sm text-slate-700">
                สถานะ: <span className="font-semibold">{m.dti_status_label}</span>
              </p>
              <p className="text-xs text-slate-500 mt-1">
                ค่างวดผ่อนชำระประมาณการ: {m.monthly_installment.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท/เดือน
              </p>
            </div>

            {/* การ์ดดัชนีทางการเงิน */}
            <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
              <h5 className="text-sm font-semibold text-[#0B2545] border-b border-slate-100 pb-2.5 mb-3">
                ดัชนีความมั่นคงทางการเงินและหลักประกัน
              </h5>
              <dl className="divide-y divide-slate-100 text-sm">
                <div className="py-2.5 flex justify-between">
                  <dt className="text-slate-500">รายได้สุทธิหลังหักค่าใช้จ่ายครอบครัว</dt>
                  <dd className="font-semibold text-slate-800">
                    {m.net_monthly_income.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท/เดือน
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-slate-500">สัดส่วนสินเชื่อต่อหลักประกัน (LTV)</dt>
                  <dd className="font-semibold text-slate-800">
                    {m.ltv_percent}% (ผู้ค้ำระดับ {m.guarantor_quality})
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-slate-500">คะแนนสุขภาพทางการเงิน</dt>
                  <dd className="font-semibold text-slate-800">{m.credit_health_score} / 100 คะแนน</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {/* แท็บที่ 2: ปัจจัยประกอบการพิจารณาเชิงลึก */}
      {activeTab === "factors" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* ปัจจัยที่เพิ่มความเสี่ยง */}
            <div className="bg-white rounded-lg border border-slate-200 border-t-4 border-t-red-600 p-5 shadow-xs">
              <h5 className="text-base font-semibold text-red-900 mb-3">ปัจจัยที่เพิ่มความเสี่ยง</h5>
              {shap?.risk_factors?.length > 0 ? (
                <ul className="space-y-2.5 text-sm text-slate-700">
                  {shap.risk_factors.map((item, idx) => (
                    <li key={idx} className="flex justify-between items-center bg-red-50/60 px-3 py-2 rounded-md">
                      <span className="font-medium text-slate-800">{item.label_th}</span>
                      <span className="text-red-700 font-semibold">+{item.impact_percent}%</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">ไม่พบปัจจัยที่เพิ่มความเสี่ยงอย่างมีนัยสำคัญ</p>
              )}
            </div>

            {/* ปัจจัยที่ช่วยลดความเสี่ยง */}
            <div className="bg-white rounded-lg border border-slate-200 border-t-4 border-t-teal-600 p-5 shadow-xs">
              <h5 className="text-base font-semibold text-teal-900 mb-3">ปัจจัยที่ช่วยลดความเสี่ยง</h5>
              {shap?.positive_factors?.length > 0 ? (
                <ul className="space-y-2.5 text-sm text-slate-700">
                  {shap.positive_factors.map((item, idx) => (
                    <li key={idx} className="flex justify-between items-center bg-teal-50/60 px-3 py-2 rounded-md">
                      <span className="font-medium text-slate-800">{item.label_th}</span>
                      <span className="text-teal-700 font-semibold">-{item.impact_percent}%</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">ไม่พบปัจจัยสนับสนุนที่โดดเด่น</p>
              )}
            </div>
          </div>

          {/* ส่วนขยายดูค่าน้ำหนัก SHAP 10 อันดับแรก */}
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowRawShap(!showRawShap)}
              className="w-full px-5 py-3.5 flex items-center justify-between text-sm font-semibold text-[#0B2545] hover:bg-slate-50 transition"
            >
              <span className="inline-flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-teal-600" />
                ดูรายละเอียดค่าน้ำหนักตัวแปรเชิงลึก (SHAP Breakdown 10 อันดับแรก)
              </span>
              {showRawShap ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showRawShap && shap?.raw_breakdown && (
              <div className="p-5 border-t border-slate-100 space-y-2.5">
                {shap.raw_breakdown.map((item, idx) => {
                  const isRisk = item.shap_value > 0;
                  const widthPct = Math.min(Math.abs(item.shap_value) * 300, 100);
                  return (
                    <div key={idx} className="grid grid-cols-12 items-center gap-3 text-xs">
                      <div className="col-span-5 text-slate-700 font-medium truncate" title={item.label_th}>
                        {item.label_th}
                      </div>
                      <div className="col-span-5 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${isRisk ? "bg-red-500" : "bg-teal-600"}`}
                          style={{ width: `${Math.max(widthPct, 4)}%` }}
                        />
                      </div>
                      <div className={`col-span-2 text-right font-mono font-semibold ${isRisk ? "text-red-600" : "text-teal-700"}`}>
                        {isRisk ? `+${item.shap_value.toFixed(4)}` : item.shap_value.toFixed(4)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* แท็บที่ 3: บันทึกความเห็นเจ้าหน้าที่และรายงาน */}
      {activeTab === "report" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4">
            <h5 className="text-base font-semibold text-[#0B2545]">
              การพิจารณาและบันทึกความเห็นเพิ่มเติมของเจ้าหน้าที่สินเชื่อ
            </h5>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                ความเห็นสรุปของเจ้าหน้าที่สินเชื่อ
              </label>
              <select
                value={officerDecision}
                onChange={(e) => {
                  setOfficerDecision(e.target.value);
                  setIsSaved(false);
                }}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:border-teal-600 focus:outline-none"
              >
                <option value="สอดคล้องตามระบบประเมิน">สอดคล้องตามระบบประเมิน</option>
                <option value="อนุมัติภายใต้เงื่อนไขพิเศษ (เจ้าหน้าที่รับรองข้อมูลเพิ่มเติม)">
                  อนุมัติภายใต้เงื่อนไขพิเศษ (เจ้าหน้าที่รับรองข้อมูลเพิ่มเติม)
                </option>
                <option value="ปฏิเสธคำขอสินเชื่อ (พบความเสี่ยงเพิ่มเติมจากการตรวจสอบหน้างาน)">
                  ปฏิเสธคำขอสินเชื่อ (พบความเสี่ยงเพิ่มเติมจากการตรวจสอบหน้างาน)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                บันทึกเหตุผลและข้อมูลประกอบการตรวจสอบหน้างาน
              </label>
              <textarea
                rows={4}
                value={officerNotes}
                onChange={(e) => {
                  setOfficerNotes(e.target.value);
                  setIsSaved(false);
                }}
                placeholder="ระบุรายละเอียดเพิ่มเติม เช่น รายได้เสริม ทรัพย์สินค้ำประกัน หรือวัตถุประสงค์การใช้เงินตามหลักชะรีอะฮ์..."
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsSaved(true)}
                className="bg-[#0B2545] hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2 rounded-md transition"
              >
                อัปเดตข้อมูลลงในรายงาน
              </button>
              {isSaved && <span className="text-xs font-medium text-teal-700">อัปเดตข้อมูลในเอกสารเรียบร้อยแล้ว</span>}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h5 className="text-base font-semibold text-[#0B2545] inline-flex items-center gap-2">
                  <FileText className="w-4 h-4 text-teal-600" />
                  ตัวอย่างเอกสารสรุปผลการพิจารณา
                </h5>
              </div>
              <pre className="bg-slate-50 border border-slate-200 rounded-md p-3 text-xs text-slate-700 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed h-64">
                {reportContent}
              </pre>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={handleDownloadReport}
                className="inline-flex items-center gap-2 bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold px-4 py-2 rounded-md transition"
              >
                <Download className="w-4 h-4" />
                ดาวน์โหลดรายงานสรุปผลการพิจารณา (.txt)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}