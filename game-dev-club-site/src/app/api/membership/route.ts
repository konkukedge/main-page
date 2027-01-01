import { NextResponse } from "next/server";
import { isStudentId, lookupMembership } from "@/lib/membership";

export const maxDuration = 20;

// 학번이 주소나 접속 기록에 남지 않도록 POST 로 받는다
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const studentId = body?.studentId;
  if (!isStudentId(studentId)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  try {
    return NextResponse.json({ status: await lookupMembership(studentId) });
  } catch (error) {
    console.error("회원 조회 실패:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "unavailable" }, { status: 502 });
  }
}
