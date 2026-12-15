import { LOCATIONS, type Location } from '../locations.js';

export const matchesLocation = (location: Location, text: string | null): boolean => {
  if (text === null || isExcluded(location, text)) return false;
  if (strongTerms(location).some((term) => matchesTerm(term, text))) return true;
  return weakTerms(location).some((term) => matchesTerm(term, text)) && !matchesElsewhere(location, text);
};

export const matchesTerm = (term: string, text: string): boolean => cachedPattern(term).test(normalize(text));

const normalize = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '');

const isAbbreviation = (term: string): boolean => term.startsWith(',');
const strongTerms = (location: Location): string[] => location.include.filter((term) => !isAbbreviation(term));
const weakTerms = (location: Location): string[] => location.include.filter(isAbbreviation);
const isExcluded = (location: Location, text: string): boolean =>
  (location.exclude ?? []).some((term) => matchesTerm(term, text));

const matchesElsewhere = (location: Location, text: string): boolean =>
  LOCATIONS.some((other) => other.slug !== location.slug && matchesStrongly(other, text));

const matchesStrongly = (location: Location, text: string): boolean =>
  !isExcluded(location, text) && strongTerms(location).some((term) => matchesTerm(term, text));

const patterns = new Map<string, RegExp>();

const cachedPattern = (term: string): RegExp => {
  const pattern = patterns.get(term) ?? termPattern(normalize(term.replace(/\+/g, ' ').trim()));
  patterns.set(term, pattern);
  return pattern;
};

const termPattern = (term: string): RegExp => {
  if (isAbbreviation(term)) return new RegExp(`(?:^|,|\\s)\\s*${escapeRegExp(term.slice(1).trim())}${NOT_AFTER}`, 'u');
  const body = escapeRegExp(term).replace(/\s+/g, '[\\s-]*');
  return /[a-z]/i.test(term) ? new RegExp(`${NOT_BEFORE}${body}${NOT_AFTER}`, 'iu') : new RegExp(body, 'u');
};

const NOT_BEFORE = '(?<![\\p{L}\\p{N}])';
const NOT_AFTER = '(?![\\p{L}\\p{N}])';

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
