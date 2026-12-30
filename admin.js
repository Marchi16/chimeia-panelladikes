function admin(key){
 if(!user.admin)return '<div class="reading">'+intro('Περιορισμένη πρόσβαση','Μόνο ο ιδιοκτήτης της εφαρμογής μπορεί να δημοσιεύει υλικό.')+btn('profile','Το προφίλ μου')+'</div>';
 const row=user.lessons.find(x=>String(x.id)===key);
 const kind=row?.kind||(key==='notes'?'notes':'qs'),quiz=kind==='qs', fields=row?.fields||[];
 const name=quiz?'άσκησης':'θεωρίας';
 const field=(i,title,max,lines=1)=>`<label>${title}${lines>1?`<textarea required name="f${i}" maxlength="${max}" rows="${lines}">${escapeText(fields[i])}</textarea>`:`<input required name="f${i}" maxlength="${max}" value="${escapeText(fields[i])}">`}</label>`;
 return `<div class="reading">${path([['profile','Προφίλ'],['','Διαχείριση']])}<h1>Διαχείριση υλικού</h1>
 <div class="actions">${btn('admin/qs','Νέα άσκηση','pen',quiz&&!row?'primary':'secondary')}${btn('admin/notes','Νέα θεωρία','book',!quiz&&!row?'primary':'secondary')}</div>
 <form class="panel form" id="adminForm" data-id="${row?.id||''}" data-kind="${kind}">
 <h2>${row?'Επεξεργασία':'Δημοσίευση'} ${name}</h2>
 <label>Κεφάλαιο<select name="chapter" ${row?'disabled':''}>${chapters.map((c,i)=>`<option value="${i}" ${row?.chapter===i?'selected':''}>${c.title}</option>`).join('')}</select></label>
 ${quiz?field(0,'Εκφώνηση',2500,3):field(0,'Τίτλος μαθήματος',180)+field(1,'Κείμενο θεωρίας',16000,7)}
 ${quiz?`<div class="answerFields">${Array.from('ΑΒΓΔ',(a,j)=>field(j+1,'Επιλογή '+a,500)).join('')}</div>
 <label>Σωστή απάντηση<select name="f5" required><option value="">Επίλεξε απάντηση</option>${Array.from('ΑΒΓΔ',(a,j)=>`<option value="${j}" ${fields[5]===j?'selected':''}>${a}</option>`).join('')}</select></label>
 ${field(6,'Αναλυτική λύση',8000,5)}`:''}
 <label>Εικόνα ${quiz?'εκφώνησης':'μαθήματος'} (προαιρετική)<input type="file" name="picture" accept="image/png,image/jpeg,image/webp"><small>PNG, JPG ή WebP έως 8 MB. Δημοσίευσε μόνο υλικό που έχεις δικαίωμα να μοιραστείς.</small></label>
 <div id="imagePreview">${figure(row)}</div>
 ${row?.image?'<label><input type="checkbox" name="clear"> Αφαίρεση παλιάς εικόνας</label>':''}
 <label>Περιγραφή για αναγνώστες οθόνης<input name="alt" maxlength="240" value="${escapeText(row?.alt)}" placeholder="Υποχρεωτική όταν υπάρχει εικόνα"></label>
 <p>Η δημοσίευση ενημερώνει αμέσως την εφαρμογή για όλους τους επισκέπτες.</p>
 <div class="actions"><button class="btn primary">${row?'Αποθήκευση αλλαγών':'Δημοσίευση'}</button>${row?'<button type="button" class="btn secondary" data-remove="'+row.id+'">Διαγραφή</button>':''}</div>
 </form>
 <div class="heading"><h2>Προσθήκες από τη διαχείριση</h2></div>
 ${user.lessons.length?[...user.lessons].reverse().map(x=>`<a class="row" href="#admin/${x.id}">${drawing(chapters[x.chapter])}<div><small>${chapters[x.chapter].title} · ${x.kind==='qs'?'Άσκηση':'Θεωρία'}</small><br>${escapeText(x.fields[0].slice(0,100))}</div>${icon('pen')}</a>`).join(''):'<p>Εδώ θα εμφανιστούν οι δικές σου δημοσιεύσεις για επεξεργασία. Το αρχικό υλικό παραμένει στο αρχείο content.js.</p>'}
 </div>`
}
async function convertImage(file){
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8388608)throw Error('Επίλεξε PNG, JPG ή WebP έως 8 MB.');
 const img=await createImageBitmap(file);
 const k=Math.min(1,1500/Math.max(img.width,img.height)),canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.round(img.width*k));canvas.height=Math.max(1,Math.round(img.height*k));
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close();
 const data=canvas.toDataURL('image/webp',.84);
 if(!data.startsWith('data:image/webp')||data.length>1333300)throw Error('Δοκίμασε μικρότερη εικόνα σε browser με υποστήριξη WebP.');
 return data
}
document.addEventListener('change',async e=>{
 if(e.target.name!=='picture')return;
 const file=e.target.files[0];if(!file)return;
 try{const img=document.createElement('img');img.className='material';img.alt='Προεπισκόπηση';img.src=await convertImage(file);$('#imagePreview')?.replaceChildren(img)}
 catch(err){e.target.value='';notify(err.message)}
});
async function publishForm(form){
 const id=Number(form.dataset.id)||null,kind=form.dataset.kind,row=user.lessons.find(x=>x.id===id);
 const data=new FormData(form),chapter=row?.chapter??Number(data.get('chapter'));
 const fields=Array.from({length:kind==='qs'?7:2},(_,i)=>i===5?Number(data.get('f5')):data.get('f'+i).trim());
 const file=data.get('picture'),image=file?.size?await convertImage(file):null,alt=data.get('alt').trim(),clear=data.has('clear');
 if((image||(row?.image&&!clear))&&!alt)throw Error('Συμπλήρωσε περιγραφή της εικόνας.');
 if(kind==='qs'&&new Set(fields.slice(1,5)).size!==4)throw Error('Οι τέσσερις επιλογές πρέπει να διαφέρουν.');
 await post('admin',{id,kind,chapter,fields,image,alt,clear,updated:row?.updated});
 history.replaceState(null,'','/#admin/'+kind);sessionStorage.setItem('published','1');location.reload()
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-remove]');if(!b||!user.admin)return;
 const row=user.lessons.find(x=>String(x.id)===b.dataset.remove);
 if(!row||!confirm('Να διαγραφεί οριστικά η συγκεκριμένη δημοσίευση και η εικόνα της;'))return;
 try{await post('admin',{id:row.id,updated:row.updated,remove:true});history.replaceState(null,'','/#admin');location.reload()}
 catch(err){notify(err.message)}
});
