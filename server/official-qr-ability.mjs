import {createHash} from 'node:crypto';
import {QR_ABILITY_SOURCE,parseOfficialQrAbility2713} from '../dist/qr-ability2713.js';
export async function readOfficialQrAbility2713({fetcher=globalThis.fetch,now=()=>Date.now(),timeout=6000}={}){
 const response=await fetcher(QR_ABILITY_SOURCE,{signal:AbortSignal.timeout(timeout),redirect:'error',headers:{Accept:'text/html'}});
 if(!response.ok||!response.headers.get('content-type')?.toLowerCase().includes('text/html'))throw Error('公式QRページを取得できません');
 if(Number(response.headers.get('content-length'))>1024*1024)throw Error('公式QRページの応答を確認できません');
 const reader=response.body?.getReader();if(!reader)throw Error('公式QRページの応答がありません');
 const chunks=[];let bytes=0;
 try{for(;;){const row=await reader.read();if(row.done)break;bytes+=row.value.length;if(bytes>1024*1024)throw Error('公式QRページの応答を確認できません');chunks.push(row.value);}}finally{await reader.cancel().catch(()=>{});}
 const body=Buffer.concat(chunks),reading=parseOfficialQrAbility2713(body.toString('utf8'));
 return {...reading,checkedAt:new Date(now()).toISOString(),bodySha256:createHash('sha256').update(body).digest('hex')};
}
export function createQrAbilityHandler2713({read=()=>readOfficialQrAbility2713()}={}){
 const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 return async request=>{
  if(request.method!=='GET')return reply({error:'qr/method',message:'この操作は利用できません。'},405);
  try{return reply({reading:await read()});}
  catch{return reply({error:'qr/unavailable',message:'公式の能力を読み取れませんでした。公式ページで確認するか、読み取らずに召喚してください。'},503);}
 };
}
