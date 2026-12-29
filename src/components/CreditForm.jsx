import { useState } from "react";
import { Calculator, RotateCcw } from "lucide-react";

const INITIAL_FORM = {
  coop_id: "default",
  age: 35,
  monthly_income: 35000,
  family_members: 3,
  occupation: "ข้าราชการ/รัฐวิสาหกิจ",
  guarantor_type: "ข้าราชการ",
  financing_amount: 200000,
  financing_tenure_months: 60,
  financing_type: "Personal",
  collateral_value: 250000,
  business_distance_km: 10,
  membership_months: 24,
  share_capital: 40000,
  consecutive_saving_months: 12,
  own_capital_percent: 15,
  historical_late_payments: 0,
};

export default function CreditForm({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState(INITIAL_FORM);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      coop_id: (formData.coop_id || "").trim() || "default",
      age: Number(formData.age),
      monthly_income: Number(formData.monthly_income),
      family_members: Number(formData.family_members),
      occupation: formData.occupation,
      guarantor_type: formData.guarantor_type,
      financing_amount: Number(formData.financing_amount),
      financing_tenure_months: Number(formData.financing_tenure_months),
      financing_type: formData.financing_type,
      collateral_value: Number(formData.collateral_value),
      business_distance_km: Number(formData.business_distance_km),
      membership_months: Number(formData.membership_months),
      share_capital: Number(formData.share_capital),
      consecutive_saving_months: Number(formData.consecutive_saving_months),
      own_capital_ratio: Number(formData.own_capital_percent) / 100,
      historical_late_payments: Number(formData.historical_late_payments),
    };
    onSubmit(payload, formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-slate-200 shadow-xs p-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-[#0B2545]">ข้อมูลผู้ขอสินเชื่อและรายละเอียดคำขอ</h2>
          <p className="text-sm text-slate-500">กรอกข้อมูลให้ครบถ้วนเพื่อตรวจสอบคุณสมบัติตามระเบียบและประเมินความเสี่ยง</p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition"
        >
          <RotateCcw className="w-4 h-4" />
          ล้างค่าเริ่มต้น
        </button>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-md p-4 mb-5">
        <label className="block text-sm font-semibold text-[#0B2545] mb-1">
          รหัสระเบียบสหกรณ์ที่ใช้ประเมิน (coop_id)
        </label>
        <input
          type="text"
          name="coop_id"
          value={formData.coop_id}
          onChange={handleChange}
          placeholder="เช่น default หรือ coop-1"
          className="w-full sm:max-w-xs rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:border-teal-600 focus:outline-none"
        />
        <p className="text-xs text-slate-500 mt-1">
          หากระบุรหัสที่ยังไม่ได้ตั้งค่าไว้ ระบบจะใช้เกณฑ์มาตรฐาน (default) และแจ้งให้ทราบบนหน้าผลลัพธ์
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* หมวดที่ 1 */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-teal-800 bg-teal-50 px-3 py-1.5 rounded-md">
            1. ข้อมูลส่วนบุคคลและรายได้
          </h3>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">อายุผู้ขอสินเชื่อ (ปี)</label>
            <input
              type="number"
              name="age"
              min="18"
              max="75"
              required
              value={formData.age}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">รายได้รวมต่อเดือน (บาท)</label>
            <input
              type="number"
              name="monthly_income"
              min="1000"
              required
              value={formData.monthly_income}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">จำนวนสมาชิกในครอบครัว (คน)</label>
            <input
              type="number"
              name="family_members"
              min="1"
              max="20"
              required
              value={formData.family_members}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">กลุ่มอาชีพ</label>
            <select
              name="occupation"
              value={formData.occupation}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:border-teal-600 focus:outline-none"
            >
              <option value="ข้าราชการ/รัฐวิสาหกิจ">ข้าราชการ/รัฐวิสาหกิจ</option>
              <option value="พนักงานเอกชน">พนักงานเอกชน</option>
              <option value="เจ้าของธุรกิจ/ค้าขาย">เจ้าของธุรกิจ/ค้าขาย</option>
              <option value="อาชีพอิสระ/เกษตรกร">อาชีพอิสระ/เกษตรกร</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">ประเภทหลักประกัน/ผู้ค้ำ</label>
            <select
              name="guarantor_type"
              value={formData.guarantor_type}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:border-teal-600 focus:outline-none"
            >
              <option value="ข้าราชการ">ข้าราชการ</option>
              <option value="เงินฝาก 100%">เงินฝาก 100%</option>
              <option value="โฉนดที่ดิน">โฉนดที่ดิน</option>
              <option value="พนักงานเอกชน">พนักงานเอกชน</option>
              <option value="บุคคลทั่วไป">บุคคลทั่วไป</option>
            </select>
          </div>
        </div>

        {/* หมวดที่ 2 */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-teal-800 bg-teal-50 px-3 py-1.5 rounded-md">
            2. รายละเอียดวงเงินสินเชื่อ
          </h3>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">วงเงินสินเชื่อที่ขอ (บาท)</label>
            <input
              type="number"
              name="financing_amount"
              min="5000"
              required
              value={formData.financing_amount}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">ระยะเวลาผ่อนชำระ (งวด/เดือน)</label>
            <select
              name="financing_tenure_months"
              value={formData.financing_tenure_months}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:border-teal-600 focus:outline-none"
            >
              {[12, 24, 36, 48, 60, 84, 120, 240].map((m) => (
                <option key={m} value={m}>
                  {m} เดือน ({m / 12} ปี)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">ประเภทสินเชื่อ</label>
            <select
              name="financing_type"
              value={formData.financing_type}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:border-teal-600 focus:outline-none"
            >
              <option value="Personal">Personal (สินเชื่อส่วนบุคคล)</option>
              <option value="Business">Business (สินเชื่อเพื่อธุรกิจ/การลงทุน)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">มูลค่าหลักประกันประเมิน (บาท)</label>
            <input
              type="number"
              name="collateral_value"
              min="0"
              required
              value={formData.collateral_value}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">ระยะห่างจากสาขาสหกรณ์ (กม.)</label>
            <input
              type="number"
              name="business_distance_km"
              min="0"
              required
              value={formData.business_distance_km}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        {/* หมวดที่ 3 */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-teal-800 bg-teal-50 px-3 py-1.5 rounded-md">
            3. ประวัติสมาชิกและวินัยทางการเงิน
          </h3>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">อายุการเป็นสมาชิก (เดือน)</label>
            <input
              type="number"
              name="membership_months"
              min="0"
              required
              value={formData.membership_months}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">ทุนเรือนหุ้นสะสม (บาท)</label>
            <input
              type="number"
              name="share_capital"
              min="0"
              required
              value={formData.share_capital}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">ระยะเวลาออมต่อเนื่อง (เดือน)</label>
            <input
              type="number"
              name="consecutive_saving_months"
              min="0"
              required
              value={formData.consecutive_saving_months}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              สัดส่วนทุนส่วนตัวต่อโครงการ ({formData.own_capital_percent}%)
            </label>
            <input
              type="range"
              name="own_capital_percent"
              min="0"
              max="50"
              value={formData.own_capital_percent}
              onChange={handleChange}
              className="w-full accent-teal-600 mt-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">ประวัติค้างชำระในอดีต (ครั้ง)</label>
            <input
              type="number"
              name="historical_late_payments"
              min="0"
              required
              value={formData.historical_late_payments}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center gap-2 bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold px-6 py-2.5 rounded-md shadow-xs transition disabled:opacity-50"
        >
          <Calculator className="w-4 h-4" />
          {isLoading ? "กำลังประมวลผล..." : "ประมวลผลการประเมินสินเชื่อ"}
        </button>
      </div>
    </form>
  );
}