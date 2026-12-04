// Rule 500.5a: turns created in the current turn precede older queued turns.
// Resolve the active player's turns first, newest first within each player.
export function queueExtraTurn(s,player,details={}){
 const queued=s.extraTurns||[],current=[{...details,player,createdTurn:s.turn},...queued.filter(x=>x.createdTurn===s.turn)];
 s.extraTurns=[...current.filter(x=>x.player===s.active),...current.filter(x=>x.player!==s.active),...queued.filter(x=>x.createdTurn!==s.turn)];
}
