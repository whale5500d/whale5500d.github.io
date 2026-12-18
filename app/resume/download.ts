import { fileBaseName, type ResumeContent } from './content';
import { defaultTemplate } from './template';

export type ResumeFormat = 'pdf' | 'docx';

// 생성 라이브러리와 글꼴은 버튼을 누를 때 내려받는다. 파일은 방문자의 브라우저에서 만들며 서버로 요청이 나가지 않는다 (ADR-0001).
export async function downloadResume(resume: ResumeContent, format: ResumeFormat, photoUrl?: string) {
  let photo: Uint8Array | undefined;
  if (photoUrl) {
    const res = await fetch(photoUrl);
    if (!res.ok) throw new Error(`사진을 불러오지 못했습니다: ${photoUrl}`);
    photo = new Uint8Array(await res.arrayBuffer());
  }
  const blob =
    format === 'pdf'
      ? new Blob([(await (await import('./pdf')).renderPdf(resume, defaultTemplate, photo)) as BlobPart], { type: 'application/pdf' })
      : await (await import('./docx')).renderDocx(resume, defaultTemplate, photo);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileBaseName(resume)}.${format}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
