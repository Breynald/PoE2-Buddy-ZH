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

const king = 'An Audience with the King';
it('does not add a second copy when hovering a Chinese label during pickup', () => {
  const frames = [
    { time: 507040, lines: ['覲見國王', '地圖', '怪物', '覲 見 國 王'] },
    { time: 525070, lines: ['覲見國王'] },
    { time: 527080, lines: ['覲見國王', '地圖', '怪物', '觐见国王'] },
  ];
  expect(findDrops(frames, [king])).toEqual([
    { name: king, time: 507040, count: 1 },
    { name: king, time: 525070, count: 1 },
  ]);
});
it('keeps the printed Chinese stack even with an extra title and tooltip text', () => {
  for (const lines of [
    ['2 × 神聖石','神聖石'], ['神聖石','神聖石 × 2'],
    ['2 × 神聖石','神聖石','堆疊數量：2/10'],
    ['神聖石 × 2','神聖石 × 2'],
  ]) expect(scan(lines)).toEqual([{name:'Divine Orb',time:0,count:2}]);
});
it('keeps different names and counts later increases in the printed quantity', () => {
  expect(findDrops([{time:0,lines:['神聖石','混沌石']},{time:2000,lines:['神聖石 × 3','神聖石']}],items))
    .toEqual([{time:0,name:'Divine Orb',count:1},{time:0,name:'Chaos Orb',count:1},{time:2000,name:'Divine Orb',count:2}]);
});



it('ignores the inventory, a tooltip on its own and a one-frame missing panel title',()=>{
  for(const lines of [['物 品 欄 (I)','神聖石'],['公會倉庫','神聖石'],['神聖石','堆疊數量：1/10'],['神聖石','物品等級：80']]){
    expect(scan(lines)).toEqual([]);
  }
  expect(findDrops([{time:0,lines:['背包']},{time:2000,lines:['神聖石']},{time:4000,lines:['物品欄']}],items)).toEqual([]);
});
it('counts a visible label beside its tooltip and accepts a new drop after closing inventory',()=>{
  expect(scan(['神聖石','神聖石','堆疊數量：1/10'])).toEqual([{name:'Divine Orb',time:0,count:1}]);
  expect(findDrops([{time:0,lines:['背包']},{time:2000,lines:['覲見國王']}],[king])).toEqual([{name:king,time:2000,count:1}]);
});
