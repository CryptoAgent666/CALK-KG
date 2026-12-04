// «Что посчитать дальше» — 3 ручные связки сразу под результатом калькулятора.
// Зачем: на визит приходится 1,25 просмотра (GA4, ноябрь 2026), а «Похожие калькуляторы»
// стоят в самом низу, после статьи. Связки ведут и на калькуляторы, которые Google ещё не
// обошёл (досрочное погашение, больничный, декретные, стаж), — это ссылки из самых
// посещаемых страниц. id — из data/calculators.ts.

export interface NextStep {
  id: string;
  ru: string;
  ky: string;
}

const EARLY_REPAYMENT: NextStep = {
  id: 'early-repayment',
  ru: 'Сколько сэкономите при досрочном погашении',
  ky: 'Мөөнөтүнөн мурда төлөсөңүз канча үнөмдөйсүз'
};
const AUTO_LOAN: NextStep = {
  id: 'auto-loan-calculator',
  ru: 'Кредит на машину: платёж и переплата',
  ky: 'Унаага насыя: төлөм жана ашыкча төлөм'
};
const FUEL: NextStep = { id: 'fuel', ru: 'Сколько уйдёт на бензин', ky: 'Бензинге канча кетет' };
const CUSTOMS: NextStep = {
  id: 'customs-calculator',
  ru: 'Растаможка авто: пошлина, НДС, сборы',
  ky: 'Унааны бажыдан өткөрүү: алым, КНС, жыйымдар'
};
const DEPOSIT: NextStep = {
  id: 'deposit-calculator',
  ru: 'Доход по депозиту в банках КР',
  ky: 'КРдын банктарындагы депозиттен киреше'
};
const MORTGAGE: NextStep = {
  id: 'mortgage-calculator',
  ru: 'Ипотека: платёж, банки и ГИК',
  ky: 'Ипотека: төлөм, банктар жана МИК'
};
const SALARY: NextStep = {
  id: 'salary-calculator',
  ru: 'Зарплата на руки после налога и Соцфонда',
  ky: 'Салык жана Соцфонддон кийин колго тийген айлык'
};
const SOCIAL_FUND: NextStep = {
  id: 'social-fund-calculator',
  ru: 'Взносы в Соцфонд',
  ky: 'Соцфондго төгүмдөр'
};
const SICK_LEAVE: NextStep = {
  id: 'sick-leave',
  ru: 'Больничный: сколько заплатят',
  ky: 'Оорукана баракчасы: канча төлөнөт'
};
const MATERNITY: NextStep = {
  id: 'maternity',
  ru: 'Декретные выплаты',
  ky: 'Кош бойлуулук жана төрөт боюнча жөлөкпул'
};
const WORK_EXPERIENCE: NextStep = {
  id: 'work-experience',
  ru: 'Трудовой стаж для пенсии',
  ky: 'Пенсия үчүн эмгек стажы'
};
const PENSION: NextStep = { id: 'pension-calculator', ru: 'Размер будущей пенсии', ky: 'Келечектеги пенсиянын өлчөмү' };
const ELECTRICITY: NextStep = { id: 'electricity-calculator', ru: 'Счёт за электроэнергию', ky: 'Электр энергиясы үчүн эсеп' };
const GAS: NextStep = { id: 'gas-calculator', ru: 'Счёт за газ', ky: 'Газ үчүн эсеп' };
const HEATING: NextStep = { id: 'heating-calculator', ru: 'Отопление: сколько за сезон', ky: 'Жылытуу: сезонго канча' };
const WATER: NextStep = { id: 'water-calculator', ru: 'Счёт за воду', ky: 'Суу үчүн эсеп' };
const SINGLE_TAX: NextStep = {
  id: 'single-tax-calculator',
  ru: 'Сравнить с единым налогом',
  ky: 'Бирдиктүү салык менен салыштыруу'
};
const PATENT: NextStep = { id: 'patent-calculator', ru: 'Сравнить с патентом', ky: 'Патент менен салыштыруу' };

export const NEXT_STEPS: Record<string, NextStep[]> = {
  'customs-calculator': [AUTO_LOAN, FUEL, { id: 'traffic-fines-calculator', ru: 'Штрафы ПДД и скидка 70%', ky: 'ЖКЭ айыптары жана 70% арзандатуу' }],
  'mortgage-calculator': [
    EARLY_REPAYMENT,
    { id: 'property-tax-calculator', ru: 'Налог на квартиру или дом', ky: 'Батирге же үйгө салык' },
    DEPOSIT
  ],
  'loan-calculator': [EARLY_REPAYMENT, AUTO_LOAN, DEPOSIT],
  'auto-loan-calculator': [CUSTOMS, EARLY_REPAYMENT, FUEL],
  'alimony-calculator': [
    SALARY,
    { id: 'family-benefit-calculator', ru: 'Пособие «Үй-бүлөгө көмөк» на детей', ky: 'Балдарга «Үй-бүлөгө көмөк» жөлөкпулу' },
    MATERNITY
  ],
  'salary-calculator': [SOCIAL_FUND, SICK_LEAVE, MATERNITY],
  'pension-calculator': [WORK_EXPERIENCE, SOCIAL_FUND, SALARY],
  'property-tax-calculator': [
    MORTGAGE,
    { id: 'housing-calculator', ru: 'Стоимость жилья в городах КР', ky: 'КРдын шаарларындагы турак жайдын баасы' },
    { id: 'rental', ru: 'Аренда жилья: расходы и доход', ky: 'Турак жай ижарасы: чыгым жана киреше' }
  ],
  'deposit-calculator': [
    { id: 'currency-exchange', ru: 'Курсы валют и конвертер', ky: 'Валюта курстары жана конвертер' },
    MORTGAGE,
    { id: 'loan-calculator', ru: 'Кредит: платёж и переплата', ky: 'Насыя: төлөм жана ашыкча төлөм' }
  ],
  'gas-calculator': [ELECTRICITY, HEATING, WATER],
  'electricity-calculator': [GAS, HEATING, WATER],
  'patent-calculator': [
    SINGLE_TAX,
    SOCIAL_FUND,
    { id: 'taxi-tax-calculator', ru: 'Налог таксиста через агрегатор', ky: 'Агрегатор аркылуу таксисттин салыгы' }
  ],
  'single-tax-calculator': [PATENT, SOCIAL_FUND, SALARY],
  'traffic-fines-calculator': [CUSTOMS, AUTO_LOAN, FUEL],
  'teacher-salary': [SALARY, WORK_EXPERIENCE, PENSION]
};

// Переход на zanimaem.kg (наш сайт с предложениями банков и МФО) — только с кредитных
// калькуляторов. Доход там $11 на 1000 просмотров против $2,9 на calk.kg (AdSense, ноябрь 2026).
// Ипотеку не трогаем: по ней у zanimaem.kg своя выдача.
export interface PartnerLink {
  url: string;
  ru: string;
  ky: string;
}

const utm = (campaign: string) => `?utm_source=calk.kg&utm_medium=referral&utm_campaign=${campaign}`;

export const PARTNER_LINKS: Record<string, PartnerLink> = {
  'loan-calculator': {
    url: `https://zanimaem.kg/kredity/${utm('loan-calculator')}`,
    ru: 'Сравнить кредиты банков Кыргызстана на zanimaem.kg',
    ky: 'Кыргызстандын банктарынын насыяларын zanimaem.kg сайтында салыштыруу'
  },
  'auto-loan-calculator': {
    url: `https://zanimaem.kg/avtokredity/${utm('auto-loan-calculator')}`,
    ru: 'Автокредиты банков Кыргызстана на zanimaem.kg',
    ky: 'Кыргызстандын банктарынын автонасыялары zanimaem.kg сайтында'
  }
};
