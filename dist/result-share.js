// Match results are anonymous. Only an explicit player-card preview can include a portrait and alias.
export function resultFields({streak,winner,turn,mode}){
 const run=Number.isSafeInteger(streak)&&streak>0;
 return {
  label:run?'連勝チャレンジ':mode,
  score:run?streak+'連勝':winner===0?'勝利':winner===1?'敗北':'引き分け',
  caption:run?'自己ベストを更新しよう':turn+'ターンで決着'
 };
}
export function resultPostText({label,score,caption},route,portrait=false){
 const text='デュエマデッキラボ｜'+label+'　'+score+'！ '+caption;
 if(portrait)return text;
 const invite=({'#start=endurance':'同じデッキで何連勝できる？','#start=legend':'次はどのシリーズに挑む？','#start=online':'友達を誘ってオンライン対戦。','#start=auto':'デッキの相性を試してみよう。'})[route]||'登録なしでCPU対戦に挑戦！';
 return text+'\n'+invite+' #デュエマ';
}
function drawPortrait(c,{symbol,profile,image}){
 const rim=c.createLinearGradient(760,180,1050,445);
 const palette=({rainbow:['#ff6882','#ffc74c','#43ffae','#53ccff','#c477ff'],platinum:['#83c6ff','#fff','#87fcee','#fff'],gold:['#fff0b3','#bf8229'],flame:['#ff4233','#ffda55'],bronze:['#ebae85','#a46240']})[profile.frame]||['#fff','#92a9c2'];
 palette.forEach((v,i)=>rim.addColorStop(i/(palette.length-1),v));
 c.save();c.translate(905,310);c.fillStyle=rim;c.beginPath();c.arc(0,0,175,0,Math.PI*2);c.fill();
 c.beginPath();c.arc(0,0,161,0,Math.PI*2);c.clip();c.fillStyle='#0b1c2b';c.fillRect(-162,-162,324,324);
 if(image?.complete&&image.naturalWidth){
  const w=322*profile.zoom/100,h=w*1.4;
  c.drawImage(image,-161+(322-w)*profile.x/100,-161+(322-h)*profile.y/100,w,h);
 }else{
  c.fillStyle=rim;c.font='bold 180px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(symbol,0,0);
 }
 c.restore();
}
// Four clear modules on each side, drawn at integer coordinates even for dense recipes.
function drawQR(ctx,code,x,y,size){
 const n=code.getModuleCount(),step=Math.floor(size/(n+8));
 const pad=Math.floor((size-step*n)/2);
 ctx.fillStyle='#fff';ctx.fillRect(x,y,size,size);
 ctx.fillStyle='#05141c';
 for(let r=0;r<n;r++)for(let col=0;col<n;col++){
  if(code.isDark(r,col))ctx.fillRect(x+pad+col*step,y+pad+r*step,step,step);
 }
}
export function resultImage(fields,portrait=null,code=null){
 const canvas=document.createElement('canvas');
 canvas.width=1200;canvas.height=630;
 const c=canvas.getContext('2d');
 const fill=c.createLinearGradient(0,0,1200,630);
 const special=fields.score==='制覇',run=fields.label==='連勝チャレンジ';
 fill.addColorStop(0,'#081424');fill.addColorStop(1,special?'#532054':run?'#94422a':'#11403e');
 c.fillStyle=fill;c.fillRect(0,0,1200,630);
 c.lineWidth=3;c.strokeStyle='#d7b165';c.strokeRect(28,28,1144,574);
 if(code){
  if(portrait){
   c.save();c.translate(405,35);c.scale(.55,.55);drawPortrait(c,portrait);c.restore();
   drawQR(c,code,820,320,174);
  }else drawQR(c,code,745,143,330);
 }else if(portrait)drawPortrait(c,portrait);
 else for(let i=0;i<3;i++){
  c.save();c.translate(820+i*85,300);c.rotate((i-1)*.19);
  c.fillStyle=['#102c36','#123e48','#185b57'][i];
  c.beginPath();c.roundRect(-103,-158,206,316,16);c.fill();c.stroke();
  c.strokeRect(-88,-141,176,282);
  c.translate(0,-5);c.rotate(Math.PI/4);
  c.strokeStyle='#f7d992';c.strokeRect(-46,-46,92,92);
  c.fillStyle='#f7d992';c.fillRect(-32,-32,64,64);c.restore();
 }
 function line(text,x,y,size,color,width){
  c.font='bold '+size+'px system-ui,sans-serif';c.fillStyle=color;c.fillText(text,x,y,width);
 }
 line(portrait?'PLAYER CARD':special?'LEGEND':run?'WIN STREAK':'MATCH RESULT',740,105,30,'#ffdc92',365);
 line('デュエマデッキラボ',80,110,40,'#ffdc92',600);
 line(fields.label,80,222,48,'#b8e6de',590);
 line(fields.score,73,400,portrait?90:156,'#ffdf99',600);
 line(fields.caption,82,portrait?538:500,38,'#ffffff',600);
 if(!portrait){
  line('#デュエマデッキラボ',82,564,27,'#a2e8d4',575);
  if(code)line('スマホで遊ぶ ↑',820,509,21,'#ffdc92',250);
 }
 line('duema-deck-lab.com',742,538,32,'#b8e6de',370);
 return canvas.toDataURL('image/png');
}
export function xIntent(text,url){
 return 'https://twitter.com/intent/tweet?'+new URLSearchParams({text:text+' #デュエマデッキラボ',url});
}

// Use a clean app path. Room codes, queries and a previous import must stay private.
export function lineIntent(text,url){
 return 'https://line.me/R/share?text='+encodeURIComponent(text+'\n'+url);
}
export function simulationFields({wins,losses,draws=0,unresolved=0}){
 const played=wins+losses;
 if(![wins,losses,draws,unresolved].every(x=>Number.isSafeInteger(x)&&x>=0)||!played)return null;
 return {label:'自動対戦の勝率',score:(100*wins/played).toFixed(1)+'%',
  caption:wins+'勝 '+losses+'敗'+(draws?' '+draws+'分':'')+(unresolved?' 未決着'+unresolved:'')};
}

// Draw text locally. No third-party images or user identifiers.
export function recipeImage(name,rows,code=null,extras=[]){
 const main=rows;
 rows=[...main];
 for(const group of extras){
  rows.push({title:group.label+'　'+group.cards.reduce((n,r)=>n+r.count,0)+'枚'},...group.cards);
 }
 const cols=rows.length>20?2:1,lines=Math.ceil(rows.length/cols);
 const canvas=document.createElement('canvas');
 canvas.width=1200;const qrSize=code?Math.max(368,4*(code.getModuleCount()+8)):0;
 canvas.height=306+lines*56+qrSize;
 const ctx=canvas.getContext('2d'),h=canvas.height;
 const bg=ctx.createLinearGradient(0,0,1200,h);
 bg.addColorStop(0,'#122e42');bg.addColorStop(1,'#054035');
 ctx.fillStyle=bg;ctx.fillRect(0,0,1200,h);
 ctx.strokeStyle='#c6a46d';ctx.lineWidth=2;ctx.strokeRect(22,22,1156,h-44);
 function text(str,x,y,size,color,width){
  ctx.font='bold '+size+'px system-ui,sans-serif';ctx.fillStyle=color;ctx.fillText(str,x,y,width);
 }
 text('デュエマデッキラボ   /   MY DECK',64,92,32,'#9be3cc',870);
 text(name,60,165,54,'#ffdea2',1070);
 const col=1090/cols;
 const shades={'火':'#ff9980','水':'#93d8ff','闇':'#d4b5ff','光':'#ffe395','自然':'#7bf9b6'};
 text(main.length+'種類',745,92,27,'#c2e8f5',159);
 ctx.strokeStyle='#859d99';ctx.beginPath();ctx.moveTo(60,185);ctx.lineTo(1140,185);ctx.stroke();
 rows.forEach((r,i)=>{
  const x=55+Math.floor(i/lines)*col,y=200+(i%lines)*56;
  if(r.title){
   ctx.fillStyle='#173e50';ctx.fillRect(x,y,col-10,56);
   text(r.title,x+14,y+39,28,'#9be3cc',col-40);return;
  }
  if(i%lines%2===0){ctx.fillStyle='#ffffff0e';ctx.fillRect(x,y,col-10,56);}
  const colors=(r.civ||'').split('/');
  colors.forEach((color,j)=>{ctx.fillStyle=shades[color]||'#9da8b7';ctx.fillRect(x+1,y+8+40*j/colors.length,6,40/colors.length);});
  text(r.count+'×',x+13,y+39,27,'#ffdea2',56);
  text(r.name,x+82,y+39,28,'#ffffff',col-108);
 });
 text('メイン '+main.reduce((sum,r)=>sum+r.count,0)+'枚',930,92,31,'#ffdea2',196);
 if(code){
  const top=h-qrSize-58,mid=top+qrSize/2,width=1010-qrSize;
  ctx.fillStyle='#071b2a';ctx.fillRect(42,top-18,1116,qrSize+36);
  drawQR(ctx,code,1130-qrSize,top,qrSize);
  text('デュエマデッキラボ',80,mid-84,30,'#9be3cc',width);
  text('このデッキを開く',78,mid,53,'#ffdea2',width);
  text('QRコードから構成を読み込めます',80,mid+58,29,'#ffffff',width);
  text('duema-deck-lab.com',80,mid+120,28,'#9be3cc',width);
 }else text('duema-deck-lab.com',61,h-48,28,'#9be3cc',600);
 return canvas.toDataURL('image/png');
}

// Ephemeral code for this public draft only. Never tag private room or friend links.
export function publicPost(link,kind,now=Date.now()){
 const url=new URL(link);
 if(url.origin!=='https://duema-deck-lab.com'||url.pathname!=='/'||url.search||
    !['deck','legend','streak','result','online','profile','auto'].includes(kind)||
    !/^#(?:quick-cpu|start=(?:online|auto|manual|endurance|legend)|deckz?=[A-Za-z0-9%_+=-]+)$/.test(url.hash))return link;
 const day=new Date(now+32400000).toISOString().slice(0,10).replaceAll('-','');
 const suffix=crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0');
 url.searchParams.set('dlx',day+'-'+kind+'-'+suffix);
 return url.href;
}
