const $ = q => document.querySelector(q);
const $$ = q => [...document.querySelectorAll(q)];
icons.github = '<path fill="currentColor" stroke="none" d="M12 .7A11.6 11.6 0 0 0 8.33 23.3c.59.1.8-.25.8-.56v-2.16c-3.26.71-3.95-1.38-3.95-1.38-.53-1.36-1.3-1.72-1.3-1.72-1.07-.73.08-.72.08-.72 1.17.08 1.79 1.2 1.79 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.75.4-1.27.74-1.56-2.61-.29-5.34-1.3-5.34-5.77 0-1.28.45-2.33 1.2-3.15-.12-.3-.52-1.49.12-3.11 0 0 .98-.32 3.22 1.2a11.22 11.22 0 0 1 5.86 0c2.24-1.52 3.22-1.2 3.22-1.2.64 1.62.24 2.81.12 3.11a4.5 4.5 0 0 1 1.21 3.15c0 4.49-2.74 5.47-5.35 5.76.42.36.79 1.08.79 2.18v3.2c0 .32.21.68.81.56A11.6 11.6 0 0 0 12 .7Z"/>';
const ico = name => `<svg class="icon ${name==="search"?"magnifier":name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
$$('[data-icon]').forEach(el=>el.outerHTML=ico(el.dataset.icon));
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm = s=>s.toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim();
const q=$('#query'),results=$('#results'),savedBtn=$('#saved'),filter=$('#toggle'),menu=$('#categories'),popup=$('dialog');
const savedKey='nexlevr.bookmarks.v1';
// New Era courses have a page on the website. The others are saved by their GitHub link.
const key=d=>d.site||d.github;
const tabs=$('#types');
let type=Math.max(0,courseTypes.findIndex(t=>'#'+t.id===location.hash));
let single=-1, cat=-1, savedOnly=false, saved=new Set(), timer;
try { saved=new Set(JSON.parse(localStorage.getItem(savedKey)||'[]').filter(s=>domains.some(d=>key(d)===s))) }catch{}
const idx=domains.map(d=>norm([d.name,categories[d.cat],d.skills,courseTypes[d.type].name,...d.tasks.map(t=>t[0]),...(d.topics||[]).flat(),...(d.prompts||[]).map(p=>p[0]),d.level||'',d.classes||''].join(' ')));
const ext='target="_blank" rel="noopener"';
const formats=d=>`<div class="formats">${[['site','globe','NexLevr'],['github','github','GitHub'],['pdf','file-text','PDF']].filter(([key])=>d[key]).map(([key,icon,label])=>`<a href="${esc(d[key])}" ${ext} aria-label="${esc(d.name)} on ${label}" title="${esc(d.name)} · ${label}">${ico(icon)}${label}</a>`).join('')}</div>`;
function card(d,i) {
 const name=esc(d.name),on=saved.has(key(d)),guide=!!d.topics;
 return `<article data-id="${i}" class="card tint${i%6}">
 <div class="artwork">${illustration(i)}</div>
 <div class="meta"><h3><a href="${esc(key(d))}" ${ext}>${name}</a>${guide&&shownType(norm(q.value).split(' ').filter(Boolean))<0?`<small>${esc(courseTypes[d.type].name)}</small>`:''}</h3>
 <button class="preview" aria-label="Preview ${guide?'topics, prompts and links':'8 tasks across 3 levels'} for ${name}" aria-haspopup="dialog">${guide?`${ico('layers')}${d.level} <span></span>${ico('backpack')}${d.classes}`:`${ico('book-open')}8 tasks <span></span>${ico('layers')}3 levels`} ${ico("chevron-right")}</button></div>
 ${formats(d)}
 <button class="save" aria-label="Save ${name}" aria-pressed="${on}" title="${on?'Remove from saved':'Save course'}">${ico('bookmark')}</button>
 </article>`
}
// Searching and saved courses look across all four types.
const shownType=words=>words.length||savedOnly||single>=0?-1:type;
function typeTabs(shown){
 tabs.innerHTML=courseTypes.map((t,i)=>`<button data-type="${i}" aria-pressed="${shown===i}">${esc(t.name)}<span>${domains.filter(d=>d.type===i).length}</span></button>`).join('');
 $('#typenote').textContent=shown<0?'Showing all four course types.':courseTypes[shown].note;
}
function render() {
 let words=norm(q.value).split(' ').filter(Boolean);
 let ids=domains.map((d,i)=>i).filter(i=>(single<0||single===i)&&(shownType(words)<0||domains[i].type===shownType(words))&&(cat==-1||domains[i].cat===cat)&&(!savedOnly||saved.has(key(domains[i])))&&words.every(w=>idx[i].includes(w)));
 if(words.length) {
  const score=i=>{const n=norm(domains[i].name);return n===words.join(' ')?3:n.startsWith(words.join(' '))?2:words.every(w=>n.includes(w))?1:0};
  ids.sort((a,b)=>score(b)-score(a))
 }
 typeTabs(shownType(words));
 results.innerHTML=ids.map(i=>card(domains[i],i)).join('');
 $('#count').textContent=ids.length;
 $('#empty').hidden=ids.length>0;
 if(!ids.length){
  const none=savedOnly&&!saved.size;
  $('#empty h3').textContent=none?'No saved courses yet':'No matching courses';
  $('#empty p').textContent=none?'Use the bookmark on a course to save it in this browser.':'Try a different search or clear your filters.';
 }
 $('kbd').hidden=!!q.value;
 $('#clear').hidden=!q.value;
 savedBtn.setAttribute('aria-pressed',savedOnly);
 updateCount();
 $('#toggle span').textContent=domains[single]?.name||categories[cat]||'All categories';
 filter.classList.toggle('active',single>=0||cat!==-1);
 $$('#categories [data-cat]').forEach(btn=>btn.setAttribute('aria-pressed',single<0&&+btn.dataset.cat===cat));
}
function updateCount(){$('#saved span').textContent=saved.size?' ('+saved.size+')':''}
function announce(msg){
 const el=$('#notice');el.textContent=msg;el.classList.add('visible');
 clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('visible'),2300)
}
function preview(d,i){
 const guide=d.topics?`<section><h3>What you will learn</h3><ul class="topics">${d.topics.map(([n,t])=>`<li><b>${esc(n)}</b>${esc(t)}</li>`).join('')}</ul></section><section><h3>Try this</h3><ul class="topics">${d.prompts.map(([n,t])=>`<li><b>${esc(n)}</b>${esc(t)}</li>`).join('')}</ul></section><section><h3>Free links</h3><ul>${d.links.map(([n,u],j)=>`<li><a href="${esc(u)}" ${ext}><span>${j+1}</span>${esc(n)}${ico('globe')}</a></li>`).join('')}</ul></section>`:'';
 const taskBase=d.github.slice(0,-'README.md'.length);
 let levels=guide||['Beginner','Intermediate','Advanced'].map(level=>{
 let links=d.tasks.map(([title,path],j)=>path.startsWith(level+'/')?`<li><a href="${esc(taskBase+path)}" ${ext}><span>${j+1}</span>${esc(title)}${ico('github')}</a></li>`:'').join('');
 return `<section><h3>${level}</h3><ul>${links}</ul></section>`;
 }).join('');
 $('.modal').className=`modal tint${i%6}`;
 $('.modal').innerHTML=`<div class="summary"><button class="close" aria-label="Close preview">${ico('x')}</button>
 <span>${esc(d.classes?d.level+' · '+d.classes:categories[d.cat])}</span><h2 id="detailTitle">${esc(d.name)}</h2>${formats(d)}</div>
 <div class="tasklist">${levels}</div>`;
 $('.close').onclick=()=>popup.close();
 popup.showModal();$(".modal").scrollTop=0
}
popup.addEventListener('click',e=>{if(e.target===popup)popup.close()});
results.onclick=e=>{
 const c=e.target.closest('article');if(!c)return;
 const i=Number(c.dataset.id),d=domains[i],btn=e.target.closest('button');
 if(!btn)return;
 if(btn.classList.contains('preview'))return preview(d,i);
 const on=!saved.has(key(d));
 if(on)saved.add(key(d));else saved.delete(key(d));
 let message=on?'Saved in this browser':'Removed from saved';
 try{localStorage.setItem(savedKey,JSON.stringify([...saved]))}catch{message=on?'Saved for this visit':'Removed for this visit'}
 btn.setAttribute('aria-pressed',on);
 btn.title=on?'Remove from saved':'Save course';
 if(savedOnly){let next=c.nextElementSibling||c.previousElementSibling;let id=next?.dataset.id;render();($( `article[data-id="${id}"] .save`)||savedBtn).focus({preventScroll:true})}
 updateCount();announce(message)
}
tabs.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 type=Number(b.dataset.type);single=-1;cat=-1;savedOnly=false;q.value='';
 history.replaceState(null,'','#'+courseTypes[type].id);
 render();$(`[data-type="${type}"]`).focus({preventScroll:true});
};
addEventListener('hashchange',()=>{
 const i=courseTypes.findIndex(t=>'#'+t.id===location.hash);if(i<0)return;
 type=i;single=-1;cat=-1;savedOnly=false;q.value='';render();
});
function focusSearch(){q.focus();q.scrollIntoView({block:'center'})}
q.oninput=()=>{single=-1;render()};
$('.search').onsubmit=e=>{e.preventDefault();const a=$('#results h3 a')||$('#empty button');a.focus({preventScroll:true});$('#browse').scrollIntoView({block:'start'})}
$('#clear').onclick=()=>{q.value='';q.focus();render()};
savedBtn.onclick=()=>{single=-1;savedOnly=!savedOnly;render()};
$('#empty button').onclick=()=>{savedOnly=false;q.value='';single=-1;cat=-1;render();filter.focus()};
function categoryList(){
 const groups=categories.map((name,id)=>{
  if(categoryType[id]!==type)return '';
  const links=domains.map((d,i)=>d.cat===id?`<button data-domain="${i}" aria-pressed="${single===i}">${esc(d.name)}</button>`:'').filter(Boolean);
  return `<section class="category-block tint${id%6}"><button data-cat="${id}" aria-pressed="${cat===id}">${esc(name)}</button><div class="quick-links">${links.join('')}</div></section>`
 }).filter(Boolean);
 const a=Math.ceil(groups.length/3),b=Math.ceil(groups.length*2/3);
 const cols=type?[groups.slice(0,a),groups.slice(a,b),groups.slice(b)]:[groups.slice(0,2),groups.slice(2,5),groups.slice(5)];
 menu.innerHTML=`<div class="picker-top"><button data-cat="-1" aria-pressed="${single<0&&cat===-1}">${ico('layout-grid')}All categories</button><button data-dismiss aria-label="Close categories">${ico('x')}</button></div><div class="picker-grid">${cols.map(col=>'<div class="picker-column">'+col.join('')+'</div>').join('')}</div>`;
}
function showFilter(visible){
 menu.hidden=!visible;filter.setAttribute('aria-expanded',visible);
 if(visible){
  categoryList();menu.scrollTop=0;
  if(menu.getBoundingClientRect().bottom>innerHeight-12)filter.scrollIntoView({block:'start'});
 }
}
filter.onclick=()=>showFilter(menu.hidden);
menu.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 showFilter(false);filter.focus({preventScroll:true});
 if(b.hasAttribute('data-domain')){
  const i=Number(b.dataset.domain);
  single=i;cat=-1;q.value='';savedOnly=false;render();
  $('#browse').scrollIntoView({block:'start'});
 }else if(b.hasAttribute('data-cat')){
  single=-1;cat=Number(b.dataset.cat);q.value='';savedOnly=false;render();
  $('#browse').scrollIntoView({block:'start'});
 }
};
$$('[data-view]').forEach(b=>b.onclick=()=>{
 results.className=b.dataset.view;
 $$('[data-view]').forEach(v=>v.setAttribute('aria-pressed',v===b));
});
const mobile=$('.mobile');
const navRoot=mobile.closest('.nav');
function showNav(visible){if(mobile.getAttribute('aria-expanded')===String(visible))return;$('#navlinks').classList.toggle('open',visible);mobile.setAttribute('aria-expanded',visible);mobile.setAttribute('aria-label',visible?'Close navigation':'Open navigation');mobile.innerHTML=ico(visible?'x':'menu')}
mobile.onclick=()=>showNav(mobile.getAttribute('aria-expanded')!=='true');
for(let action of ['click','focusin']) document.addEventListener(action,e=>{
 if(!e.composedPath().includes(filter.parentElement))showFilter(false);
 // The hamburger icon is replaced during the click. Use the original event path.
 if(!e.composedPath().includes(navRoot)||(action==='click'&&e.target.closest('nav a')))showNav(false)
});
document.addEventListener('keydown',e=>{
 if(popup.open)return;
 if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.target!==q){e.preventDefault();focusSearch()}
 if(e.key==='Escape'){
  if(!menu.hidden){showFilter(false);filter.focus()}
  if($('#navlinks').classList.contains('open')){showNav(false);mobile.focus()}
  if(e.target===q){e.preventDefault();q.value='';render()}
 }
});
$('#top').onclick=e=>{e.preventDefault();$('.logo').focus();window.scrollTo(0,0)}
render();
