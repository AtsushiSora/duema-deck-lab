// Render the guide's text-only social previews without external requests.
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({channel:'chrome'});
try{
  const page=await browser.newPage({offline:true,viewport:{width:1200,height:630}});
  await page.goto(new URL('share.html',import.meta.url).href);
  const dest=file=>fileURLToPath(new URL('assets/'+file,import.meta.url));
  await page.screenshot({path:dest('share.jpg'),quality:94});
  for(const [section,title,sub,color] of [
    ['decks','デッキを組む','環境デッキ・初心者向け・予算別','#075477'],
    ['cards','カードを探す','絵柄・収録番号・大会での採用例','#104ca2'],
    ['guides','サプライを選ぶ','スリーブ・ケース・収納・マット','#493590']
  ]){
    await page.evaluate(({section,title,sub,color})=>{
      document.body.style.background='linear-gradient(115deg,#0c1845,'+color+')';
      document.querySelector('header span').textContent=section.toUpperCase();
      document.querySelector('h1').textContent=title;
      document.querySelector('footer b').textContent=sub;
    },{section,title,sub,color});
    await page.screenshot({path:dest('cover-'+section+'.png')});
  }
}finally{await browser.close()}
