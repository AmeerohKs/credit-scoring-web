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
  ArrowRight,
  MessageSquareText,
} from "lucide-react";

/**
 * สร้างข้อความสรุปภาษาคนและคำแนะนำ Next Action จากผลลัพธ์ของ API (Template-based)
 */
function buildHumanSummary(result, applicantInput) {
  const { financial_metrics: m, ai_assessment: ai, shap_explanation: shap, flags } = result;
  const isHighRisk = ai.risk_level === "HIGH";

  // คัดปัจจัยหลักที่เป็นภาษาไทย
  const topRisk = shap?.risk_factors?.[0]?.label_th;
  const secondRisk = shap?.risk_factors?.[1]?.label_th;
  const topGood = shap?.positive_factors?.[0]?.label_th;

  // เล่าเรื่องแบบมนุษย์คุยกัน
  let narrativeParts = [];

  if (isHighRisk) {
    narrativeParts.push(
      `ผู้ขอสินเชื่อรายนี้ผ่านเกณฑ์ระเบียบขั้นต้นแล้ว แต่ระบบประเมินว่ามีความเสี่ยงสูงกว่าเกณฑ์มาตรฐานของสหกรณ์`
    );
  } else {
    narrativeParts.push(
      `ผู้ขอสินเชื่อรายนี้ผ่านเกณฑ์ระเบียบขั้นต้น และมีความสามารถในการผ่อนชำระอยู่ในระดับที่น่าเชื่อถือ`
    );
  }

  // อธิบายภาระหนี้เป็นภาษาคน
  if (m.net_dti_percent > 70) {
    narrativeParts.push(
      `ค่างวดประมาณ ${m.monthly_installment.toLocaleString("th-TH", { maximumFractionDigits: 0 })} บาท/เดือน คิดเป็นภาระค่อนข้างตึงตัวมากเมื่อเทียบกับเงินเหลือสุทธิของครอบครัว`
    );
  } else if (m.net_dti_percent > 40) {
    narrativeParts.push(
      `ค่างวดประมาณ ${m.monthly_installment.toLocaleString("th-TH", { maximumFractionDigits: 0 })} บาท/เดือน อยู่ในช่วงที่ต้องเฝ้าระวังเมื่อเทียบกับเงินเหลือสุทธิของครอบครัว`
    );
  } else {
    narrativeParts.push(
      `ค่างวดประมาณ ${m.monthly_installment.toLocaleString("th-TH", { maximumFractionDigits: 0 })} บาท/เดือน อยู่ในระดับที่ผ่อนชำระได้อย่างสบายเมื่อเทียบกับเงินเหลือสุทธิของครอบครัว`
    );
  }

  if (topRisk) {
    const riskText = secondRisk ? `${topRisk} และ ${secondRisk}` : topRisk;
    narrativeParts.push(`จุดที่ควรระวังเป็นพิเศษคือเรื่อง ${riskText}`);
  }

  if (topGood) {
    narrativeParts.push(`อย่างไรก็ตาม ผู้ขอมีจุดแข็งสำคัญคือ ${topGood}`);
  }

  if (flags && flags.length > 0) {
    narrativeParts.push(`หมายเหตุ: ${flags.join(", ")}`);
  }

  // สร้างรายการสิ่งที่ต้องทำต่อ (Next Action)
  const nextActions = [];
  if (isHighRisk) {
    if (m.net_dti_percent > 40) {
      nextActions.push(
        "พิจารณาเสนอปรับลดวงเงินสินเชื่อ หรือขยายระยะเวลาผ่อนชำระเพื่อให้ค่างวดลดลงต่ำกว่า 40% ของรายได้สุทธิ"
      );
    }
    if (m.ltv_percent > 85) {
      nextActions.push("ขอให้ผู้กู้เพิ่มหลักประกันหรือหาผู้ค้ำประกันที่มีความมั่นคงสูงขึ้น");
    }
    if (applicantInput.historical_late_payments > 0) {
      nextActions.push("สอบถามเหตุผลการค้างชำระในอดีตและตรวจสอบหลักฐานการแก้ไขหนี้ปัจจุบัน");
    }
    nextActions.push("ส่งต่อให้คณะกรรมการสินเชื่อพิจารณาเป็นกรณีพิเศษพร้อมบันทึกความเห็นจากการลงพื้นที่");
  } else {
    nextActions.push("ดำเนินการตรวจสอบเอกสารประกอบคำขอและยืนยันตัวตนผู้ค้ำประกันตามขั้นตอนปกติ");
    if (flags && flags.length > 0) {
      nextActions.push("แนบคำชี้แจงเรื่องประวัติการค้างชำระในอดีตประกอบแฟ้มเสนออนุมัติ");
    }
    nextActions.push("สามารถเสนอเรื่องอนุมัติตามวงเงินที่ร้องขอได้");
  }

  return {
    headline: isHighRisk
      ? "ควรทบทวนเงื่อนไขก่อนอนุมัติ (ความเสี่ยงสูง)"
      : "แนะนำอนุมัติเบื้องต้นได้ (ความเสี่ยงอยู่ในเกณฑ์ปกติ)",
    narrative: narrativeParts.join(" "),
    nextActions,
  };
}

function AppliedRuleBadge({ appliedRule }) {
  if (!appliedRule) return null;
  return (
    <div
      className={`rounded-md border px-4 py-2.5 text-sm flex flex-wrap items-center justify-between gap-2 ${
        appliedRule.is_fallback
          ? "bg-amber-50 border-amber-200 text-amber-900"
          : "bg-slate-100 border-slate-200 text-[#0B2545]"
      }`}
    >
      <span>
        ใช้เกณฑ์ระเบียบ:{" "}
        <strong className="font-semibold">{appliedRule.coop_name}</strong>{" "}
        <span className="font-mono text-xs text-slate-600">
          ({appliedRule.applied_coop_id})
        </span>
      </span>
      {appliedRule.is_fallback && (
        <span className="text-xs font-medium text-amber-800">
          ไม่พบรหัส &quot;{appliedRule.requested_coop_id}&quot; จึงใช้เกณฑ์มาตรฐาน (default) แทน
        </span>
      )}
    </div>
  );
}

export default function EvaluationResult({ result, applicantInput }) {
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [showOfficerSection, setShowOfficerSection] = useState(false);
  const [officerDecision, setOfficerDecision] = useState("สอดคล้องตามระบบประเมิน");
  const [officerNotes, setOfficerNotes] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  if (!result) return null;

  // =========================================================================
  // กรณีไม่ผ่านกฎเหล็กหน้าเคาน์เตอร์ (REJECTED_RULE)
  // =========================================================================
  if (result.status === "REJECTED_RULE") {
    return (
      <div className="mt-6 space-y-3">
        <AppliedRuleBadge appliedRule={result.applied_rule} />
        <div className="bg-red-50 border border-red-200 border-l-4 border-l-red-600 rounded-lg p-6 space-y-4">
          <div className="flex items-start gap-3">
            <XCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-bold text-red-900">
                ยังไม่สามารถยื่นขอสินเชื่อตามเงื่อนไขปัจจุบันได้
              </h3>
              <p className="text-sm text-red-800 mt-1">
                ผู้ขอสินเชื่อยังไม่ผ่านข้อกำหนดพื้นฐานของสหกรณ์ ดังนี้:
              </p>
              <ul className="list-disc list-inside text-sm text-red-800 mt-2 space-y-1 font-medium">
                {result.reject_reasons.map((reason, idx) => (
                  <li key={idx}>{reason}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-white/80 border border-red-200 rounded-md p-4">
            <h4 className="text-sm font-semibold text-red-900 mb-2">สิ่งที่ควรแจ้งลูกค้า / แนวทางดำเนินการต่อ</h4>
            <ul className="space-y-1.5 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>แจ้งเหตุผลที่ไม่ผ่านเกณฑ์อย่างสุภาพและแนะนำวิธีแก้ไข (เช่น เพิ่มทุนเรือนหุ้น หรือปรับระยะเวลาผ่อนชำระ)</span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>เมื่อคุณสมบัติครบตามเกณฑ์ สามารถกลับมาดำเนินการยื่นคำขอใหม่ได้</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // กรณีผ่านเกณฑ์เบื้องต้นและได้รับการประเมินจาก AI (EVALUATED)
  // =========================================================================
  const { financial_metrics: m, ai_assessment: ai, shap_explanation: shap, flags } = result;
  const isHighRisk = ai.risk_level === "HIGH";
  const summary = buildHumanSummary(result, applicantInput);

  const dtiColorMap = {
    SAFE: { bar: "bg-teal-600", text: "text-teal-700" },
    WARNING: { bar: "bg-amber-500", text: "text-amber-700" },
    DANGER: { bar: "bg-red-600", text: "text-red-700" },
  };
  const dtiStyle = dtiColorMap[m.dti_status_level] || dtiColorMap.SAFE;

  // เนื้อหาไฟล์รายงาน (.txt)
  const reportContent = `====================================================================
เอกสารสรุปผลการประเมินความเสี่ยงสินเชื่อ (CREDIT ASSESSMENT REPORT)
ระบบสนับสนุนการตัดสินใจและประเมินความเสี่ยงสินเชื่อสหกรณ์อิสลาม
====================================================================
[1. สรุปผลการพิจารณาเบื้องต้น]
- เกณฑ์ระเบียบที่ใช้: ${result.applied_rule ? `${result.applied_rule.coop_name} (${result.applied_rule.applied_coop_id})` : "default"}
- ข้อสรุป: ${summary.headline}
- คำอธิบาย: ${summary.narrative}
- คำแนะนำสิ่งที่ต้องทำต่อ:
${summary.nextActions.map((a) => `  * ${a}`).join("\n")}

[2. ข้อมูลผู้ขอสินเชื่อ]
- อายุ: ${applicantInput.age} ปี | อาชีพ: ${applicantInput.occupation} | สมาชิกครอบครัว: ${applicantInput.family_members} คน
- รายได้รวม: ${Number(applicantInput.monthly_income).toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท/เดือน
- รายได้สุทธิหลังหักค่าใช้จ่าย: ${m.net_monthly_income.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท/เดือน
- วงเงินที่ขอ: ${Number(applicantInput.financing_amount).toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท (ระยะเวลา ${applicantInput.financing_tenure_months} งวด)
- ประเภทสินเชื่อ: ${applicantInput.financing_type} | หลักประกัน: ${applicantInput.guarantor_type} (เกรด ${m.guarantor_quality})
- ทุนเรือนหุ้นสะสม: ${Number(applicantInput.share_capital).toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท
- สัดส่วน LTV: ${m.ltv_percent}% | ภาระหนี้สุทธิ Net DTI: ${m.net_dti_percent}%

[3. ตัวเลขเชิงลึกสำหรับฝ่ายตรวจสอบ]
- โอกาสเกิดหนี้เสีย (NPF Probability): ${ai.npf_probability_percent}%
- เกณฑ์มาตรฐานเฝ้าระวัง: ${ai.optimal_threshold_percent}%

[4. ความเห็นเพิ่มเติมของเจ้าหน้าที่สินเชื่อ]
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
      <AppliedRuleBadge appliedRule={result.applied_rule} />
      {/* =====================================================================
          ส่วนที่ 1 (บนสุด): กล่องสรุปภาษาคน + คำแนะนำสิ่งที่ต้องทำต่อ (Next Action)
          ===================================================================== */}
      <div
        className={`rounded-lg border border-l-4 p-6 shadow-xs space-y-4 ${
          isHighRisk
            ? "bg-red-50/70 border-red-200 border-l-red-600"
            : "bg-teal-50/70 border-teal-200 border-l-teal-600"
        }`}
      >
        <div className="flex items-start gap-3">
          {isHighRisk ? (
            <ShieldAlert className="w-7 h-7 text-red-600 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-7 h-7 text-teal-600 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1.5">
            <h3 className={`text-xl font-bold ${isHighRisk ? "text-red-900" : "text-teal-950"}`}>
              {summary.headline}
            </h3>
            <p className="text-sm leading-relaxed text-slate-800">{summary.narrative}</p>
          </div>
        </div>

        {/* กล่อง Next Action */}
        <div className="bg-white rounded-md border border-slate-200 p-4">
          <h4 className="text-sm font-semibold text-[#0B2545] mb-2.5 flex items-center gap-2">
            <MessageSquareText className="w-4 h-4 text-teal-600" />
            คำแนะนำสิ่งที่ต้องทำต่อ (Next Action)
          </h4>
          <ul className="space-y-2 text-sm text-slate-700">
            {summary.nextActions.map((action, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <ArrowRight
                  className={`w-4 h-4 shrink-0 mt-0.5 ${isHighRisk ? "text-red-600" : "text-teal-600"}`}
                />
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* แจ้งเตือนข้อสังเกตพิเศษ (Flags) แยกชัดเจนหากมี */}
      {flags && flags.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 border-l-4 border-l-amber-500 rounded-md px-4 py-3 flex items-center gap-2.5 text-sm text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong className="font-semibold">ข้อสังเกตเพิ่มเติม:</strong> {flags.join(" | ")}
          </span>
        </div>
      )}

      {/* =====================================================================
          ส่วนที่ 2 (ซ่อนในส่วนขยาย): ตัวเลขดิบ / ดัชนีทางการเงิน / กราฟ SHAP
          สำหรับหัวหน้างานหรือฝ่ายตรวจสอบที่ต้องการดูลึก
          ===================================================================== */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
          className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition"
        >
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B2545]">
            <BarChart2 className="w-4 h-4 text-teal-600" />
            รายละเอียดตัวเลขดิบและกราฟวิเคราะห์เชิงลึก (SHAP) สำหรับหัวหน้างาน / ฝ่ายตรวจสอบ
          </span>
          {showTechnicalDetails ? (
            <ChevronUp className="w-5 h-5 text-slate-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-500" />
          )}
        </button>

        {showTechnicalDetails && (
          <div className="p-5 border-t border-slate-100 space-y-5 bg-slate-50/40">
            {/* ตัวเลขความเสี่ยง & ดัชนีทางการเงิน */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <h5 className="text-sm font-semibold text-[#0B2545] border-b border-slate-100 pb-2 mb-3">
                  สัดส่วนภาระหนี้ต่อรายได้สุทธิ (Net DTI)
                </h5>
                <div className={`text-2xl font-bold ${dtiStyle.text}`}>{m.net_dti_percent}%</div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden my-2.5">
                  <div
                    className={`h-full rounded-full ${dtiStyle.bar}`}
                    style={{ width: `${Math.min(m.net_dti_percent, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600">{m.dti_status_label}</p>
                <p className="text-xs text-slate-500 mt-1">
                  ค่างวดประมาณการ: {m.monthly_installment.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท/เดือน
                </p>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <h5 className="text-sm font-semibold text-[#0B2545] border-b border-slate-100 pb-2 mb-2">
                  ดัชนีทางการเงินและค่าความน่าจะเป็น
                </h5>
                <dl className="divide-y divide-slate-100 text-xs">
                  <div className="py-1.5 flex justify-between">
                    <dt className="text-slate-500">โอกาสเกิดหนี้เสีย (AI Score)</dt>
                    <dd className="font-semibold text-slate-800">
                      {ai.npf_probability_percent}% (เกณฑ์เตือน {ai.optimal_threshold_percent}%)
                    </dd>
                  </div>
                  <div className="py-1.5 flex justify-between">
                    <dt className="text-slate-500">รายได้สุทธิหลังหักค่าใช้จ่ายครอบครัว</dt>
                    <dd className="font-semibold text-slate-800">
                      {m.net_monthly_income.toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท/เดือน
                    </dd>
                  </div>
                  <div className="py-1.5 flex justify-between">
                    <dt className="text-slate-500">สัดส่วนสินเชื่อต่อหลักประกัน (LTV)</dt>
                    <dd className="font-semibold text-slate-800">
                      {m.ltv_percent}% (ผู้ค้ำเกรด {m.guarantor_quality})
                    </dd>
                  </div>
                  <div className="py-1.5 flex justify-between">
                    <dt className="text-slate-500">คะแนนสุขภาพทางการเงิน</dt>
                    <dd className="font-semibold text-slate-800">{m.credit_health_score} / 100</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* สรุปปัจจัยบวก-ลบ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-lg border border-slate-200 border-t-4 border-t-red-600 p-4">
                <h5 className="text-sm font-semibold text-red-900 mb-2">ปัจจัยที่เพิ่มความเสี่ยง</h5>
                {shap?.risk_factors?.length > 0 ? (
                  <ul className="space-y-1.5 text-xs">
                    {shap.risk_factors.map((item, idx) => (
                      <li key={idx} className="flex justify-between bg-red-50/60 px-2.5 py-1.5 rounded">
                        <span>{item.label_th}</span>
                        <span className="font-semibold text-red-700">+{item.impact_percent}%</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">ไม่พบปัจจัยที่เพิ่มความเสี่ยงอย่างมีนัยสำคัญ</p>
                )}
              </div>

              <div className="bg-white rounded-lg border border-slate-200 border-t-4 border-t-teal-600 p-4">
                <h5 className="text-sm font-semibold text-teal-900 mb-2">ปัจจัยที่ช่วยลดความเสี่ยง</h5>
                {shap?.positive_factors?.length > 0 ? (
                  <ul className="space-y-1.5 text-xs">
                    {shap.positive_factors.map((item, idx) => (
                      <li key={idx} className="flex justify-between bg-teal-50/60 px-2.5 py-1.5 rounded">
                        <span>{item.label_th}</span>
                        <span className="font-semibold text-teal-700">-{item.impact_percent}%</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">ไม่พบปัจจัยสนับสนุนที่โดดเด่น</p>
                )}
              </div>
            </div>

            {/* กราฟค่าน้ำหนัก SHAP 10 อันดับแรก */}
            {shap?.raw_breakdown && shap.raw_breakdown.length > 0 && (
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <h5 className="text-sm font-semibold text-[#0B2545] mb-3">
                  กราฟค่าน้ำหนักตัวแปรเชิงลึก (SHAP Breakdown 10 อันดับแรก)
                </h5>
                <div className="space-y-2">
                  {shap.raw_breakdown.map((item, idx) => {
                    const isRiskFactor = item.shap_value > 0;
                    const widthPct = Math.min(Math.abs(item.shap_value) * 300, 100);
                    return (
                      <div key={idx} className="grid grid-cols-12 items-center gap-3 text-xs">
                        <div className="col-span-5 text-slate-700 font-medium truncate" title={item.label_th}>
                          {item.label_th}
                        </div>
                        <div className="col-span-5 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isRiskFactor ? "bg-red-500" : "bg-teal-600"}`}
                            style={{ width: `${Math.max(widthPct, 4)}%` }}
                          />
                        </div>
                        <div
                          className={`col-span-2 text-right font-mono font-semibold ${
                            isRiskFactor ? "text-red-600" : "text-teal-700"
                          }`}
                        >
                          {isRiskFactor ? `+${item.shap_value.toFixed(4)}` : item.shap_value.toFixed(4)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* =====================================================================
          ส่วนที่ 3: บันทึกความเห็นเจ้าหน้าที่และดาวน์โหลดรายงาน
          ===================================================================== */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setShowOfficerSection(!showOfficerSection)}
          className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition"
        >
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B2545]">
            <FileText className="w-4 h-4 text-teal-600" />
            บันทึกความเห็นเจ้าหน้าที่สินเชื่อและดาวน์โหลดเอกสารรายงาน (.txt)
          </span>
          {showOfficerSection ? (
            <ChevronUp className="w-5 h-5 text-slate-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-500" />
          )}
        </button>

        {showOfficerSection && (
          <div className="p-5 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-4">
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
                {isSaved && <span className="text-xs font-medium text-teal-700">อัปเดตเรียบร้อยแล้ว</span>}
              </div>
            </div>

            <div className="flex flex-col justify-between">
              <pre className="bg-slate-50 border border-slate-200 rounded-md p-3 text-xs text-slate-700 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed h-56">
                {reportContent}
              </pre>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={handleDownloadReport}
                  className="inline-flex items-center gap-2 bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold px-4 py-2 rounded-md transition"
                >
                  <Download className="w-4 h-4" />
                  ดาวน์โหลดรายงาน (.txt)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}