import {normalize,resultPrinting} from './shared.js';

export const pageSize=36;
const collator=new Intl.Collator('ja');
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
  return ({q='',type,civ,cost,order,guide,photos}={})=>{
    // Accept the former DM26-RP3 28/77 spelling from saved searches.
    const keys=q.replaceAll("鉄初逆夢","銃初逆夢").split(/\s+/).map(normalize).filter(Boolean);
    const hits=[];
    function matches(face,amount){
      return (!type||face.type.includes(type))&&(!civ||face.civ.split('/').includes(civ))&&
        (!cost||(cost==='10+'?amount>=10:String(amount)===cost));
    }
    cards.forEach((card,i)=>{
      if((guide&&!card.guide)||(photos&&!resultPrinting(card,keys,'',true))||!keys.every(k=>index[i].includes(k)))return;
      if(card.faces&&(type||civ||cost)){
        const face=card.faces.find(f=>matches(f,f.amount));
        if(face)hits.push({...card,...face,costs:[face.amount]});
      }else if(matches(card,card.costs[0]))hits.push(card);
    });
    if(order==='name')hits.sort((a,b)=>collator.compare(a.name,b.name));
    if(order==='cost')hits.sort((a,b)=>(a.costs[0]??Infinity)-(b.costs[0]??Infinity));
    return {hits,keys};
  };
}
