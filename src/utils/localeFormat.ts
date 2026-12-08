/**
 * Детерминированное форматирование дат, времени и чисел для ru/ky.
 *
 * НЕ передавать 'ky-KG' (и `language`) в toLocaleString / toLocaleDateString /
 * toLocaleTimeString / Intl.*: результат зависит от ICU конкретного движка.
 * Проверено 08.12.2026, Google Chrome против Node 25:
 *  - Chrome: new Date(2026, 11, 8).toLocaleDateString('ky-KG', { day: 'numeric', month: 'long' })
 *    → «December 8», (1234567.5).toLocaleString('ky-KG') → «1,234,567.5» (английский фолбэк);
 *  - Node: «8-декабрь» / «1 234 567,5».
 * Intl.*.supportedLocalesOf при этом «поддерживает» ky, так что проверкой он не служит.
 * WebView Android-приложения — тот же Chrome, а пустой список локалей ([] / undefined)
 * берёт язык системы, то есть у пользователя с киргизской системой тоже «December».
 *
 * Поэтому месяцы — своими массивами, время — вручную, числа — через ru-RU
 * (пробел между разрядами, запятая перед дробью; ru есть в ICU любого движка).
 */

export type UiLang = 'ru' | 'ky';

/** Локаль для чисел на обоих языках. */
export const NUMBER_LOCALE = 'ru-RU';

const MONTHS_RU_GENITIVE = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTHS_KY = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
  'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];

type DateInput = Date | string;

/** 'YYYY-MM-DD' разбирается как календарная дата, без сдвига часового пояса. */
function parts(date: DateInput): [number, number, number] {
  if (typeof date === 'string') {
    const [y, m, d] = date.slice(0, 10).split('-').map(Number);
    return [y, m - 1, d];
  }
  return [date.getFullYear(), date.getMonth(), date.getDate()];
}

/** «8 декабря 2026 г.» / «8-декабрь 2026-жыл». */
export function formatLongDate(date: DateInput, lang: UiLang): string {
  const [y, m, d] = parts(date);
  return lang === 'ky' ? `${d}-${MONTHS_KY[m]} ${y}-жыл` : `${d} ${MONTHS_RU_GENITIVE[m]} ${y} г.`;
}

/** «07:05» — 24 часа на обоих языках. */
export function formatTime(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(date.getHours())}:${p(date.getMinutes())}`;
}

/** «1 234 567,5» на обоих языках. */
export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return value.toLocaleString(NUMBER_LOCALE, options);
}
