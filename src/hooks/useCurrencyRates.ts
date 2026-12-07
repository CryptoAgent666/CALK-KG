import { useState, useEffect } from 'react';

export interface CurrencyRate {
  code: string;
  name: string;
  nameKy: string;
  rate: number;
  nominal: number;
}

export interface CurrencyRates {
  USD: CurrencyRate;
  EUR: CurrencyRate;
  RUB: CurrencyRate;
  KZT: CurrencyRate;
  CNY: CurrencyRate;
  date: string;
}

// Запасные курсы НБКР на 07.12.2026 — показываются, только если API недоступен.
// Дата фиксированная: страница выводит «курс на …», и подставлять сегодняшний день
// к старым значениям нельзя. Истории курсов здесь нет: прежний график рисовал
// случайный шум вокруг текущего курса и был убран.
const defaultRates: CurrencyRates = {
  USD: { code: 'USD', name: 'Доллар США', nameKy: 'АКШ доллары', rate: 87.45, nominal: 1 },
  EUR: { code: 'EUR', name: 'Евро', nameKy: 'Евро', rate: 94.4679, nominal: 1 },
  RUB: { code: 'RUB', name: 'Российский рубль', nameKy: 'Орус рубли', rate: 1.0549, nominal: 1 },
  KZT: { code: 'KZT', name: 'Казахстанский тенге', nameKy: 'Казак теңгеси', rate: 0.1905, nominal: 1 },
  CNY: { code: 'CNY', name: 'Китайский юань', nameKy: 'Кытай юаны', rate: 13.1118, nominal: 1 },
  date: '2026-12-07'
};

/**
 * Хук для получения актуальных курсов валют НБКР (через функцию на Netlify,
 * которая читает https://www.nbkr.kg/XML/daily.xml).
 */
export const useCurrencyRates = () => {
  const [rates, setRates] = useState<CurrencyRates>(defaultRates);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // true — курсы получены от API НБКР; false — показаны встроенные запасные значения
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    fetchRates();
  }, []);

  const fetchRates = async () => {
    try {
      setLoading(true);
      setError(null);

      // calk.kg не на Netlify: свой /.netlify/functions на проде всегда отдавал 404,
      // поэтому в production сразу идём в функцию на Netlify.
      const netlifyFallbackUrl = 'https://magenta-axolotl-a06a72.netlify.app/.netlify/functions/currency-rates';
      const primaryApiUrl = import.meta.env.PROD
        ? netlifyFallbackUrl
        : 'http://localhost:8888/.netlify/functions/currency-rates'; // Development (Netlify Dev)
      
      // Сначала пробуем через Netlify Function
      // Ответ обязан быть JSON с курсами: статический хостинг (и vite preview) на
      // неизвестный путь может вернуть 200 с HTML-страницей — это тоже отказ API.
      const fetchApi = async (url: string) => {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`API returned ${response.status}`);
        }
        const json = await response.json();
        if (!json || typeof json !== 'object' || !json.rates) {
          throw new Error('API returned no rates');
        }
        return json;
      };

      let data;
      try {
        data = await fetchApi(primaryApiUrl);
      } catch (err) {
        // Если функция недоступна на текущем домене, пробуем Netlify fallback
        if (import.meta.env.PROD && primaryApiUrl !== netlifyFallbackUrl) {
          console.warn('Primary currency API unavailable, trying Netlify fallback');
          data = await fetchApi(netlifyFallbackUrl);
        } else {
          throw new Error('Netlify Function unavailable');
        }
      }

      if (data.fallback) {
        console.warn('Using fallback rates from API');
      }
      
      const newRates: Partial<CurrencyRates> = {};

      // Преобразуем данные из API в нужный формат.
      // API часто возвращает name равным code (например "USD" вместо "Доллар США"),
      // поэтому отдаём приоритет нашему дефолтному человекочитаемому названию.
      Object.entries(data.rates).forEach(([code, rateData]: [string, any]) => {
        const nameKy = getKyrgyzName(code);
        const defaultForCode = defaultRates[code as keyof typeof defaultRates];
        const apiName = rateData.name;
        // Используем API name только если он отличается от code (т.е. содержит реальное название)
        const friendlyName = (apiName && apiName !== code && typeof defaultForCode === 'object' && 'name' in defaultForCode)
          ? apiName
          : (typeof defaultForCode === 'object' && 'name' in defaultForCode ? defaultForCode.name : apiName);
        newRates[code as keyof typeof newRates] = {
          code,
          name: friendlyName,
          nameKy,
          rate: rateData.rate,
          nominal: rateData.nominal
        };
      });
      
      const date = data.date;
      
      const updatedRates = {
        ...defaultRates,
        ...newRates,
        date
      };
      
      setRates(updatedRates);
      setIsLive(!data.fallback);
    } catch (err) {
      console.error('Error fetching currency rates:', err);
      // Не показываем ошибку пользователю: остаются запасные курсы с их собственной датой
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  const getKyrgyzName = (code: string): string => {
    const names: Record<string, string> = {
      USD: 'АКШ доллары',
      EUR: 'Евро',
      RUB: 'Орус рубли',
      KZT: 'Казак теңгеси',
      CNY: 'Кытай юаны'
    };
    return names[code] || code;
  };

  const convert = (amount: number, from: string, to: string): number => {
    if (from === to) return amount;
    
    // Конвертация в сомы
    let amountInKGS = amount;
    if (from !== 'KGS') {
      const fromRate = rates[from as keyof CurrencyRates] as CurrencyRate;
      if (fromRate) {
        amountInKGS = amount * (fromRate.rate / fromRate.nominal);
      }
    }
    
    // Конвертация из сомов в целевую валюту
    if (to === 'KGS') {
      return amountInKGS;
    }
    
    const toRate = rates[to as keyof CurrencyRates] as CurrencyRate;
    if (toRate) {
      return amountInKGS / (toRate.rate / toRate.nominal);
    }
    
    return amountInKGS;
  };

  return {
    rates,
    loading,
    error,
    isLive,
    convert,
    refresh: fetchRates
  };
};
