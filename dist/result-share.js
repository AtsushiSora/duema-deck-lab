// Never render remote card art, names or private room metadata into the share image.
export function resultFields({streak,winner,turn,mode}){
 const run=Number.isSafeInteger(streak)&&streak>0;
 return {
  label:run?'連勝チャレンジ':mode,
  score:run?streak+'連勝':winner===0?'勝利':winner===1?'敗北':'引き分け',
  caption:run?'自己ベストを更新しよう':turn+'ターンで決着'
 };
}
export function resultImage(fields){
 const canvas=document.createElement('canvas');
 canvas.width=1200;canvas.height=630;
 const c=canvas.getContext('2d');
 const fill=c.createLinearGradient(0,0,1200,630);
 fill.addColorStop(0,'#081424');fill.addColorStop(1,'#11403e');
 c.fillStyle=fill;c.fillRect(0,0,1200,630);
 c.lineWidth=3;c.strokeStyle='#d7b165';c.strokeRect(28,28,1144,574);
 for(let i=0;i<3;i++){
  c.save();c.translate(820+i*85,300);c.rotate((i-1)*.19);
  c.fillStyle=['#102c36','#123e48','#185b57'][i];
  c.beginPath();c.roundRect(-103,-158,206,316,16);c.fill();c.stroke();
  c.strokeRect(-88,-141,176,282);c.restore();
 }
 function line(text,x,y,size,color,width){
  c.font='bold '+size+'px system-ui,sans-serif';c.fillStyle=color;c.fillText(text,x,y,width);
 }
 line('デュエマデッキラボ',80,110,40,'#ffdc92',600);
 line(fields.label,80,222,48,'#b8e6de',590);
 line(fields.score,73,400,156,'#ffdf99',600);
 line(fields.caption,82,538,38,'#ffffff',600);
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
export function recipeImage(name,rows){
 const cols=rows.length>20?2:1,lines=Math.ceil(rows.length/cols);
 const canvas=document.createElement('canvas');
 canvas.width=1200;canvas.height=306+lines*56;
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
 rows.forEach((r,i)=>{
  const x=55+Math.floor(i/lines)*col,y=200+(i%lines)*56;
  if(i%lines%2===0){ctx.fillStyle='#ffffff0e';ctx.fillRect(x,y,col-10,56);}
  text(r.count+'×',x+13,y+39,27,'#ffdea2',56);
  text(r.name,x+82,y+39,28,'#ffffff',col-108);
 });
 text('メイン '+rows.reduce((sum,r)=>sum+r.count,0)+'枚',930,92,31,'#ffdea2',196);
 text('duema-deck-lab.com',61,h-48,28,'#9be3cc',600);
 return canvas.toDataURL('image/png');
}
