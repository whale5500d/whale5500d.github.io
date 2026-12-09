// 빌드한 곳과 브라우저의 시간대가 달라도 같은 날짜가 나오도록 한국 시간으로 고정한다.
export function FormattedDate({ date }: { date: Date }) {
  return (
    <time dateTime={date.toISOString()}>
      {date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'Asia/Seoul',
      })}
    </time>
  );
}
