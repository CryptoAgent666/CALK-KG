import React, { useId, useRef, useState } from 'react';

/**
 * Подсказка «ⓘ» у полей калькуляторов — одна на все страницы.
 *
 * - Текст переносится: `w-max` + ограничение ширины (раньше `whitespace-nowrap`
 *   при `max-w-xs` обрезал конец длинной подсказки).
 * - Не выходит за экран: ширина не больше `100vw - 1rem`, а коробка, центрированная
 *   над иконкой, сдвигается внутрь экрана, если упирается в край (на 375px у правого
 *   края она уезжала за viewport, и `overflow-x: hidden` у html/body её срезал).
 *   Стрелка остаётся над иконкой.
 * - Открывается наведением, фокусом с клавиатуры и тапом (onClick нужен iOS Safari,
 *   чтобы тап по некликабельному элементу включал :hover).
 *
 * Сдвиг считается только в обработчиках событий: при SSR (Node) window/document нет.
 */
const EDGE_PX = 8;

interface InfoTooltipProps {
  text: React.ReactNode;
  children: React.ReactNode;
}

const InfoTooltip = ({ text, children }: InfoTooltipProps) => {
  const id = useId();
  const boxRef = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);

  const place = () => {
    const box = boxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    // Положение коробки без текущего сдвига (ширина от сдвига не зависит).
    const left = rect.left - shift;
    const right = rect.right - shift;
    const viewport = document.documentElement.clientWidth;
    let next = 0;
    if (right > viewport - EDGE_PX) next = viewport - EDGE_PX - right;
    if (left + next < EDGE_PX) next = EDGE_PX - left;
    if (next !== shift) setShift(next);
  };

  return (
    <span
      className="group/tip relative inline-flex items-center"
      tabIndex={0}
      aria-describedby={id}
      onMouseEnter={place}
      onFocus={place}
      onClick={place}
      onKeyDown={(e) => {
        if (e.key === 'Escape') e.currentTarget.blur();
      }}
    >
      {children}
      <span
        ref={boxRef}
        id={id}
        role="tooltip"
        className="absolute bottom-full left-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-sm font-normal text-left rounded-lg opacity-0 group-hover/tip:opacity-100 group-focus/tip:opacity-100 transition-opacity duration-200 pointer-events-none w-max max-w-[min(20rem,calc(100vw-1rem))] z-10"
        style={{ transform: `translateX(calc(-50% + ${shift}px))` }}
      >
        {text}
        <span
          className="absolute top-full border-4 border-transparent border-t-gray-800"
          style={{ left: `calc(50% - ${shift}px)`, transform: 'translateX(-50%)' }}
        />
      </span>
    </span>
  );
};

export default InfoTooltip;
