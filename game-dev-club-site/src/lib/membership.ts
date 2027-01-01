export type MembershipStatus = "full" | "associate" | "none";

export const isStudentId = (value: unknown): value is string => typeof value === "string" && /^\d{9}$/.test(value);

const isStatus = (value: unknown): value is MembershipStatus =>
  value === "full" || value === "associate" || value === "none";

/**
 * 비공개 명부에 붙은 Apps Script(apps-script/membership.gs)에 회원 구분을 묻는다.
 * 비밀 키를 쓰므로 서버에서만 호출한다.
 */
export async function lookupMembership(studentId: string): Promise<MembershipStatus> {
  const url = process.env.MEMBERSHIP_SCRIPT_URL;
  const secret = process.env.MEMBERSHIP_SECRET;
  if (!url || !secret) throw new Error("MEMBERSHIP_SCRIPT_URL / MEMBERSHIP_SECRET 환경 변수가 없습니다");

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret, studentId }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Apps Script 응답 오류: ${response.status}`);

  // Apps Script 는 오류도 200 으로 돌려주므로 본문을 확인한다
  const data = await response.json();
  if (!isStatus(data?.status)) throw new Error(`Apps Script 오류: ${data?.error ?? "알 수 없는 응답"}`);
  return data.status;
}
