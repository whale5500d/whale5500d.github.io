import { buildResume, fileBaseName, type RoleId } from './content';
import { defaultTemplate } from './template';

export type ResumeFormat = 'pdf' | 'docx';

// 생성 라이브러리와 글꼴은 버튼을 누를 때 내려받는다. 파일은 방문자의 브라우저에서 만들며 서버로 요청이 나가지 않는다 (ADR-0001).
export async function downloadResume(role: RoleId, format: ResumeFormat) {
  const resume = buildResume(role);
  const bytes =
    format === 'pdf'
      ? await (await import('./pdf')).renderPdf(resume, defaultTemplate)
      : await (await import('./docx')).renderDocx(resume, defaultTemplate);
  const type = format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileBaseName(resume)}.${format}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
