// Offline only. Generate one public campaign code per post, never per visitor.
import {pathToFileURL} from 'node:url';
export function postLink(code,target='home'){
 const destinations={home:'/',guide:'/guide/',cpu:'/#quick-cpu',legend:'/#start=legend',
  streak:'/#start=endurance',auto:'/#start=auto',manual:'/#start=manual',
  solo:'/decks/solo/',online:'/decks/online/',winners:'/decks/practice/',cards:'/cards/'};
 if(!/^20\d{6}-(?:0[1-9]|[1-9]\d)$/.test(code)||!Object.hasOwn(destinations,target))
  throw Error('投稿番号は YYYYMMDD-01〜99、行き先は '+Object.keys(destinations).join(' / '));
 const day=code.slice(0,4)+'-'+code.slice(4,6)+'-'+code.slice(6,8);
 if(!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)throw Error('日付を確認してください');
 const link=new URL(destinations[target],'https://duema-deck-lab.com');
 link.searchParams.set('dlx',code);
 return link.href;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(postLink(process.argv[2],process.argv[3]));
