const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const user={auth:false,admin:false,lessons:[]};
let profile={nickname:'',avatar:0,color:0,accessory:0};
const palette=['#dcd3ff','#aaeadd','#ffdbb0','#bedaff','#ffc9db','#ffed99'];
const faces=['Αλεπού','Γάτα','Αρκουδάκι','Βάτραχος','Κουνέλι','Πάντα'];
function portrait(p){
 const ink='#282145',a=p.avatar;
 const coat=['#f69e53','#baa1f6','#bc865d','#77cf86','#fffcf5','#fffcf5'][a];
 const ear=a===4?'<ellipse cx="36" cy="31" rx="8" ry="22" transform="rotate(-13 36 31)"/><ellipse cx="64" cy="31" rx="8" ry="22" transform="rotate(13 64 31)"/>':
 a===0||a===1?'<path d="M22 51 20 21 43 33H57L80 21 78 51Z"/>':
 '<circle cx="29" cy="36" r="13"/><circle cx="71" cy="36" r="13"/>';
 const gear=['','<g stroke-width="3" fill="#ffffff50"><circle cx="36" cy="54" r="12"/><circle cx="64" cy="54" r="12"/><path d="M48 54h4M24 52l-5-2m57 2 5-2"/></g>','<path fill="#ffcc47" d="M34 34 29 16 43 24 50 11 57 24 71 16 66 34Z"/>','<path fill="#ed6388" d="M50 82Q25 65 34 91L50 84Q75 98 66 74Z"/><circle fill="#ffc456" cx="50" cy="82" r="5"/>'][p.accessory];
 return `<svg viewBox="0 0 100 100" class="portrait" role="img" aria-label="Avatar · ${faces[a]}"><circle cx="50" cy="50" r="50" fill="${palette[p.color]}"/><g stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"><g fill="${a===5?ink:coat}">${ear}</g><rect x="18" y="30" width="64" height="52" rx="26" fill="${coat}"/>${a===5?'<g fill="#615b76"><ellipse cx="36" cy="53" rx="9" ry="11"/><ellipse cx="64" cy="53" rx="9" ry="11"/></g>':''}<g stroke="none"><ellipse cx="50" cy="67" rx="17" ry="10" fill="#fff3dd"/><g fill="#fb909c"><ellipse cx="28" cy="62" rx="5" ry="3"/><ellipse cx="72" cy="62" rx="5" ry="3"/></g></g><g fill="${ink}"><ellipse cx="36" cy="53" rx="2" ry="4"/><ellipse cx="64" cy="53" rx="2" ry="4"/><path d="M47 61h6l-3 3Z"/></g><path fill="none" stroke-linecap="round" d="M42 67q4 5 8 0 4 5 8 0"/>${gear}</g></svg>`
}
function signIn(){
 const go=/^#[\w./-]+$/.test(location.hash)?location.hash.slice(1):'profile';
 return `<div class="reading panel welcome">${portrait({avatar:1,color:0,accessory:1})}<h1>Σύνδεση στη Χημεία+</h1>
 <p>Δημιούργησε λογαριασμό ή συνδέσου για να λύσεις ασκήσεις και να συνεχίσεις από άλλη συσκευή.</p>
 <a href="/signin-with-chatgpt?return_to=${encodeURIComponent('/?go='+go)}" class="btn primary" target="_top">Συνέχεια με ChatGPT</a>
 <p>Στην οθόνη σύνδεσης μπορείς να επιλέξεις Google, Apple, Microsoft ή email. Αν έχεις ήδη λογαριασμό, χρησιμοποίησε τον ίδιο τρόπο σύνδεσης.</p>
 <a href="#about">Πώς αποθηκεύονται τα στοιχεία μου;</a></div>`
}
const oldProgress=()=>{const prev=read()||{};return [...new Set([...Object.keys(prev.answers||{}),...(prev.saved||[])])].filter(k=>all.includes(k)||/^c[0-8]$/.test(k)).map(k=>[k,prev.answers?.[k]??null,prev.saved?.includes(k)||false])};
function account(){
 const picker=(key,caption,list)=>`<fieldset><legend>${caption}</legend><div class="tiles">${list.map((label,i)=>`<label class="tile"><input type="radio" name="${key}" value="${i}" aria-label="${label}" ${profile[key]===i?'checked':''}><span>${key==='avatar'?portrait({...profile,avatar:i,accessory:0}):key==='color'?'<i style="background:'+palette[i]+'"></i>':label}</span></label>`).join('')}</div></fieldset>`;
 return `<div class="reading">${path([['','Προφίλ']])}<div class="line"><h1>Το προφίλ μου</h1><a class="mutelink" href="/signout-with-chatgpt?return_to=%2F" target="_top">Αποσύνδεση</a></div>
 <div class="actions">${btn('progress','Η πρόοδός μου','chart','secondary')}${user.admin?btn('admin','Διαχείριση υλικού','pen'):''}</div>
 ${oldProgress().length?'<section class="panel"><h2>Παλιά πρόοδος στη συσκευή</h2><p>Αν είναι δικές σου οι παλιές απαντήσεις και οι σελιδοδείκτες, μπορείς να τους μεταφέρεις. Οι απαντήσεις που έχεις ήδη στον λογαριασμό σου διατηρούνται.</p><button class="btn secondary" data-act="import">Μεταφορά στον λογαριασμό</button></section>':''}
 <form id="profileForm" class="panel form"><div class="identity"><div id="preview">${portrait(profile)}</div>
 <label>Ψευδώνυμο<input type="text" name="nickname" value="${escapeText(profile.nickname)}" placeholder="π.χ. Ήλιο" required maxlength="30" autocomplete="off"><small>Διάλεξε ψευδώνυμο χωρίς προσωπικά στοιχεία.</small></label></div>
 ${picker('avatar','Διάλεξε avatar',faces)}${picker('color','Χρώμα φόντου',['Λιλά','Μέντα','Ροδακινί','Γαλάζιο','Ροζ','Κίτρινο'])}${picker('accessory','Αξεσουάρ',['Κανένα','Γυαλιά','Κορώνα','Παπιγιόν'])}
 <button class="btn primary">Αποθήκευση προφίλ</button></form>
 <details><summary>Δεδομένα λογαριασμού</summary><p>Η διαγραφή αφαιρεί το προφίλ, τις απαντήσεις και τους σελιδοδείκτες από τη Χημεία+. Ο λογαριασμός σου στο ChatGPT παραμένει ενεργός.</p><button class="btn secondary" data-act="erase">Διαγραφή δεδομένων Χημεία+</button></details></div>`
}
function avatarForm(form){
 const obj=Object.fromEntries(new FormData(form));
 return {nickname:obj.nickname.trim(),avatar:Number(obj.avatar),color:Number(obj.color),accessory:Number(obj.accessory)}
}
document.addEventListener('change',e=>{
 if(e.target.form?.id==='profileForm')$('#preview').innerHTML=portrait(avatarForm(e.target.form))
});
async function post(route,body){
 const r=await fetch('/api/'+route,{method:'POST',headers:{'content-type':'application/json','x-student':user.account},body:JSON.stringify(body),keepalive:route==='progress'});
 if(!r.ok)throw Error(r.status===409?'Το υλικό έχει αλλάξει. Ανανέωσε τη σελίδα.':r.status===400?'Έλεγξε τα πεδία και τις επιλογές.':r.status===413?'Το αρχείο είναι πολύ μεγάλο.':'Η αποθήκευση απέτυχε. Έλεγξε τη σύνδεσή σου και δοκίμασε ξανά.');
 return r.json()
}
document.addEventListener('submit',async e=>{
 if(!['profileForm','adminForm'].includes(e.target.id))return;
 e.preventDefault();const button=e.submitter;button.disabled=true;
 try{
  if(e.target.id==='profileForm'){
   const data=avatarForm(e.target);if(!data.nickname)throw Error('Συμπλήρωσε ένα ψευδώνυμο.');
   await post('profile',data);profile=data;render(false);notify('Το προφίλ αποθηκεύτηκε.')
  }else await publishForm(e.target)
 }catch(err){notify(err.message)}finally{button.disabled=false}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-act]');if(!b||!user.auth)return;
 try{
  if(b.dataset.act==='erase'&&confirm('Να διαγραφούν οριστικά όλα τα δεδομένα σου στη Χημεία+;')){
   await post('erase',{confirm:true});location.reload()
  }
  if(b.dataset.act==='import'){
   b.disabled=true;
   const rows=oldProgress();
   while(rows.length)await post('import',{rows:rows.splice(0,60)});
   localStorage.removeItem('chimeia-v1');persist();location.reload()
  }
 }catch(err){notify(err.message);b.disabled=false}
});
function figure(entry){
 return entry?.image?`<img class="material" loading="lazy" src="/media/${entry.image}" alt="${escapeText(entry.alt)}">`:''
}
function noteText(note,level){
 return `<h${level}>${note[0]}</h${level}>${figure(note.meta)}<p class="multiline">${note[1]}</p>`
}
async function boot(){
 try{
  const res=await fetch('/api/init',{cache:'no-store'});
  if(!res.ok)throw Error();
  Object.assign(user,await res.json());
  if(user.profile)profile=user.profile;
  for(const row of user.lessons){
   const f=row.fields.map(v=>typeof v==='string'?escapeText(v):v);
   f.meta=row;chapters[row.chapter][row.kind].push(f)
  }
  for(const {item,correct,saved} of user.progress||[]){
   if(saved)state.saved.push(item);
   if(correct!==null)state.answers[item]=Boolean(correct)
  }
 }catch{user.offline=true}
 const go=new URLSearchParams(location.search).get('go');
 if(go&&/^[\w./-]+$/.test(go))history.replaceState(null,'','/#'+go);
 initialize();
 if(user.offline)notify('Δεν φορτώθηκε ο λογαριασμός. Δοκίμασε ανανέωση.')
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
