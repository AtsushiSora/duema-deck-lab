import {normalize,resultPrinting,debutKey} from './shared.js';

export const pageSize=36;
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
    case 'guide':value=c=>c.guide?0:1;break;
    case 'photos':value=c=>c.photos?.includes(printing(c))?0:1;break;
    default:return;
  }
  // Compute each key once. Missing stats go last in both directions, ties keep tournament order.
  const values=new Map(hits.map(c=>[c,value(c)]));
  hits.sort((a,b)=>{
    const x=values.get(a),y=values.get(b);
    const missingX=x==null||Number.isNaN(x),missingY=y==null||Number.isNaN(y);
    if(missingX||missingY)return Number(missingX)-Number(missingY);
    const result=typeof x==='string'?collator.compare(x,y):x===y?0:x-y;
    return desc?-result:result;
  });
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
export function createSearch(cards){
  const index=cards.map(c=>normalize([c.name,c.faces?.map(f=>f.faceName).join(' '),c.race,...c.tags,c.id,c.number,...c.prints].join(' ')));
  return ({q='',type,civ,cost,order='',guide,photos}={},preferred)=>{
    // Accept the former DM26-RP3 28/77 spelling from saved searches.
    const keys=q.replaceAll("鉄初逆夢","銃初逆夢").split(/\s+/).map(normalize).filter(Boolean);
    const hits=[];
    const printing=card=>resultPrinting(card,keys,preferred?.get(card.id),photos);
    function matches(face,amount){
      return (!type||face.type.includes(type))&&(!civ||face.civ.split('/').includes(civ))&&
        (!cost||(cost==='10+'?amount>=10:String(amount)===cost));
    }
    cards.forEach((card,i)=>{
      if((guide&&!card.guide)||(photos&&!resultPrinting(card,keys,'',true))||!keys.every(k=>index[i].includes(k)))return;
      if(card.faces&&(type||civ||cost)){
        const at=card.faces.findIndex(f=>matches(f,f.amount));
        if(at>=0){
          const face=card.faces[at];
          hits.push({...card,...face,costs:[face.amount],power:card.power.split(' / ')[at]||'—'});
        }
      }else if(matches(card,card.costs[0]))hits.push(card);
    });
    if(order)sortHits(hits,order,printing);
    return {hits,keys,printing};
  };
}
