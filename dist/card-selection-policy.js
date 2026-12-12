import {canonicalCardName} from './card-name-aliases.js';

// Keep catalogue records and historical saves intact; this policy governs new use.
export function cardSelectionError(card){
 if(card?.id==='dm23bd4-010'||canonicalCardName(card?.name||'')===canonicalCardName('キズナ・チャージャー'))return 'キズナ・チャージャーはデッキに採用できません（追加候補から除外）。';
 return '';
}
