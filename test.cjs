// Local, disposable bindings only. No external login or production database.
const { Miniflare } = require('miniflare');
const { readFileSync, readdirSync } = require('node:fs');
const assert = require('node:assert/strict');
const solutions = require('node:vm').runInNewContext(readFileSync('solutions.js','utf8')+';solutions');
for (const year of [2021,2022,2023,2024,2025,2026]) {
 for (const section of ['Α','Β','Γ','Δ']) {
  const rows = solutions[year].sections[section];
  assert.ok(rows.length && rows.every(([id,text])=>id.startsWith(section) && text.trim()));
 }
}
const mf = new Miniflare({
 modules:true,scriptPath:'dist/server/index.js',compatibilityDate:'2024-12-01',
 d1Databases:['DB'], r2Buckets:['BUCKET'], bindings:{SITE_OWNER_EMAIL:'owner@example.test'}
});
async function run(){
 const db=await mf.getD1Database('DB');
 for(const name of readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort()){
  for(const sql of readFileSync('drizzle/'+name,'utf8').split('--> statement-breakpoint'))if(sql.trim())await db.prepare(sql.trim()).run()
 }
 const origin='http://localhost';
 function api(name,route='init',body){
  const headers=name?{'oai-authenticated-user-id':name,'oai-authenticated-user-email':name+'@example.test'}:{};
  const args=body?{method:'POST',headers:{...headers,'x-student':name,'content-type':'application/json',origin},body:JSON.stringify(body)}:{headers};
  return mf.dispatchFetch(origin+'/api/'+route,args)
 }
 const post={kind:'notes',chapter:2,id:null,fields:['Test','Example']};
 assert.equal((await api('','admin',post)).status,401);
 assert.equal((await api('student','admin',post)).status,403);
 assert.equal((await api('owner','admin',post)).status,200);
 assert.equal((await (await api('')).json()).lessons.length,1);
 assert.equal((await api('student','progress',{item:'2-3',kind:'correct',value:true})).status,200);
 assert.equal((await api('student','progress',{item:'2-3',kind:'saved',value:true})).status,200);
 assert.equal((await api('student','profile',{nickname:'He',avatar:2,color:1,accessory:3})).status,200);
 const a=await (await api('student')).json();
 const b=await (await api('other')).json();
 assert.equal(a.progress[0].correct,1);assert.equal(a.progress[0].saved,1);
 assert.equal(a.profile.nickname,'He');assert.equal(b.profile,null);assert.equal(b.progress.length,0);
 assert.equal((await api('student','erase',{confirm:true})).status,200);
 assert.equal((await (await api('student')).json()).progress.length,0);
 console.log('Passed: exam coverage, publishing permissions, private profiles and progress.');
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>mf.dispose());
