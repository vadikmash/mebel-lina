import test from 'node:test';
import assert from 'node:assert/strict';
import {selectLanguage} from './language.js';

test('selects the first supported browser language, including regional variants', () => {
  assert.equal(selectLanguage(['de-DE', 'ru-BY', 'en-US']), 'ru');
  assert.equal(selectLanguage(['en-GB', 'ru']), 'en');
  assert.equal(selectLanguage(['RU']), 'ru');
});

test('defaults to English for empty or unsupported preferences', () => {
  assert.equal(selectLanguage(['pl', 'de']), 'en');
  assert.equal(selectLanguage([]), 'en');
});
