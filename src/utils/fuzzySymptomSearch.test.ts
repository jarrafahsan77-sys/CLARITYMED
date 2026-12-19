import assert from 'node:assert/strict';
import test from 'node:test';
import { SYMPTOM_CATALOG } from '../data/medicalCatalog';
import { searchSymptomsFuzzy } from './fuzzySymptomSearch';

test('fuzzySymptomSearch finds headache symptoms and suggests headache on typos', () => {
  for (const typo of ['hedache', 'headaech', 'headahce']) {
    const res = searchSymptomsFuzzy(SYMPTOM_CATALOG, typo, {
      region: 'head',
      showAllRegions: false,
    });
    assert.ok(
      res.matches.length > 0,
      `Expected matches for typo "${typo}", got none`
    );
    assert.ok(
      res.matches.some((m) => m.symptom.label.toLowerCase().includes('headache')),
      `Expected headache symptom for typo "${typo}"`
    );
    assert.ok(
      res.suggestions.some((s) => s.toLowerCase().includes('headache')),
      `Expected "headache" suggestion for "${typo}", got: ${res.suggestions.join(', ')}`
    );
  }
});

test('fuzzySymptomSearch handles common medical spelling errors (nausea, diarrhea, migraine, bloating)', () => {
  const cases = [
    { query: 'nausia', expectWord: 'nausea', region: 'torso' as const },
    { query: 'diarhea', expectWord: 'diarrhea', region: 'torso' as const },
    { query: 'migran', expectWord: 'migraine', region: 'head' as const },
    { query: 'bloting', expectWord: 'bloat', region: 'torso' as const },
    { query: 'dizy', expectWord: 'dizz', region: 'head' as const },
    { query: 'cogh', expectWord: 'cough', region: 'torso' as const },
  ];

  for (const c of cases) {
    const res = searchSymptomsFuzzy(SYMPTOM_CATALOG, c.query, {
      region: c.region,
      showAllRegions: false,
    });
    assert.ok(
      res.matches.length > 0,
      `Expected matches for "${c.query}"`
    );
    const hit = res.matches.some(
      (m) =>
        m.symptom.label.toLowerCase().includes(c.expectWord) ||
        (m.symptom.aliases || []).some((a) =>
          a.toLowerCase().includes(c.expectWord)
        )
    );
    assert.ok(
      hit,
      `Expected "${c.expectWord}" match for typo "${c.query}", got top: ${res.matches[0]?.symptom.label}`
    );
  }
});

test('fuzzySymptomSearch understands everyday patient words and missing spaces', () => {
  const tummy = searchSymptomsFuzzy(SYMPTOM_CATALOG, 'tummy', {
    region: 'torso',
    showAllRegions: false,
  });
  assert.ok(tummy.matches.length > 0, 'Expected tummy to return stomach/abdominal matches');

  const chestpain = searchSymptomsFuzzy(SYMPTOM_CATALOG, 'chestpain', {
    region: 'torso',
    showAllRegions: false,
  });
  assert.ok(
    chestpain.matches.some((m) => m.symptom.label.toLowerCase().includes('chest')),
    'Expected chestpain without space to match chest symptoms'
  );
});

test('fuzzySymptomSearch gives autocomplete suggestions for partial typing and starter terms when empty', () => {
  const empty = searchSymptomsFuzzy(SYMPTOM_CATALOG, '', {
    region: 'head',
    showAllRegions: false,
  });
  assert.equal(empty.suggestionKind, 'recommended');
  assert.ok(empty.suggestions.length >= 3, 'Expected quick starter recommendations');

  const partial = searchSymptomsFuzzy(SYMPTOM_CATALOG, 'hea', {
    region: 'head',
    showAllRegions: false,
  });
  assert.equal(partial.suggestionKind, 'autocomplete');
  assert.ok(
    partial.suggestions.some((s) => s.toLowerCase().startsWith('hea')),
    `Expected autocomplete suggestions starting with "hea", got: ${partial.suggestions.join(', ')}`
  );
});

test('fuzzySymptomSearch returns empty matches safely for unrelated gibberish', () => {
  const res = searchSymptomsFuzzy(SYMPTOM_CATALOG, 'qqqzzzxxx', {
    region: 'head',
    showAllRegions: false,
  });
  assert.equal(res.matches.length, 0);
});
