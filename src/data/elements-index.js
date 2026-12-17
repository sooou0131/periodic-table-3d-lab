import { ELEMENTS_BASE } from './elements-base.js';
import { ELEMENTS_DETAILS_1 } from './elements-details-1.js';
import { ELEMENTS_DETAILS_2 } from './elements-details-2.js';
import { ELEMENTS_DETAILS_3 } from './elements-details-3.js';
import { getCompoundsForElement } from './compounds-db.js';
import { getElementCPKColor } from '../utils/chemistry.js';

const ALL_DETAILS = {
  ...ELEMENTS_DETAILS_1,
  ...ELEMENTS_DETAILS_2,
  ...ELEMENTS_DETAILS_3,
};

export const ELEMENTS = ELEMENTS_BASE.map((base) => {
  const detail = ALL_DETAILS[base.z] || {};
  return {
    ...base,
    ...detail,
    cpkColor: getElementCPKColor(base.z),
  };
});

const ELEMENTS_BY_Z = new Map(ELEMENTS.map((el) => [el.z, el]));
const ELEMENTS_BY_SYMBOL = new Map(ELEMENTS.map((el) => [el.symbol.toLowerCase(), el]));

export function getElementByZ(z) {
  return ELEMENTS_BY_Z.get(Number(z)) || null;
}

export function getElementBySymbol(sym) {
  if (!sym) return null;
  return ELEMENTS_BY_SYMBOL.get(String(sym).trim().toLowerCase()) || null;
}

export function getElementCompounds(z) {
  return getCompoundsForElement(Number(z));
}

export function getElementsInSameGroup(z) {
  const target = getElementByZ(z);
  if (!target) return [];
  if (target.fBlockPos !== null) {
    return ELEMENTS.filter((el) => el.category === target.category);
  }
  return ELEMENTS.filter((el) => el.group === target.group && el.fBlockPos === null);
}

export function getElementsInSamePeriod(z) {
  const target = getElementByZ(z);
  if (!target) return [];
  return ELEMENTS.filter((el) => el.period === target.period);
}
