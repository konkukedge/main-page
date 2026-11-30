const RULES_DOC_ID = '1F6h8GPD33YiaAaUE9PJu_3gsRF6oyp9UHpVxQgDp-YY';
export const RULES_DOC_URL = `https://docs.google.com/document/d/${RULES_DOC_ID}/edit`;
const RULES_EXPORT_URL = `https://docs.google.com/document/d/${RULES_DOC_ID}/export?format=txt`;

export interface ListItem {
  text: string;
  children: ListItem[];
}

export type Block =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: ListItem[] };

export interface DocSection {
  title: string | null;
  blocks: Block[];
}

export interface FetchRulesResult {
  sections: DocSection[];
  error: string | null;
}

const SECTION_RE = /^\d+\.\s+(.+)$/;
const BULLET_RE = /^(\s*)[*●○■-]\s+(.+)$/;
const INDENT_WIDTH = 3; // Google Docs txt export indents each nested bullet by 3 spaces

/**
 * Parses the plain-text export of a Google Doc.
 * "1. 제목" lines start a section; "* 항목" lines become (nested) list items;
 * anything else becomes a paragraph.
 */
export const parseDocText = (raw: string): DocSection[] => {
  const lines = raw.replace(/^﻿/, '').split(/\r?\n/);
  const sections: DocSection[] = [];
  let current: DocSection = { title: null, blocks: [] };
  // Stack of the most recent item at each depth, for nesting bullets
  let stack: ListItem[] = [];

  const currentList = (): ListItem[] => {
    const last = current.blocks[current.blocks.length - 1];
    if (last?.type === 'list') return last.items;
    const list: Block = { type: 'list', items: [] };
    current.blocks.push(list);
    stack = [];
    return list.items;
  };

  for (const line of lines) {
    if (!line.trim()) continue;

    const bullet = line.match(BULLET_RE);
    if (bullet) {
      const items = currentList();
      const depth = Math.floor(bullet[1].length / INDENT_WIDTH);
      const item: ListItem = { text: bullet[2].trim(), children: [] };
      const parent = depth > 0 ? stack[Math.min(depth, stack.length) - 1] : undefined;
      if (parent) {
        parent.children.push(item);
        stack = [...stack.slice(0, Math.min(depth, stack.length)), item];
      } else {
        items.push(item);
        stack = [item];
      }
      continue;
    }

    const section = line.trim().match(SECTION_RE);
    if (section) {
      if (current.title !== null || current.blocks.length) sections.push(current);
      current = { title: section[1].trim(), blocks: [] };
      stack = [];
      continue;
    }

    current.blocks.push({ type: 'paragraph', text: line.trim() });
    stack = [];
  }

  if (current.title !== null || current.blocks.length) sections.push(current);
  return sections;
};

export const fetchRules = async (): Promise<FetchRulesResult> => {
  try {
    const response = await fetch(RULES_EXPORT_URL, { next: { revalidate: 3600 } }); // Revalidate every hour
    if (!response.ok) {
      throw new Error(`Failed to fetch Google Doc: ${response.status} ${response.statusText}`);
    }
    const sections = parseDocText(await response.text());
    if (!sections.length) throw new Error('Fetched document is empty.');
    return { sections, error: null };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Error fetching rules document:', errorMessage);
    return { sections: [], error: errorMessage };
  }
};
