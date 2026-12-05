import { TR } from './content.tr.mjs';
import { EN } from './content.en.mjs';
import { DE } from './content.de.mjs';
import { ES } from './content.es.mjs';
import { FR } from './content.fr.mjs';
import { AR } from './content.ar.mjs';

// One entry per language: the texts the game itself says. To add a language, copy content.en.mjs, translate it, list it here,
// add a cards.<lang>.mjs with every card's text (see cards.mjs), list both in scripts/build.mjs and add UI strings to public/i18n.js.
export const bank = { tr: TR, en: EN, de: DE, es: ES, fr: FR, ar: AR };
