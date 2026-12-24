/* Same score validation, two explicit iteration methods. Browser and Node. */
(function (root, factory) {
    const core = factory();
    if (typeof module === 'object' && module.exports) module.exports = core;
    else root.ScoreLessonCore = core;
})(typeof globalThis === 'object' ? globalThis : this, function () {
    const whole = (value) => {
        const text = String(value).trim();
        if (!text) return { error: 'Error: input cannot be empty.' };
        if (!/^[+-]?\d+$/.test(text) || !Number.isSafeInteger(Number(text))) return { error: 'Error: pls enter a valid number.' };
        return { value: Number(text) };
    };
    function count(value) {
        const result = whole(value);
        if (result.error) return result;
        if (result.value <= 0) return { error: 'Error: number must be more than 0.' };
        if (result.value > 1000) return { error: 'Error: this browser demo supports up to 1,000 students.' };
        return result;
    }
    function score(value) {
        const result = whole(value);
        if (result.error) return result;
        if (result.value < 0) return { error: 'Error: score cannot be negative.' };
        if (result.value > 100) return { error: 'Error: score cannot be more than 100.' };
        return result;
    }
    function summarize(scores, method) {
        if (!scores.length) throw new RangeError('At least one score is required');
        let sum = 0, max = scores[0], min = scores[0];
        if (method === 'foreach') {
            // C# foreach: read each score without an index.
            for (const s of scores) {
                sum += s;
                if (s > max) max = s;
                if (s < min) min = s;
            }
        } else if (method === 'for') {
            // C# for: read through the array using its index.
            for (let i = 0; i < scores.length; i++) {
                sum += scores[i];
                if (scores[i] > max) max = scores[i];
                if (scores[i] < min) min = scores[i];
            }
        } else {
            throw new RangeError('Unknown iteration method');
        }
        return { sum, average: sum / scores.length, max, min };
    }
    return { count, score, summarize };
});
