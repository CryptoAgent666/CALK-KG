// ============================================================================
// АВТОКРЕДИТЫ ФИЗЛИЦАМ В БАНКАХ КР (сомы)
// ============================================================================
// Сверено 2026-12-07 по страницам самих банков. Банк Азии, Бакай, Демир, АБанк и Бай-Тушум читались
// через r.jina.ai (у Бакая условия — из JSON калькулятора в HTML страницы). Мбанк недоступен ни напрямую,
// ни через прокси: его условия — по снимку web.archive.org 24.11.2026.
// Прежняя таблица не проверялась: «ФКУР», «Экономбанк» и «БТА Банк» отсутствуют в списке коммерческих
// банков НБКР на 01.12.2026 (nbkr.kg/index1.jsp?item=69), «RSK Bank» теперь Мбанк.
//
// Что берём: номинальную ставку «от» в сомах для ОБЫЧНОГО клиента. Не берём: ставки для зарплатных
// проектов (Бакай 23 вместо 24, Демир 20–21 вместо 21–22), скидки за страхование залога (Мбанк 17–19
// вместо 23), программы отдельных дилеров (у Демира «Кредит на авто из салона» — свои условия у каждого
// автоцентра, «от 0%»), зелёные автокредиты на электромобили (Демир, Бай-Тушум «Green Drive»,
// Дос-Кредобанк «Экоавто»), исламское автофинансирование (Мбанк MIslamic), бизнес-автокредиты.
// Сумма в таблице — сумма КРЕДИТА (цена авто минус взнос). Если у банка несколько продуктов, таблица
// берёт подходящий под сумму и срок с самой низкой ставкой.
// rateTo — когда банк публикует диапазон («21–22%»); платёж считаем по нижней границе.
//
// ⚠️ Не включены: KICB — отдельного автокредита нет (покупка авто — одна из целей «Персонального»
// потребкредита под залог недвижимости, он в таблице потребкредитов); Дос-Кредобанк — есть только
// зелёный «Экоавто»; Оптима Банк — optimabank.kg 07.12.2026 не отвечает ни напрямую, ни через прокси,
// последние снимки архива — июль–август 2026, страницы автокредита в них нет.
// ⚠️ Бакай: «Кредит наличными на автомобиль» (с пробегом, под залог авто; 50 000–10 млн, 24%) не
// записан — на те же суммы и сроки всегда дешевле «из автосалона» (18,5%), таблица его не выбрала бы.
// Если калькулятор начнёт различать «салон / с рук» — добавить.
// ⚠️ Демир: в списке автокредитов «Стандарт» подписан «от 22%», на странице продукта для
// незарплатных клиентов — «от 21%-22%»; берём страницу продукта (диапазон 21–22).
// ⚠️ Ставки по кредитам меняются — сверять ежеквартально. Перечень банков — по реестру НБКР.
// ============================================================================

export const AUTO_LOAN_OFFERS_AS_OF = '2026-12-07';

export interface AutoLoanProduct {
  /** Название продукта, как на сайте банка */
  product: string;
  /** Сумма кредита от, сом (включительно); нет — банк не указывает минимум */
  minAmount?: number;
  /** Сумма кредита до, сом (включительно); нет — верхнего предела на сайте нет */
  maxAmount?: number;
  /** Номинальная ставка «от», % годовых, сомы */
  rate: number;
  /** Верх диапазона, если банк публикует «21–22%» */
  rateTo?: number;
  maxTermMonths: number;
  url: string;
}

export interface AutoLoanOffer {
  /** Ключ bank_* в translations-ru.ts / translations-ky.ts */
  nameKey: string;
  products: AutoLoanProduct[];
}

export const AUTO_LOAN_OFFERS: AutoLoanOffer[] = [
  {
    // Срок зависит от возраста авто, до 5 лет; взнос от 30%. Верхнего предела суммы на сайте нет.
    nameKey: 'bank_ayil',
    products: [
      { product: '«Автокредитование»', minAmount: 500_001, rate: 22, maxTermMonths: 60, url: 'https://abank.kg/ru/credit/potrebitelskie-kredity/avtokreditovanie' },
    ],
  },
  {
    // Срок 3–60 мес; стоимость авто до 2 850 000 сом.
    nameKey: 'bank_asia',
    products: [
      { product: '«Автокредит»', minAmount: 100_000, maxAmount: 2_000_000, rate: 23, maxTermMonths: 60, url: 'https://www.bankasia.kg/ru/loan/avtokredit/' },
    ],
  },
  {
    // Покупка в автосалонах-партнёрах банка; 18,5% одинаково для зарплатных и сторонних клиентов.
    nameKey: 'bank_bakay',
    products: [
      { product: '«Кредит на автомобиль из автосалона»', minAmount: 15_000, maxAmount: 18_000_000, rate: 18.5, maxTermMonths: 60, url: 'https://bakai.kg/ru/credits/auto/partners/' },
    ],
  },
  {
    // Срок 6–60 мес; новое авто — взнос от 20%, подержанное — 40–50%.
    nameKey: 'bank_demir',
    products: [
      { product: '«Кредит на авто «Стандарт»»', minAmount: 50_000, rate: 21, rateTo: 22, maxTermMonths: 60, url: 'https://www.demirbank.kg/ru/retail/loans/standard-car-loan' },
    ],
  },
  {
    // 23% — без страхования залога; со страхованием 17–19% в зависимости от суммы и взноса.
    nameKey: 'bank_mbank',
    products: [
      { product: '«Автокредит»', minAmount: 250_000, maxAmount: 5_000_000, rate: 23, maxTermMonths: 48, url: 'https://mbank.kg/credits/avtokredity' },
    ],
  },
  {
    // До 5 млн — новые авто из салона; подержанные — до 3 млн. Взнос от 20%.
    nameKey: 'bank_baitushum',
    products: [
      { product: '«Автокредит»', minAmount: 100_000, maxAmount: 5_000_000, rate: 21.5, maxTermMonths: 36, url: 'https://www.baitushum.kg/ru/avtokredit/' },
    ],
  },
];

export type AutoLoanOfferMatch =
  | { kind: 'ok'; product: AutoLoanProduct }
  | { kind: 'amount'; minAmount?: number; maxAmount?: number }
  | { kind: 'term'; maxTermMonths: number };

/** Продукт банка с самой низкой ставкой, подходящий под сумму кредита и срок; иначе — почему не подходит. */
export function matchAutoLoanOffer(offer: AutoLoanOffer, amount: number, termMonths: number): AutoLoanOfferMatch {
  const byAmount = offer.products.filter(p =>
    amount >= (p.minAmount ?? 0) && (p.maxAmount === undefined || amount <= p.maxAmount));
  if (byAmount.length === 0) {
    const mins = offer.products.map(p => p.minAmount ?? 0);
    const maxes = offer.products.map(p => p.maxAmount);
    return {
      kind: 'amount',
      minAmount: Math.min(...mins) || undefined,
      maxAmount: maxes.some(m => m === undefined) ? undefined : Math.max(...(maxes as number[])),
    };
  }
  const byTerm = byAmount.filter(p => termMonths <= p.maxTermMonths);
  if (byTerm.length === 0) {
    return { kind: 'term', maxTermMonths: Math.max(...byAmount.map(p => p.maxTermMonths)) };
  }
  return { kind: 'ok', product: byTerm.reduce((best, p) => (p.rate < best.rate ? p : best)) };
}
