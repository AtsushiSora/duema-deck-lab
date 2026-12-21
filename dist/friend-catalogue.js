// The room service owns all moves. These are its original card records, used
// only for friend decks. Never register them in the CPU engine or saved decks.
// Pin the exact pair. Any other update requires a matching server release.
export const friendVersion='0.722.104';
const localHash='5a74b2c0e41c4004d8de342b2786d91dfe1d6c99d190c21be919d0bdb60d29ee';
const roomHash='72acea5d4ca568d60c682836bf08d263e773d86ce0c5f173db01a8f900db64fc';
const failure=()=>Object.assign(Error('友達対戦のカード情報を確認できません。ページを再読み込みしてください。'),{code:'room/version'});

async function digest(data){
 const bytes=new TextEncoder().encode(JSON.stringify(data,null,2)+'\n');
 const value=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(value),x=>x.toString(16).padStart(2,'0')).join('');
}

export async function verifyFriendCatalogue(metadata,local,edition){
 if(!edition||edition.version!==friendVersion||local.engineVersion!=='0.605.95'||
    local.rulesHash!==localHash||metadata.cards.length!==local.supportedCards||
    !Array.isArray(edition.records)||edition.records.length!==13||await digest(metadata)!==localHash)throw failure();
 const changes=new Map(edition.records.map(c=>[c.id,c]));
 const cards=metadata.cards.map(card=>changes.has(card.id)?{...card,...changes.get(card.id)}:card);
 const rulesHash=await digest({...metadata,cards});
 if(rulesHash!==roomHash)throw failure();
 return {rules:{engineVersion:local.engineVersion,rulesHash,supportedCards:cards.length},cards};
}
