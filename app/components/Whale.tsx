import { useId } from 'react';

// 고래 마스코트. 선 색은 글자색(currentColor)을 따른다.
// public/whale.svg(소개 색면)와 같은 선이므로 모양을 바꾸면 함께 고친다.
export function Whale({ className }: { className?: string }) {
  const mask = `whale${useId().replace(/\W/g, '')}`;
  return (
    <svg className={className} viewBox="140 140 680 680" role="img" aria-label="고래 마스코트">
      <g transform="translate(480 480) scale(1.18) translate(-491 -466)" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round">
        {/* 지느러미 안을 지나는 몸통 선을 가린다. */}
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="960" height="960">
          <rect width="960" height="960" fill="#fff" stroke="none" />
          <path d="M445 562C462 610 500 660 545 672C575 680 592 670 580 654C556 632 552 578 508 556Z" fill="#000" stroke="none" />
          <path d="M336 636C356 626 402 650 407 664C406 678 418 694 404 697C378 700 334 664 336 636Z" fill="#000" stroke="none" />
        </mask>
        <path pathLength={1} d="M222 520C206 508 214 496 218 478C232 402 290 354 368 354C445 354 490 395 530 432C562 462 590 472 618 460C652 444 660 405 632 390C598 374 572 345 576 302C578 288 588 287 596 297C616 322 650 312 670 340C690 312 730 326 752 297C760 287 770 290 770 304C772 356 740 385 705 397C680 408 678 425 678 455C678 570 570 660 430 660C340 660 260 610 224 540C214 520 232 514 252 518C295 526 340 552 374 524" mask={`url(#${mask})`} />
        <path pathLength={1} d="M374 524C398 530 410 566 445 562" />
        <path pathLength={1} d="M445 562C462 610 500 660 545 672C575 680 592 670 580 654C556 632 552 578 508 556" />
        <path pathLength={1} d="M508 556C560 596 650 556 675 488" />
        <path pathLength={1} d="M336 636C356 626 402 650 407 664C406 678 418 694 404 697C378 700 334 664 336 636Z" />
        <path pathLength={1} d="M370 354C366 335 374 325 372 310" />
        <g className="drop">
          <path pathLength={1} d="M362 320C360 290 336 268 318 273C302 280 318 296 334 298C350 303 358 310 362 320Z" />
        </g>
        <g className="drop">
          <path pathLength={1} d="M380 320C382 290 394 270 412 273C428 280 414 297 398 300C386 304 383 310 380 320Z" />
        </g>
        <g className="drop">
          <path pathLength={1} d="M367 274C354 258 354 236 367 232C382 234 376 256 367 274Z" />
        </g>
      </g>
    </svg>
  );
}
