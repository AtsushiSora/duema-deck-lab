import {honorList,nextHonors,honorTiers,equippedHonor,findHonor,honorProgress} from './honor-book.js';

const medal='<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="currentColor"><path d="M4 2h5l3 5 3-5h5l-4 7a8 8 0 0 0-8 0z"/><circle cx="12" cy="15" r="7"/><path fill="#102032" d="m12 10 1.35 3 3.25.35-2.4 2.25.65 3.3L12 17.2l-2.85 1.7.65-3.3-2.4-2.25 3.25-.35z"/></svg>';
export function honorBadge(h){
 return '<span class="honor-badge honor-'+h.tier+'" title="'+honorTiers[h.tier]+'">'+medal+'<b>'+h.name+'</b></span>';
}
export function opponentHonorHTML(id){
 const h=findHonor(id);
 return h?'<div class="honor-rival"><span>相手の称号</span>'+honorBadge(h)+'</div>':'';
}
const filters={all:'すべて',owned:'獲得済み',locked:'未獲得',hidden:'隠し',...honorTiers,legend:'レジェンド',mastered:'裏レジェンド'};
const pageSize=8;
export function collectionHTML(data,facts,{filter='all',page=0,open=false}={}){
 if(!Object.hasOwn(filters,filter))filter='all';
 const worn=equippedHonor(data),progress=honorProgress(data,facts);
 const owned=new Set(data.achievements),has=h=>owned.has(h.id);
 const count=honorList.filter(has).length,percent=Math.floor(100*count/honorList.length);
 const matches=h=>filter==='all'||(filter==='owned'?has(h):filter==='locked'?!has(h):filter==='hidden'?h.secret:
  filter==='legend'?['legends','heroes','bosses','legendBosses'].includes(h.metric)||h.metric.startsWith('era-'):
  filter==='mastered'?h.metric==='mastered'||h.metric.startsWith('mastered-'):h.tier===filter);
 const list=honorList.filter(matches).sort((a,b)=>Number(has(b))-Number(has(a))||
  (has(a)?data.achievements.indexOf(b.id)-data.achievements.indexOf(a.id):Number(a.secret)-Number(b.secret)));
 const pages=Math.max(1,Math.ceil(list.length/pageSize));
 page=Number.isInteger(page)?Math.max(0,Math.min(page,pages-1)):0;
 const suggestions=nextHonors(data,facts);
 const tips=suggestions.length?'<details class="honor-extra"><summary>次に狙える称号</summary>'+suggestions.map(h=>'<p><b>'+h.name+'</b>　'+h.rule+'（あと'+h.left+h.unit+'）</p>').join('')+'</details>':'';
 const history=honorHistoryHTML(data);
 const tierCounts=Object.keys(honorTiers).map(key=>{
  const group=honorList.filter(h=>h.tier===key);
  return '<span class="honor-'+key+'">'+honorTiers[key]+' <b>'+group.filter(has).length+' / '+group.length+'</b></span>';
 }).join('');
 const buttons=Object.entries(filters).slice(0,3).map(([id,label])=>'<button type="button" data-action="honor-filter" data-id="'+id+'" aria-pressed="'+(filter===id)+'">'+label+'</button>').join('');
 const more=Object.entries(filters).slice(3).map(([id,label])=>'<button type="button" data-action="honor-filter" data-id="'+id+'" aria-pressed="'+(filter===id)+'">'+label+'</button>').join('');
 const items=list.slice(page*pageSize,(page+1)*pageSize).map(h=>{
  const earned=has(h),masked=h.secret&&!earned,selected=worn===h;
  const name=masked?'？？？':h.name,description=masked?'条件を達成すると公開されます':h.rule;
  const control=earned?'<button class="honor-equip" type="button" data-action="honor-equip" data-id="'+h.id+'" aria-pressed="'+selected+'" aria-label="'+name+'を'+(selected?'外す':'装備')+'">'+(selected?'外す':'装備')+'</button>':
   '<small>'+(masked||h.target===1?'未獲得':Math.min(progress[h.metric]||0,h.target)+' / '+h.target)+'</small>';
  return '<li class="honor-'+h.tier+(earned?' earned':'')+'"><div><small>'+honorTiers[h.tier]+(h.secret?' ・ 隠し':'')+(selected?' ・ 装備中':earned?' ・ 獲得済み':'')+'</small><strong>'+name+'</strong><span>'+description+'</span>'+
   (!earned&&!masked&&h.target>1?'<progress class="honor-meter" aria-label="'+name+'の進捗" max="'+h.target+'" value="'+Math.min(progress[h.metric]||0,h.target)+'"></progress>':'')+'</div>'+control+'</li>';
 }).join('');
 const pager=(n,label)=>'<button type="button" data-action="honor-page" data-index="'+n+'" '+(n<0||n>=pages?'disabled':'')+'>'+label+'</button>';
 return '<details class="honor-panel" data-honor-panel data-filter="'+filter+'" data-page="'+page+'" '+(open?'open':'')+'>'+
  '<summary><span class="honor-heading"><strong>称号コレクション</strong><span>'+count+' / '+honorList.length+' 種</span></span>'+
  '<span class="honor-progress"><progress max="100" value="'+percent+'" aria-label="称号獲得率"></progress>獲得率 '+percent+'%</span>'+
  '<span class="honor-current">'+(worn?honorBadge(worn):'<span>称号未装備</span>')+'<b>一覧・装備</b></span></summary>'+
  '<div class="honor-content"><p>獲得した称号はアカウント画面から同期できます。装備した称号は自分のプロフィールに表示されます。</p>'+
  '<p>勝利条件は自分で操作するCPU戦が対象です。隠し称号は全部で'+honorList.filter(h=>h.secret).length+'種類。</p>'+
  '<div class="honor-breakdown">'+tierCounts+'</div>'+tips+history+'<div class="honor-filters" role="group" aria-label="称号の絞り込み">'+buttons+'</div><details class="honor-extra" '+(!['all','owned','locked'].includes(filter)?'open':'')+'><summary>種類・レア度で絞り込む</summary><div class="honor-filters">'+more+'</div></details>'+
  '<div class="honor-count" role="status">'+filters[filter]+'　'+list.filter(has).length+' / '+list.length+'種 獲得</div>'+
  (items?'<ul>'+items+'</ul>':'<p>'+(filter==='owned'?'まずはCPUとの対戦を1戦終えてみましょう。':'該当する称号はありません。')+'</p>')+
  (pages>1?'<div class="honor-pager">'+pager(page-1,'前へ')+'<span>'+ (page+1)+' / '+pages+'</span>'+pager(page+1,'次へ')+'</div>':'')+'</div></details>';
}
function honorHistoryHTML(data){
 const entries=data.achievements.map(findHonor).filter(Boolean).reverse();
 if(!entries.length)return '';
 const date=new Intl.DateTimeFormat('ja-JP',{year:'numeric',month:'numeric',day:'numeric'});
 return '<details class="honor-extra"><summary>獲得履歴　'+entries.length+'件</summary><div class="honor-history">'+entries.map(h=>{
  const stamp=data.earnedAt?.[h.id];
  return '<p>'+honorBadge(h)+'<small>'+(stamp?date.format(stamp):'日付不明')+'</small></p>';
 }).join('')+'</div></details>';
}
export function honorSyncHTML(state){
 if(!state.user)return '<p class="small">Googleログイン後、端末間で称号を同期できます。</p>';
 return '<button class="btn secondary full" data-action="honor-sync" '+(state.busy?'disabled':'')+'>'+(state.busy==='honors'?'称号を同期中…':'称号を同期')+'</button>';
}

// Use the same targets and IDs as the collection, including titles earned on a different device.
export function legendRewardsHTML(era,facts,career){
 const reward=(key,label)=>{
  const h=findHonor(key),owned=career.achievements.includes(h.id);
  const n=facts[h.metric]||0;
  return '<div><span>'+label+'</span>'+honorBadge(h)+'<small>'+(owned?'✓ 獲得済み':'あと'+(h.target-n)+'人')+'</small></div>';
 };
 return '<section class="legend-rewards" aria-label="'+era.label+'の全員撃破称号">'+
  reward('era-'+era.id+'-1','全員撃破')+reward('mastered-'+era.id,'裏制覇')+'</section>';
}
