// Render original type and shapes only. No product photos or external requests.
import {writeFileSync} from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({offline:true});
 for(const [section,title,sub,color] of [
  ['decks','デッキを組む','環境デッキ・初心者向け・予算別','#0748a7'],
  ['cards','カードを探す','絵柄・収録番号・大会での採用例','#075661'],
  ['guides','サプライを選ぶ','スリーブ・ケース・収納・マット','#453794']
 ]){
  const image=await page.evaluate(([title,sub,color])=>{
   const c=document.createElement('canvas');c.width=1200;c.height=630;
   const g=c.getContext('2d');
   g.fillStyle=color;g.fillRect(0,0,1200,630);
   g.fillStyle='#fff';g.font='bold 36px sans-serif';g.fillText('デュエマデッキラボ',78,116);
   g.font='bold 94px sans-serif';g.fillText(title,70,310,730);
   g.fillStyle='#ffe87b';g.fillRect(80,356,120,9);
   g.font='bold 38px sans-serif';g.fillStyle='#fff';g.fillText(sub,78,453,695);
   g.font='30px sans-serif';g.fillText('duema-deck-lab.com',78,554);
   for(const i of [-1,0,1]){
    g.save();g.translate(957+i*49,337);g.rotate(i*.26);
    g.fillStyle=['#ffda57','#79f2d4','#fff'][i+1];
    g.beginPath();g.roundRect(-100,-170,200,294,18);g.fill();
    g.fillStyle=color;g.beginPath();g.moveTo(0,-95);g.lineTo(18,-35);g.lineTo(65,-18);g.lineTo(18,0);g.lineTo(0,60);g.lineTo(-18,0);g.lineTo(-65,-18);g.lineTo(-18,-35);g.closePath();g.fill();g.restore();
   }
   return c.toDataURL('image/png').split(',')[1];
  },[title,sub,color]);
  writeFileSync(new URL('./assets/cover-'+section+'.png',import.meta.url),Buffer.from(image,'base64'));
 }
}finally{await browser.close()}
