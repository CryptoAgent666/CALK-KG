// ============================================================================
// ПОТРЕБИТЕЛЬСКИЕ КРЕДИТЫ ФИЗЛИЦАМ В БАНКАХ КР (сомы)
// ============================================================================
// Сверено 2026-12-07 по страницам самих банков. Банк Азии, KICB, Бакай и Бай-Тушум читались
// через r.jina.ai (Банк Азии отдаёт Cloudflare-блок прямым запросам, Бакай — таймаут), АБанк,
// Дос-Кредобанк и Демир — в браузере. Мбанк сейчас недоступен ни напрямую, ни через прокси/DATA_HUB:
// его условия — по снимкам web.archive.org 24.11.2026 (потребкредиты) и 12.11.2026 (онлайн-кредит).
// Прежняя таблица не проверялась: «ФКУР», «Экономбанк», «БТА Банк» и «Коммерческий Банк КЫРГЫЗСТАН»
// отсутствуют в списке коммерческих банков НБКР на 01.12.2026 (nbkr.kg/index1.jsp?item=69).
//
// Что берём: номинальную ставку «от» в сомах для ОБЫЧНОГО клиента. Не берём: ставки для зарплатных
// проектов (Бакай 17,8 / Демир 19 / KICB 18), скидки за страхование (Мбанк 17,99–20), программы
// лояльности (MBonus), акции (KICB «Персональный» 17% до 31.12.2026), рассрочки 0%, авто, ипотеку,
// бизнес- и целевые (зелёные, образовательные) кредиты.
// Ставка зависит от суммы, поэтому у банка несколько строк: таблица на странице берёт строку,
// подходящую под сумму и срок пользователя, с самой низкой ставкой.
// rateTo — когда банк публикует диапазон («19–20%») или ставка растёт с 37-го месяца; платёж
// считаем по нижней границе.
//
// ⚠️ Оптима Банк не включён: optimabank.kg 07.12.2026 не отвечает ни отсюда, ни через прокси и
// DATA_HUB; последний снимок архива — 22.07.2026 (от 21–22%, от 300–500 тыс.), это слишком старое.
// ⚠️ Дос-Кредобанк: в шапке страницы «от 23,0%», но таблица ставок того же продукта даёт 20–22%
// для 1–12 млн — берём таблицу (она подробнее).
// ⚠️ Ставки по кредитам меняются — сверять ежеквартально. Перечень банков — по реестру НБКР.
// ============================================================================

export const LOAN_OFFERS_AS_OF = '2026-12-07';

export interface LoanProduct {
  /** Название продукта, как на сайте банка */
  product: string;
  /** Сумма от, сом (включительно); нет — банк не указывает минимум */
  minAmount?: number;
  /** Сумма до, сом (включительно); нет — верхнего предела на сайте нет */
  maxAmount?: number;
  /** Номинальная ставка «от», % годовых, сомы */
  rate: number;
  /** Верх диапазона, если банк публикует «19–20%» */
  rateTo?: number;
  maxTermMonths: number;
  url: string;
}

export interface LoanOffer {
  /** Ключ bank_* в translations-ru.ts / translations-ky.ts */
  nameKey: string;
  products: LoanProduct[];
}

const ABANK = 'https://abank.kg/ru/credit/potrebitelskie-kredity/tirichilik';
const DCB = 'https://www.dcb.kg/ru/credits/potrebitelskiy/';
const MBANK = 'https://mbank.kg/credits/potrebitelskie-kredity';

export const LOAN_OFFERS: LoanOffer[] = [
  {
    // «Тиричилик» выдаётся только от 500 001 сом; меньших потребкредитов у АБанка нет (кроме рассрочки Zero 0%).
    nameKey: 'bank_ayil',
    products: [
      { product: '«Тиричилик»', minAmount: 500_001, maxAmount: 1_500_000, rate: 21, maxTermMonths: 60, url: ABANK },
      { product: '«Тиричилик»', minAmount: 1_500_001, maxAmount: 3_500_000, rate: 20, maxTermMonths: 60, url: ABANK },
      { product: '«Тиричилик»', minAmount: 3_500_001, rate: 19, maxTermMonths: 60, url: ABANK },
    ],
  },
  {
    nameKey: 'bank_dos_kredo',
    products: [
      { product: '«Потребительский»', minAmount: 5_000, maxAmount: 150_000, rate: 26.9, maxTermMonths: 24, url: DCB },
      { product: '«Потребительский»', minAmount: 150_001, maxAmount: 500_000, rate: 25, rateTo: 26.9, maxTermMonths: 36, url: DCB },
      { product: '«Потребительский»', minAmount: 500_001, maxAmount: 1_000_000, rate: 23, rateTo: 24, maxTermMonths: 60, url: DCB },
      { product: '«Потребительский»', minAmount: 1_000_001, maxAmount: 12_000_000, rate: 20, rateTo: 22, maxTermMonths: 60, url: DCB },
    ],
  },
  {
    // Линейка по суммам; «Экспресс 500» (25%) и «Кредит Онлайн»/«МИГ» (26%) дороже соседних строк — не нужны.
    nameKey: 'bank_asia',
    products: [
      { product: '«Легко»', maxAmount: 300_000, rate: 26, maxTermMonths: 36, url: 'https://www.bankasia.kg/ru/loan/kredit-legko/' },
      { product: '«Мини-700»', minAmount: 251_000, maxAmount: 700_000, rate: 22, maxTermMonths: 48, url: 'https://www.bankasia.kg/ru/loan/mini-700/' },
      { product: '«Стандарт-3500»', minAmount: 700_001, maxAmount: 3_500_000, rate: 19, rateTo: 20, maxTermMonths: 60, url: 'https://www.bankasia.kg/ru/loan/standart-3500/' },
      { product: '«VIP-7000»', minAmount: 3_500_001, maxAmount: 7_000_000, rate: 18, rateTo: 19, maxTermMonths: 60, url: 'https://www.bankasia.kg/ru/loan/vip-7000/' },
      { product: '«Супер VIP»', minAmount: 7_000_001, rate: 17, rateTo: 18, maxTermMonths: 60, url: 'https://www.bankasia.kg/ru/loan/super-vip/' },
    ],
  },
  {
    // «Персональный»: 19% на срок до 36 мес, с 37-го месяца +1% — отсюда rateTo 20.
    nameKey: 'bank_kicb',
    products: [
      { product: '«Онлайн кредит»', maxAmount: 200_000, rate: 20, maxTermMonths: 24, url: 'https://kicb.net/private/loans/mikrokredity/online-loans/' },
      { product: '«Микро на любые цели»', maxAmount: 1_000_000, rate: 22, maxTermMonths: 60, url: 'https://kicb.net/private/loans/mikrokredity/mikrokredit-mikro-kredit/' },
      { product: '«Персональный»', minAmount: 1_000_000, maxAmount: 25_000_000, rate: 19, rateTo: 20, maxTermMonths: 60, url: 'https://kicb.net/private/loans/investment/potrebitelskie-kredity-personalnyy/' },
    ],
  },
  {
    nameKey: 'bank_bakay',
    products: [
      { product: '«Деньги под рукой» (онлайн)', minAmount: 5_000, maxAmount: 200_000, rate: 21, maxTermMonths: 36, url: 'https://bakai.kg/ru/credits/cash/online/' },
      { product: '«Кредит наличными»', minAmount: 10_000, maxAmount: 1_000_000, rate: 23, maxTermMonths: 36, url: 'https://bakai.kg/ru/credits/cash/unsecured/' },
      { product: '«Кредит под залог на любые цели»', maxAmount: 10_000_000, rate: 21, rateTo: 22, maxTermMonths: 60, url: 'https://bakai.kg/ru/credits/cash-secured/personal/' },
    ],
  },
  {
    // «Стандартный»: 23% для клиентов вне зарплатных проектов на 6–36 мес (37–60 мес — только капремонт).
    nameKey: 'bank_demir',
    products: [
      { product: '«Онлайн-кредит»', maxAmount: 300_000, rate: 19.99, maxTermMonths: 36, url: 'https://demirbank.kg/ru/retail/loans/online-loan' },
      { product: '«Стандартный потребительский»', minAmount: 15_000, maxAmount: 700_000, rate: 23, maxTermMonths: 36, url: 'https://demirbank.kg/ru/retail/loans/loan-for-any-purpose' },
    ],
  },
  {
    // Ставки без страхования. «Под залог»: 18% первые 36 мес, с 37-го месяца 20% — отсюда rateTo 20.
    // «Беззалоговый» (до 500 000, 25%) дороже онлайн-кредита на те же суммы — не нужен.
    nameKey: 'bank_mbank',
    products: [
      { product: '«Онлайн-кредит»', maxAmount: 500_000, rate: 22, maxTermMonths: 36, url: 'https://mbank.kg/credits/online-kredit' },
      { product: '«Под поручительство»', maxAmount: 1_000_000, rate: 21, maxTermMonths: 48, url: MBANK },
      { product: '«Под залог недвижимости»', maxAmount: 5_000_000, rate: 18, rateTo: 20, maxTermMonths: 60, url: MBANK },
    ],
  },
  {
    nameKey: 'bank_baitushum',
    products: [
      { product: '«Потребительский»', minAmount: 5_000, maxAmount: 5_000_000, rate: 21, maxTermMonths: 36, url: 'https://www.baitushum.kg/ru/retail-banking/loan-products/consumer-loans/' },
    ],
  },
];

export type LoanOfferMatch =
  | { kind: 'ok'; product: LoanProduct }
  | { kind: 'amount'; minAmount?: number; maxAmount?: number }
  | { kind: 'term'; maxTermMonths: number };

/** Продукт банка с самой низкой ставкой, подходящий под сумму и срок; иначе — почему не подходит. */
export function matchLoanOffer(offer: LoanOffer, amount: number, termMonths: number): LoanOfferMatch {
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
