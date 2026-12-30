import type { MapRunRecord } from './map-runs';

export type Ledger = {
  defaults: { from: number; cost: number }[];
  overrides: Record<string,number>;
  ignored: Record<string,number[]>;
  hud: boolean;
  right: boolean;
  barPosition?: {x:number;y:number};
  position?: {x:number;y:number};
};
export function emptyLedger(): Ledger {
  return {defaults:[],overrides:{},ignored:{},hud:true,right:true};
}
export function amount(n:unknown) {
  if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>1e6) throw Error('請輸入 0 到 1,000,000 之間的數字');
  return Math.round(n*1e6)/1e6;
}
export function summary(r:MapRunRecord,book:Ledger) {
  const cost=book.overrides[r.id] ?? book.defaults.find(x=>x.from<=r.start)?.cost ?? 0;
  const ignored=book.ignored[r.id]??[];
  let gross=0, unknown=0, count=0;
  r.drops.forEach((d,i)=>{
    if(ignored.includes(i))return;
    count+=d.count;
    if(d.value==null)unknown+=d.count;
    else gross+=d.count*d.value;
  });
  return {cost,gross,net:gross-cost,unknown,count,ms:r.ms};
}
export function aggregate(rows:ReturnType<typeof summary>[]) {
  const sum=rows.reduce((a,b)=>({ms:a.ms+b.ms,cost:a.cost+b.cost,gross:a.gross+b.gross,unknown:a.unknown+b.unknown,count:a.count+b.count}),{ms:0,cost:0,gross:0,unknown:0,count:0});
  const net=sum.gross-sum.cost;
  return {...sum,net,hour:sum.ms>=60000?net*3600000/sum.ms:null};
}
export function csvCell(x:string) {
  return '"' + (/^\s*[=+@-]/.test(x)?"'":'') + x.replace(/"/g,'""') + '"';
}
import {displayDrop} from './zh-labels';
export function lootFrame(live:MapRunRecord,runs:MapRunRecord[],book:Ledger,now:number){
  const today=new Date(now);today.setHours(0,0,0,0);
  const items=new Map<string,{name:string;count:number;value:number|null}>();
  let gross=0,total=0,unknown=0;
  const seen=new Set<string>();
  for(const r of [live,...runs]){
    if(seen.has(r.id))continue;
    seen.add(r.id);
    if(r!==live&&r.end<today.getTime())continue;
    r.drops.forEach((d,i)=>{
      if(book.ignored[r.id]?.includes(i))return;
      const v=d.value==null?null:d.value*d.count;
      if(d.time>=today.getTime())total+=v??0;
      if(r!==live)return;
      if(v===null)unknown+=d.count;else gross+=v;
      const key=d.name+(v===null?'?':'');
      const prev=items.get(key);
      items.delete(key);
      items.set(key,{name:displayDrop(d.name).split(' · ')[0]!,count:(prev?.count??0)+d.count,value:v===null?null:v+(prev?.value??0)});
    });
  }
  return {name:live.name||live.areaId,gross,total,unknown,items:[...items.values()].reverse()};
}
