import {normalize,resultPrinting,debutKey} from './shared.js';

export const pageSize=36;
export const defaultOrder='debut-desc';

// Keep the source array in tournament order for the ranking option and ties.
export function defaultCatalog(cards){
  const rows=cards.slice();
  sortHits(rows,defaultOrder);
  return rows;
}
const collator=new Intl.Collator('ja',{numeric:true});
const civilizations=['光','水','闇','火','自然','ゼロ','無色','文明表記なし'];

// Use the same edition as the result link, including a saved or explicitly searched print.
function sortHits(hits,order,printing){
  const desc=order.endsWith('-desc');
  const key=order.replace(/-desc$/,'');
  let value;
  switch(key){
    case 'name':value=c=>c.name;break;
    case 'debut':value=c=>debutKey(c.debut,desc);break;
    case 'number':value=c=>{
      const id=printing(c);
      return id===c.id&&c.number||id;
    };break;
    case 'cost':value=c=>c.cost==='∞'?Infinity:c.costs[0];break;
    case 'power':value=c=>{
      const text=c.power.split(' / ').find(p=>p!=='—');
      return text==='∞'?Infinity:parseInt(text,10);
    };break;
    case 'civ':value=c=>c.civ.split('/').filter(Boolean).map(v=>civilizations.indexOf(v)).join('/');break;
    case 'type':value=c=>c.type;break;
    case 'prints':value=c=>-c.prints.length;break;
    case 'photos':value=c=>c.photos?.includes(printing(c))?0:1;break;
    default:return;
  }
  // Compute each key once. Missing stats go last in both directions, ties keep tournament order.
  const entries=hits.map(card=>({card,key:value(card)}));
  entries.sort(({key:x},{key:y})=>{
    const missingX=x==null||Number.isNaN(x),missingY=y==null||Number.isNaN(y);
    if(missingX||missingY)return Number(missingX)-Number(missingY);
    const result=typeof x==='string'?collator.compare(x,y):x===y?0:x-y;
    return desc?-result:result;
  });
  entries.forEach(({card},i)=>{hits[i]=card});
}
export async function fetchCards(request=fetch,unzip=globalThis.DecompressionStream){
  if(unzip){
    try{
      const response=await request('/cards.json.gz');
      if(response.ok&&response.body){
        const cards=await new Response(response.body.pipeThrough(new unzip('gzip'))).json();
        if(Array.isArray(cards))return cards;
      }
    }catch{
      // Some hosts decompress gzip automatically. Fall back to plain JSON.
    }
  }
  const response=await request('/cards.json');
  if(!response.ok)throw Error('catalog');
  const cards=await response.json();
  if(!Array.isArray(cards))throw Error('catalog');
  return cards;
}

let data;
export function catalogData(){
  return data??=fetchCards().catch(error=>{data=null;throw error});
}
const aliases=new Map(Object.entries({
  'シールドトリガー':'S・トリガー','ST':'S・トリガー','エストリガー':'S・トリガー','SA':'スピードアタッカー','GS':'G・ストライク',
  '天門':'ヘブンズ・ゲート','デドダム':'天災 デドダム','5000VT':'飛翔龍 5000VT','ザーディ':'龍風混成 ザーディクリカ','鉄初逆夢':'銃初逆夢'
}).map(([a,b])=>[normalize(a),normalize(b)]));
export const searchKeys=q=>q.trim().split(/\s+/).map(normalize).filter(Boolean).map(k=>aliases.get(k)||k);
// One index per immutable snapshot. Suggestions only need names and numbers.
// Replace that small index when a full search also needs races and abilities.
const indexes=new WeakMap();
export function matchingCards(cards,keys,namesOnly=false){
  if(!keys.length)return cards;
  let index=indexes.get(cards);
  if(!index||index.namesOnly&&!namesOnly){
    const rows=cards.map(c=>{
      const ids=c.id+' '+(c.number||'')+' '+c.prints.join(' ');
      if(namesOnly)return normalize(c.name+' '+ids);
      return normalize([c.name,c.faces?.map(f=>f.faceName).join(' '),c.race,c.tags.join(' '),ids].join(' '));
    });
    index={namesOnly,rows};
    indexes.set(cards,index);
  }
  // A longer input can narrow the previous result without rescanning 11,930 names.
  // Use normalized keys so erasing, reordering and replacing aliases remain correct.
  const narrow=index.keys?.every(old=>keys.some(k=>k.includes(old)));
  const ids=[];
  const match=i=>{if(keys.every(k=>index.rows[i].includes(k)))ids.push(i)};
  if(narrow)index.ids.forEach(match);
  else for(let i=0;i<cards.length;i++)match(i);
  index.keys=keys.slice();
  index.ids=ids;
  return ids.map(i=>cards[i]);
}
export function createSearch(cards){
  const races=new Map();
  function raceText(value=''){
    if(!races.has(value))races.set(value,normalize(value));
    return races.get(value);
  }
  return (filters={},preferred)=>{
    const {q='',type,civ,cost,order='',guide,photos,ability,race,minPower='',maxPower=''}=filters;
    const colors=civilizations.filter(v=>v===civ||filters['color'+v]==='1');
    const hasPower=minPower!==''||maxPower!=='';
    // Accept the former DM26-RP3 28/77 spelling from saved searches.
    const keys=searchKeys(q);
    const hits=[];
    const tribe=race&&normalize(race);
    const printing=card=>resultPrinting(card,keys,preferred?.get(card.id),photos);
    function matches(face,amount,value){
      const power=hasPower&&(value==='∞'?Infinity:parseInt(value,10));
      return (!hasPower||power>=(minPower===''?-Infinity:Number(minPower))&&power<=(maxPower===''?Infinity:Number(maxPower)))&&
        (!race||raceText(face.race||'').includes(tribe))&&(!ability||face.tags?.includes(ability))&&
        (!type||face.type.includes(type))&&colors.every(v=>face.civ.split('/').includes(v))&&
        (!cost||(cost==='10+'?amount>=10:String(amount)===cost));
    }
    matchingCards(cards,keys).forEach(card=>{
      if((guide&&!card.guide)||(photos&&!resultPrinting(card,keys,'',true)))return;
      if(card.faces&&(type||colors.length||cost||hasPower||ability||race)){
        const at=card.faces.findIndex((f,j)=>matches(f,f.amount,card.power.split(' / ')[j]));
        if(at>=0){
          const face=card.faces[at];
          hits.push({...card,...face,costs:[face.amount],power:card.power.split(' / ')[at]||'—'});
        }
      }else if(matches(card,card.costs[0],card.power))hits.push(card);
    });
    if(order)sortHits(hits,order,printing);
    return {hits,keys,printing};
  };
}
