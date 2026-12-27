export const styles=Object.freeze({any:'誰でも',beginner:'初心者',serious:'ガチ対戦'});
export const stamps=Object.freeze(['よろしく！','ありがとう！','ナイス！','もう一戦！','お疲れさま！','少し考えます','確認中です','お待たせしました！']);
export const reportTypes=Object.freeze(['迷惑行為','不適切な名前','不正な対戦','その他の問題']);
export const ratingTitle=score=>!score?.games?'挑戦者':score.rating>=1700?'マスター':score.rating>=1600?'ゴールド':score.rating>=1500?'シルバー':'ブロンズ';
