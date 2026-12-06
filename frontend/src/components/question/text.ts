import type { Choice, LocalizedText } from '../../engine/types';
import { getLocale } from '../../i18n';

export const loc = (text: LocalizedText | undefined): string => text?.[getLocale()] ?? '';
export const choiceLabel = (c: Choice): string => loc(c.text);
