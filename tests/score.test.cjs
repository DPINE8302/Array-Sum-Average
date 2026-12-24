const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const core = require('../score-core.js');

test('Both iteration methods produce identical statistics for edge cases and a mixed class', () => {
    for (const scores of [[0], [100], [0,100], [1,3,7], Array(1000).fill(100)]) {
        const forResult = core.summarize(scores,'for');
        assert.deepEqual(core.summarize(scores,'foreach'), forResult);
        assert.equal(forResult.sum, scores.reduce((a,b)=>a+b,0));
        assert.equal(forResult.min, Math.min(...scores));
        assert.equal(forResult.max, Math.max(...scores));
    }
    assert.deepEqual(core.summarize([0,75,100],'for'), {sum:175,average:175/3,max:100,min:0});
    assert.throws(() => core.summarize([], 'for'), RangeError);
});
test('The browser rejects empty, malformed, negative, fractional and oversize values', () => {
    for (const bad of ['', '  ', '1.5', '1e2', 'abc', 'Infinity', '0', '-1', '1001']) assert.ok(core.count(bad).error, bad);
    for (const bad of ['', '  ', '1.5', '1e2', 'abc', 'Infinity', '-1', '101']) assert.ok(core.score(bad).error,bad);
    assert.deepEqual(core.count('  +1 '),{value:1});
    assert.deepEqual(core.count('1000'),{value:1000});
    assert.deepEqual(core.score('0'),{value:0});
    assert.deepEqual(core.score('+100'),{value:100});
});
test('Both static pages load the same two runtime files and cross-link both lessons', () => {
    for (const [file,method] of [['index.html','for'],['foreach.html','foreach']]) {
        const text = fs.readFileSync(file,'utf8');
        assert.ok(text.includes('data-method="'+method+'"'));
        for(const expected of ['href="./"', 'href="./foreach.html"', 'src="./score-core.js"', 'src="./lesson.js?v=2"', 'href="./lesson.css?v=2"', 'Export PDF', 'Run code', 'id="pdf-code-content"']) assert.ok(text.includes(expected),expected);
        assert.ok(/[\u0e00-\u0e7f]/.test(text));
        assert.ok(text.includes('id="code-content"'));
        assert.ok(text.includes('aria-current="page"'));
    }
});
