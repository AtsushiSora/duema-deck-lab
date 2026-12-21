// Only the 12 fields/records that differ in 93adc505:dist/cards.json are
// stored. A shallow checkout can build without the old commit or a second pack.
import records from './friend-edition-104.json' with {type:'json'};
import {friendVersion,verifyFriendCatalogue} from '../dist/friend-catalogue.js';
import {ONLINE_COMPATIBILITY} from '../dist/online-compatibility.js';

export const marker='<script type="application/json" id="friend-edition">';
export async function buildFriendEdition(metadata,version){
 if(version!==friendVersion)throw Error('友達対戦の対象バージョンを確認してください。');
 const edition={version,records};
 await verifyFriendCatalogue(metadata,ONLINE_COMPATIBILITY,edition);
 return marker+JSON.stringify(edition).replaceAll('<','\\u003c')+'</script>';
}
