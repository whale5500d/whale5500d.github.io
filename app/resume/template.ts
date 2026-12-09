// 양식: 이력서 내용과 별개인 글꼴, 색, 여백, 제목 스타일의 설정값. v1의 양식은 모두 1단이다.
export interface Template {
  id: string;
  pdfFont: { regular: string; bold: string }; // public/fonts의 글꼴 주소
  docxFont: string; // DOCX는 글꼴을 임베딩하지 않고 이름만 지정한다
  accent: string; // #rrggbb
  text: string;
  muted: string;
  marginPt: number; // PDF 여백(pt). A4 1단
  bodySizePt: number;
  nameSizePt: number;
  headingSizePt: number;
  headingRule: boolean; // 섹션 제목 아래 선
}

export const defaultTemplate: Template = {
  id: 'default',
  pdfFont: { regular: '/fonts/Pretendard-Regular-ks.ttf', bold: '/fonts/Pretendard-Bold-ks.ttf' },
  docxFont: '맑은 고딕',
  accent: '#1d4ed8',
  text: '#0f1219',
  muted: '#60739f',
  marginPt: 48,
  bodySizePt: 9.5,
  nameSizePt: 20,
  headingSizePt: 12,
  headingRule: true,
};
