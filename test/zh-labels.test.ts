import { it, expect } from 'vitest';
import { findDrops } from '../src/core/maps/drop-matcher';
import { displayDrop, marketName } from '../src/core/maps/zh-labels';
import { itemLines } from '../src/core/maps/history';
const items = ['Divine Orb','Omen of Light','Ancient Jawbone','Chaos Orb','Perfect Chaos Orb','Mirror of Kalandra'];
const scan = (lines:string[]) => findDrops([{time:0,lines},{time:2000,lines}],items);
it('normalizes spaced Han, mixed scripts and repeated frames',()=>{
  expect(scan(['光 明 之 兆','古 老 的 顎 骨','神圣石']).map(d=>d.name).sort()).toEqual(items.slice(0,3).sort());
  expect(displayDrop(items[1]!)).toContain('光明之兆');
  expect(marketName('卡蘭德的魔鏡')).toBe(items[5]);
  expect(itemLines('神聖石\nDivine Orb')).toEqual(['Divine Orb']);
});
it('counts explicit stack size only once',()=>{
  expect(scan(['２ × 神 聖 石'])).toEqual([{name:'Divine Orb',time:0,count:2}]);
  expect(scan(['完美混沌石 x 3'])).toEqual([{name:'Perfect Chaos Orb',time:0,count:3}]);
});
it('does not guess from partial, chat or inventory text',()=>{
  expect(scan(['賣家：神聖石','不明混沌石','完美混沌石碎片','神聖'])).toEqual([]);
  expect(scan(['背 包','神聖石'])).toEqual([]);
});
it('uses the English market key for divine totals', async () => {
  const { buildWatchList, groupDrops } = await import('../src/core/maps/history');
  const watch = buildWatchList({primary:'divine', rates:{},items:[
    {id:'a',name:'Ancient Jawbone',type:'Abyss',value:1.25},
    {id:'b',name:'Chaos Orb',type:'Currency',value:0.05},
  ]},{minValue:1,minUnit:'divine',extraItems:[]},0);
  const hits = findDrops([{time:0,lines:['古 老 的 顎 骨 × ２','混沌石']}], watch.items,watch.vocabulary);
  expect(groupDrops(hits.map(d=>({...d,value:watch.values[d.name]!})))).toEqual([{name:'Ancient Jawbone',count:2,value:2.5}]);
});
it('splits adjacent labels only with a real gap and two known names',async()=>{
  const {groundLabels} = await import('../src/core/maps/zh-labels');
  const line={text:'神聖石 光明之兆',x:0,y:0,height:30,width:260,words:[
    {text:'神聖石',x:0,y:0,height:30,width:90},
    {text:'光明之兆',x:140,y:0,height:30,width:120}
  ]};
  expect(groundLabels(line)).toEqual(['神聖石','光明之兆']);
  expect(groundLabels({...line,text:'出售：神聖石 光明之兆'})).toHaveLength(1);
  line.words[1]!.x=98;
  expect(groundLabels(line)).toHaveLength(1);
});
