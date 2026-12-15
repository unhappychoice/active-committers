import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOCATIONS } from '../locations.js';
import { matchesLocation } from './match.js';

const location = (slug: string) => LOCATIONS.find((l) => l.slug === slug) ?? assert.fail(`no location ${slug}`);
const placesOf = (text: string | null): string[] =>
  LOCATIONS.filter((l) => matchesLocation(l, text)).map((l) => l.slug);

test('matches an upper-case state abbreviation as a separate word', () => {
  assert.deepEqual(placesOf('Portland, OR'), ['united_states']);
  assert.deepEqual(placesOf('Seattle,WA'), ['united_states']);
  assert.deepEqual(placesOf('Oakland CA'), ['united_states']);
});

test('prefers a city or country elsewhere over a state abbreviation', () => {
  assert.deepEqual(placesOf('Berlin, DE'), ['germany']);
  assert.deepEqual(placesOf('Toronto, CA'), ['canada']);
  assert.deepEqual(placesOf('Bangalore, IN'), ['india']);
});

test('does not match a lower-case word that looks like a state abbreviation', () => {
  assert.deepEqual(placesOf('Rio de Janeiro, Brazil'), ['brazil']);
  assert.deepEqual(placesOf('Póvoa de Varzim, Porto, Portugal'), []);
});

test('matches whole words only', () => {
  assert.equal(matchesLocation(location('india'), 'Indianapolis'), false);
  assert.equal(matchesLocation(location('india'), 'Bangalore, India'), true);
});

test('matches terms without Latin letters anywhere in the text', () => {
  assert.deepEqual(placesOf('北京,中国'), ['china']);
  assert.deepEqual(placesOf('서울시 강남구'), ['south_korea']);
});

test('leaves out excluded places', () => {
  assert.deepEqual(placesOf('San Salvador, El Salvador'), []);
  assert.deepEqual(placesOf('Tbilisi, Georgia'), []);
  assert.deepEqual(placesOf('Atlanta, Georgia'), ['united_states']);
});

test('keeps people who list two places in both', () => {
  assert.deepEqual(placesOf('London / San Francisco').sort(), ['united_kingdom', 'united_states']);
});

test('does not match an empty location', () => {
  assert.deepEqual(placesOf(null), []);
});

test('keeps New Mexico in the United States and Mexico City in Mexico', () => {
  assert.deepEqual(placesOf('Albuquerque, New Mexico'), ['united_states']);
  assert.deepEqual(placesOf('Mexico City'), ['mexico']);
});

test('ignores accents, dotted capitals and hyphens', () => {
  assert.deepEqual(placesOf('İstanbul'), ['turkey']);
  assert.deepEqual(placesOf('Saint-Petersburg'), ['russia']);
  assert.deepEqual(placesOf('São Paulo, Brasil'), ['brazil']);
  assert.deepEqual(placesOf('Kraków, Polska'), ['poland']);
});
