import {chromium} from 'playwright';
const base=process.env.WQ_BASE_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage();
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:30000});
 await page.waitForFunction(()=>window.WordQuestTest,{timeout:30000});
 const results=await page.evaluate(()=>window.WordQuestTest.simulateAutoWalk?.());
 if(!results)throw new Error('WordQuestTest.simulateAutoWalk is missing');
 const failures=results.filter(r=>r.seconds>(r.key==='harbour_airport'?20:20));
 console.log(JSON.stringify({travelTimes:results}));
 if(failures.length)throw new Error('Walking time exceeds 20 seconds: '+JSON.stringify(failures));
}finally{await browser.close();}
