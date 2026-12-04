import { useEffect } from 'react';

// Ручной адаптивный блок AdSense под результатом расчёта — WEB ONLY.
// До 12.2026 на сайте были только автообъявления; блок «KG-adapt» (активный в аккаунте
// pub-4859241862365215) ставим в место, где посетитель точно задерживается.
// В сборке приложений (VITE_CALK_PLATFORM=app) компонент пустой: там своя AdMob.
const AD_CLIENT = 'ca-pub-4859241862365215';
const AD_SLOT = '5328089355';

const InContentAd = () => {
  const isApp = import.meta.env.VITE_CALK_PLATFORM === 'app';

  useEffect(() => {
    if (isApp) return;
    // Старые WebView приложения грузили сайт с этим UA — рекламу там не показываем (см. webAds.ts).
    const m = (navigator.userAgent || '').match(/CalkKG(?:-App)?\/(\d+)/);
    if (m && parseInt(m[1], 10) >= 2) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch {
      /* блок не заполнился — страница работает и без него */
    }
  }, [isApp]);

  if (isApp) return null;

  return (
    <div className="mt-8 print:hidden">
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={AD_CLIENT}
        data-ad-slot={AD_SLOT}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
};

export default InContentAd;
