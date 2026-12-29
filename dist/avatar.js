// The only profile fields that can cross the room boundary. No image URLs or HTML.
export const icons={star:['星','★'],king:['王冠','♛'],rook:['城','♜'],sun:['太陽','☀'],moon:['月','☾'],diamond:['宝石','◆']};
export const frames={
 silver:['シルバー','初期装備'],bronze:['ブロンズ','通算10勝'],gold:['ゴールド','通算50勝'],
 rainbow:['レインボー','通算100勝'],flame:['炎','連勝チャレンジで10連勝'],platinum:['プラチナ','レジェンド全員撃破']
};
const pick=(set,key,def)=>typeof key==='string'&&Object.hasOwn(set,key)?key:def;
const limit=(v,min,max,fallback)=>Number.isFinite(v)?Math.max(min,Math.min(max,Math.round(v))):fallback;
export function cleanProfile(p){
 const icon=pick(icons,p?.icon,'star'),frame=pick(frames,p?.frame,'silver');
 if(typeof p?.creature!=='string'||!/^\w[\w+$-]{1,70}$/.test(p.creature))return {icon,frame};
 return {icon,frame,creature:p.creature,x:limit(p.x,0,100,50),y:limit(p.y,0,100,30),zoom:limit(p.zoom,100,300,150)};
}
export function avatarField(p){
 return p&&typeof p==='object'&&!Array.isArray(p)?{avatar:cleanProfile(p)}:{};
}
