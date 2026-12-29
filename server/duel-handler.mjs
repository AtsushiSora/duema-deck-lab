import {normalizeNickname} from '../dist/nickname.js';
import {ONLINE_COMPATIBILITY} from '../dist/online-compatibility.js';
import {DuelError} from './duel-core.mjs';
export function createDuelHandler({service,verifyToken,arena,origin='https://duema-deck-lab.netlify.app'}={}){
 const reply=(data,status=200)=>Response.json(arena&&data?.room?.phase==='finished'?
  data.room.arena?{...data,room:{...data.room,canGreet:true}}:
  {...data,room:{...data.room,privateRematch:true,canRequestFriend:true,canChangeDeck:true,canGreet:true}}:data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Duema-Rules':ONLINE_COMPATIBILITY.rulesHash}});
 return async req=>{try{if(!['GET','POST'].includes(req.method))return reply({error:'method',message:'この操作は利用できません。'},405);const source=req.headers.get('origin');if(source&&source!==origin)return reply({error:'origin',message:'アプリの公開URLから操作してください。'},403);const token=req.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1];if(!token||token.length>16000)return reply({error:'auth/required',message:'Googleアカウントでログインしてください。'},401);
  let claims;try{claims=await verifyToken(token);}catch{return reply({error:'auth/invalid',message:'ログインを確認できません。もう一度ログインしてください。'},401);}if(claims.firebase?.sign_in_provider!=='google.com'||typeof claims.uid!=='string'||!claims.uid.length)return reply({error:'auth/provider',message:'Googleアカウントでログインしてください。'},401);const user={uid:claims.uid,name:'プレイヤー'};if(req.headers.get('x-duema-rules')!==ONLINE_COMPATIBILITY.rulesHash)return reply({error:'room/version',message:'アプリと対戦サーバーの対応カードが異なります。更新してから再接続してください。'},409);
  if(req.method==='GET'){const code=new URL(req.url).searchParams.get('code');return reply({room:code?await service.get(code,user,token):await service.resume(user,token)});}
  if(!req.headers.get('content-type')?.startsWith('application/json'))return reply({error:'request/type',message:'送信形式を確認してください。'},415);const text=await req.text();if(text.length>16000)return reply({error:'request/size',message:'送信内容が大きすぎます。'},413);let b;try{b=JSON.parse(text);}catch{return reply({error:'request/json',message:'送信内容を読み取れません。'},400);}if(b?.schemaVersion===1&&b.op==='arena'){
   if(!arena)return reply({error:'arena/setup',message:'対戦広場は準備中です。コード対戦は引き続き利用できます。'},503);
   return reply(await arena(b,user));
  }
  if(b?.schemaVersion!==1||!['create','join','move','resign','endIdle','cancel','externalCondition2750','offerDraw','acceptDraw','declineDraw','withdrawDraw'].includes(b.op))return reply({error:'request/schema',message:'アプリを再読込してください。'},400);
  if(b.op==='create'||b.op==='join')user.name=normalizeNickname(b.nickname)||'プレイヤー';
  return reply({room:await service[b.op](b,user,token)});
 }catch(e){if(e instanceof DuelError)return reply({error:e.code,message:e.message},e.status);return reply({error:'room/unavailable',message:'通信を完了できませんでした。「再接続」で状態を確認してください。'},503);}};
}
