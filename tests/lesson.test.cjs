const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),core=require('../score-core.js');
class Element {
    constructor(id='') { this.id=id; this.textContent=''; this.style={}; this.dataset={}; this.disabled=false; this.children=[]; this.handlers={}; this.attrs={}; this.classes=new Set(); this.classList={toggle:(k,v)=>v?this.classes.add(k):this.classes.delete(k)}; }
    append(el){ this.children.push(el); }
    addEventListener(type,fn){this.handlers[type]=fn}
    setAttribute(k,v){this.attrs[k]=v}
    focus(){ this.focused=true }
    replaceChildren(){this.children=[]}
}
function setup(method, JsPDF, source) {
    const code=new Element('code-content'); code.textContent=source||'using System;\nnamespace StudentScoreProgram';
    const el=Object.fromEntries(['output','line-numbers','input-container','term-input','status','run','export','submit','pdf-code-content','pdf-container'].map(id=>[id,new Element(id)]));
    el['code-content']=code;
    const tabs=['full','step1'].map(id=>{const e=new Element();e.dataset.tab=id;return e;});
    const panels=['full','step1'].map(id=>new Element('tab-'+id));
    const selectors={'.btn-run':'run','.btn-pdf':'export','.submit-input':'submit'};
    const document={body:{dataset:{method}},querySelector:s=>el[selectors[s]||s.slice(1)],querySelectorAll:s=>s==='.tab-btn'?tabs:panels,createElement:()=>new Element()};
    let prints=0;const window={ScoreLessonCore:core,jspdf:JsPDF?{jsPDF:JsPDF}:undefined,print:()=>{prints++}};
    vm.runInNewContext(fs.readFileSync('lesson.js','utf8'),{window,document});
    return {el,tabs,panels,prints:()=>prints};
}
const drain=()=>new Promise(resolve=>setImmediate(resolve));
for(const method of ['for','foreach']) test('shared UI controller exercises actual '+method+' lesson',async()=>{
    const {el,tabs,panels,prints}=setup(method);
    assert.equal(el['line-numbers'].children.length,2);
    tabs[1].handlers.click();assert.ok(panels[1].classes.has('active'));assert.equal(tabs[1].attrs['aria-pressed'],'true');
    const run=el.run.handlers.click();
    assert.equal(el.run.disabled,true);
    assert.equal(el['input-container'].style.display,'flex');
    const enter=async value=>{el['term-input'].value=value;el['submit'].handlers.click();await drain()};
    for(const v of ['abc','3','101','0','70','100'])await enter(v);
    const output=el.output.children.map(x=>x.textContent).join('\n');
    for(const expected of ['valid number','more than 100','Total Sum     = 170','Average Score = 56.67','Maximum Score = 100','Minimum Score = 0','Press Enter to exit'])assert.ok(output.includes(expected),expected);
    await enter('');await run;
    assert.equal(el.status.textContent,'Finished');
    assert.equal(el.run.disabled,false);
    assert.equal(el['input-container'].style.display,'none');
    await el.export.handlers.click();assert.equal(prints(),1);
    assert.equal(el['pdf-code-content'].textContent,el['code-content'].textContent);
});

test('PDF exports entire source as selectable text across pages',()=>{
    let instance;
    class PDF {
        constructor(){instance=this;this.lines=[];this.pages=1;this.internal={pageSize:{getWidth:()=>210,getHeight:()=>297}};}
        setFont(){} setFontSize(){} setTextColor(){} setDrawColor(){} line(){}
        splitTextToSize(text){return [text]}
        text(text){this.lines.push(text)}
        addPage(){this.pages++}
        save(name){this.name=name}
    }
    const source=Array.from({length:150},(_,i)=>'Code line '+i).join('\n');
    const {el,prints}=setup('foreach',PDF,source);
    el.export.handlers.click();
    assert.equal(prints(),0);
    assert.equal(instance.name,'StudentScore_foreach.pdf');
    assert.ok(instance.pages>=3);
    assert.deepEqual(instance.lines.filter(x=>x.startsWith('Code line ')),source.split('\n'));
});
