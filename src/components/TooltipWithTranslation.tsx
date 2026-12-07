import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import InfoTooltip from './InfoTooltip';

interface TooltipProps {
  children: React.ReactNode;
  textKey: string;
}

/** Подсказка по ключу перевода; разметка и позиционирование — в InfoTooltip. */
const TooltipWithTranslation = ({ children, textKey }: TooltipProps) => {
  const { t, language } = useLanguage();

  const tooltipKey = language === 'ky' ? `${textKey}_ky` : textKey;
  const text = t(tooltipKey as any);

  return <InfoTooltip text={text}>{children}</InfoTooltip>;
};

export default TooltipWithTranslation;
