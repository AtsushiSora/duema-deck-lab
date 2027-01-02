import {mergeHonors} from './honor-book.js';
import {accountEnvelope,accountDeckRevision,playComponents,validPlayDevice,validPlayMs} from './play-time-data.js';
import {decodeAccountSnapshot,encodeAccountSnapshot,makeAccountSnapshot} from './account-data.js?v=0.722.39';
export const FIREBASE_SDK_VERSION='12.19.0';
export function isIOSHomeScreen(environment=globalThis){
 const nav=environment.navigator||{};if(nav.standalone===true)return true;
 const ios=/iPad|iPhone|iPod/.test(nav.userAgent||'')||nav.platform==='MacIntel'&&nav.maxTouchPoints>1;
 try{return !!ios&&!!environment.matchMedia?.('(display-mode: standalone)').matches;}catch{return false;}
}
export function parseAccountConfig(value){
 if(!value||value.schemaVersion!==1)throw Error('アカウント設定の形式が正しくありません');if(value.firebase===null)return null;
 const f=value.firebase,project=f?.projectId;if(!f||typeof project!=='string'||!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(project)||typeof f.apiKey!=='string'||!/^AIza[A-Za-z0-9_-]{20,100}$/.test(f.apiKey)||typeof f.appId!=='string'||!/^1:\d+:web:[a-zA-Z0-9]+$/.test(f.appId)||f.authDomain!==project+'.firebaseapp.com')throw Error('FirebaseのWeb用公開設定を確認してください');
 return {apiKey:f.apiKey,authDomain:f.authDomain,projectId:project,appId:f.appId};
}
const googleUser=u=>u&&typeof u.uid==='string'&&u.uid.length>0&&u.uid.length<=128&&u.providerData?.some(p=>p.providerId==='google.com')?{uid:u.uid,name:String(u.displayName||'Googleユーザー').slice(0,120),email:String(u.email||'').slice(0,254)}:null;
export function accountError(error){const code=String(error?.code||'');return ({'auth/incomplete-sign-in':'Googleの選択後、アプリへのログインを確認できませんでした。この画面からもう一度お試しください。','auth/internal-error':'ログイン状態を保存できませんでした。この画面からもう一度お試しください。','auth/popup-blocked':'ログイン画面を開けませんでした。SafariやChromeでアプリを開き、ポップアップを許可して再度お試しください。','auth/popup-closed-by-user':'ログイン画面を閉じました。','auth/cancelled-popup-request':'開いているログイン画面で操作を続けてください。','auth/unauthorized-domain':'Firebaseの「承認済みドメイン」に、このアプリのドメインを追加してください。','auth/operation-not-allowed':'Firebase AuthenticationでGoogleを有効にしてください。','auth/web-storage-unsupported':'このブラウザではログインを保存できません。SafariやChromeでお試しください。','auth/network-request-failed':'通信できませんでした。接続を確認して再度お試しください。','permission-denied':'クラウド保存を利用できません。Cloud Firestoreの作成と、このアプリ用のセキュリティルールを確認してください。','unavailable':'クラウドに接続できません。通信が戻ってから再読込してください。','cloud/conflict':'別の端末で保存が更新されています。再読込して内容を確認・取り込みしてから保存してください。','cloud/session-changed':'アカウントが切り替わりました。現在のアカウントでやり直してください。','cloud/timeout':'通信の完了を確認できませんでした。再読込して保存状態を確認してください。','auth/account-exists-with-different-credential':'別のログイン方法で登録されたアカウントです。Firebaseの登録状況を確認してください。','auth/operation-not-supported-in-this-environment':'このブラウザではGoogleログインを開けません。SafariまたはChromeでアプリを開いてください。','auth/invalid-api-key':'FirebaseのWeb用公開設定を確認してください。','auth/configuration-not-found':'Firebaseコンソールで「Authentication → 始める」を選び、「Google」を有効にしてください。','resource-exhausted':'Firebaseの無料枠を超えたか、リクエストが集中しています。時間をおいて再度お試しください。','auth/invalid-user-token':'ログインが無効になりました。ログアウトして入り直してください。','auth/user-disabled':'このGoogleログインは無効になっています。'})[code]||'アカウント処理を完了できませんでした。再読込してお試しください。';}
export async function createFirebaseAdapter(config,{onRegistered=()=>{},loadModule=url=>import(url),environment=globalThis}={}){
 const base='https://www.gstatic.com/firebasejs/'+FIREBASE_SDK_VERSION+'/';const [appSDK,authSDK,dbSDK]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(f=>loadModule(base+f)));
 const app=appSDK.initializeApp(config,'duema-deck-lab'),auth=authSDK.getAuth(app),db=dbSDK.getFirestore(app);auth.languageCode='ja';
 // Migrate any existing session before enabling the login button. On iOS Home
 // Screen, avoid committing the popup result into IndexedDB after pagehide.
 if(isIOSHomeScreen(environment))await authSDK.setPersistence(auth,authSDK.browserLocalPersistence);
 const provider=new authSDK.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
 const ref=uid=>{if(!auth.currentUser||auth.currentUser.uid!==uid||!googleUser(auth.currentUser))throw Object.assign(Error(),{code:'cloud/session-changed'});return dbSDK.doc(db,'deckLabAccounts',uid);};
 const row=s=>{if(!s.exists())return null;const d=s.data(),v=accountEnvelope(d.payload),revision=accountDeckRevision(d,v);return revision===0?null:{payload:d.payload,revision,updatedAt:v._playTime===undefined?d.updatedAt?.toDate?.().toISOString()||null:v._deckUpdatedAt||null};};
 const packed=v=>encodeAccountSnapshot(v);
 return {watch:(cb,onError)=>authSDK.onAuthStateChanged(auth,u=>cb(googleUser(u)),onError),signIn:async()=>{
   const result=await authSDK.signInWithPopup(auth,provider),user=googleUser(result?.user);
   try{if(user&&authSDK.getAdditionalUserInfo?.(result)?.isNewUser)onRegistered(user.uid)}catch{/* Analytics are optional. */}
   return user;
  },currentUser:async()=>{await auth.authStateReady?.();return googleUser(auth.currentUser);},signOut:()=>authSDK.signOut(auth),getIdToken:()=>{if(!googleUser(auth.currentUser))throw Error('ログインしてください');return auth.currentUser.getIdToken();},
  watchRoom(code,onUpdate,onError){
   const who=googleUser(auth.currentUser)?.uid;
   if(!who||!/^[A-F0-9]{16}$/.test(code))throw Object.assign(Error(),{code:'cloud/session-changed'});
   if(typeof dbSDK.onSnapshot!=='function')return null;
   return dbSDK.onSnapshot(dbSDK.doc(db,'duelRooms',code),{includeMetadataChanges:true},snapshot=>{
    if(googleUser(auth.currentUser)?.uid!==who){onError(Object.assign(Error(),{code:'cloud/session-changed'}));return;}
    if(!snapshot.exists()){onError(Object.assign(Error(),{code:'room/not-found'}));return;}
    const revision=snapshot.data().revision;
    if(!Number.isSafeInteger(revision)||revision<0){onError(Error('room revision'));return;}
    if(!snapshot.metadata?.hasPendingWrites)onUpdate({revision,fromCache:!!snapshot.metadata?.fromCache});
   },onError);
  },
  read:async uid=>row(await dbSDK.getDocFromServer(ref(uid))),
  write:async(uid,payload,expected)=>{const target=ref(uid);let result;await dbSDK.runTransaction(db,async tx=>{ref(uid);const current=await tx.get(target),d=current.exists()?current.data():null,v=d?accountEnvelope(d.payload):null,revision=d?accountDeckRevision(d,v):0;if(!Number.isSafeInteger(revision)||revision!==expected)throw Object.assign(Error(),{code:'cloud/conflict'});ref(uid);let next=payload,updatedAt=null;if(v?._playTime){updatedAt=new Date().toISOString();next=packed({...accountEnvelope(payload),...(v._honors?{_honors:v._honors}:{}),_playTime:v._playTime,_deckRevision:revision+1,_deckUpdatedAt:updatedAt});}tx.set(target,{schemaVersion:1,payload:next,revision:(d?.revision||0)+1,updatedAt:dbSDK.serverTimestamp()});result={payload:next,revision:expected+1,updatedAt};});return result;},
  // Explicit sync uses the same transaction envelope as play time. A deck revision only changes on a deck save.
  syncHonors:async(uid,local,preferCloud)=>{
   const target=ref(uid);
   let result;
   await dbSDK.runTransaction(db,async tx=>{
    ref(uid);
    const snap=await tx.get(target),d=snap.exists()?snap.data():null;
    const v=d?accountEnvelope(d.payload):{schemaVersion:1,decks:[],friends:[],selected:null};
    if(v.schemaVersion!==1||!Array.isArray(v.decks)||!Array.isArray(v.friends)||d&&(!Number.isSafeInteger(d.revision)||d.revision<1))
     throw Error('保存データを確認してください');
    if(v._honors&&v._honors.version!==1)throw Error('称号の同期にはアプリの更新が必要です');
    result=mergeHonors(local,v._honors,preferCloud);
    if(JSON.stringify(v._honors)===JSON.stringify(result))return;
    const payload=packed({...v,_honors:result,_playTime:v._playTime||{schemaVersion:1,devices:{}},
     _deckRevision:d?accountDeckRevision(d,v):0,_deckUpdatedAt:v._playTime?v._deckUpdatedAt||null:d?.updatedAt?.toDate?.().toISOString()||null});
    ref(uid);
    tx.set(target,{schemaVersion:1,payload,revision:(d?.revision||0)+1,updatedAt:dbSDK.serverTimestamp()});
   });
   return result;
  },
  syncPlayTime:async(uid,deviceId,totalMs)=>{if(!validPlayDevice(deviceId)||!validPlayMs(totalMs))throw Error('プレイ時間の形式が正しくありません');const target=ref(uid);let result;await dbSDK.runTransaction(db,async tx=>{ref(uid);const current=await tx.get(target),d=current.exists()?current.data():null,v=d?accountEnvelope(d.payload):{schemaVersion:1,decks:[],friends:[],selected:null};if(d&&(!Number.isSafeInteger(d.revision)||d.revision<1)||v.schemaVersion!==1||!Array.isArray(v.decks)||!Array.isArray(v.friends))throw Error('アカウントの保存形式が正しくありません');const devices=playComponents(v._playTime?.devices||{});result={...devices,[deviceId]:Math.max(devices[deviceId]||0,totalMs)};if(v._playTime&&result[deviceId]===(devices[deviceId]??-1))return;const payload=packed({...v,_playTime:{schemaVersion:1,devices:result},_deckRevision:d?accountDeckRevision(d,v):0,_deckUpdatedAt:v._playTime?v._deckUpdatedAt||null:d?.updatedAt?.toDate?.().toISOString()||null});ref(uid);tx.set(target,{schemaVersion:1,payload,revision:(d?.revision||0)+1,updatedAt:dbSDK.serverTimestamp()});});return result;},
 };
}
export function createAccountClient({registry,onRegistered=()=>{},onChange=()=>{},fetchConfig=async()=>{const r=await fetch('account-config.json?v=0.44',{cache:'no-store'});if(!r.ok)throw Error('config');return r.json();},createAdapter=createFirebaseAdapter,timeoutMs=15000,environment=globalThis}={}){
 const roomWatches=new Set();
 const stopRoomWatches=()=>{for(const stop of [...roomWatches])stop();};
 let adapter=null,stop=null,epoch=0,pending=null,initial=null,resuming=null,disposed=false;const state={phase:'idle',user:null,cloud:null,loaded:false,busy:null,error:null,errorCode:null,homeScreen:isIOSHomeScreen(environment)};
 const emit=()=>onChange(structuredClone(state));const error=e=>{state.error=accountError(e);const code=String(e?.code||'');state.errorCode=/^auth\/[a-z-]{1,80}$/.test(code)?code:null;};
 async function bounded(promise){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Object.assign(Error(),{code:'cloud/timeout'})),timeoutMs);})]);}finally{clearTimeout(timer);}}
 function unpack(row){if(!row)return null;if(!Number.isSafeInteger(row.revision)||row.revision<1)throw Error('revision');return {snapshot:decodeAccountSnapshot(row.payload,registry),revision:row.revision,updatedAt:row.updatedAt};}
 async function refresh(){if(!adapter||!state.user||state.busy)return;const version=epoch,who=state.user.uid;state.busy='load';state.error=null;state.errorCode=null;emit();try{const row=await bounded(adapter.read(who));if(epoch!==version)return;state.cloud=unpack(row);state.loaded=true;}catch(e){if(epoch===version){state.loaded=false;error(e);}}finally{if(epoch===version){state.busy=null;emit();}}}
 async function authChanged(user){if(disposed)return;if(user&&state.phase==='signed-in'&&user.uid===state.user?.uid){state.user=user;emit();return;}stopRoomWatches();epoch++;pending=null;state.user=user;state.cloud=null;state.loaded=false;state.busy=null;state.error=null;state.errorCode=null;state.phase=user?'signed-in':'signed-out';emit();if(user)await refresh();}
 async function init(){if(initial)return initial;initial=(async()=>{state.phase='loading';emit();try{const config=parseAccountConfig(await bounded(fetchConfig()));if(!config){state.phase='unconfigured';emit();return;}if(disposed)return;adapter=await bounded(createAdapter(config,{environment,onRegistered}));if(disposed)return;state.phase='loading';stop=adapter.watch(authChanged,e=>{if(disposed)return;stopRoomWatches();epoch++;pending=null;state.user=null;state.cloud=null;state.loaded=false;state.phase='error';state.busy=null;error(e);emit();});}catch(e){state.phase='error';error(e);emit();}})();return initial;}
 async function signIn(){if(!adapter||state.phase!=='signed-out'||state.busy)return;const version=epoch;state.busy='login';state.error=null;state.errorCode=null;emit();try{const user=await adapter.signIn();if(disposed||epoch!==version)return;if(user?.uid)await authChanged(user);else{const current=await bounded(adapter.currentUser?.());if(disposed||epoch!==version)return;if(current?.uid)await authChanged(current);else throw Object.assign(Error(),{code:'auth/incomplete-sign-in'});}}catch(e){if(!disposed&&epoch===version){error(e);state.busy=null;emit();}}}
 async function resumeSignIn(){
  if(disposed||!adapter?.currentUser||state.busy!=='login'||state.user)return;if(resuming)return resuming;const version=epoch;
  const request=(async()=>{try{const user=await bounded(adapter.currentUser());if(!disposed&&epoch===version&&state.busy==='login'&&user?.uid)await authChanged(user);}catch{/* Keep the interactive flow pending; the user can retry without reloading. */}})();resuming=request;try{await request;}finally{if(resuming===request)resuming=null;}
 }
 function cancelSignIn(){if(state.busy!=='login')return;epoch++;resuming=null;state.busy=null;state.error=null;state.errorCode=null;emit();}
 const onReturn=()=>{void resumeSignIn();},onVisible=()=>{if(environment.document?.visibilityState==='visible')onReturn();};
 environment.addEventListener?.('pageshow',onReturn);environment.addEventListener?.('focus',onReturn);environment.document?.addEventListener?.('visibilitychange',onVisible);
 async function signOut(){if(!adapter||!state.user||state.busy)return;const version=epoch;state.busy='logout';state.error=null;state.errorCode=null;emit();try{await bounded(adapter.signOut());if(epoch===version)await authChanged(null);}catch(e){if(epoch===version){state.busy=null;error(e);emit();}}}
 function prepareSave(saved){if(!state.user||!state.loaded||state.busy)throw Error('ログインとクラウドの読込を完了してください');const snapshot=makeAccountSnapshot(saved,registry),payload=encodeAccountSnapshot(snapshot);if(!snapshot.decks.length&&!snapshot.friends.length)throw Error('保存するデッキがありません');pending={epoch,uid:state.user.uid,payload,snapshot,revision:state.cloud?.revision||0};return {uid:pending.uid,snapshot:structuredClone(snapshot),cloud:structuredClone(state.cloud)};}
 async function save(){if(!pending||state.busy||pending.epoch!==epoch||pending.uid!==state.user?.uid)throw Error('保存内容をもう一度確認してください');const request=pending;pending=null;state.busy='save';state.error=null;state.errorCode=null;emit();try{const row=await bounded(adapter.write(request.uid,request.payload,request.revision));if(epoch!==request.epoch)return false;state.cloud=unpack(row);state.loaded=true;return true;}catch(e){if(epoch===request.epoch){error(e);state.loaded=false;}return false;}finally{if(epoch===request.epoch){state.busy=null;emit();}}}
 function watchOnlineRoom(code,onUpdate,onError=()=>{}){
  if(disposed||!state.user||typeof adapter?.watchRoom!=='function')return null;
  const version=epoch,uid=state.user.uid;let active=true,stop;
  const current=()=>active&&!disposed&&version===epoch&&uid===state.user?.uid;
  const unsubscribe=()=>{if(!active)return;active=false;roomWatches.delete(unsubscribe);stop?.();};
  stop=adapter.watchRoom(code,hint=>{if(current())onUpdate(hint);},error=>{if(current())onError(error);});
  if(typeof stop!=='function')return null;
  if(!current()){unsubscribe();return null;}roomWatches.add(unsubscribe);return unsubscribe;
 }
 return {watchOnlineRoom,init,refresh,signIn,resumeSignIn,cancelSignIn,signOut,prepareSave,save,async syncHonors(uid,local,preferCloud){
   if(!uid||disposed||state.busy||!adapter?.syncHonors||state.user?.uid!==uid)throw Error('ログイン状況を確認してください');
   const version=epoch;
   state.busy='honors';emit();
   try{
    const result=await bounded(adapter.syncHonors(uid,local,preferCloud));
    if(disposed||epoch!==version||state.user?.uid!==uid)throw Error('アカウントが変わりました');
    return result;
   }finally{if(!disposed&&version===epoch){state.busy=null;emit();}}
  },async syncPlayTime(uid,deviceId,totalMs){if(!adapter?.syncPlayTime||state.user?.uid!==uid)throw Object.assign(Error(),{code:'cloud/session-changed'});const version=epoch,result=await bounded(adapter.syncPlayTime(uid,deviceId,totalMs));if(disposed||epoch!==version||state.user?.uid!==uid)throw Object.assign(Error(),{code:'cloud/session-changed'});return result;},async getIdToken(){if(!state.user||!adapter)throw Error('Googleアカウントでログインしてください。');const who=state.user.uid,token=await adapter.getIdToken();if(state.user?.uid!==who)throw Error('アカウントが切り替わりました。');return token;},getState:()=>structuredClone(state),getSnapshot(){if(!state.user||!state.loaded||state.busy||!state.cloud)throw Error('保存内容を読み込んでください');return {uid:state.user.uid,revision:state.cloud.revision,snapshot:structuredClone(state.cloud.snapshot)};},dispose(){stopRoomWatches();disposed=true;epoch++;stop?.();pending=null;environment.removeEventListener?.('pageshow',onReturn);environment.removeEventListener?.('focus',onReturn);environment.document?.removeEventListener?.('visibilitychange',onVisible);}};
}
