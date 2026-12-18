import { AlignmentType, BorderStyle, Document, ExternalHyperlink, ImageRun, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import type { ResumeContent } from './content';
import type { Template } from './template';

const hexNo = (c: string) => c.replace('#', '');

// 테두리 없는 2칸 표로 사진을 왼쪽, 머리글을 오른쪽에 놓는다. 폭은 twip.
function withPhoto(photo: Uint8Array, header: Paragraph[]) {
  const none = { style: BorderStyle.NONE, size: 0, color: 'auto' };
  const borders = { top: none, bottom: none, left: none, right: none };
  const widths = [2240, 7666]; // 합이 본문 폭(11906 - 좌우 여백 2000)
  // 3.5 × 4.5cm를 96dpi 픽셀로 적는다.
  const image = new ImageRun({ type: 'jpg', data: photo, transformation: { width: 132, height: 170 } });
  return new Table({
    width: { size: widths[0] + widths[1], type: WidthType.DXA },
    columnWidths: widths,
    borders: { ...borders, insideHorizontal: none, insideVertical: none },
    rows: [
      new TableRow({
        children: [[new Paragraph({ children: [image] })], header].map(
          (children, i) => new TableCell({ width: { size: widths[i], type: WidthType.DXA }, borders, children }),
        ),
      }),
    ],
  });
}

export async function renderDocx(resume: ResumeContent, template: Template, photo?: Uint8Array): Promise<Blob> {
  const font = { ascii: template.docxFont, eastAsia: template.docxFont, hAnsi: template.docxFont };
  const half = (pt: number) => Math.round(pt * 2); // docx의 글자 크기는 half-point
  const run = (text: string, o: { bold?: boolean; size?: number; color?: string } = {}) =>
    new TextRun({ text, font, bold: o.bold, size: half(o.size ?? template.bodySizePt), color: hexNo(o.color ?? template.text) });
  const para = (children: (TextRun | ExternalHyperlink)[], o: { after?: number; bullet?: number } = {}) =>
    new Paragraph({
      children,
      spacing: { after: o.after ?? 40 },
      ...(o.bullet !== undefined ? { bullet: { level: o.bullet } } : {}),
    });
  const heading = (value: string) =>
    new Paragraph({
      children: [run(value, { bold: true, size: template.headingSizePt, color: template.accent })],
      spacing: { before: 200, after: 80 },
      keepNext: true,
      border: template.headingRule
        ? { bottom: { style: BorderStyle.SINGLE, size: 6, color: hexNo(template.accent), space: 2 } }
        : undefined,
    });

  const header = [
    new Paragraph({ children: [run(resume.name, { bold: true, size: template.nameSizePt })], spacing: { after: 0 } }),
    para([run(resume.title, { size: 13, color: template.accent })], { after: 40 }),
    para([run(resume.contacts.map((c) => `${c.label} ${c.value}`).join('  ·  '), { color: template.muted })], { after: 120 }),
    para([run(resume.summary, { size: template.bodySizePt + 1 })], { after: 80 }),
  ];

  const children: (Paragraph | Table)[] = [
    ...(photo ? [withPhoto(photo, header)] : header),
    heading('핵심 성과'),
    ...resume.highlights.map((h) => para([run(h)], { bullet: 0 })),
    heading('기술'),
    para([run('주력  ', { bold: true }), run(resume.skills.primary.join(', '))]),
    para([run('사용 경험  ', { bold: true, color: template.muted }), run(resume.skills.used.join(', '), { color: template.muted })]),
  ];

  for (const section of resume.sections) {
    children.push(heading(section.heading));
    for (const entry of section.entries) {
      children.push(
        new Paragraph({
          children: [run(entry.title, { bold: true, size: template.bodySizePt + 1 }), ...(entry.period ? [run(`  |  ${entry.period}`, { color: template.muted })] : [])],
          spacing: { before: 100, after: 0 },
          keepNext: true,
        }),
      );
      if (entry.role) children.push(para([run(entry.role, { color: template.muted })], { after: 0 }));
      if (entry.stack?.length) children.push(para([run(`기술: ${entry.stack.join(', ')}`, { color: template.muted })], { after: 0 }));
      if (entry.url)
        children.push(
          para([new ExternalHyperlink({ link: entry.url, children: [run(entry.url, { color: template.accent })] })], { after: 40 }),
        );
      for (const item of entry.items) {
        if (item.title) children.push(new Paragraph({ children: [run(item.title, { bold: true })], spacing: { before: 40, after: 0 }, keepNext: true }));
        for (const b of item.bullets) {
          children.push(
            para([...(b.label ? [run(`${b.label}: `, { bold: true })] : []), run(b.text)], { bullet: 0 }),
          );
        }
      }
    }
  }

  const doc = new Document({
    title: `${resume.name} ${resume.title} 이력서`,
    creator: resume.name,
    styles: { default: { document: { run: { font, size: half(template.bodySizePt) } } } },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4, twip
            margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 },
          },
        },
        children,
      },
    ],
  });
  // 브라우저에서는 toBuffer(Node 전용)를 쓸 수 없다.
  return Packer.toBlob(doc);
}
