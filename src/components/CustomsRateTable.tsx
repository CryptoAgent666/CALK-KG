import { useLanguage } from '../contexts/LanguageContext';
import { getCarDuty, type CarFuel, type DutyRule } from '../data/customsEtt';

// «Таблица растаможки авто 2026» — ставки пошлины ЕТТ ЕАЭС для легковых, построенные теми же
// функциями, что считает калькулятор (data/customsEtt.ts), чтобы таблица и расчёт не
// разошлись. Запрос «таблица растаможки авто в кыргызстане 2026» — 533 показа в Google за
// ноябрь 2026, а таблиц на странице не было.

// Возраст: новые (≤3 лет), 4–7 лет, старше 7 лет — как в калькуляторе ГТС.
const AGE_NEW = 1;
const AGE_USED = 5;
const AGE_OLD = 10;

const PETROL_ROWS: Array<[string, number]> = [
  ['≤ 1000', 1000],
  ['1001–1500', 1500],
  ['1501–1800', 1800],
  ['1801–2800', 2800],
  ['2801–3000', 3000],
  ['3001–3500', 3500],
  ['3501–4200', 4200],
  ['> 4200', 4500],
];
const DIESEL_ROWS: Array<[string, number]> = [
  ['≤ 1500', 1500],
  ['1501–2500', 2500],
  ['> 2500', 3000],
];

const pct = (v: number) => `${String(Math.round(v * 1000) / 10).replace('.', ',')}%`;
const eur = (v: number) => `${String(v).replace('.', ',')} €`;

const CustomsRateTable = () => {
  const { language } = useLanguage();
  const ky = language === 'ky';

  const usedCell = (r: DutyRule) =>
    r.minEurPerCm3 ? (ky ? `${pct(r.adValorem)}, кеминде ${eur(r.minEurPerCm3)}/см³` : `${pct(r.adValorem)}, не менее ${eur(r.minEurPerCm3)}/см³`) : pct(r.adValorem);
  const oldCell = (r: DutyRule) => (r.eurPerCm3 !== undefined ? `${eur(r.eurPerCm3)}/см³` : pct(r.adValorem));

  const table = (fuel: CarFuel, rows: Array<[string, number]>, caption: string) => (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm border border-gray-200 rounded-lg">
        <caption className="text-left font-medium text-gray-900 mb-2">{caption}</caption>
        <thead className="bg-gray-50 text-gray-700">
          <tr>
            <th scope="col" className="px-3 py-2 text-left">{ky ? 'Кыймылдаткычтын көлөмү, см³' : 'Объём двигателя, см³'}</th>
            <th scope="col" className="px-3 py-2 text-left">{ky ? 'Жаңы (3 жылга чейин)' : 'Новые (до 3 лет)'}</th>
            <th scope="col" className="px-3 py-2 text-left">{ky ? '4–7 жыл' : '4–7 лет'}</th>
            <th scope="col" className="px-3 py-2 text-left">{ky ? '7 жылдан ашык' : 'Старше 7 лет'}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map(([label, volume]) => (
            <tr key={label}>
              <th scope="row" className="px-3 py-2 text-left font-normal text-gray-900 whitespace-nowrap">{label}</th>
              <td className="px-3 py-2">{pct(getCarDuty(AGE_NEW, volume, fuel).adValorem)}</td>
              <td className="px-3 py-2">{usedCell(getCarDuty(AGE_USED, volume, fuel))}</td>
              <td className="px-3 py-2 whitespace-nowrap">{oldCell(getCarDuty(AGE_OLD, volume, fuel))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <section aria-labelledby="customs-rate-table" className="mt-12 bg-white rounded-xl shadow-sm p-6 sm:p-8">
      <h2 id="customs-rate-table" className="text-2xl font-semibold text-gray-900 mb-3">
        {ky ? 'Унааны бажыдан өткөрүү таблицасы 2026' : 'Таблица растаможки авто 2026'}
      </h2>
      <p className="text-gray-600 mb-6">
        {ky
          ? 'Жеңил унаалар үчүн ЕАЭБдин Бирдиктүү бажы тарифи боюнча алымдын ставкалары. Жаңы унаада алым бажы наркынан пайыз менен, 4–7 жылдык унаада — пайыз, бирок кубдук сантиметрге белгиленген минимумдан кем эмес, 7 жылдан эскиде — кыймылдаткычтын көлөмүнүн ар бир см³ үчүн евро менен эсептелет.'
          : 'Ставки ввозной пошлины на легковые автомобили по Единому таможенному тарифу ЕАЭС. У новых машин пошлина — процент от таможенной стоимости, у машин 4–7 лет — процент, но не меньше минимума за кубический сантиметр, у машин старше 7 лет — евро за каждый см³ объёма двигателя.'}
      </p>
      <div className="space-y-8">
        {table('petrol', PETROL_ROWS, ky ? 'Бензин жана бензин гибриди' : 'Бензин и бензиновый гибрид')}
        {table('diesel', DIESEL_ROWS, ky ? 'Дизель' : 'Дизель')}
      </div>
      <p className="text-sm text-gray-600 mt-6">
        {ky
          ? 'Алымдан тышкары КНС 12% жана бажы жыйымдары төлөнөт; так сумманы жогорудагы калькулятор эсептейт. Электромобилдер үчүн 2026-жылдагы жеңилдик квотасы түгөндү, баж — 15%; ал эми 5 жашка чыга элек электромобилден КНС алынбайт (КР СК, 297-берене).'
          : 'Сверх пошлины платятся НДС 12% и таможенные сборы; точную сумму считает калькулятор выше. Для электромобилей льготная квота на 2026 год исчерпана, пошлина — 15%; а НДС с электромобиля моложе 5 лет не берётся (НК КР, ст. 297).'}
      </p>
      <h3 className="text-lg font-semibold text-gray-900 mt-8 mb-2">
        {ky ? 'Корея, Япония, АКШ же Кытайдан алып келсе' : 'Если везёте из Кореи, Японии, США или Китая'}
      </h3>
      <p className="text-gray-600">
        {ky
          ? 'Унаа кайсы өлкөдөн келгени ставкага таасир этпейт: ЕАЭБге кирбеген бардык өлкөлөр үчүн бирдиктүү тариф колдонулат. Айырма — унаанын баасында жана жеткирүү чыгымында. Бажы наркын бажы өзүнүн базалары боюнча же эсеп-фактура боюнча (эгер ал жогору болсо) аныктайт — төмөнкү колдонмону караңыз.'
          : 'Страна, откуда везёте машину, на ставку не влияет: для всех стран вне ЕАЭС действует единый тариф. Различаются цена машины и стоимость доставки. Таможенную стоимость таможня определяет по своим базам или по счёту-фактуре, если он выше, — подробнее в руководстве ниже.'}
      </p>
    </section>
  );
};

export default CustomsRateTable;
