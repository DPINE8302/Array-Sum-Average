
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
    function exportPDF() {
        const pdfCode = document.querySelector('#pdf-code-content');
        pdfCode.textContent = rawCode;
        const JsPDF = window.jspdf?.jsPDF;
        if (typeof JsPDF !== 'function') {
            window.print();
            return;
        }
        exportButton.disabled = true;
        try {
            const pdf = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
            const margin = 15;
            const width = pdf.internal.pageSize.getWidth() - 2 * margin;
            const bottom = pdf.internal.pageSize.getHeight() - margin;
            let pageNumber = 1;
            let y;
            function startPage() {
                pdf.setFont('helvetica', 'bold');
                pdf.setFontSize(14);
                pdf.setTextColor(20, 24, 29);
                pdf.text('StudentScoreProgram.cs', margin, 16);
                pdf.setFont('helvetica', 'normal');
                pdf.setFontSize(9);
                pdf.setTextColor(85, 95, 108);
                pdf.text(method + ' iteration', margin, 22);
                pdf.text('Page ' + pageNumber, margin, bottom + 5);
                pdf.setDrawColor(205, 213, 222);
                pdf.line(margin, 26, margin + width, 26);
                pdf.setFont('courier', 'normal');
                pdf.setFontSize(8.5);
                pdf.setTextColor(25, 28, 32);
                y = 32;
            }
            startPage();
            for (const sourceLine of rawCode.split('\n')) {
                // PDF source is selectable text. Wrap only to fit the page;
                // never replace, truncate or rasterize the listing.
                const parts = pdf.splitTextToSize(sourceLine || ' ', width);
                for (const part of parts) {
                    if (y > bottom - 4) {
                        pdf.addPage();
                        pageNumber++;
                        startPage();
                    }
                    pdf.text(part, margin, y);
                    y += 4;
                }
            }
            pdf.save('StudentScore_' + method + '.pdf');
        } catch {
            window.print();
        } finally {
            exportButton.disabled = false;
        }
    }
    exportButton.addEventListener('click', exportPDF);
})();
