import {escapeBattleText as esc} from './battle-interaction-ui.js';
// Temporary presentation scope. Never persisted or sent as a game move.
export function observeBoardOverview(previous,owner){return previous?.owner===owner?previous:{owner,active:false,token:globalThis.crypto.randomUUID()};}
export function toggleBoardOverview(previous,owner,token){return previous?.owner===owner&&previous?.token===token&&owner?{...previous,active:!previous.active,token:globalThis.crypto.randomUUID()}:previous;}
export function boardOverviewButtonHTML(state){if(!state?.owner)return '';const label=state.active?'中央表示に戻す':'盤面全体を見る';return `<button type="button" class="dock-primary battle-board-view-button" data-action="battle-board-view" data-token="${esc(state.token)}" aria-label="${label}">${label}</button>`;}
