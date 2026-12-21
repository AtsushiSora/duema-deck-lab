// Only label explicit triggers on this face. Do not treat a duration
// ("次の相手のターンのはじめまで") as an instruction at turn start.
export const entry=/この(?:クリーチャー|タマシード)(?:が(?:バトルゾーンに)?出た|をバトルゾーンに出した)時/;
export const attack=/このクリーチャーが(?:攻撃する時|(?:バトルゾーンに)?出た時、?または攻撃する時)/;
export const destroyed=/このクリーチャーが破壊された時/;
const triggers=[
  [entry,'登場時'],[attack,'攻撃時'],[destroyed,'破壊時'],
  [/このクリーチャーが(?:バトルゾーンを)?離れた時/,'場を離れた時'],
  [/このクリーチャーがブロックした時/,'ブロック時'],
  [/このクリーチャーが(?:出た時、?または)?アンタップした時/,'アンタップ時'],
  [/^自分のターンのはじめに/m,'自分のターン開始時'],
  [/^自分のターンの終わりに/m,'自分のターン終了時'],
  [/^相手のターンのはじめに/m,'相手のターン開始時'],
  [/^相手のターンの終わりに/m,'相手のターン終了時'],
  [/^各ターンのはじめに/m,'各ターン開始時'],
  [/^各ターンの終わりに/m,'各ターン終了時']
];
export function timing(text){
  return triggers.filter(([match])=>match.test(text)).map(([,label])=>label).join('・');
}
