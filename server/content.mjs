import { TR } from './content.tr.mjs';
import { EN } from './content.en.mjs';
import { CARDS } from './cards.mjs';

// One entry per language. To add a language, copy content.en.mjs, translate it, list it here,
// add a matching key to every zone and card in cards.mjs, and add its UI strings to public/i18n.js.
export const bank = { tr: TR, en: EN };
export const zones = CARDS.zones;
export const cards = CARDS.cards;
