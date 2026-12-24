
'use strict';
(function () {
    const method = document.body.dataset.method;
    const core = window.ScoreLessonCore;
    const codeBlock = document.querySelector('#code-content');
    const rawCode = codeBlock.textContent;
    window.hljs?.highlightElement(codeBlock);
    const lineNumbers = document.querySelector('#line-numbers');
    rawCode.split('\n').forEach((_, index) => {
        const span = document.createElement('span');
        span.textContent = index + 1;
        lineNumbers.append(span);
    });
    const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
    tabButtons.forEach(btn => btn.addEventListener('click', () => {
        tabButtons.forEach(tab => {
            const selected = tab === btn;
            tab.classList.toggle('active', selected);
            tab.setAttribute('aria-pressed', String(selected));
        });
        document.querySelectorAll('.tab-content').forEach(panel => {
            panel.classList.toggle('active', panel.id === 'tab-' + btn.dataset.tab);
        });
    }));

    const output = document.querySelector('#output');
    const inputContainer = document.querySelector('#input-container');
    const inputField = document.querySelector('#term-input');
    const status = document.querySelector('#status');
    const runButton = document.querySelector('.btn-run');
    const exportButton = document.querySelector('.btn-pdf');
    const enterButton = document.querySelector('.submit-input');
    let pending = null;
    const colors = { running:'#83dda3', finished:'#a3aebd', error:'#ffabac' };
    const setStatus = (label, state) => {
        status.textContent = label;
        status.style.color = colors[state] || colors.finished;
    };
    function print(text, colorClass = '') {
        const line = document.createElement('div');
        line.className = 'log-line ' + colorClass;
        line.textContent = text;
        output.append(line);
        output.scrollTop = output.scrollHeight;
    }
    function readLine(prompt) {
        if (prompt) print(prompt);
        inputContainer.style.display = 'flex';
        inputField.value = '';
        // Keep the prompt in view on mobile without disabling browser zoom.
        inputField.focus();
        return new Promise(resolve => { pending = resolve; });
    }
    function submit() {
        if (!pending) return;
        const resolve = pending;
        pending = null;
        const value = inputField.value;
        print(value, 'c-gray');
        inputContainer.style.display = 'none';
        resolve(value);
    }
    inputField.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.isComposing) {
            event.preventDefault();
            submit();
        }
    });
    enterButton.addEventListener('click', submit);

    async function readValid(prompt, validate) {
        while (true) {
            const result = validate(await readLine(prompt));
            if (!result.error) return result.value;
            print(result.error, 'c-red');
        }
    }
    async function run() {
        if (runButton.disabled) return;
        runButton.disabled = true;
        output.replaceChildren();
        setStatus('Running…', 'running');
        print('========================================', 'c-cyan');
        print('  STUDENT SCORE CALCULATOR by Wiqnnc_   ', 'c-cyan');
        print('========================================', 'c-cyan');
        try {
            const count = await readValid('Enter number of students: ', core.count);
            const scores = new Array(count);
            for (let i = 0; i < count; i++) {
                scores[i] = await readValid('Enter the score for student number ' + (i + 1) + ': ', core.score);
            }
            const { sum, average, max, min } = core.summarize(scores, method);
            print('----------------------------------------');
            print('Total Sum     = ' + sum);
            print('Average Score = ' + average.toFixed(2));
            print('Maximum Score = ' + max, 'c-green');
            print('Minimum Score = ' + min, 'c-yellow');
            print('----------------------------------------');
            await readLine('Press Enter to exit...');
            setStatus('Finished', 'finished');
            print('[Program Finished]', 'c-gray');
        } catch {
            setStatus('Could not finish', 'error');
        } finally {
            pending = null;
            inputContainer.style.display = 'none';
            runButton.disabled = false;
            runButton.focus({ preventScroll: true });
        }
    }
    runButton.addEventListener('click', run);
    async function exportPDF() {
        const pdfCode = document.querySelector('#pdf-code-content');
        const pdfContainer = document.querySelector('#pdf-container');
        pdfCode.textContent = rawCode;
        if (typeof window.html2pdf !== 'function') {
            window.print();
            return;
        }
        exportButton.disabled = true;
        try {
            const options = {
                margin: 0.4, filename: 'StudentScore_' + method + '.pdf',
                image: { type:'jpeg', quality:.98 },
                html2canvas: { scale:2, scrollX:0, scrollY:0, windowWidth:760 },
                jsPDF: { unit:'in', format:'a4', orientation:'portrait' },
                pagebreak: { mode:['css','legacy'] }
            };
            await window.html2pdf().set(options).from(pdfContainer).save();
        } catch {
            window.print();
        } finally {
            exportButton.disabled = false;
        }
    }
    exportButton.addEventListener('click', exportPDF);
})();
