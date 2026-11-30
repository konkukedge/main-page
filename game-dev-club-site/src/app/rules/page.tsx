import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { fetchRules, RULES_DOC_URL, type ListItem } from "@/lib/googleDoc";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "회칙 | EDGE Game Dev Club",
  description: "건국대학교 게임 개발 동아리 EDGE 회칙",
};

const ItemList = ({ items }: { items: ListItem[] }) => (
  <ul>
    {items.map((item, i) => (
      <li key={i}>
        {item.text}
        {item.children.length > 0 && <ItemList items={item.children} />}
      </li>
    ))}
  </ul>
);

export default async function RulesPage() {
  const { sections, error } = await fetchRules();

  return (
    <div className="min-h-screen bg-dark-bg p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center text-brand-green hover:text-white mb-8">
          <ArrowLeft size={18} className="mr-2" />
          Back to Home
        </Link>
        <h1 className="text-5xl sm:text-7xl font-bold text-white tracking-tighter mb-8">회칙</h1>

        <div className="bg-light-bg p-6 sm:p-8 rounded-xl prose prose-invert max-w-none">
          {error ? (
            <p>회칙을 불러오지 못했습니다. 아래 원문 링크에서 확인해 주세요.</p>
          ) : (
            sections.map((section, i) => (
              <section key={i}>
                {section.title && (
                  <h2 className={i === 0 ? "!mt-0" : undefined}>
                    {i + 1}. {section.title}
                  </h2>
                )}
                {section.blocks.map((block, j) =>
                  block.type === "paragraph" ? (
                    <p key={j}>{block.text}</p>
                  ) : (
                    <ItemList key={j} items={block.items} />
                  )
                )}
              </section>
            ))
          )}
        </div>

        <div className="mt-4 text-right">
          <a
            href={RULES_DOC_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center text-sm text-gray-500 hover:text-brand-green transition-colors"
          >
            원문 보기
            <ExternalLink size={14} className="ml-1" />
          </a>
        </div>
      </div>
    </div>
  );
}
