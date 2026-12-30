const $ = s=>document.querySelector(s);
const main=$('main'), dialog=$('#searchBox');
let all=[],items=[],ready=false;
const itemId=(i,j)=>i+'-'+(chapters[i].qs[j].meta?'x'+chapters[i].qs[j].meta.id:j);
const question=id=>{const [i,j]=id.split('-');return j.startsWith('x')?chapters[i].qs.find(q=>q.meta?.id===Number(j.slice(1))):chapters[i].qs[j]};
const read=()=>{try{return JSON.parse(localStorage.getItem('chimeia-v1'))}catch{return null}};
const state={saved:[],answers:{},view:read()?.view==='list'?'list':'grid',dark:!!read()?.dark};
function persist(){
 try{localStorage.setItem('chimeia-v1',JSON.stringify({...read(),dark:state.dark,view:state.view}))}catch{}
}
let timeout;
function notify(msg){
 clearTimeout(timeout);$('#toast').textContent=msg;timeout=setTimeout(()=>$('#toast').textContent='',2900)
}
const btn=(to,label,ic,cls='primary')=>`<a class="btn ${cls}" href="#${to}">${ic?icon(ic):''}${label}</a>`;
const control=(cmd,label,ic,active)=>`<button type="button" class="icon" title="${label}" aria-label="${label}" data-act="${cmd}" ${active===undefined?'':'aria-pressed="'+active+'"'}>${icon(ic,21,ic==='save'&&active)}</button>`;
const save=id=>control('save:'+id,'Σελιδοδείκτης για '+(id.startsWith('c')?chapters[id.slice(1)].title:'άσκηση '+(all.indexOf(id)+1)),'save',state.saved.includes(id));
const total=i=>chapters[i].qs.filter((_,j)=>state.answers[itemId(i,j)]===true).length;
const num=i=>String(+i+1).padStart(2,'0');
const filters=()=>`<div class="switch">${control('grid','Πλέγμα','grid',state.view==='grid')}${control('list','Λίστα','list',state.view==='list')}</div>`;
const intro=(title,desc)=>`<div class="intro"><h1>${title}</h1><p>${desc}</p></div>`;
const path=(links)=>`<div class="crumb"><a href="#home">Αρχική</a>${links.map(([href,t])=>`<span>/</span>${href?'<a href="#'+href+'">'+t+'</a>':t}`).join('')}</div>`;
function header(page){
 document.documentElement.classList.toggle('dark',state.dark);
 $('#tools').innerHTML=control('search','Αναζήτηση','search')+`<a href="#saved" class="icon" title="Σελιδοδείκτες" aria-label="Σελιδοδείκτες">${icon('save',21,page==='saved')}</a><span class="divider"></span>`+`<button type="button" class="theme" data-act="theme" aria-label="${state.dark?'Φωτεινό':'Σκούρο'} θέμα">${icon(state.dark?'sun':'moon',18)}<span>${state.dark?'Φωτεινό':'Σκούρο'}</span></button>`;
 $('#tools').insertAdjacentHTML('beforeend',user.auth?'<a class="userpic" aria-label="Το προφίλ μου" href="#profile">'+portrait(profile)+'</a>':'<a class="login" href="#profile">Σύνδεση</a>');
 document.querySelectorAll('nav a').forEach(el=>{
  const active=el.hash==='#'+({quiz:'practice',chapter:'theory'}[page]||page);
  if(active) el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')
 })
}
function cards(mode='theory',indices=chapters.map((_,i)=>i)){
 return `<div class="cards ${state.view}">${indices.map(i=>{
 const c=chapters[i],done=total(i);
 return `<article class="card">${save('c'+i)}
 <a href="#${mode==='practice'?'quiz':'chapter'}/${i}">
 <div class="cardtop">${drawing(c)}<div><div class="label">Κεφάλαιο ${num(i)}</div><h3>${c.title}</h3></div></div>
 <div class="meta"><span>${icon('book',17)} ${c.notes.length} μαθήματα</span><b>·</b><span>${icon('pen',16)} ${c.qs.length} ασκήσεις</span>${done?`<strong>${done}/${c.qs.length} σωστές</strong>`:''}</div></a></article>`
 }).join('')}</div>`
}
function home(){
 return `<section class="hero">
 <div class="copy"><div class="eyebrow">${icon('hat',19)} Γ΄ Λυκείου</div>
 <h1>Χημεία για τις<br><span>Πανελλαδικές<svg viewBox="0 0 310 16" preserveAspectRatio="none" aria-hidden="true"><path d="M4 13 Q143 -2 305 9" fill="none" stroke="#ffc745" stroke-width="6" stroke-linecap="round"/></svg></span></h1>
 <p>Διάβασε θεωρία, λύσε ασκήσεις και δοκίμασε τις γνώσεις σου σε θέματα προηγούμενων ετών.</p>
 <div class="actions">${btn('quiz/mix','Ξεκίνα εξάσκηση','play')}${btn('progress','Η πρόοδός μου','chart','secondary')}</div></div>
 <img src="lab.svg" class="lab" alt=""></section>
 <div class="heading"><h2>Κεφάλαια <small>${chapters.length}</small></h2>${filters()}</div>${cards()}
 <div class="panel line"><div><h2>Θέματα Πανελλαδικών</h2><p>Χημεία Προσανατολισμού ΓΕΛ · 2021–2026</p></div>${btn('exams','Δες τα θέματα','doc')}</div>`
}
function library(practice){
 return intro(practice?'Ασκήσεις':'Θεωρία',practice?'Διάλεξε κεφάλαιο για εξάσκηση σε πεντάδες ή ξεκίνα ένα μικτό τεστ 10 ερωτήσεων.':'Επίλεξε κεφάλαιο για σύντομα μαθήματα και παραδείγματα.')+
 `<div class="heading">${practice?btn('quiz/mix','Μικτό τεστ','play'):'<h2>Κεφάλαια</h2>'}${filters()}</div>`+cards(practice?'practice':'theory')
}
function lesson(i){
 const c=chapters[i];
 return `<div class="reading">${path([['theory','Θεωρία'],['','Κεφάλαιο '+num(i)]])}
 <div class="line"><div class="cardtop">${drawing(c)}<h1>${c.title}</h1></div><div class="tools">${save('c'+i)}${control('share','Κοινοποίηση συνδέσμου','share')}</div></div>
 <div class="notes">${c.notes.map(n=>'<section>'+noteText(n,2)+'</section>').join('')}</div>
 <div class="actions">${btn('quiz/'+i,'Λύσε τις ασκήσεις','pen')}${btn('theory','Όλα τα κεφάλαια','book','secondary')}</div></div>`
}
function exams(yearFilter){
 const current=papers.find(([y])=>String(y)===yearFilter);
 if(!current)return intro('Θέματα Πανελλαδικών','Χημεία Προσανατολισμού ΓΕΛ · Κύρια περίοδος. Επίλεξε έτος για να βρεις λύσεις ανά ερώτημα στα θέματα Α, Β, Γ και Δ.')+
 `<div class="papers">${papers.map(([year,url])=>`<article class="panel"><div class="line"><h2>${year}</h2><a href="${url}" rel="noopener" target="_blank" class="btn secondary" aria-label="Θέματα PDF ${year} σε νέα καρτέλα">${icon('doc',18)} Θέματα PDF</a></div>
 <div class="actions">${btn('exams/'+year,'Λύσεις Α, Β, Γ, Δ','book')}</div></article>`).join('')}</div>`;
 const [year,url]=current,entry=solutions[year];
 return `<div class="reading">${path([['exams','Πανελλαδικές'],['',year]])}<h1>Χημεία ${year}</h1>
 <div class="actions"><a href="${url}" rel="noopener" target="_blank" class="btn primary">${icon('doc')} Επίσημα θέματα PDF</a>
 <a href="${entry.source}" target="_blank" rel="noopener" class="btn secondary">Απαντήσεις · ${escapeText(entry.publisher)}</a></div>
 <p class="examIntro">Άνοιξε την εκφώνηση σε νέα καρτέλα. Ανάπτυξε κάθε ερώτημα για να δεις την ενδεικτική λύση του.</p>
 <div class="sections">${Object.entries(entry.sections).map(([group,qs])=>`<section class="panel"><h2>Θέμα ${group}</h2>${qs.map(([label,body])=>`<details><summary>${escapeText(label)}</summary><p class="multiline">${escapeText(body)}</p></details>`).join('')}</section>`).join('')}</div>
 <div class="actions">${btn('exams','Όλα τα έτη','book','secondary')}</div></div>`
}

function saved(){
 const indices=chapters.map((_,i)=>i).filter(i=>state.saved.includes('c'+i)),ids=all.filter(id=>state.saved.includes(id));
 return intro('Σελιδοδείκτες','Τα κεφάλαια και οι ασκήσεις που φύλαξες στον λογαριασμό σου.')+
 (indices.length?cards('theory',indices):'')+
 (ids.length?'<div class="heading"><h2>Ασκήσεις</h2></div>'+ids.map(id=>`<div class="panel line"><a href="#quiz/${id}">${question(id)[0]}</a>${save(id)}</div>`).join(''):'')+
 (!ids.length&&!indices.length?'<div class="panel"><p>Πάτησε το εικονίδιο σελιδοδείκτη σε κάποιο κεφάλαιο ή σε μια άσκηση για να το βρεις εδώ.</p>'+btn('theory','Δες τα κεφάλαια','book')+'</div>':'')
}
const errors=()=>all.filter(id=>state.answers[id]===false);
function progress(){
 const done=all.filter(id=>state.answers[id]===true).length;
 return `<div class="reading">${intro('Η πρόοδός μου','Η τελευταία απάντηση για κάθε άσκηση αποθηκεύεται στον λογαριασμό σου.')}
 <div class="panel"><h2>${done} / ${all.length} σωστές απαντήσεις</h2><p>${errors().length} για επανάληψη · ${all.length-done-errors().length} αναπάντητες</p><div class="actions">${errors().length?btn('quiz/missed','Επανάληψη λαθών','pen'):''}${btn('quiz/mix','Μικτό τεστ','play',errors().length?'secondary':'primary')}</div></div>
 ${chapters.map((c,i)=>`<a href="#quiz/${i}" class="row">${drawing(c)}<strong>${c.title}</strong><span>${total(i)}/${c.qs.length}</span><progress aria-label="${c.title}" max="${c.qs.length}" value="${total(i)}"></progress></a>`).join('')}</div>`
}
let session;
function start(key){
 const [chapter,part]=String(key).split('.');
 let ids=all.filter(id=>id.startsWith(chapter+'-'));
 if(part!==undefined){
  const first=(Number(part)-1)*5;
  ids=Number.isInteger(first)&&first>=0?ids.slice(first,first+5):[]
 }
 if(key==='mix'){
  ids=[...all];
  for(let n=ids.length-1;n>0;n--){let j=Math.floor(Math.random()*(n+1));[ids[n],ids[j]]=[ids[j],ids[n]]}
  ids=ids.sort((a,b)=>Number(state.answers[a]===true)-Number(state.answers[b]===true)).slice(0,10)
 }
 if(key==='missed') ids=errors();
 if(all.includes(key)) ids=[key];
 if(!ids.length)return progress();
 session={key,ids,pos:0,mistakes:[],choice:null,checked:false};
 return quiz()
}
function ranges(i,key){
 const n=chapters[i].qs.length;
 if(n<=5 || !(key===i||key.startsWith(i+'.')))return '';
 const link=(to,label)=>`<a href="#quiz/${to}" ${key===to?'aria-current="true"':''}>${label}</a>`;
 const parts=Array.from({length:Math.ceil(n/5)},(_,p)=>{
  const from=p*5+1, to=Math.min(n,from+4);
  return link(i+'.'+(p+1),from===to?String(from):from+'–'+to)
 });
 return '<div class="ranges" role="group" aria-label="Επιλογή ασκήσεων"><span>Ασκήσεις</span>'+link(i,'Όλες')+parts.join('')+'</div>'
}
function quiz(){
 const {key,ids,pos,mistakes,choice,checked}=session;
 const top=path([['practice','Ασκήσεις'],['',key==='mix'?'Μικτό τεστ':key==='missed'?'Επανάληψη λαθών':'Εξάσκηση']]);
 if(pos===ids.length)return `<div class="reading">${top}<div class="panel">${intro('Ολοκλήρωσες την εξάσκηση!', 'Σωστές απαντήσεις '+(ids.length-mistakes.length)+' / '+ids.length)}
 <div class="actions">${mistakes.length?'<button class="btn primary" data-act="retry">Δοκίμασε ξανά τα λάθη</button>':btn('practice','Άλλες ασκήσεις','pen')}${btn('progress','Η πρόοδός μου','chart','secondary')}</div></div></div>`;
 const id=ids[pos],i=id.split('-')[0],c=chapters[i],q=question(id),right=q[5],correct=choice===right;
 return `<div class="reading">${top}<div class="line"><h1 class="quiztitle">${c.title}</h1><div class="tools">${save(id)}${control('share','Κοινοποίηση άσκησης','share')}</div></div>
 ${ranges(i,key)}<section class="panel question"><div class="label">Άσκηση ${pos+1} από ${ids.length}</div><progress aria-label="Τρέχουσα άσκηση" max="${ids.length}" value="${pos+1}"></progress>
 <h2 class="multiline">${q[0]}</h2>${figure(q.meta)}<div class="options">${q.slice(1,5).map((text,j)=>`<button class="option ${checked?(j===right?'good':choice===j?'bad':''):''}" aria-pressed="${choice===j}" data-act="choice:${j}" ${checked?'disabled':''}><b>${'ΑΒΓΔ'[j]}</b>${text}${checked&&right===j?icon('check'):''}</button>`).join('')}</div>
 ${checked?`<div id="feedback" tabindex="-1" class="${correct?'good':'bad'}"><strong>${correct?'Σωστά!':'Η σωστή επιλογή είναι η '+ 'ΑΒΓΔ'[right]+'.'}</strong><div class="multiline">${q[6]}</div></div>`:''}
 <div class="actions"><button class="btn primary" data-act="${checked?'next':'check'}" ${choice===null?'disabled':''}>${checked?(pos===ids.length-1?'Αποτελέσματα':'Επόμενη άσκηση'):'Έλεγχος απάντησης'}</button>
</div><details><summary>Θεωρία κεφαλαίου</summary>${c.notes.map(n=>noteText(n,3)).join('')}</details></section></div>`
}
function about(){
 return `<div class="reading">${intro('Υλικό & πηγές','Υλικό για επανάληψη στη Χημεία Γ΄ Λυκείου.')}
 <div class="notes"><section><h2>Σημειώσεις και ασκήσεις</h2><p>Τα μαθήματα και οι ασκήσεις είναι πρωτότυπα και καλύπτουν επιλεγμένα σημεία της ύλης. Για συστηματική μελέτη συμβουλεύσου επίσης τα <a href="https://ebooks.edu.gr/" target="_blank" rel="noopener">διαδραστικά σχολικά βιβλία</a> και τον καθηγητή σου.</p></section>
 <section><h2>Πανελλαδικές εξετάσεις</h2><p>Στην ενότητα <a href="#exams">Πανελλαδικές</a> θα βρεις συνδέσμους προς τα επίσημα θέματα του Υπουργείου Παιδείας. Οι λύσεις είναι ενδεικτικές. Σε κάθε έτος υπάρχουν και σύνδεσμοι προς αναλυτικές απαντήσεις εκπαιδευτικών φορέων. Για βαθμολόγηση συμβουλεύσου τον καθηγητή σου.</p></section>
 <section>
    <h2>Πρόοδος και δεδομένα</h2>

    <p>
        Η σύνδεση στη Χημεία+ πραγματοποιείται με email
        και κωδικό πρόσβασης ή μέσω λογαριασμού Google.
        Η πιστοποίηση των χρηστών πραγματοποιείται
        μέσω της υπηρεσίας Supabase Auth.
    </p>

    <p>
        Η εφαρμογή συνδέει με το μοναδικό αναγνωριστικό
        του λογαριασμού σου το ψευδώνυμο, τις επιλογές
        avatar, τους σελιδοδείκτες και την πρόοδό σου
        στις ασκήσεις.
    </p>

    <p>
        Το προφίλ και η πρόοδός σου είναι ιδιωτικά.
        Μπορείς να διαγράψεις τα αποθηκευμένα δεδομένα
        της εφαρμογής από το
        <a href="#profile">προφίλ</a> σου.
        Η διαγραφή αυτή δεν καταργεί τον λογαριασμό σύνδεσης.
        Σε κοινόχρηστη συσκευή αποσυνδέσου όταν τελειώσεις.
    </p>

    <p>
        Το θέμα εμφάνισης και η προβολή καρτών
        αποθηκεύονται τοπικά στον browser.
        Η παλαιότερη τοπική πρόοδος μεταφέρεται
        μόνο αν το επιλέξεις.
    </p>
</section>div></div>`
}
function render(move=true){
 if(!ready)return; if(dialog.open)dialog.close();
 let [page,key]=location.hash.slice(1).split('/');
 if(!['theory','practice','chapter','exams','saved','progress','quiz','about','profile','admin','reset-password'].includes(page))page='home';
 if(page==='chapter'&&!chapters.some((_,i)=>String(i)===key))page='theory';
 header(page);
 const views = {
    home,
    theory: () => library(false),
    practice: () => library(true),
    chapter: () => lesson(key),
    exams: () => exams(key),
    saved,
    progress,
    quiz: () => start(key),
    about,
    profile: account,
    admin: () => admin(key),
    'reset-password': resetPasswordPage
};
 const locked = !user.auth &&
    ['quiz','saved','progress','admin','profile','reset-password']
        .includes(page);
 main.innerHTML=locked?(user.offline?intro('Πρόβλημα σύνδεσης','Ανανέωσε τη σελίδα για να συνδεθείς με τον λογαριασμό σου.'):signIn()):views[page]();
 document.title=(page==='home'?'Χημεία για τις Πανελλαδικές':main.querySelector('h1')?.textContent||'Εξάσκηση')+' | Χημεία+';
 if(move){main.focus({preventScroll:true});window.scrollTo(0,0)}
}
function refreshQuiz(){
 main.innerHTML=quiz();
 if(session.checked){
  const node=$('#feedback');node.focus({preventScroll:true});$('.question .actions').scrollIntoView({block:'nearest'});
 }else{main.focus({preventScroll:true});window.scrollTo(0,0)}
}
const normalize=t=>t.toLocaleLowerCase('el').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replaceAll('ς','σ');
function initialize(){
 ready=true;
 all=chapters.flatMap((c,i)=>c.qs.map((_,j)=>itemId(i,j)));
 items=[...chapters.map((c,i)=>['chapter/'+i,c.title,'Θεωρία',c.notes.flat().join(' ')]),...papers.map(([year])=>['exams/'+year,'Πανελλαδικές '+year,'Θέματα PDF','']),...all.map(id=>['quiz/'+id,question(id)[0],'Άσκηση',chapters[id.split('-')[0]].title])];
 render(false);
 try{if(sessionStorage.getItem('published')){sessionStorage.removeItem('published');notify('Το υλικό δημοσιεύτηκε.')}}catch{}
}
function results(){
 const s=normalize($('#query').value.trim());
 const found=items.filter(([,a,b,c])=>normalize([a,b,c].join(' ')).includes(s));
 $('#results').innerHTML=found.map(([url,label,tag])=>`<a href="#${url}"><small>${tag}</small>${label}</a>`).join('')||'<p>Δεν βρέθηκε αποτέλεσμα. Δοκίμασε άλλη λέξη.</p>'
}
function search(){
 $('#searchTop').innerHTML=icon('search')+'<input id="query" type="search" aria-label="Αναζήτηση" placeholder="Κεφάλαιο, άσκηση ή έτος…" autocomplete="off">'+control('close','Κλείσιμο','close');
 $('#query').addEventListener('input',results);results();dialog.showModal();$('#query').focus()
}
async function share(){
 const id=location.hash.startsWith('#quiz/')?session.ids[session.pos]:null;
 const url=id?location.href.split('#')[0]+'#quiz/'+id:location.href;
 try{await navigator.clipboard.writeText(url);notify('Ο σύνδεσμος αντιγράφηκε.')}catch{window.prompt('Αντέγραψε τον σύνδεσμο',url)}
}
document.addEventListener('click',async e=>{
 const a=e.target.closest('a');
 if(a?.matches('.ranges a[aria-current]')){e.preventDefault();return}
 if(a?.classList.contains('skip')){e.preventDefault();main.focus();return}
 if(a&&a.hash===location.hash&&a.hash&&a.hash!=='#main'){e.preventDefault();render();return}
 const b=e.target.closest('[data-act]');if(!b)return;
 const [cmd,arg]=b.dataset.act.split(':');
 if(cmd==='search')search();
 if(cmd==='close')dialog.close();
 if(cmd==='share')share();
 if(cmd==='theme'){
   state.dark=!state.dark;persist();header(location.hash.slice(1).split('/')[0]||'home');$('[data-act="theme"]').focus()
 }
 if(cmd==='save'){
  if(!user.auth){location.hash='profile';return}
  b.disabled=true;
  try{await post('progress',{item:arg,kind:'saved',value:!state.saved.includes(arg)})}
  catch(err){notify(err.message);return}finally{b.disabled=false}
  if(!b.isConnected){location.reload();return}
  const adding=!state.saved.includes(arg);
  state.saved=adding?[...state.saved,arg]:state.saved.filter(x=>x!==arg);persist();
  if(location.hash==='#saved')render(false);
  else {b.setAttribute('aria-pressed',String(adding));b.innerHTML=icon('save',21,adding)}
  notify(adding?'Προστέθηκε στους σελιδοδείκτες.':'Αφαιρέθηκε από τους σελιδοδείκτες.')
 }
 if(['grid','list'].includes(cmd)){state.view=cmd;persist();render(false);$('[data-act="'+cmd+'"]').focus({preventScroll:true})}
 if(cmd==='choice'&&!session.checked){
  session.choice=+arg;
  document.querySelectorAll('.option').forEach(el=>el.setAttribute('aria-pressed',String(b===el)));
  $('[data-act="check"]').disabled=false
 }
 if(cmd==='check'&&!session.checked&&session.choice!==null){
  const id=session.ids[session.pos];
  const ok=question(id)[5]===session.choice;
  b.disabled=true;const original=session;
  document.querySelectorAll('.option').forEach(el=>el.disabled=true);
  try{await post('progress',{item:id,kind:'correct',value:ok})}
  catch(err){notify(err.message);if(b.isConnected){b.disabled=false;document.querySelectorAll('.option').forEach(el=>el.disabled=false)}return}
  if(!b.isConnected||session!==original){state.answers[id]=ok;return}
  if(!ok)session.mistakes.push(id);
  state.answers[id]=ok;session.checked=true;persist();refreshQuiz()
 }
 if(cmd==='next'&&session.checked){session.pos++;session.choice=null;session.checked=false;refreshQuiz()}
 if(cmd==='retry'){session={key:'missed',ids:session.mistakes,pos:0,mistakes:[],choice:null,checked:false};refreshQuiz()}
});
window.addEventListener('hashchange',()=>{if(location.hash!=='#main')render()});
boot();