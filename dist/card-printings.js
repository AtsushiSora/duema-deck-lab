// Optional cosmetic metadata: canonical deck rows, game rules and existing saves stay unchanged.
// Store only known printing IDs per physical copy; never accept image URLs from saved decks.
import {CARD_PRINTINGS} from './card-printings-data.js';
const byCard=new Map(),byPrint=new Map(),zones=['cards','extraCards','grCards','startCards'];
for(const [cardId,id,ids=[id],image]of CARD_PRINTINGS){const row={cardId,id,ids,image,label:id.toUpperCase()};if(!byCard.has(cardId))byCard.set(cardId,[]);byCard.get(cardId).push(row);for(const alias of ids)byPrint.set(alias,row);}
export function cardPrintings(cardId){return [{cardId,id:cardId,ids:[cardId],label:'標準の絵柄',standard:true},...(byCard.get(cardId)||[])];}
export function cardPrinting(cardId,id){const row=byPrint.get(id);return row?.cardId===cardId?row:null;}
export function deckCardArt(deck,cardId,index=0){return cardPrinting(cardId,deck?.cardArt?.[cardId]?.[index])?.id||null;}
const counts=deck=>{const out=new Map();for(const zone of zones)for(const row of deck?.[zone]||[])if(row&&typeof row.id==='string'&&Number.isSafeInteger(row.count)&&row.count>0)out.set(row.id,Math.min(40,(out.get(row.id)||0)+row.count));return out;};
export function cleanDeckArt(deck){const out=[];for(const [id,count]of counts(deck)){const input=deck?.cardArt?.[id];if(!Array.isArray(input))continue;const rows=Array.from({length:count},(_,i)=>cardPrinting(id,input[i])?.id||null);while(rows.at(-1)===null)rows.pop();if(rows.length)out.push([id,rows]);}return Object.fromEntries(out.sort(([a],[b])=>a.localeCompare(b)));}
export function deckArtFields(deck){const cardArt=cleanDeckArt(deck);return Object.keys(cardArt).length?{cardArt}:{};}
export function pruneDeckArt(deck){const value=cleanDeckArt(deck);if(Object.keys(value).length)deck.cardArt=value;else delete deck.cardArt;return deck;}
export function setDeckArt(deck,cardId,index,printingId){const count=counts(deck).get(cardId)||0;if(!count||!Number.isInteger(index)||index< -1||index>=count||printingId!==cardId&&!cardPrinting(cardId,printingId))throw Error('絵柄を選び直してください');const next={...deck,cardArt:{...cleanDeckArt(deck)}},rows=Array.from({length:count},(_,i)=>deckCardArt(deck,cardId,i));if(index===-1)rows.fill(printingId===cardId?null:cardPrinting(cardId,printingId).id);else rows[index]=printingId===cardId?null:cardPrinting(cardId,printingId).id;next.cardArt[cardId]=rows;return pruneDeckArt(next);}
