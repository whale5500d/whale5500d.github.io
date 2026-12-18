import fontkit from '@pdf-lib/fontkit';
import { type PDFFont, PDFDocument, type PDFPage, rgb } from 'pdf-lib';
import type { ResumeContent } from './content';
import type { Template } from './template';

const A4 = { w: 595.28, h: 841.89 };
const PHOTO = { w: 99.2, h: 127.6, gap: 14 }; // 3.5 × 4.5cm 증명사진
const hex = (c: string) => rgb(...([1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as [number, number, number]));

// 공백(어절) 기준으로 나누고, 한 어절이 너무 길면 글자 단위로 자른다. 금칙 처리는 하지 않는다.
function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = '';
  for (const word of text.split(' ')) {
    const joined = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(joined, size) <= maxWidth) {
      current = joined;
      continue;
    }
    if (current) lines.push(current);
    current = '';
    if (font.widthOfTextAtSize(word, size) <= maxWidth) {
      current = word;
      continue;
    }
    let part = '';
    for (const ch of word) {
      if (font.widthOfTextAtSize(part + ch, size) > maxWidth) {
        lines.push(part);
        part = ch;
      } else part += ch;
    }
    current = part;
  }
  if (current) lines.push(current);
  return lines;
}

export async function renderPdf(resume: ResumeContent, template: Template, photo?: Uint8Array): Promise<Uint8Array> {
  const [regularBytes, boldBytes] = await Promise.all(
    [template.pdfFont.regular, template.pdfFont.bold].map(async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`글꼴을 불러오지 못했습니다: ${url}`);
      return res.arrayBuffer();
    }),
  );
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  // pdf-lib의 부분 집합 옵션은 한글이 깨지므로 미리 줄인 글꼴을 통째로 넣는다.
  const regular = await pdf.embedFont(regularBytes, { subset: false });
  const bold = await pdf.embedFont(boldBytes, { subset: false });
  const known = new Set(regular.getCharacterSet());
  // 글꼴에 없는 글자는 빈칸이 되므로 바꾸거나 뺀다.
  const safe = (s: string) =>
    [...s.replace(/−/g, '-').replace(/[  ]/g, ' ')].filter((ch) => known.has(ch.codePointAt(0)!)).join('');

  const { marginPt: M, bodySizePt: body } = template;
  const width = A4.w - 2 * M;
  let page: PDFPage = pdf.addPage([A4.w, A4.h]);
  let y = A4.h - M;

  const ensure = (height: number) => {
    if (y - height < M) {
      page = pdf.addPage([A4.w, A4.h]);
      y = A4.h - M;
    }
  };
  const text = (
    value: string,
    o: { font?: PDFFont; size?: number; indent?: number; color?: string; gapAfter?: number; marker?: string; link?: string } = {},
  ) => {
    const { font = regular, size = body, indent = 0, color = template.text, gapAfter = 2, marker, link } = o;
    const lineHeight = size * 1.5;
    const inner = indent + (marker ? 9 : 0);
    const lines = wrap(safe(value), font, size, width - inner);
    lines.forEach((line, i) => {
      ensure(lineHeight);
      if (marker && i === 0) page.drawText(marker, { x: M + indent, y: y - size, size, font, color: hex(color) });
      page.drawText(line, { x: M + inner, y: y - size, size, font, color: hex(color) });
      if (link && i === 0) {
        const w = font.widthOfTextAtSize(line, size);
        page.drawLine({ start: { x: M + inner, y: y - size - 1 }, end: { x: M + inner + w, y: y - size - 1 }, thickness: 0.4, color: hex(color) });
      }
      y -= lineHeight;
    });
    y -= gapAfter;
  };
  const heading = (value: string) => {
    ensure(template.headingSizePt * 1.5 + 12);
    y -= 8;
    text(value, { font: bold, size: template.headingSizePt, color: template.accent, gapAfter: 1 });
    if (template.headingRule) {
      page.drawLine({ start: { x: M, y: y + 1 }, end: { x: A4.w - M, y: y + 1 }, thickness: 0.6, color: hex(template.accent) });
      y -= 4;
    }
  };

  // 사진은 왼쪽 위에 놓고, 이름부터 요약까지는 그 오른쪽에 쓴다.
  const indent = photo ? PHOTO.w + PHOTO.gap : 0;
  const top = y;
  if (photo) page.drawImage(await pdf.embedJpg(photo), { x: M, y: top - PHOTO.h, width: PHOTO.w, height: PHOTO.h });
  text(resume.name, { font: bold, size: template.nameSizePt, indent, gapAfter: 0 });
  text(resume.title, { size: 13, color: template.accent, indent, gapAfter: 2 });
  text(resume.contacts.map((c) => `${c.label} ${c.value}`).join('  ·  '), { size: body - 0.5, color: template.muted, indent, gapAfter: 6 });
  text(resume.summary, { size: body + 1, indent, gapAfter: 4 });
  if (photo) y = Math.min(y, top - PHOTO.h - 4);

  heading('핵심 성과');
  for (const h of resume.highlights) text(h, { marker: '•', indent: 2 });

  heading('기술');
  text(`주력  ${resume.skills.primary.join(', ')}`, { gapAfter: 2 });
  text(`사용 경험  ${resume.skills.used.join(', ')}`, { color: template.muted });

  for (const section of resume.sections) {
    heading(section.heading);
    for (const entry of section.entries) {
      ensure(body * 1.5 * 3);
      text(entry.period ? `${entry.title}  |  ${entry.period}` : entry.title, { font: bold, size: body + 1, gapAfter: 0 });
      if (entry.role) text(entry.role, { color: template.muted, gapAfter: 0 });
      if (entry.stack?.length) text(`기술: ${entry.stack.join(', ')}`, { color: template.muted, gapAfter: 0 });
      if (entry.url) text(entry.url, { color: template.accent, link: entry.url, gapAfter: 0 });
      y -= 2;
      for (const item of entry.items) {
        if (item.title) text(item.title, { font: bold, indent: 2, gapAfter: 0 });
        for (const b of item.bullets) {
          text(b.label ? `${b.label}: ${b.text}` : b.text, { marker: '•', indent: 6 });
        }
      }
      y -= 4;
    }
  }

  pdf.setTitle(`${resume.name} ${resume.title} 이력서`);
  pdf.setAuthor(resume.name);
  return pdf.save();
}
