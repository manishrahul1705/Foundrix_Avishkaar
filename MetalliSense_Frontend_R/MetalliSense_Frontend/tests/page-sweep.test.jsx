import {beforeAll,afterAll,it,expect} from 'vitest';
import {voicePages} from '../src/services/voicePages';
let server,browser,page,base,plan;
beforeAll(async()=>{
 const {createServer}=await import('vite'),{chromium}=await import('@playwright/test'),{default:react}=await import('@vitejs/plugin-react');
 const flags={VITE_MOCK_MODE:'true',VITE_VOICE_ACTIONS:'true',VITE_VOICE_AUDIT:'true',VITE_VOICE_PAGE_ANSWERS:'true',VITE_VOICE_EVERYWHERE:'true',VITE_WAKE_WORD:'true',VITE_SHOW_VOICE_PANEL:'true',VITE_VOICE_TIMING:'true',VITE_VOICE_TOUR:'false',VITE_VOICE_CLARITY:'false',VITE_TTS_STREAM:'false',VITE_SPOKEN_NORMALIZE:'false',VITE_VOICE_DATA_READS:'false'};
 server=await createServer({configFile:false,envFile:false,cacheDir:'node_modules/.cache/page-sweep-vite',plugins:[react()],define:Object.fromEntries(Object.entries(flags).map(([k,v])=>['import.meta.env.'+k,JSON.stringify(v)])),server:{host:'127.0.0.1',port:0}});await server.listen();base=server.resolvedUrls.local[0];
 browser=await chromium.launch({headless:true});page=await browser.newPage();
 page.on('pageerror',error=>console.error('Sweep fixture initialization:',error.stack));
 await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await page.clock.install();await page.goto(base+'tests/fixtures/page-sweep.html');await page.waitForFunction(()=>Array.isArray(window.sweepPlan));plan=await page.evaluate(()=>window.sweepPlan);
},30000);
afterAll(async()=>{
 await browser?.close();if(server){server.httpServer?.closeAllConnections();await server.close();}

});
it.each(voicePages)('$route: every ASK intent in three languages and all registered action/refusal paths',async route=>{
 const cases=plan.map((item,index)=>({...item,index})).filter(item=>item.page===route.route);
 expect(cases.length).toBeGreaterThan(0);const failures=[];
 for(const item of cases){
  await page.evaluate(index=>window.beginSweep(index),item.index);
  for(let step=0;step<30&&!await page.evaluate(()=>window.sweepDone);step++)await page.clock.fastForward(500);
  const result=await page.evaluate(()=>window.sweepResult);const row=result||{...item,pass:false,decision:'unresolved'};if(!row.pass)failures.push(`${item.id}/${item.lang}/${item.scenario||'ask'}: ${row.decision} checks=${JSON.stringify(row.checks)}`);
 }
 expect(failures).toEqual([]);
},30000);
it('real application renders every routed page; public routes expose no action controls',async()=>{
 const routes=['/','/login','/signup',...voicePages.map(p=>p.route)],app=await browser.newPage();await app.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const failures=[];
 for(const route of routes){
  let failed=false;const error=()=>failed=true;app.on('pageerror',error);
  try{await app.goto(base+'#'+route);await app.waitForFunction(()=>document.querySelector('main')||document.querySelector('form'));if(['/login','/signup'].includes(route))expect(await app.locator('.voice-action-panel').count()).toBe(0);}
  catch{failed=true;}finally{app.off('pageerror',error);}
  if(failed)failures.push(route);
 }
 await app.close();expect(failures).toEqual([]);
},90000);
