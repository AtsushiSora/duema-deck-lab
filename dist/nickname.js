// Only explicit public aliases belong here. Auth provider names are private.
export function normalizeNickname(value){
 const name=typeof value==='string'?value.trim().normalize('NFKC'):'';
 return /^[\p{L}\p{N}ー・_]{2,12}$/u.test(name)?name:'';
}

export function nicknameCache(storage){
 const memory=new Map();
 const key=uid=>'duema-nickname-v1:'+(uid?'account:'+uid:'guest');
 return {
  get(uid){
   if(memory.has(key(uid)))return memory.get(key(uid));
   try{return normalizeNickname(storage?.getItem(key(uid)));}catch{return '';}
  },
  set(uid,value){
   const name=normalizeNickname(value);
   if(!name)return false;
   try{storage.setItem(key(uid),name);}
   catch{if(!uid)return false;}
   memory.set(key(uid),name);
   return true;
  }
 };
}

// Older private rooms use the Google display name. Never render or save it.
export function protectRoomNames(room,nickname){
 if(!room||room.arena||room.publicNames===true)return;
 for(const players of [room.players,room.game?.players]){
  players?.forEach((p,i)=>{
   if(p)p.name=i===room.seat?(normalizeNickname(nickname)||'自分'):'相手';
  });
 }
 if(room.game?.reason?.endsWith('が投了しました'))room.game.reason='投了しました';
}
