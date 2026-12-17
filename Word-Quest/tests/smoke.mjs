import {chromium} from 'playwright';
const base=process.env.WQ_BASE_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:30000});
 await page.waitForFunction(()=>Boolean(window.WordQuestTest)&&document.querySelector('#loading-cover')?.classList.contains('done'),null,{timeout:45000});
 if(errors.length)throw new Error(errors.join('; '));
 const result=await page.evaluate(()=>({started:Boolean(window.WordQuestGame),testHooks:Boolean(window.WordQuestTest),loadingHidden:document.querySelector('#loading-cover')?.classList.contains('done')}));
 console.log(JSON.stringify(result));
}finally{await browser.close();}
