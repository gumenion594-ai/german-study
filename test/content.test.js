// Checks that the lesson data is complete and playable. Run: npm test
const test = require('node:test');
const assert = require('node:assert');
const { WORDS, CHAPTERS, CHAT } = require('../js/data.js');

test('every word is complete', () => {
  for (const [id, w] of Object.entries(WORDS)) {
    assert.equal(w.length, 6, id);
    assert.ok(['der', 'die', 'das'].includes(w[0]), id);
    assert.ok(w.every(x => typeof x === 'string' && x), id);
  }
});

test('every step can be played', () => {
  for (const c of CHAPTERS) {
    assert.ok(CHAT[c.who], c.title);
    for (const s of c.steps) {
      const at = c.title + ': ' + JSON.stringify(s);
      if (s.say) assert.ok(s.en, at);
      else if (s.pick) {
        assert.ok(s.a.some(o => o[1] === null), 'no right answer in ' + at);
        assert.equal(new Set(s.a.map(o => o[0])).size, s.a.length, at);
      } else if (s.build) {
        const tiles = [...s.w.split(' '), ...s.x].map(x => x.toLowerCase());
        for (const alt of s.alt || [])
          assert.ok(alt.toLowerCase().split(' ').every(x => tiles.includes(x)), at);
        assert.ok(s.note, at);
      } else if (s.learn) s.learn.forEach(id => assert.ok(WORDS[id], at));
      else if (s.art) assert.ok(WORDS[s.art], at);
      else assert.ok(s.tip && s.text, at);
    }
  }
});

test('a word is taught before it is quizzed', () => {
  const known = new Set();
  for (const c of CHAPTERS) for (const s of c.steps) {
    if (s.learn) s.learn.forEach(id => known.add(id));
    if (s.art) assert.ok(known.has(s.art), s.art);
  }
});
