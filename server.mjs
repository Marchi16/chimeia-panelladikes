// Sites supplies authenticated identity at the trusted edge. Do not expose this Worker directly.
const common={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'same-origin'};
const json=(data,status=200)=>Response.json(data,{status,headers:common});
const reject=(status=400)=>json({error:status},status);
const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const itemKey=k=>typeof k==='string' && /^(?:c[0-8]|[0-8]-(?:[0-9]{1,6}|x[1-9][0-9]{0,9}))$/.test(k);
const string=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
function parse(row){const {fields,...meta}=row;return {...meta,fields:JSON.parse(fields)}}
async function handle(request,env){
 const {pathname,origin}=new URL(request.url);
 const method=request.method;
 const db=env.DB;
 const student=request.headers.get('oai-authenticated-user-id');
 const email=request.headers.get('oai-authenticated-user-email');
 const auth=!!(student&&email);
 const admin=Boolean(auth&&env.SITE_OWNER_EMAIL&&email.toLowerCase()===env.SITE_OWNER_EMAIL.toLowerCase());
 if(method==='GET'||method==='HEAD'){
  if(pathname==='/api/init'){
   const {results}=await db.prepare('SELECT * FROM lessons ORDER BY id').all();
   const payload={auth,admin,lessons:results.map(parse)};
   if(auth){
    const [profile,progress]=await db.batch([
     db.prepare('SELECT nickname,avatar,color,accessory FROM profiles WHERE student=?').bind(student),
     db.prepare('SELECT item,correct,saved FROM progress WHERE student=?').bind(student)
    ]);
    payload.profile=profile.results[0]||null;
    payload.progress=progress.results;
    payload.account=student;
   }
   return json(payload);
  }
  if(/^\/media\/[a-f0-9-]{36}\.webp$/.test(pathname)){
   const key=pathname.slice(7);
   const img=await env.BUCKET.get(key);
   if(!img)return reject(404);
   return new Response(img.body,{headers:{...common,'content-type':'image/webp','cache-control':'public, max-age=3600'}});
  }
  const asset=files[pathname==='/'?'/index.html':pathname];
  if(!asset||!Array.isArray(asset))return reject(404);
  const bytes=Uint8Array.from(atob(asset[1]),s=>s.charCodeAt(0));
  return new Response(method==='HEAD'?null:bytes,{headers:{...common,'content-type':asset[0],
   'content-security-policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'"}});
 }
 if(method!=='POST'||!pathname.startsWith('/api/'))return reject(405);
 if(!auth)return reject(401);
 if(request.headers.get('origin')!==origin||request.headers.get('x-student')!==student||!request.headers.get('content-type')?.startsWith('application/json'))return reject(403);
 if(pathname.startsWith('/api/admin')&&!admin)return reject(403);
 const limit=admin&&pathname==='/api/admin'?1500000:40000;
 if(Number(request.headers.get('content-length'))>limit)return reject(413);
 const raw=await request.text();if(raw.length>limit)return reject(413);
 let x;try{x=JSON.parse(raw)}catch{return reject()}
 if(!x||typeof x!=='object')return reject();
 if(pathname==='/api/profile'){
  if(!string(x.nickname,30)||!integer(x.avatar,5)||!integer(x.color,5)||!integer(x.accessory,3))return reject();
  await db.prepare('INSERT OR REPLACE INTO profiles (student,nickname,avatar,color,accessory) VALUES(?,?,?,?,?)').bind(student,x.nickname.trim(),x.avatar,x.color,x.accessory).run();
  return json({ok:true});
 }
 if(pathname==='/api/progress'){
  if(!itemKey(x.item)||!['correct','saved'].includes(x.kind)||typeof x.value!=='boolean')return reject();
  if(x.kind==='correct'&&x.item.startsWith('c'))return reject();
  const field=x.kind;
  await db.prepare('INSERT INTO progress (student,item,'+field+') VALUES(?,?,?) ON CONFLICT(student,item) DO UPDATE SET '+field+'=excluded.'+field).bind(student,x.item,+x.value).run();
  return json({ok:true});
 }
 if(pathname==='/api/import'){
  if(!Array.isArray(x.rows)||!x.rows.length||x.rows.length>60)return reject();
  const statements=[];
  for(const [item,correct,saved] of x.rows){
   if(!itemKey(item)||![true,false,null].includes(correct)||typeof saved!=='boolean')return reject();
   statements.push(db.prepare('INSERT INTO progress (student,item,correct,saved) VALUES(?,?,?,?) ON CONFLICT(student,item) DO UPDATE SET correct=COALESCE(progress.correct,excluded.correct),saved=MAX(progress.saved,excluded.saved)').bind(student,item,correct===null?null:+correct,+saved));
  }
  await db.batch(statements);return json({ok:true});
 }
 if(pathname==='/api/erase'){
  if(x.confirm!==true)return reject();
  await db.batch(['DELETE FROM progress WHERE student=?','DELETE FROM profiles WHERE student=?'].map(sql=>db.prepare(sql).bind(student)));
  return json({ok:true});
 }
 if(admin&&pathname==='/api/admin'){
  if(x.id!==null&&(!Number.isSafeInteger(x.id)||x.id<1))return reject();
  const old=x.id?await db.prepare('SELECT * FROM lessons WHERE id=?').bind(x.id).first():null;
  if(x.id&&!old)return reject(404);
  if(old&&x.updated!==old.updated)return reject(409);
  if(x.remove===true&&old){
   const deleted=await db.prepare('DELETE FROM lessons WHERE id=? AND updated=?').bind(x.id,old.updated).run();
   if(!deleted.meta.changes)return reject(409);
   if(old.image)await env.BUCKET.delete(old.image);
   return json({ok:true});
  }
  if(!integer(x.chapter,8)||!['qs','notes'].includes(x.kind)||!Array.isArray(x.fields))return reject();
  if(old&&(old.kind!==x.kind||old.chapter!==x.chapter))return reject();
  const f=x.fields;
  if(x.kind==='qs'){
   if(f.length!==7||!string(f[0],2500)||!f.slice(1,5).every(v=>string(v,500))||new Set(f.slice(1,5).map(v=>v.trim())).size!==4||!integer(f[5],3)||!string(f[6],8000))return reject();
  }else if(f.length!==2||!string(f[0],180)||!string(f[1],16000))return reject();
  let image=x.clear?null:(old?.image||null);
  if((x.image||image)&&!string(x.alt,240))return reject();
  if(x.image){
   if(typeof x.image!=='string'||!x.image.startsWith('data:image/webp;base64,'))return reject();
   let data;try{data=atob(x.image.split(',')[1])}catch{return reject()}
   if(data.length>1000000||data.slice(0,4)!=='RIFF'||data.slice(8,12)!=='WEBP')return reject();
   image=crypto.randomUUID()+'.webp';
   await env.BUCKET.put(image,Uint8Array.from(data,c=>c.charCodeAt(0)));
  }
  const values=[JSON.stringify(f),image,image?x.alt:'',Date.now()];
  const result=old?await db.prepare('UPDATE lessons SET fields=?,image=?,alt=?,updated=? WHERE id=? AND updated=?').bind(...values,old.id,old.updated).run():
    await db.prepare('INSERT INTO lessons (fields,image,alt,updated,chapter,kind) VALUES (?,?,?,?,?,?)').bind(...values,x.chapter,x.kind).run();
  if(!result.meta.changes)return reject(409);
  if(old?.image&&old.image!==image)await env.BUCKET.delete(old.image);
  return json({ok:true});
 }
 return reject(404);
}
export default {async fetch(request,env){
 try{return await handle(request,env)}catch{return reject(500)}
}};
