import { useEffect, useState } from "react";
import {
  Save,
  RefreshCw,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";
import { fetchCoopRules, updateCoopRules } from "../services/api";

const EMPTY_RULES = {
  coop_id: "default",
  coop_name: "",
  min_member_months_gov: 3,
  min_member_months_general: 12,
  max_age_at_maturity: 65,
  flag_late_payments: true,
  max_allowed_late_payments: 0,
  share_capital_tiers: [
    { max_amount: 300000, required_percent: 15 },
    { max_amount: null, required_percent: 5 },
  ],
  dti_warning_percent: 40,
  dti_danger_percent: 70,
};

function mapFromApi(data) {
  return {
    ...data,
    share_capital_tiers: (data.share_capital_tiers || []).map((tier) => ({
      max_amount: tier.max_amount,
      required_percent: Number((tier.required_percent * 100).toFixed(2)),
    })),
  };
}

function mapToApi(form) {
  return {
    coop_id: form.coop_id.trim(),
    coop_name: form.coop_name.trim(),
    min_member_months_gov: Number(form.min_member_months_gov),
    min_member_months_general: Number(form.min_member_months_general),
    max_age_at_maturity: Number(form.max_age_at_maturity),
    flag_late_payments: Boolean(form.flag_late_payments),
    max_allowed_late_payments: Number(form.max_allowed_late_payments),
    dti_warning_percent: Number(form.dti_warning_percent),
    dti_danger_percent: Number(form.dti_danger_percent),
    share_capital_tiers: form.share_capital_tiers.map((tier) => ({
      max_amount:
        tier.max_amount === "" || tier.max_amount === null
          ? null
          : Number(tier.max_amount),
      required_percent: Number((Number(tier.required_percent) / 100).toFixed(4)),
    })),
  };
}

export default function RulesSettings({ coopId = "default" }) {
  const initialCoopId = coopId.trim() || "default";
  const [targetCoopId, setTargetCoopId] = useState(initialCoopId);
  const [rules, setRules] = useState(EMPTY_RULES);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(null);

  const loadRules = async (idToLoad) => {
    const cleanId = idToLoad.trim() || "default";
    setIsLoading(true);
    setErrorMsg("");
    setSaveSuccess(null);
    try {
      const data = await fetchCoopRules(cleanId);
      setRules({
        ...mapFromApi(data),
        coop_id: cleanId,
      });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const cleanId = coopId.trim() || "default";
    fetchCoopRules(cleanId)
      .then((data) => {
        if (cancelled) return;
        setTargetCoopId(cleanId);
        setRules({
          ...mapFromApi(data),
          coop_id: cleanId,
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [coopId]);

  const handleFieldChange = (field, value) => {
    setRules((prev) => ({ ...prev, [field]: value }));
    setSaveSuccess(null);
  };

  const handleTierChange = (index, field, value) => {
    setRules((prev) => {
      const updated = [...prev.share_capital_tiers];
      updated[index] = {
        ...updated[index],
        [field]: value,
      };
      return { ...prev, share_capital_tiers: updated };
    });
    setSaveSuccess(null);
  };

  const handleToggleUnlimited = (index, checked) => {
    handleTierChange(index, "max_amount", checked ? null : 500000);
  };

  const handleAddTier = () => {
    setRules((prev) => ({
      ...prev,
      share_capital_tiers: [
        ...prev.share_capital_tiers,
        { max_amount: 1000000, required_percent: 10 },
      ],
    }));
    setSaveSuccess(null);
  };

  const handleRemoveTier = (index) => {
    setRules((prev) => ({
      ...prev,
      share_capital_tiers: prev.share_capital_tiers.filter((_, i) => i !== index),
    }));
    setSaveSuccess(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSaveSuccess(null);

    if (rules.share_capital_tiers.length === 0) {
      setErrorMsg("ต้องมีขั้นบันไดทุนเรือนหุ้นอย่างน้อย 1 ระดับ");
      return;
    }

    if (Number(rules.dti_warning_percent) >= Number(rules.dti_danger_percent)) {
      setErrorMsg("เกณฑ์เฝ้าระวัง Net DTI ต้องน้อยกว่าเกณฑ์ภาระหนี้ตึงตัวสูง");
      return;
    }

    setIsSaving(true);
    try {
      const payload = mapToApi(rules);
      const res = await updateCoopRules(payload.coop_id, payload);
      setSaveSuccess({
        coopId: res.coop_id,
        warning: res.warning,
      });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ส่วนค้นหา / สลับชุดเกณฑ์สหกรณ์ */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex-1">
            <label className="text-sm font-semibold text-[#0B2545] mb-1.5 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-teal-600" />
              เลือกรหัสสหกรณ์ (coop_id) เพื่อดึงหรือสร้างชุดเกณฑ์ใหม่
            </label>
            <input
              type="text"
              value={targetCoopId}
              onChange={(e) => setTargetCoopId(e.target.value)}
              placeholder="เช่น default, coop-1, coop-nwt"
              className="w-full sm:max-w-sm rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => loadRules(targetCoopId)}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 bg-[#0B2545] hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2 rounded-md transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            {isLoading ? "กำลังโหลด..." : "โหลดเกณฑ์สหกรณ์"}
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-2">
          หากระบุรหัสสหกรณ์ใหม่ที่ยังไม่มีในระบบ ระบบจะดึงค่าเริ่มต้นจากชุดมาตรฐาน (default) มาให้แก้ไขและบันทึกแยกได้ทันที
        </p>
      </div>

      {/* คำเตือนสำคัญเรื่อง Data Drift */}
      <div className="bg-amber-50 border border-amber-200 border-l-4 border-l-amber-500 rounded-md p-4 flex items-start gap-3 text-sm text-amber-900">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="font-semibold">คำเตือนด้านโมเดล (Data Drift):</strong>{" "}
          การปรับเกณฑ์ด่านแรกให้เข้มงวดขึ้นหรือหลวมลงอย่างมีนัยสำคัญจะทำให้กลุ่มผู้กู้ที่ส่งเข้า AI เปลี่ยนไป ควรประเมินค่า Optimal Threshold หรือเทรนโมเดลใหม่เป็นระยะ
        </div>
      </div>

      {/* แจ้งเตือนข้อผิดพลาด */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 border-l-4 border-l-red-600 text-red-900 rounded-md p-4 text-sm">
          <strong>เกิดข้อผิดพลาด:</strong> {errorMsg}
        </div>
      )}

      {/* แจ้งเตือนหลังบันทึกสำเร็จ */}
      {saveSuccess && (
        <div className="space-y-2.5">
          <div className="bg-teal-50 border border-teal-200 border-l-4 border-l-teal-600 text-teal-950 rounded-md p-4 flex items-center gap-2.5 text-sm">
            <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
            <span>
              บันทึกเกณฑ์ระเบียบสำหรับรหัส <strong>{saveSuccess.coopId}</strong> เรียบร้อยแล้ว
            </span>
          </div>
          {saveSuccess.warning && (
            <div className="bg-amber-50 border border-amber-200 border-l-4 border-l-amber-500 text-amber-900 rounded-md p-4 flex items-start gap-2.5 text-sm">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>ข้อควรระวังด้านโมเดล:</strong> {saveSuccess.warning}
              </span>
            </div>
          )}
        </div>
      )}

      {/* ฟอร์มแก้ไขกฎเกณฑ์ */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-6"
      >
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#0B2545]">
              ตั้งค่าระเบียบคัดกรองเบื้องต้น (Hard Filter)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              กำลังแก้ไขชุดเกณฑ์: <strong className="text-teal-700">{rules.coop_id}</strong>
            </p>
          </div>
        </div>

        {/* หมวด 1: ข้อมูลทั่วไปและอายุสมาชิก */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              ชื่อเรียกชุดเกณฑ์ / ชื่อสหกรณ์
            </label>
            <input
              type="text"
              value={rules.coop_name}
              onChange={(e) => handleFieldChange("coop_name", e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              อายุสมาชิกขั้นต่ำ: ข้าราชการ/รัฐวิสาหกิจ (เดือน)
            </label>
            <input
              type="number"
              min="0"
              value={rules.min_member_months_gov}
              onChange={(e) =>
                handleFieldChange("min_member_months_gov", e.target.value)
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              อายุสมาชิกขั้นต่ำ: อาชีพทั่วไป (เดือน)
            </label>
            <input
              type="number"
              min="0"
              value={rules.min_member_months_general}
              onChange={(e) =>
                handleFieldChange("min_member_months_general", e.target.value)
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              เพดานอายุผู้กู้เมื่อสิ้นสุดสัญญา (ปี)
            </label>
            <input
              type="number"
              min="50"
              max="85"
              value={rules.max_age_at_maturity}
              onChange={(e) =>
                handleFieldChange("max_age_at_maturity", e.target.value)
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              required
            />
          </div>

          <div className="flex flex-col justify-center gap-2 pt-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.flag_late_payments}
                onChange={(e) =>
                  handleFieldChange("flag_late_payments", e.target.checked)
                }
                className="w-4 h-4 accent-teal-600 rounded"
              />
              เปิดแจ้งเตือน (Flag) เมื่อมีประวัติค้างชำระ
            </label>
            {rules.flag_late_payments && (
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span>แจ้งเตือนเมื่อค้างชำระเกิน:</span>
                <input
                  type="number"
                  min="0"
                  value={rules.max_allowed_late_payments}
                  onChange={(e) =>
                    handleFieldChange("max_allowed_late_payments", e.target.value)
                  }
                  className="w-20 rounded border border-slate-300 px-2 py-1 text-sm focus:border-teal-600 focus:outline-none"
                />
                <span>ครั้ง</span>
              </div>
            )}
          </div>
        </div>

        {/* หมวด 2: เกณฑ์สีภาระหนี้สุทธิ Net DTI */}
        <div className="border-t border-slate-100 pt-5">
          <h4 className="text-sm font-bold text-[#0B2545] mb-3">
            เกณฑ์สีสัดส่วนภาระหนี้ต่อรายได้สุทธิ (Net DTI)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-amber-800 mb-1">
                เริ่มเฝ้าระวัง / สีเหลือง (%)
              </label>
              <input
                type="number"
                step="0.5"
                min="1"
                max="99"
                value={rules.dti_warning_percent}
                onChange={(e) =>
                  handleFieldChange("dti_warning_percent", e.target.value)
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-red-800 mb-1">
                ภาระหนี้ตึงตัวสูง / สีแดง (%)
              </label>
              <input
                type="number"
                step="0.5"
                min="1"
                max="100"
                value={rules.dti_danger_percent}
                onChange={(e) =>
                  handleFieldChange("dti_danger_percent", e.target.value)
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                required
              />
            </div>
          </div>
        </div>

        {/* หมวด 3: ทุนเรือนหุ้นขั้นต่ำแบบขั้นบันได */}
        <div className="border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-sm font-bold text-[#0B2545]">
                เกณฑ์ทุนเรือนหุ้นขั้นต่ำแบบขั้นบันได
              </h4>
              <p className="text-xs text-slate-500">
                กรอกสัดส่วนเป็นเปอร์เซ็นต์ (%) ระบบจะแปลงเป็นทศนิยมให้อัตโนมัติตอนบันทึก
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddTier}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-1.5 rounded-md transition"
            >
              <Plus className="w-3.5 h-3.5" />
              เพิ่มขั้นวงเงิน
            </button>
          </div>

          <div className="space-y-2.5">
            {rules.share_capital_tiers.map((tier, idx) => {
              const isUnlimited = tier.max_amount === null;
              return (
                <div
                  key={idx}
                  className="grid grid-cols-1 md:grid-cols-12 items-center gap-3 bg-slate-50 border border-slate-200 rounded-md p-3"
                >
                  <div className="md:col-span-5">
                    <label className="block text-xs text-slate-500 mb-1">
                      วงเงินกู้ไม่เกิน (บาท)
                    </label>
                    <input
                      type="number"
                      min="1"
                      disabled={isUnlimited}
                      required={!isUnlimited}
                      value={isUnlimited ? "" : tier.max_amount}
                      placeholder={isUnlimited ? "ไม่จำกัดวงเงินสูงสุด" : "เช่น 300000"}
                      onChange={(e) =>
                        handleTierChange(idx, "max_amount", e.target.value)
                      }
                      className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm bg-white disabled:bg-slate-100 disabled:text-slate-500 focus:border-teal-600 focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-3 pt-4 md:pt-5">
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isUnlimited}
                        onChange={(e) =>
                          handleToggleUnlimited(idx, e.target.checked)
                        }
                        className="accent-teal-600"
                      />
                      ไม่จำกัดเพดานบน
                    </label>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-xs text-slate-500 mb-1">
                      ทุนเรือนหุ้นขั้นต่ำ (%)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="100"
                      value={tier.required_percent}
                      onChange={(e) =>
                        handleTierChange(idx, "required_percent", e.target.value)
                      }
                      className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm bg-white focus:border-teal-600 focus:outline-none"
                      required
                    />
                  </div>

                  <div className="md:col-span-1 flex justify-end pt-4 md:pt-5">
                    <button
                      type="button"
                      onClick={() => handleRemoveTier(idx)}
                      disabled={rules.share_capital_tiers.length <= 1}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded disabled:opacity-30"
                      title="ลบขั้นนี้"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ปุ่มบันทึก */}
        <div className="border-t border-slate-100 pt-5 flex justify-end">
          <button
            type="submit"
            disabled={isSaving || isLoading}
            className="inline-flex items-center gap-2 bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold px-6 py-2.5 rounded-md transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "กำลังบันทึก..." : "บันทึกเกณฑ์ระเบียบสหกรณ์"}
          </button>
        </div>
      </form>
    </div>
  );
}
