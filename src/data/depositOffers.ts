// ============================================================================
// СРОЧНЫЕ ДЕПОЗИТЫ ФИЗЛИЦ В БАНКАХ КР (сомы)
// ============================================================================
// Сверено 2026-12-04 по страницам самих банков (у АБанка — по API сайта, у Банка Азии и KICB —
// через прокси/браузер, сайты режут прямые запросы). Прежняя таблица не проверялась и
// содержала несуществующие «ФКУР» и «Экономбанк».
// rateKgs — ставка для срока termKgsMonths (12 мес, а если у продукта нет 12 — ближайший 13):
// сравниваем годовые вклады, а не максимумы на 3–7 лет. usdMax — максимальная ставка в долларах
// по продукту (у разных банков на разный срок).
// ⚠️ Ставки по вкладам меняются часто — сверять ежеквартально. Элдик поднял ставки 17.11.2026;
// у Банка Азии акция 15% до 31.12.2026 только в головном филиале — в таблицу не берём.
// Гарантия вкладов — 1 000 000 сом (deposit.kg), это отдельно в тексте страницы.
// ============================================================================

export const DEPOSIT_OFFERS_AS_OF = '2026-12-04';

export interface DepositOffer {
  bank: string;
  product: string;
  rateKgs: number;
  termKgsMonths: number;
  usdMax?: number;
  url: string;
}

export const DEPOSIT_OFFERS: DepositOffer[] = [
  { bank: 'Мбанк', product: '«Срочный»', rateKgs: 14, termKgsMonths: 12, usdMax: 3, url: 'https://mbank.kg/deposits/srochnyj-fiz' },
  { bank: 'Банк Азии', product: '«Азия-Онлайн»', rateKgs: 14, termKgsMonths: 12, usdMax: 4, url: 'https://www.bankasia.kg/ru/deposit/azija-onlajn/' },
  { bank: 'KICB', product: '«Срочный»', rateKgs: 14, termKgsMonths: 13, usdMax: 3, url: 'https://kicb.net/private/retail-deposits/srochny/srochnyy-depozit/' },
  { bank: 'Бакай Банк', product: '«Онлайн депозит»', rateKgs: 13, termKgsMonths: 12, usdMax: 1.5, url: 'https://bakai.kg/deposits/online/online-deposit/' },
  { bank: 'Бай-Тушум', product: '«Уверенный доход»', rateKgs: 13, termKgsMonths: 12, usdMax: 4.5, url: 'https://www.baitushum.kg/ru/retail-banking/deposit-products/vklad-uverennyj-dohod/' },
  { bank: 'Демир Банк', product: '«Срочный»', rateKgs: 13, termKgsMonths: 12, usdMax: 3.5, url: 'https://demirbank.kg/ru/retail/deposits-and-investments/term-deposit' },
  { bank: 'Дос-Кредобанк', product: '«Бай Бол»', rateKgs: 13, termKgsMonths: 13, usdMax: 2.5, url: 'https://www.dcb.kg/ru/deposits/baybol' },
  { bank: 'АБанк (Айыл Банк)', product: '«Кенч»', rateKgs: 12, termKgsMonths: 12, usdMax: 2, url: 'https://abank.kg/ru/deposit/srochnyy-depozit-kench-2' },
  { bank: 'Оптима Банк', product: '«Оптимальный доход»', rateKgs: 12, termKgsMonths: 13, usdMax: 3.5, url: 'https://optimabank.kg/ru/for-individuals/deposits/optimal-income' },
  { bank: 'Элдик Банк', product: '«Сандык»', rateKgs: 11, termKgsMonths: 12, usdMax: 4.75, url: 'https://eldik.kg/ru/depozits/srochnyj-depozit-sandyk' },
];
