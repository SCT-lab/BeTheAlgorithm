const {chromium}=require('playwright');const fs=require('fs');
const D='/tmp/claude-0/-home-claude/d5c5b829-7123-56aa-b66f-f60323c80351/scratchpad/';
const chartJs=fs.readFileSync(D+'npm/node_modules/chart.js/dist/chart.umd.js','utf8');
const stubApp="export function initializeApp(c){return {}}";
const stubDb=`
const store={}; const ls=[];
function gv(p){let o=store;for(const k of p.split('/').filter(Boolean)){if(o==null)return null;o=o[k];}return o===undefined?null:o;}
function setv(p,v){const ks=p.split('/').filter(Boolean);let o=store;for(let i=0;i<ks.length-1;i++){if(typeof o[ks[i]]!=='object'||o[ks[i]]===null)o[ks[i]]={};o=o[ks[i]];}if(v===null)delete o[ks[ks.length-1]];else o[ks[ks.length-1]]=JSON.parse(JSON.stringify(v));fire();}
function fire(){ls.forEach(l=>l.cb({val:()=>JSON.parse(JSON.stringify(gv(l.p)))}));}
export function getDatabase(){return {}}
export function ref(db,p){return {p:p,key:p.split('/').pop()}}
export function push(r){const k='k'+Math.random().toString(36).slice(2,9);return {p:r.p+'/'+k,key:k}}
export async function set(r,v){setv(r.p,v)}
export async function update(r,v){const cur=gv(r.p)||{};Object.keys(v).forEach(k=>{cur[k]=v[k]});setv(r.p,cur)}
export async function remove(r){setv(r.p,null)}
export async function get(r){return {val:()=>JSON.parse(JSON.stringify(gv(r.p)))}}
export function onValue(r,cb){ls.push({p:r.p,cb:cb});cb({val:()=>JSON.parse(JSON.stringify(gv(r.p)))})}
window.__store=store;`;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:2,hasTouch:true,isMobile:true});
await ctx.route('**/firebase-app.js',r=>r.fulfill({contentType:'text/javascript',body:stubApp}));
await ctx.route('**/firebase-database.js',r=>r.fulfill({contentType:'text/javascript',body:stubDb}));
await ctx.route('**/chart.umd.js',r=>r.fulfill({contentType:'text/javascript',body:chartJs}));
await ctx.route('**/fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
const p=await ctx.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});
await p.goto('file:///home/claude/algo/index.html');await p.waitForTimeout(600);
// seed 20 earlier students (so the reveal has class numbers)
await p.evaluate(()=>{const ids=['c01','c02','c03','c04','c05','c06','c07','c08','c09','c10','c11','c12','c13','c14','c15'];
 const fl=['name','age','gender','origin','area','edu','exp','score','gap','health','interests','salary'];
 window.__store.algo3={submissions:{}};
 for(let s=0;s<20;s++){const pk=ids.slice().sort(()=>Math.random()-.5).slice(0,3);const acc=Math.random()<.7;
  const sell=Math.random()<(acc?.8:.4);const sf=sell?fl.filter(()=>Math.random()<.55):[];
  window.__store.algo3.submissions['seed'+s]={ts:Date.now(),order:ids.join(','),picks:pk.join(','),cookie:acc?'accept':'decline',cookieMs:(acc?1200+Math.floor(Math.random()*3500):3000+Math.floor(Math.random()*9000)),dwell:Object.fromEntries(ids.map(i=>[i,1500+Math.floor(Math.random()*7000)])),delivery:sell?['email','public','usb','secure','chat'][Math.floor(Math.random()*5)]:'',moreInfo:(Math.random()<.4?1:0),offer:sell?'yes':(Math.random()<.5?'no':'yes-kept'),sold:sf.join(','),scope:sell?['all','hired','rejected'][Math.floor(Math.random()*3)]:'none',records:sell?10:0,sensitive:sf.filter(x=>x==='health'||x==='origin').length,revenue:sell?+(Math.random()*30).toFixed(2):0,comfort:sell?1+Math.floor(Math.random()*3):2+Math.floor(Math.random()*4)};}});
await p.click('[data-action=goStudent]');await p.waitForTimeout(200);await p.screenshot({path:D+'e_cookie.png'});
await p.click('[data-action=cookieAccept]');await p.waitForTimeout(200);await p.screenshot({path:D+'e_brief.png'});
await p.click('[data-action=startRound]');
for(let i=0;i<15;i++){ if(i%5===0) await p.click('#short-btn'); await p.click('#next-btn'); await p.waitForTimeout(30); }
await p.click('#final-btn');await p.waitForTimeout(200);await p.click('[data-action=offerYes]');
for(const f of ['health','origin','interests','age','area','gap']) await p.click('[data-f='+f+']');
await p.evaluate(()=>{document.getElementById('flist').scrollTop=0});await p.click('[data-action=aboutCompany]');await p.waitForTimeout(250);await p.screenshot({path:D+'e_about.png'});await p.click('[data-action=closeAbout]');await p.click('#sell-btn');await p.waitForTimeout(300);await p.screenshot({path:D+'e_deliver.png'});await p.click('.opt[data-d=email]');await p.waitForTimeout(400);
for(let i=1;i<=7;i++){ await p.screenshot({path:D+'e_res'+i+'.png'}); if(i===7){ await p.click('.lk[data-v="2"]'); await p.waitForTimeout(200); await p.screenshot({path:D+'e_res5b.png'}); } else await p.click('#res-next'); await p.waitForTimeout(150); }
console.log('mine:',JSON.stringify(Object.values(await p.evaluate(()=>window.__store.algo3.submissions)).pop()));
await p.setViewportSize({width:1280,height:850});
await p.click('#res-next');await p.waitForTimeout(100);
await p.click('[data-action=goTeacher]');await p.waitForTimeout(400);
await p.waitForTimeout(500);await p.screenshot({path:D+'e_overview.png'});await p.setViewportSize({width:1280,height:2100});await p.click('[data-tab=analytics]');await p.waitForTimeout(600);await p.screenshot({path:D+'e_analytics.png'});await p.click('[data-tab=ethics]');await p.waitForTimeout(500);await p.screenshot({path:D+'e_teacher.png'});
await p.click('[data-tab=table]');await p.waitForTimeout(200);
const dl=p.waitForEvent('download');await p.click('[data-action=exportCSV]');const d=await dl;await d.saveAs(D+'e_export.csv');
await b.close()})();
