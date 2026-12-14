(function(){
const el=document.getElementById('kgraph'); if(!el) return;
const S=1.7, C={o:'#e8833a',y:'#e6b800',g:'#3a9a4a',r:'#e04848'};
const N=[
 ['csv','CSV Reader',33,148,'o','⇩','Reads the raw salary dataset into the workflow.','Loads the original CSV file (age, gender, education level, job title, years of experience and salary) so every later node can work with it.'],
 ['otm','One to Many',195,58,'y','⇶','Split the gender column into female and male and other as well as 0 for female and 1 for male.','Turns the single text gender column into separate numeric indicator columns so gender can be analyzed and compared.'],
 ['gb1','GroupBy',140,200,'y','Σ','Side branch from the raw data.','Groups the raw rows to get a first summary of the dataset before any cleaning.'],
 ['cc1','Case Converter',265,235,'y','Aa','To convert job title from upper case to lower case.','Standardizes job titles so “DATA ANALYST” and “data analyst” are treated as the same role.'],
 ['re1','Rule Engine',355,123,'g','✓','Used so that we can word select the job title columns.','Applies word-matching rules to the job titles so roles can be selected and grouped into fields.'],
 ['gb2','GroupBy',458,225,'y','Σ','To find out how many of each job role there was.','Counts the rows for every job title, showing which roles are common and which are rare.'],
 ['mv','Missing Value',520,130,'y','?','Removed missing values from entire data set.','Drops incomplete rows so averages and comparisons aren’t skewed by blanks.'],
 ['cr','Column Renamer',630,210,'y','A→B','Had to rename age, pred→field and male to gender!','Gives columns clear, consistent names (e.g. prediction becomes Field) so the output is easy to query in SQL.'],
 ['sm','String Manipulation (Multi Column)',722,132,'y','T','Removed white space from field and education level.','Trims stray spaces so identical values like “Master’s” and “Master’s ” match exactly.'],
 ['cf','Column Filter',808,205,'y','⫶','Dropped columns not needed for analysis.','Keeps only the columns that answer the four research questions, making the final file lean.'],
 ['cc2','Case Converter',893,115,'y','Aa','To convert job title from upper case to lower case.','A final pass to make sure every job title is consistently lower case in the output.'],
 ['re2','Rule Engine',983,205,'g','✓','To add to education level word autonomy.','Rewrites education level values with a rule so categories are labeled consistently.'],
 ['out','CSV Writer',1037,115,'r','⇧','Print out final CSV.','Exports the cleaned dataset as a new CSV, ready for analysis in SQL and Excel.']];
const E=[['csv','otm'],['csv','gb1'],['otm','cc1'],['cc1','re1'],['re1','mv'],['re1','gb2'],['mv','cr'],['cr','sm'],['sm','cf'],['cf','cc2'],['cc2','re2'],['re2','out']];
const P={};N.forEach(n=>P[n[0]]={x:n[2]*S+40,y:n[3]*S+20});
const W=1110*S+120,H=330*S+60,ns='http://www.w3.org/2000/svg';
const svg=document.createElementNS(ns,'svg');svg.setAttribute('class','kg-svg');
const g=document.createElementNS(ns,'g');svg.appendChild(g);
let h=`<defs><pattern id="kgdot" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#d9cfbd"/></pattern></defs><rect x="-2000" y="-2000" width="${W+4000}" height="${H+4000}" fill="url(#kgdot)"/>`;
E.forEach(([a,b])=>{const A=P[a],B=P[b],x1=A.x+24,y1=A.y,x2=B.x-24,y2=B.y,m=(x2-x1)/2;
 h+=`<path class="kg-edge" d="M${x1} ${y1} C${x1+Math.max(m,40)} ${y1},${x2-Math.max(m,40)} ${y2},${x2} ${y2}"/>`;});
N.forEach(n=>{const p=P[n[0]];
 h+=`<g class="kg-node" data-id="${n[0]}" tabindex="0" transform="translate(${p.x},${p.y})">
 <text class="kg-name" y="-36" text-anchor="middle">${n[1].replace(' (Multi Column)','')}</text>
 <rect x="-24" y="-24" width="48" height="48" rx="9" fill="${C[n[4]]}"/>
 <text class="kg-ic" y="6" text-anchor="middle">${n[5]}</text>
 <g transform="translate(-14,32)"><rect width="28" height="9" rx="4.5" fill="#e6e1d6"/><circle cx="5" cy="4.5" r="2.6" fill="#bbb"/><circle cx="14" cy="4.5" r="2.6" fill="#bbb"/><circle cx="23" cy="4.5" r="2.6" fill="#3fb24f"/></g>
 <text class="kg-cap" y="60" text-anchor="middle">${n[6].length>46?n[6].slice(0,44)+'…':n[6]}</text></g>`;});
g.innerHTML=h;el.appendChild(svg);
const tip=document.createElement('div');tip.className='kg-tip';el.appendChild(tip);
let k=1,tx=0,ty=0;const apply=()=>g.setAttribute('transform',`translate(${tx},${ty}) scale(${k})`);
function fit(){const r=el.getBoundingClientRect();k=Math.max(Math.min(r.width/W,r.height/H),.5);tx=W*k>r.width?10:(r.width-W*k)/2;ty=(r.height-H*k)/2;apply();}
function zoom(f,cx,cy){const r=el.getBoundingClientRect();cx??=r.width/2;cy??=r.height/2;const nk=Math.min(4,Math.max(.25,k*f));tx=cx-(cx-tx)*nk/k;ty=cy-(cy-ty)*nk/k;k=nk;apply();}
el.addEventListener('wheel',e=>{e.preventDefault();const r=el.getBoundingClientRect();zoom(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top);},{passive:false});
const pts=new Map();let moved=0,pinch=0;
el.addEventListener('pointerdown',e=>{if(e.target.closest('.kg-ctrl'))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;el.setPointerCapture(e.pointerId);if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);}});
el.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;
 if(pts.size===2){pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const[a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y),r=el.getBoundingClientRect();zoom(d/pinch,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);pinch=d;moved=9;return;}
 const dx=e.clientX-o.x,dy=e.clientY-o.y;moved+=Math.abs(dx)+Math.abs(dy);if(moved>4){tx+=dx;ty+=dy;apply();el.classList.add('dragging');hide();}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});});
const up=e=>{pts.delete(e.pointerId);el.classList.remove('dragging');if(moved<5&&e.pointerType!=='mouse'){const n=e.target.closest&&e.target.closest('.kg-node');n?show(n):hide();}};
el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
const byId=Object.fromEntries(N.map(n=>[n[0],n]));
function show(node){const n=byId[node.dataset.id],r=el.getBoundingClientRect(),b=node.querySelector('rect').getBoundingClientRect();
 tip.innerHTML=`<strong>${n[1]}</strong><em>“${n[6]}”</em><span>${n[7]}</span>`;tip.classList.add('on');
 let x=b.left+b.width/2-r.left,y=b.top-r.top;const tw=tip.offsetWidth,th=tip.offsetHeight;
 x=Math.min(Math.max(x-tw/2,8),r.width-tw-8);y=y-th-12<8?b.bottom-r.top+12:y-th-12;tip.style.left=x+'px';tip.style.top=y+'px';
 el.querySelectorAll('.kg-node.act').forEach(a=>a.classList.remove('act'));node.classList.add('act');}
function hide(){tip.classList.remove('on');el.querySelectorAll('.kg-node.act').forEach(a=>a.classList.remove('act'));}
el.querySelectorAll('.kg-node').forEach(n=>{n.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!pts.size)show(n)});n.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hide()});n.addEventListener('focus',()=>show(n));n.addEventListener('blur',hide);});
const c=document.createElement('div');c.className='kg-ctrl';c.innerHTML='<button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Fit to view">⤢</button>';el.appendChild(c);
const [bi,bo,bf]=c.children;bi.onclick=()=>zoom(1.25);bo.onclick=()=>zoom(.8);bf.onclick=fit;
new ResizeObserver(fit).observe(el);fit();
})();
