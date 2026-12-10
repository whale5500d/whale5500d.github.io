import { fileBaseName, type ResumeContent } from './content';
import { defaultTemplate } from './template';

export type ResumeFormat = 'pdf' | 'docx';

// 생성 라이브러리와 글꼴은 버튼을 누를 때 내려받는다. 파일은 방문자의 브라우저에서 만들며 서버로 요청이 나가지 않는다 (ADR-0001).
export async function downloadResume(resume: ResumeContent, format: ResumeFormat) {
  const blob =
    format === 'pdf'
      ? new Blob([(await (await import('./pdf')).renderPdf(resume, defaultTemplate)) as BlobPart], { type: 'application/pdf' })
      : await (await import('./docx')).renderDocx(resume, defaultTemplate);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileBaseName(resume)}.${format}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
