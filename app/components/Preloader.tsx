import { Whale } from './Whale';

// 첫 진입 화면. CSS만으로 사라지므로 스크립트가 실패해도 화면을 가리지 않는다.
export function Preloader() {
  return (
    <div className="preloader" aria-hidden="true">
      <Whale />
      <svg className="wave" viewBox="0 0 240 16">
        <path d="M0 8q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0" />
      </svg>
    </div>
  );
}
