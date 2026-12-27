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
