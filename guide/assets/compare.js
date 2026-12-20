import {escapeHTML as e,cardPath,resultPrinting} from './shared.js';
import {catalogData,createSearch} from './catalog.js';
import {notify} from './navigation.js';
import {quoteFor,quoteNote,watchQuotes,readPrices,yen} from './market.js';
const key='guide.compare.v1';
function read(){
  try{
    const ids=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(ids))return [...new Set(ids.filter(id=>typeof id==='string'))].slice(0,3);
  }catch{}
  return [];
}
function write(ids){
  try{localStorage.setItem(key,JSON.stringify(ids));return true}
  catch{notify('比較するカードを保存できませんでした。');return false}
}
export function addComparison(id){
  const ids=read();
  if(!id||ids.includes(id))return notify('すでに比較に入っています。');
  if(ids.length>=3)return notify('比較は3枚までです。比較画面で1枚外してください。');
  if(write([...ids,id])){notify('比較に追加しました（'+(ids.length+1)+' / 3枚）');return true}
}
const numberFor=(card,id)=>(id===card.id&&card.number||id).toUpperCase();
export async function initComparison(root){
  let cards;
  try{cards=await catalogData()}catch{root.textContent='読み込めませんでした。ページを再読み込みしてください。';return}
  const index=new Map(cards.flatMap(c=>[c.id,...c.prints].map(p=>[p,c])));
  const search=createSearch(cards);
  const field=root.querySelector('input'),hits=document.getElementById('compare-hits');
  const panel=document.getElementById('comparison'),clear=root.querySelector('.compare-bar button');
  function scrollHint(){
    const remains=panel.scrollWidth-panel.clientWidth-panel.scrollLeft>1;
    panel.classList.toggle('has-more',remains);
    root.querySelector('.scroll-tip').hidden=panel.scrollWidth<=panel.clientWidth;
  }
  panel.addEventListener('scroll',scrollHint,{passive:true});
  function paint(){
    const ids=read().filter(id=>index.has(id));
    clear.disabled=!read().length;
    root.querySelector('[role=status]').textContent='選択中　'+ids.length+' / 3枚';
    panel.classList.remove('has-more');
    root.querySelector('.scroll-tip').hidden=true;
    if(!ids.length){panel.innerHTML='<p>比較するカードを選んでください。</p>';return}
    const manual=readPrices();
    const cells=ids.map(id=>{
      const c=index.get(id);
      const q=quoteFor(id,c.products?.[id]);
      const choices=[c.id,...c.prints].map(p=>`<option value="${e(p)}" ${p===id?'selected':''}>${e(numberFor(c,p))}</option>`).join('');
      return {見出し:`<button class="sub" data-remove="${e(id)}">外す</button><a href="${cardPath(c.id)}?print=${encodeURIComponent(id)}">${e(c.name)}</a>
        <select aria-label="${e(c.name)}の収録番号" data-from="${e(id)}">${choices}</select>`,
        文明:e(c.faces?.map(f=>f.civ).join(' ／ ')||c.civ),コスト:e(c.faces?.map(f=>f.cost).join(' ／ ')||c.cost),
        種類:e(c.type),パワー:e(c.power),種族:e(c.race||'—'),主な能力:e(c.tags.join('、')||'—'),
        参考価格:((manual[id]?'入力単価 '+yen(manual[id]):'')+quoteNote(q))||'未確認'};
    });
    panel.innerHTML='<table><tbody>'+Object.keys(cells[0]).map(k=>'<tr><th scope="row">'+(k==='見出し'?'カード':k)+'</th>'+cells.map(cell=>'<td>'+cell[k]+'</td>').join('')+'</tr>').join('')+
      '</tbody></table><small>複数面の数値は面の順に表示。主な能力は検索用キーワードの抜粋です。カード名から詳細を開けます。</small>';
    scrollHint();
  }
  if(window.ResizeObserver)new ResizeObserver(scrollHint).observe(panel);
  field.oninput=()=>{
    const q=field.value.trim();
    if(!q){hits.replaceChildren();return}
    const result=search({q});
    hits.innerHTML=result.hits.slice(0,6).map(c=>{
      const id=resultPrinting(c,result.keys);
      return `<button type="button" data-add="${e(id)}">＋ ${e(c.name)}<small>${e(numberFor(c,id))}</small></button>`;
    }).join('')||'<p>一致するカードはありません。</p>';
  };
  // Apply input entered while the catalogue was loading.
  if(field.value)field.oninput();
  root.onclick=event=>{
    const b=event.target.closest('button');
    if(!b)return;
    if(b===clear)write([]);
    if(b.dataset.remove)write(read().filter(id=>id!==b.dataset.remove));
    if(b.dataset.add&&addComparison(b.dataset.add)){field.value='';hits.replaceChildren()}
    paint();
  };
  panel.onchange=event=>{
    const from=event.target.dataset.from,to=event.target.value;
    const ids=read();
    if(ids.includes(to))notify('同じ収録番号は比較に入っています。');
    else write(ids.map(id=>id===from?to:id));
    paint();
  };
  addEventListener('storage',event=>{if(!event.key||event.key===key)paint()});
  addEventListener('pageshow',event=>{if(event.persisted)paint()});
  paint();
  watchQuotes(paint);
}
