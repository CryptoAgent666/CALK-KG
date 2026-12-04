import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { calculators } from '../data/calculators';
import { calculatorRoutes } from '../data/calculatorRoutes';
import { NEXT_STEPS, PARTNER_LINKS } from '../data/nextSteps';
import InContentAd from './InContentAd';

/**
 * «Что посчитать дальше» — 3 связки сразу под результатом (data/nextSteps.ts) и под ними
 * один рекламный блок. Ссылки — обычные <a>, они попадают в пререндер.
 * Клик — событие GA4 next_step_click, как на calk.kz.
 */
const NextSteps = ({ calculatorId }: { calculatorId: string }) => {
  const { language, getLocalizedPath } = useLanguage();
  const steps = (NEXT_STEPS[calculatorId] || []).filter(s => calculatorRoutes[s.id]);
  const partner = PARTNER_LINKS[calculatorId];
  if (steps.length === 0) return null;

  const heading = language === 'ky' ? 'Дагы эмнени эсептөөгө болот' : 'Что посчитать дальше';

  const track = (to: string, position: number) => {
    try {
      (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.('event', 'next_step_click', {
        from_calculator: calculatorId,
        to_calculator: to,
        position
      });
    } catch {
      /* аналитика не должна мешать переходу */
    }
  };

  return (
    <>
      <nav aria-label={heading} className="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6 print:hidden">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{heading}</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {steps.map((s, i) => {
            const calc = calculators.find(c => c.id === s.id);
            const title = calc ? (language === 'ky' ? calc.titleKy : calc.title) : '';
            return (
              <li key={s.id}>
                <Link
                  to={getLocalizedPath(calculatorRoutes[s.id])}
                  onClick={() => track(s.id, i + 1)}
                  className="group flex h-full items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 min-h-[44px] hover:border-red-200 hover:bg-red-50 transition-colors"
                >
                  <span className="min-w-0">
                    <span className="block font-medium text-gray-900 group-hover:text-red-700 leading-snug">{title}</span>
                    <span className="block text-sm text-gray-600 mt-0.5 leading-snug">{language === 'ky' ? s.ky : s.ru}</span>
                  </span>
                  <ArrowRight className="w-4 h-4 flex-shrink-0 text-red-600 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
        {partner && (
          <a
            href={partner.url}
            target="_blank"
            rel="noopener"
            onClick={() => track('zanimaem.kg', 0)}
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-red-700 hover:text-red-800 hover:underline"
          >
            {language === 'ky' ? partner.ky : partner.ru}
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        )}
      </nav>
      <InContentAd />
    </>
  );
};

export default NextSteps;
