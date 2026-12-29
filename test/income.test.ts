import {it,expect} from 'vitest';
import {summary,emptyLedger,aggregate,amount,csvCell} from '../src/core/maps/income';
import type {MapRunRecord} from '../src/core/maps/map-runs';
import {findDrops} from '../src/core/maps/drop-matcher';
import {isOverlayPage} from '../src/core/appearance';
const r:MapRunRecord={id:'test',start:100,ms:1800000,end:1800100,areaId:'Map1',areaLevel:80,name:'測試',deaths:0,seed:'1',drops:[{time:200,count:2,name:'Divine Orb',value:1},{time:400,count:3,name:'Unknown'}]};
it('keeps old map costs and aggregates time ratios, excluding ignored rows',()=>{
 const b=emptyLedger();
 b.defaults=[{from:300,cost:0.9},{from:50,cost:0.5}];
 const a=summary(r,b);
 expect(a).toMatchObject({cost:0.5,net:1.5,gross:2,count:5,unknown:3});
 expect(aggregate([a]).hour).toBe(3);
 b.overrides.test=0;b.ignored.test=[0];
 expect(summary(r,b).net).toBe(0);
 b.overrides.test=1;
 expect(aggregate([a,summary({...r,ms:5400000},b)]).hour).toBe(0.25);
 expect(summary({...r,id:'next',start:450},b).cost).toBe(0.9);
});
it('rejects invalid costs and excludes empty time',()=>{
 for(const n of [NaN,Infinity,-1,'2',null])expect(()=>amount(n)).toThrow();
 expect(aggregate([]).hour).toBeNull();expect(aggregate([summary({...r,ms:59999},emptyLedger())]).hour).toBeNull();
 expect(csvCell('=2+2')).toBe('"\'=2+2"');
});
it('maps a real Chinese OCR pattern into net income once',()=>{
 const hits=findDrops([{time:1,lines:['２ × 神 聖 石']},{time:1600,lines:['2x神聖石']}],['Divine Orb']);
 expect(summary({...r,drops:hits.map(d=>({...d,value:1}))},emptyLedger()).gross).toBe(2);
 expect(isOverlayPage('file:///dist/renderer/loot-hud/index.html')).toBe(true);
});
import {lootFrame} from '../src/core/maps/income';
it('uses drop timestamps across midnight and never counts the open map twice',()=>{
 const now=new Date(2026,0,2,1).getTime();
 const live={...r,drops:[...r.drops,{name:'Divine Orb',time:now,count:1,value:1}]};
 const past={...live,id:'past',end:now};
 const f=lootFrame(live,[live,past],emptyLedger(),now);
 expect(f).toMatchObject({gross:3,total:2,unknown:3});
 expect(f.items[0]).toMatchObject({name:'神聖石',count:3,value:3});
 expect(f).not.toHaveProperty('hour');
});
