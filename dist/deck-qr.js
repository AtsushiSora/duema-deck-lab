// Only the same deck fields as the copy link, in the fragment. No network or storage.
async function transform(bytes,stream,limit){
 const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader();
 let out='';
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)return out;
   if(out.length+value.length>limit)throw Error('deck too large');
   for(const byte of value)out+=String.fromCharCode(byte);
  }
 }finally{await reader.cancel()}
}
const bytes=text=>Uint8Array.from(text,c=>c.charCodeAt(0));
export async function compactLink(url){
 if(!globalThis.CompressionStream)return url;
 const [base,raw]=url.split('#deck=');
 if(!raw||raw.length>32762)throw Error('invalid deck link');
 const packed=await transform(bytes(atob(decodeURIComponent(raw))),new CompressionStream('deflate'),24576);
 const link=base+'#deckz='+btoa(packed).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 return link.length<url.length?link:url;
}
export async function decodeDeck(hash){
 if(hash.length>32768)throw Error('invalid deck');
 let payload;
 if(hash.startsWith('#deckz=')){
  const packed=hash.slice(7);
  if(!/^[a-zA-Z0-9_-]+$/.test(packed))throw Error('invalid QR');
  payload=await transform(bytes(atob(packed.replaceAll('-','+').replaceAll('_','/'))),new DecompressionStream('deflate'),24576);
 }else if(hash.startsWith('#deck='))payload=atob(decodeURIComponent(hash.slice(6)));
 else throw Error('invalid deck');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes(payload)));
}
export async function deckQR(url){
 return renderQR(await compactLink(url),'デッキを読み込むQRコード');
}
export async function friendQR(url){
 if(!/^#friend=[A-F0-9]{12}$/.test(new URL(url).hash))throw Error('invalid friend code');
 return renderQR(url,'フレンド申請画面を開くQRコード');
}
export async function roomQR(url){
 if(!/^[A-F0-9]{16}$/.test(new URL(url).searchParams.get('room')||''))throw Error('invalid room');
 return renderQR(url,'対戦ルームに参加するQRコード');
}
export async function qrMatrix(link){
 if(link.length>2300)throw Error('QR too large');
 const {default:qrcode}=await import('./vendor/qrcode-2.0.4.js');
 const code=qrcode(0,'M');
 code.addData(link,'Byte');
 code.make();
 return code;
}
async function renderQR(link,alt){
 const code=await qrMatrix(link);
 // One step adds one physical pixel per module, including the quiet zone.
 const step=(code.getModuleCount()+8)/(globalThis.devicePixelRatio||1);
 const svg=code.createSvgTag({cellSize:4,margin:16,scalable:true,alt});
 return svg.replace('<svg ',`<svg style="--qr-step:${step}px" `);
}
