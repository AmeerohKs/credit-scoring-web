const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";
const API_KEY = import.meta.env.VITE_API_KEY || "";

function buildHeaders() {
  const headers = {
    "Content-Type": "application/json",
  };
  if (API_KEY) {
    headers["X-API-Key"] = API_KEY;
  }
  return headers;
}

export async function checkApiHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  if (!response.ok) {
    throw new Error("ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ API ได้");
  }
  return response.json();
}

export async function evaluateCreditApplication(payload) {
  const response = await fetch(`${API_BASE_URL}/api/v1/evaluate-credit`, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "เกิดข้อผิดพลาดในการส่งข้อมูลประเมินผล");
  }

  return response.json();
}

export async function fetchPortfolioSummary() {
  const response = await fetch(`${API_BASE_URL}/api/v1/portfolio-summary`, {
    headers: buildHeaders(),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "ไม่สามารถดึงข้อมูลสรุปพอร์ตสินเชื่อได้");
  }
  return response.json();
}

export async function fetchCoopRules(coopId = "default") {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/rules/${encodeURIComponent(coopId)}`,
    {
      headers: buildHeaders(),
    }
  );
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "ไม่สามารถดึงข้อมูลเกณฑ์ระเบียบสหกรณ์ได้");
  }
  return response.json();
}

export async function updateCoopRules(coopId, rulesPayload) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/rules/${encodeURIComponent(coopId)}`,
    {
      method: "PUT",
      headers: buildHeaders(),
      body: JSON.stringify(rulesPayload),
    }
  );
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "ไม่สามารถบันทึกเกณฑ์ระเบียบสหกรณ์ได้");
  }
  return response.json();
}
