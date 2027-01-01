import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MemberLookup from "@/components/MemberLookup";

export const metadata: Metadata = {
  title: "회원 조회 | EDGE Game Dev Club",
  description: "학번으로 EDGE 정회원·준회원 여부를 확인합니다.",
};

export default function MembershipPage() {
  return (
    <div className="min-h-screen bg-dark-bg p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center text-brand-green hover:text-white mb-8">
          <ArrowLeft size={18} className="mr-2" />
          Back to Home
        </Link>
        <div className="text-center mb-10">
          <h1 className="text-5xl sm:text-7xl font-bold text-white tracking-tighter">회원 조회</h1>
          <p className="text-brand-green text-lg mt-3">학번으로 회원 구분을 확인하세요</p>
        </div>
        <MemberLookup />
      </div>
    </div>
  );
}
