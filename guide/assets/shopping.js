import {fetchCards} from './catalog.js';
import {tile,escapeHTML as e} from './shared.js';

const numberFor=(card,id)=>(id===card.id&&card.number||id).toUpperCase();
export function listRows(cards,hash){
  if(!hash||hash==='#')return [];
  if(hash.length>16000)throw Error('size');
  const catalog=new Map(cards.flatMap(c=>[c.id,...c.prints].map(p=>[p,c])));
  const rows=new Map();
  let total=0;
  for(const token of hash.replace(/^#/,'').split(',')){
    const [raw,count,...rest]=token.split(':');
    const id=decodeURIComponent(raw);
    if(rest.length||!catalog.has(id)||!count||!/^\d{1,3}$/.test(count)||+count<1||(total+=+count)>300)throw Error('invalid list');
    rows.set(id,{card:catalog.get(id),id,need:(rows.get(id)?.need||0)+Number(count)});
  }
  return [...rows.values()];
}
export function shortages(rows,owned){
  return rows.map(({id,card,need})=>{
    const value=owned?.[id];
    const have=Number.isInteger(value)&&value>=0?Math.min(need,value):0;
    return {id,card,need,have,missing:need-have};
  });
}

export async function startList(root){
  let cards;
  function draw(){
    if(!location.hash){
      root.textContent='デッキのリストを開くか、下の構築例をお試しください。';
      return;
    }
    let rows;
    try{rows=listRows(cards,location.hash)}
    catch{
      root.textContent='リストに不明なカードや枚数があります。元のデッキからもう一度開いてください。';
      return;
    }
    const key='shopping:'+location.hash;
    let owned={};
    try{owned=JSON.parse(sessionStorage.getItem(key))||{}}catch{}
    const sample=location.hash==='#'+root.dataset.after;
    const total=rows.reduce((n,r)=>n+r.need,0);
    root.innerHTML=`<section class="basket">
      <h2 aria-live="polite"></h2>
      <div class="basket-tools"><label><input type="checkbox"> 不足のみ表示</label>
      <button class="sub" data-reset>入力をクリア</button></div>
      ${sample?'<button class="sub" data-fill>変更前の40枚を手持ちに入力</button>':''}
      <button data-copy>不足分をコピー</button>
      <small role="status"></small><textarea hidden readonly aria-label="不足分の一覧"></textarea>
      <small data-save></small>
    </section>`+rows.map(({card,id,need})=>`<section class="buy-row">
      ${tile(card,id)}
      <small>${id===card.id?e(numberFor(card,id))+'　':''}必要 ${need}枚</small>
      <div class="basket-tools"><label>手持ち <select aria-label="${e(card.name+' '+id+' の手持ち枚数')}">
      ${Array.from({length:need+1},(_,i)=>'<option value="'+i+'">'+i+'枚</option>').join('')}</select></label>
      <label><input type="checkbox" aria-label="${e(card.name+' '+id+' を全枚数所持')}"> 全枚数あり</label><b data-missing></b></div>
    </section>`).join('');
    const find=s=>root.querySelector(s);
    const boxes=root.querySelectorAll('.buy-row');
    const filter=find('.basket input'),copy=find('[data-copy]'),notice=find('[role=status]'),area=find('textarea');
    let text='';
    function update(save=true){
      const current=shortages(rows,owned);
      const todo=current.filter(r=>r.missing);
      const left=todo.reduce((n,r)=>n+r.missing,0);
      const types=new Set(todo.map(r=>r.card.id)).size;
      find('h2').textContent=left?'全'+total+'枚中、不足 '+types+'種類・'+left+'枚':'全'+total+'枚がそろいました';
      copy.disabled=!left;
      text=todo.map(r=>r.card.name+'（'+numberFor(r.card,r.id)+'） '+r.missing+'枚').join('\n');
      notice.textContent='';area.hidden=true;area.value=text;
      owned={};
      current.forEach(({id,have,missing},i)=>{
        if(have)owned[id]=have;
        const row=boxes[i];
        row.querySelector('input').checked=!missing;
        row.querySelector('select').value=have;
        row.querySelector('[data-missing]').textContent=missing?'あと'+missing+'枚':'そろった';
        row.hidden=filter.checked&&!missing;
      });
      if(save)try{
        if(Object.keys(owned).length)sessionStorage.setItem(key,JSON.stringify(owned));
        else sessionStorage.removeItem(key);
      }catch{find('[data-save]').textContent='この環境では入力を保存できません。'}
    }
    boxes.forEach((box,i)=>{
      const {id,need}=rows[i];
      box.querySelector('select').onchange=event=>{owned[id]=Number(event.target.value);update()};
      box.querySelector('input').onchange=event=>{owned[id]=event.target.checked?need:0;update()};
    });
    filter.onchange=()=>update(false);
    find('[data-reset]').onclick=()=>{owned={};filter.checked=false;update()};
    if(sample)find('[data-fill]').onclick=()=>{
      owned=Object.fromEntries(listRows(cards,root.dataset.before).map(r=>[r.id,r.need]));
      update();
    };
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(text);notice.textContent='不足分をコピーしました。'}
      catch{notice.textContent='下の一覧を選択してコピーしてください。';area.hidden=false;area.select()}
    };
    update(false);
  }
  root.textContent='カードを確認しています…';
  cards=await fetchCards();
  window.addEventListener('hashchange',()=>{draw();root.scrollIntoView({block:'start'})});
  draw();
}
