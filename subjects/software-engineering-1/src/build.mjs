// Build every Software Engineering 1 PDF and the file index.
// Usage: node subjects/software-engineering-1/src/build.mjs   (after `npm ci` and `npx playwright install chromium`)
// Set SE_CHROMIUM to use another Chromium binary. Set SE_CHECK=1 to list layout problems without stopping.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { documents } from './curriculum.mjs';
import { topics, chooser } from './review-topics.mjs';

const here=path.dirname(fileURLToPath(import.meta.url)), out=path.dirname(here);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const link=(id,label)=>`<a href="#${id}">${esc(label)}</a>`;
const p=s=>`<p>${s}</p>`, h=s=>`<h2>${s}</h2>`;
const list=(xs,tag='ul')=>`<${tag}>${xs.map(x=>`<li>${x}</li>`).join('')}</${tag}>`;
const table=(heads,rows,cl='')=>`<table class="${cl}"><thead><tr>${heads.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const words={
 'd1-task':[['pottery wheel','bàn xoay gốm'],['receipt','biên nhận'],['decline','từ chối']],
 'd1-task2':[['participant','người tham gia'],['transcript','bản chép lời'],['consent','sự đồng ý']],
 'd2-task':[['trail','đường mòn'],['elevation','độ cao'],['sample','mẫu']],
 'd2-task2':[['duration','thời lượng'],['metadata','dữ liệu mô tả']],
 'd3-task':[['requested','được yêu cầu'],['preview','bản xem trước']],
 'd3-task2':[['voucher','phiếu'],['mismatch','điểm không khớp']],
 'd4-task':[['preset','đặt sẵn'],['countdown','đếm ngược'],['dismiss','tắt thông báo']],
 'd4-task2':[['mister','máy phun sương'],['prime','mồi máy'],['drain','xả nước']],
 'd5-task':[['sowing','gieo hạt'],['gardener','người làm vườn'],['retention','việc lưu giữ']],
 'd6-task':[['sheet','tờ giấy'],['discount','mức giảm giá'],['setup fee','phí thiết lập']],
};
const lex=[
 [['scope','phạm vi'],['reserve','đặt trước'],['availability','tình trạng còn chỗ'],['issue a reference','cấp mã tham chiếu'],['assumption','giả định'],['describe','mô tả']],
 [['lifeline','đường sống'],['activation','thời đoạn xử lý'],['delegate','giao việc'],['retrieve','lấy về'],['outcome','kết quả'],['in order','theo thứ tự']],
 [['flow','luồng'],['merge','gộp nhánh'],['fork','tách nhánh'],['parallel','song song'],['trace','chạy thử từng bước'],['remaining','còn lại']],
 [['preset','đặt sẵn'],['timeout','hết thời gian chờ'],['transition','chuyển trạng thái'],['recovery','khôi phục'],['until','cho đến khi'],['leave','rời khỏi']],
 [['shelf','kệ'],['stock','lượng hàng có sẵn'],['threshold','ngưỡng'],['constraint','ràng buộc'],['at most','tối đa'],['multiplicity','bội số'],['stakeholder','bên liên quan'],['robustness','khả năng chịu lỗi'],['reliability','độ tin cậy']],
 [['driver','mã gọi kiểm thử'],['stub','phụ thuộc giả'],['boundary','giá trị biên'],['failure','hỏng hoặc thất bại'],['revision','sửa đổi'],['baseline','mốc cấu hình được duyệt'],['regression','lỗi mới do thay đổi'],['release','bản phát hành'],['umbrella activity','hoạt động bao trùm'],['merge conflict','xung đột khi gộp']],
 [['marking rubric','thang điểm'],['recovery','khôi phục'],['faulty','bị lỗi'],['capture','ghi lại'],['calibrate','hiệu chỉnh'],['inconsistent','không nhất quán']],
 [['redo','làm lại'],['compare','so sánh'],['review','ôn lại'],['transfer','vận dụng sang bài mới'],['justify','nêu lý do'],['beforehand','từ trước']],
];
const gloss=xs=>xs.map(([a,b])=>`<b>${esc(a)}</b> [${b}]`).join(' · ');
const sheet=(owner,id,title,kind,body)=>({...owner,pages:undefined,id,title,kind,topic:owner.title,key:`${owner.prefix}-${id}`,doc:owner.file,body});
const glossary=rows=>table(['English','Vietnamese'],rows.map(([a,b])=>[esc(a),`[${b}]`]));
const docs=documents.map(d=>{
 for(const q of d.pages){
  const panel=q.body.match(/<div class="problem" lang="en">(.*?)<\/div>/s)?.[1]?.replace(/<[^<>]*>/g,' ');
  const w=words[q.key]?.filter(([a])=>new RegExp(`\\b${a}\\b`,'i').test(panel??''))??[];
  if(w.length) q.body=q.body.replace(/(<div class="problem" lang="en">.*?<\/div>)/s,`$1<p class="words">Words in this case: ${gloss(w)}</p>`);
 }
 const lesson=/^d[1-68]$/.test(d.prefix), i=d.pages.findIndex(q=>q.kind==='recall'||(d.prefix==='d8'&&q.kind==='solution'));
 if(lesson) d.pages.splice(i,0,sheet(d,'words','Word list · English–Vietnamese','lesson',p('Use these words to reread a case or check your understanding. Cover the right column and say each meaning before checking.')+glossary(lex[d.n-1])));
 if(d.prefix==='sol7')d.pages.push(sheet(d,'words','Marking words · English–Vietnamese','solution',glossary(lex[6])));
 if(d.prefix==='sol8')d.pages.push(sheet(d,'words','Marking words · English–Vietnamese','solution',glossary([['evaluate','đánh giá'],['capacity','sức chứa'],['retention','việc lưu giữ'],['reject','từ chối'],['measure','đo lường'],['assumption','giả định']])));
 return d;
});

const title='Software Engineering 1', PER=3, KEYS=Math.ceil(topics.length/PER);
const review={name:'Review',prefix:'review',file:'software-engineering-review.pdf',title:'Closed-book review'};
const rp=(id,t,k,b)=>sheet(review,id,t,k,b);
const summary=rp('start','Closed-book review','review',p('Read only what you need. Close the page and answer its recall questions. Start with your weak topics. This list does not predict your exam. Try the blank chooser before opening its key.')+table(['Topic','Open'],topics.map(([t],i)=>[esc(t),link(`review-topic-${i+1}`,`Topic ${i+1}`)]),'compact')+p(`${link('review-chooser','Blank chooser')} · ${link('review-mistakes','Blank mistake sheet')} · ${link('review-final','Final checklist')} · ${link('review-key-1','Recall answers')}`));
const reviewPages=[summary,...topics.map(([t,priority,idea,keep,when,example,trap,gl,qa],i)=>rp('topic-'+(i+1),t,'review',p(`<b>${priority}</b>`)+p(`<b>Idea:</b> ${idea}`)+p(`<b>Remember:</b> ${keep}`)+p(`<b>When to use it:</b> ${when}`)+p(`<b>Example:</b> ${example}`)+p(`<b>Common trap:</b> ${trap}`)+p(`<span class="words">${gl}</span>`)+h('Recall with the notes closed')+list(qa.map(([q])=>q),'ol')+p(`Check ${link(`review-key-${1+Math.floor(i/PER)}`,'the answers')} after you try.`))),
 rp('chooser','Method chooser · try it first','review',p('For each prompt, write the method and the conditions you must check. Then compare with the later key.')+table(['Exam wording','Diagram or method','Conditions'],chooser.map(([q])=>[q,'','']),'blank')),
 rp('mistakes','My mistake sheet','review',p('Leave this blank until you try a problem. Record only your first real mistake, an input that exposes it and how to fix it. Close the key and redo the part on a new day.')+table(['Task / page','First mistake','Input or trace','What to change','Retry date'],Array.from({length:7},()=>['','','','','']),'blank')),
 rp('final','Final checklist','review',list(['Write the seven core fields of a use-case table in order. Include Goal in context.','Do two weak recall topics without notes. Fix the first error in each.','Draw one use-case relationship, one message and return, one decision and join, and one state transition with a guard.','Read both ends of a class association. State a testable requirement and one measured NFR.','Draw the scaffold: test cases → driver → unit → stub, and driver → results. Work out one boundary result by hand.','Write one test as Set up → action → Check, and one list of events that visits every state.','Write one measured NFR each for performance, availability, reliability, security and robustness.','Name the five activities, four umbrella activities, four process models, the three testing stages and the four SCM jobs.','Before you hand in a timed answer, check units, arrows and assumptions.'])),
 ...Array.from({length:KEYS},(_,k)=>rp('key-'+(k+1),`Recall answers · ${k+1} of ${KEYS}`,'solution',topics.slice(k*PER,k*PER+PER).map(([t,,,,,,,,qa],i)=>h(`${k*PER+i+1}. ${t}`)+list(qa.map(([,a])=>a),'ol')).join(''))),
 rp('chooser-key','Method chooser · key','solution',p(`Complete the ${link('review-chooser','blank chooser')} before opening this page.`)+table(['Exam wording','Diagram or method','Conditions'],chooser,'compact'))];
review.pages=reviewPages;
const standalone=[...docs,review];
const byFile=new Map(standalone.map(d=>[d.file,d]));
const isKey=q=>q.kind==='solution';
const body=[...standalone.flatMap(d=>d.pages.filter(q=>!isKey(q))),...standalone.flatMap(d=>d.pages.filter(isKey))];
const TOC=29, splits=[];
for(let n=0;n<body.length;n+=TOC) splits.push(body.slice(n,n+TOC));
const pageByKey=new Map(body.map((q,i)=>[q.key,i+1+splits.length]));
const tocs=splits.map((group,i)=>({key:`contents-${i+1}`,name:'Contents',title:`${i===0?title+' · ':''}Contents ${i+1}/${splits.length}`,kind:'contents',body:
 (i===0?p('An English-first self-study course. Learn the symbols, trace a worked example, find errors, practise and recall. All cases, tests and answers are original practice material. Skip the mocks and keys until you are ready.'):'')+
 '<div class="toc">'+group.map(q=>`<a href="#${q.key}"><span>${q.name} · ${esc(q.title)}</span><b>${pageByKey.get(q.key)}</b></a>`).join('')+'</div>'+p(splits.map((_,j)=>link(`contents-${j+1}`,String(j+1))).join(' · '))}));
const book={file:'TONG-HOP.pdf',title:'Complete book',pages:[...tocs,...body]};
const answerFor={1:1,2:1,3:3,4:3,5:5,6:5,7:7};
function nav(q,d,anchors){
 if(q.kind==='contents')return '';
 const source=byFile.get(q.doc), i=source.pages.indexOf(q), next=source.pages[i+1];
 const ls=new Map(); const add=(id,label)=>{if(id&&anchors.has(id))ls.set(id,label);};
 add(d===book?'contents-1':source.pages[0].key,d===book?'Contents':'Start');
 if(next && (isKey(q)||!isKey(next)))add(next.key,'Next in this section');
 if(q.id==='remember')add(`${q.prefix}-quiz`,'Fill in the blanks');
 if(!isKey(q)){
  const own=q.id==='task'?'answer':q.id.startsWith('review-')?`s-review-${answerFor[q.id.at(-1)]}`:`s-${q.id}`;
  // A grouped key page links back to each short question it answers.
  const grouped=source.pages.find(k=>isKey(k)&&k.body.includes(`href="#${q.key}"`));
  add(anchors.has(`${q.prefix}-${own}`)?`${q.prefix}-${own}`:grouped?.key,'Check after you try');
 }
 if(isKey(q)&&q.id.startsWith('s-'))add(`${q.prefix}-${q.id.slice(2)}`,'Back to the exercise');
 return `<nav aria-label="Page navigation">${[...ls].map(([k,v])=>link(k,v)).join('')}</nav>`;
}
const css=fs.readFileSync(path.join(here,'style.css'),'utf8');
const kinds={plan:'Plan',lesson:'Lesson',practice:'Practice',mock:'Mock exam',recall:'Recall',solution:'Suggested key',review:'Review',contents:'Contents'};
const palette=['#174a7d','#0a6259','#715211','#654783','#7a3552','#335d33','#194d7a','#186761'];
const browser=await chromium.launch(process.env.SE_CHROMIUM?{executablePath:process.env.SE_CHROMIUM}:{});
const built=[];
try {
 for(const d of [...standalone,book]) {
  const page=await browser.newPage();
   const anchors=new Set(d.pages.map(q=>q.key)); if(anchors.size!==d.pages.length)throw Error(`Duplicate keys in ${d.file}`);
   const markup=d.pages.map((q,i)=>`<section class="sheet" data-kind="${q.kind}" id="${q.key}" style="--accent:${palette[(q.n??1)-1]}"><div class="content"><p class="eyebrow">${q.name===kinds[q.kind]?q.name:`${q.name} · ${kinds[q.kind]}`}</p><h1>${esc(q.title)}</h1>${q.body}${nav(q,d,anchors)}</div><footer><span>${title} · ${q.name}</span><b>${i+1}</b></footer></section>`).join('');
   await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title} · ${esc(d.title)}</title><style>${css}</style></head><body>${markup}</body></html>`);
   await page.evaluate(()=>document.fonts.ready);
   const test=await page.evaluate(()=>{
    const issues=[];const sheets=[...document.querySelectorAll('.sheet')];const idx=new Map(sheets.map((s,i)=>[s.id,i+1]));
    const links=sheets.map((s,i)=>{
     const p=s.querySelector('.content'), r=p.getBoundingClientRect();
     if(r.bottom>s.querySelector('footer').getBoundingClientRect().top-8)issues.push(`p${i+1} ${s.id}: footer overlap (${Math.round(r.bottom-s.querySelector('footer').getBoundingClientRect().top)}px)`);
     for(const el of p.querySelectorAll('h1,h2,p,table,figure,aside,nav')) if(el.scrollWidth>el.clientWidth+2 && el.getBoundingClientRect().right>r.right+1)issues.push(`p${i+1}: wide ${el.tagName}`);
     for(const svg of p.querySelectorAll('svg')){
      const frame=svg.viewBox.baseVal;
      for(const l of svg.querySelectorAll('tspan')){
       const q=l.getBBox();if(q.x<-1||q.y<-1||q.x+q.width>frame.width+1||q.y+q.height>frame.height+1)issues.push(`p${i+1} ${s.id}: SVG label outside frame: ${l.textContent}`);
      }
     }
     return [...s.querySelectorAll('a')].map(a=>{const n=idx.get(a.hash.slice(1));if(!n)issues.push(`p${i+1}: broken ${a.hash}`);return n;});
    });
    return {issues,links,diagrams:sheets.map(s=>s.querySelectorAll('svg').length)};
   });
   if(test.issues.length){ if(!process.env.SE_CHECK)throw Error(`${d.file}: ${test.issues.join('; ')}`); console.log(d.file,test.issues.join('\n   ')); }
   const pdf=Buffer.from(await page.pdf({preferCSSPageSize:true,printBackground:true,tagged:true,outline:true}));
   // Keep only the title in the PDF information. This also makes builds repeatable.
   const info=pdf.toString('latin1').match(/\d+ 0 obj\s*<<\/Title [\s\S]*?>>\s*endobj/);
   if(!info)throw Error(`PDF info not found: ${d.file}`);
   const clean=info[0].replace(/\/(Creator|Producer|CreationDate|ModDate) ?\((?:[^\r\n()\\]|\\.)*\)/g,m=>' '.repeat(m.length));
   if(clean===info[0])throw Error(`Metadata not cleared: ${d.file}`);
   pdf.write(clean,info.index,'latin1'); built.push([d.file,pdf]);
   console.log(d.file,d.pages.length,'pages',test.links.flat().length,'links');
   await page.close();
 }
}finally {await browser.close();}
for(const [file,pdf] of built) fs.writeFileSync(path.join(out,file),pdf);

const range=ps=>{const a=pageByKey.get(ps[0]?.key), b=pageByKey.get(ps.at(-1)?.key);return !a?'—':a===b?`${a}`:`${a}–${b}`;};
fs.writeFileSync(path.join(out,'00-MUC-LUC.md'),`# Software Engineering 1 · English-first self-study

Start with Part 1. Use blank paper and try each exercise before opening its key. Explanations, cases and model answers are in English. Short Vietnamese glosses help with hard words. These are original practice materials, not an official exam or key.

[**Complete book · TONG-HOP.pdf**](TONG-HOP.pdf) · ${book.pages.length} pages, including ${tocs.length} clickable contents pages. The book also contains the short test, both mock papers and all answers; use the separate files if you want to take a paper unseen.

| File | Section | Topic | Pages | Book main pages | Book key pages |
|---|---|---|---:|---:|---:|
${standalone.map(d=>`| [${d.file}](${d.file}) | ${d.name} | ${d.title} | ${d.pages.length} | ${range(d.pages.filter(q=>!isKey(q)))} | ${range(d.pages.filter(isKey))} |`).join('\n')}

Take Mock 1 with the notes closed. Correct it, do the final review, and rest before the short test or Mock 2. Open each key only after finishing its paper. Use the [closed-book review](software-engineering-review.pdf) to choose what to redo.

## Edit and rebuild

The source is in [src/](src/). See [src/README.md](src/README.md).
`);
