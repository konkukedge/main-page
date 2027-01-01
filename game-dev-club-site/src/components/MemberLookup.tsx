"use client";

import { useState, type FormEvent } from "react";
import { isStudentId, type MembershipStatus } from "@/lib/membership";

type View =
  | { kind: "idle" | "loading" | "invalid" | "error" }
  | { kind: "result"; studentId: string; status: MembershipStatus };

const MEMBER = {
  full: { label: "정회원", border: "border-brand-green", text: "text-brand-green" },
  associate: { label: "준회원", border: "border-brand-purple", text: "text-purple-300" },
};

const CARD = "mt-5 rounded-xl border bg-light-bg px-6 py-7 text-center break-keep";

function Result({ studentId, status }: { studentId: string; status: MembershipStatus }) {
  if (status === "none") {
    return (
      <div className={`${CARD} border-gray-700`}>
        <p className="text-gray-400">학번 {studentId}</p>
        <p className="mt-1 text-xl font-bold">명부에서 찾을 수 없는 학번입니다</p>
        <p className="mt-2 text-gray-300">학번을 다시 확인하고, 맞게 입력했다면 운영진에게 연락해 주세요.</p>
      </div>
    );
  }

  const member = MEMBER[status];
  return (
    <div className={`${CARD} ${member.border}`}>
      <p className="text-gray-400">학번 {studentId}</p>
      <p className={`mt-1 text-5xl font-extrabold tracking-tight ${member.text}`}>{member.label}</p>
      <p className="mt-6 border-t border-gray-700 pt-4 text-sm text-gray-400">
        결과가 잘못된 것 같다면 운영진에게 연락해 주세요.
      </p>
    </div>
  );
}

export default function MemberLookup() {
  const [input, setInput] = useState("");
  const [view, setView] = useState<View>({ kind: "idle" });
  const loading = view.kind === "loading";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const studentId = input;
    if (!isStudentId(studentId)) return setView({ kind: "invalid" });

    setView({ kind: "loading" });
    try {
      const response = await fetch("/api/membership", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const { status } = await response.json();
      setView({ kind: "result", studentId, status });
    } catch {
      setView({ kind: "error" });
    }
  };

  return (
    <form onSubmit={submit} noValidate className="max-w-lg mx-auto">
      <label htmlFor="student-id" className="block mb-2 text-sm text-gray-400">
        학번
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id="student-id"
          value={input}
          onChange={(e) => setInput(e.target.value.replace(/\D/g, "").slice(0, 9))}
          inputMode="numeric"
          autoComplete="off"
          placeholder="9자리 숫자"
          aria-invalid={view.kind === "invalid"}
          className="h-14 sm:flex-1 min-w-0 rounded-xl border border-gray-700 bg-light-bg px-4 text-xl font-semibold tracking-wide text-white placeholder:font-normal placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-green"
        />
        <button
          type="submit"
          disabled={loading}
          className="h-14 shrink-0 rounded-xl bg-brand-purple px-7 font-bold text-white transition-colors hover:bg-purple-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-green disabled:opacity-60"
        >
          {loading ? "조회 중…" : "조회"}
        </button>
      </div>

      <div aria-live="polite">
        {view.kind === "invalid" && (
          <p className="mt-2 text-sm text-orange-400">학번 9자리를 숫자로 입력해 주세요.</p>
        )}
        {view.kind === "error" && (
          <div className={`${CARD} border-gray-700`}>
            <p className="text-xl font-bold">지금은 조회할 수 없습니다</p>
            <p className="mt-2 text-gray-300">
              잠시 후 다시 시도해 주세요. 계속되면 운영진에게 연락해 주세요.
            </p>
          </div>
        )}
        {view.kind === "result" && <Result studentId={view.studentId} status={view.status} />}
      </div>
    </form>
  );
}
