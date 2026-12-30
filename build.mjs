import {readFileSync as read, writeFileSync as write, mkdirSync, cpSync, readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',woff2:'font/woff2',svg:'image/svg+xml',txt:'text/plain; charset=utf-8'};
const assets={};
for(const name of ["account.js","admin.js","app.js","content.js","el.woff2","icons.js","index.html","Inter-LICENSE.txt","lab.svg","latin.woff2","logo.svg","solutions.js","style.css","theme.js"]){
 const ext=name.split('.').pop();
 if(!types[ext])throw Error('Unknown asset '+name);
 if(ext==='js')execFileSync(process.execPath,['--check',name]);
 assets['/'+name]=[types[ext],read(name,'base64')];
}
mkdirSync('dist/server',{recursive:true});mkdirSync('dist/.openai',{recursive:true});
if(process.env.SITES_PROJECT_ID) write('dist/.openai/hosting.json',JSON.stringify({project_id:process.env.SITES_PROJECT_ID,d1:'DB',r2:'BUCKET'}));
cpSync('drizzle','dist/drizzle',{recursive:true});
execFileSync(process.execPath,['--check','server.mjs']);
write('dist/server/index.js','const files = '+JSON.stringify(assets)+';\n'+read('server.mjs','utf8'));
console.log('Worker built', Object.keys(assets).length, 'assets');
