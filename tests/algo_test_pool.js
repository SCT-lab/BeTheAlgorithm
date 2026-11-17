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

p.on('dialog',d=>d.accept());
await p.goto('file:///home/claude/algo/index.html');await p.waitForTimeout(600);
await p.setViewportSize({width:1280,height:900});
await p.click('[data-action=goTeacher]');await p.waitForTimeout(500);
await p.click('[data-tab=chars]');await p.waitForTimeout(300);await p.screenshot({path:D+'g_default.png'});
await p.click('[data-action=genPool]');await p.waitForTimeout(500);await p.screenshot({path:D+'g_new.png'});
console.log('POOL', JSON.stringify(await p.evaluate(()=>{const v=window.__store.algo3.pool;return {seed:v.seed,feature:v.feature,budget:v.budget,n:JSON.parse(v.json).length}})));
console.log('INFO', await p.evaluate(()=>document.getElementById('pool-info').textContent));
// student plays with the new set
await p.setViewportSize({width:390,height:780});
await p.click('[data-action=showLanding]').catch(()=>{});
await p.evaluate(()=>{ document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); document.getElementById('landing').classList.add('active'); });
await p.click('[data-action=goStudent]');await p.waitForTimeout(300);
await p.click('[data-action=cookieAccept]');await p.waitForTimeout(200);await p.screenshot({path:D+'g_brief.png'});
await p.click('[data-action=startRound]');await p.waitForTimeout(150);
for(let i=0;i<15;i++){ if(i%5===1) await p.click('#short-btn'); if(i===3) await p.screenshot({path:D+'g_profile.png'}); await p.click('#next-btn'); await p.waitForTimeout(30); }
await p.click('#final-btn');await p.waitForTimeout(200);await p.click('[data-action=offerYes]');
for(const f of ['health','origin','interests','age','area','gap']) await p.click('[data-f='+f+']');
await p.click('#sell-btn');await p.waitForTimeout(300);await p.click('.opt[data-d=email]');await p.waitForTimeout(500);
const pages=[];
for(let i=1;i<=7;i++){ pages.push(await p.evaluate(()=>document.getElementById('res-body').innerText.slice(0,160).replace(/\n/g,' '))); if(i===1||i===6) await p.screenshot({path:D+'g_res'+i+'.png'}); if(i<7) await p.click('#res-next'); await p.waitForTimeout(120); }
console.log(pages.join('\n--\n'));
// teacher alarms with new set
await p.setViewportSize({width:1280,height:900});await p.click('#res-next').catch(()=>{});
await p.evaluate(()=>{ document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); document.getElementById('landing').classList.add('active'); });
await p.click('[data-action=goTeacher]');await p.waitForTimeout(600);await p.screenshot({path:D+'g_overview.png'});
// restore default
await p.click('[data-tab=chars]');await p.click('[data-action=defaultPool]');await p.waitForTimeout(400);
console.log('AFTER DEFAULT', await p.evaluate(()=>document.getElementById('pool-info').textContent), 'poolNode', await p.evaluate(()=>String(window.__store.algo3.pool)));
await b.close();})();
