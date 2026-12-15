// Device preference only: never part of decks, histories, rooms or account backups.
export const PROMPT_PLACEMENT_KEY='duema-prompt-placement-v1';
const validSlot=k=>/^(guide|expanded|tabletop):(portrait|landscape):(full|compact)$/.test(k);
export function readPromptPlacement(storage){
 const result={version:1,positions:{},expanded:false};
 try{const value=JSON.parse(storage?.getItem(PROMPT_PLACEMENT_KEY)||'null');if(value?.version!==1)return result;
  result.expanded=value.expanded===true; // Legacy field; no longer controls any visible UI.
  for(const [key,p] of Object.entries(value.positions||{}))if(validSlot(key)&&Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1)result.positions[key]={x:p.x,y:p.y};
 }catch{}return result;
}
export function savePromptPlacement(storage,value){try{if(!storage?.setItem)return false;storage.setItem(PROMPT_PLACEMENT_KEY,JSON.stringify(value));return true;}catch{return false;}}
export function promptPlacementSlot(root,view,mode){
 const classes=root?.ownerDocument?.body?.classList;
 const layout=classes?.contains('guide-playing')?'guide':classes?.contains('tabletop-playing')?'tabletop':'expanded';
 const landscape=view.matchMedia?view.matchMedia('(orientation: landscape)').matches:view.innerWidth>view.innerHeight;
 return layout+':'+(landscape?'landscape':'portrait')+':'+mode;
}
