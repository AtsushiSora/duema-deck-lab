// The queue survives changes of screen. It never sends an in-game action
// or discards a local CPU game just because a match has been found.
export function arenaController({send,refresh,notify,visible,timer=setTimeout,cancel=clearTimeout}){
 let identity=null,epoch=0,handle,request=0;
 const state={open:false,tab:'rooms',style:'any',data:null,busy:false,error:''};
 const emit=()=>refresh(state);
 const clear=()=>{cancel(handle);handle=null;};
 function schedule(){
  clear();
  if(!identity||!visible()||!state.open&&!state.data?.waiting)return;
  const delay=state.error?12000:state.data?.waiting?5000:20000;
  handle=timer(()=>void update('status',{},true),delay);
 }
 function reset(uid){
  if(identity===uid)return;
  clear();identity=uid;epoch++;
  Object.assign(state,{open:false,data:null,busy:false,error:'',style:'any',tab:'rooms'});
  emit();
 }
 async function update(task='status',args={},silent=false){
  if(!identity||state.busy)return null;
  clear();
  const version=epoch,n=++request;
  const before=silent?JSON.stringify([state.data,state.error]):null;
  if(!silent){state.busy=true;state.error='';emit();}
  try{
   const response=await send(task,{tab:state.tab,style:state.style,...args});
   if(epoch!==version||request!==n)return null;
   const old=state.data;
   state.data=response.lobby;
   state.error='';
   if(old?.waiting&&state.data.current)notify('対戦相手が決まりました！');
   else if(old?.waiting&&!state.data.waiting&&task==='status')notify('待機が終了しました。');
   else if(old&&state.data.invitations.some(x=>!old.invitations.some(y=>y.key===x.key)))notify('対戦の招待が届きました。');
   return response;
  }catch(e){
   if(epoch===version&&request===n){
    state.error=e.code==='request/schema'?'対戦広場はサーバー更新後に使えます。コード対戦は利用できます。':e.message||'通信を確認してください。';
    if(!silent)notify(state.error);
   }
   return null;
  }finally{
   if(epoch===version&&request===n){
    state.busy=false;
    if(!silent||before!==JSON.stringify([state.data,state.error]))emit();
    schedule();
   }
  }
 }
 return {state,reset,update,
  open(){state.open=true;return update();},
  tab(value){if(!state.busy){state.tab=value;return update();}},
  close(){request++;state.open=false;state.busy=false;state.error='';state.data=null;clear();emit();},
  entered(){clear();request++;state.busy=false;state.data=null;state.open=false;state.error='';emit();},
  visibility(){clear();if(identity&&visible()&&(state.open||state.data?.waiting))void update('status',{},true);}
 };
}
