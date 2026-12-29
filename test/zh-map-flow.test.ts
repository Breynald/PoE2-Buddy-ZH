import { it,expect,vi } from 'vitest';
import { mkdtempSync,writeFileSync,readFileSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MapTracker } from '../src/main/map-tracker';
import { mergeConfig } from '../src/core/config';
import { emptyLedger,summary } from '../src/core/maps/income';
vi.mock('electron',()=>({app:{getPath:()=>'.'},shell:{}}));
it('replays a map, matches a mixed Chinese stack, prices and stores it only once',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'buddy-zh-test-'));
 const file=join(dir,'history.json'), client=join(dir,'Client.txt');
 writeFileSync(client,'2026/12/18 14:05:40 123 abc [DEBUG Client 4242] Generating level 79 area "MapSavannah" with seed 2831\n2026/12/18 14:05:41 123 abc [INFO Client 4242] [SCENE] Set Source [草原]\n');
 const config=mergeConfig({}).maps;
 const tracker=new MapTracker({
  config:()=>config, save:()=>{}, file,clientLog:()=>client,
  catalog:async()=>({primary:'divine',rates:{},items:[
    {type:'Currency',name:'Divine Orb',id:'divine',value:1},
    {type:'Omens',name:'Omen of Light',id:'light',value:7},
    {type:'Currency',name:'Chaos Orb',id:'chaos',value:0.02}
  ]}),readScreen:null,gameInFront:()=>true,isRunning:async()=>true,recording:false
 });
 try {
  tracker.setup({minValue:0.5,minUnit:'divine',record:false,filterTier:false});
  await vi.waitFor(()=>expect(tracker.incomeLive()?.name).toBe('草原'));
  tracker.feed(['2 x 神 聖 石','光 明 之 兆','混沌石'],1000);
  tracker.feed(['2 x 神圣石','光明之兆','混沌石'],2500);
  expect(summary(tracker.incomeLive()!,emptyLedger())).toMatchObject({gross:9,count:3});
  tracker.endMap();expect(tracker.incomeLive()).toBeNull();
  tracker.stop();
  expect(JSON.parse(readFileSync(file,'utf8')).runs[0].drops).toHaveLength(2);
 }finally{tracker.stop();rmSync(dir,{recursive:true,force:true})}
});
