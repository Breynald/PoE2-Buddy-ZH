import {app,BrowserWindow,ipcMain,screen,type WebContents} from 'electron';
import {existsSync,readFileSync,writeFileSync,renameSync} from 'node:fs';
import {join} from 'node:path';
import {overlayGate} from './overlay-gate';
import {emptyLedger,lootFrame} from '../core/maps/income';
import type {MapTracker} from './map-tracker';

const width=314,height=266;
export class Income {
  private hud?:BrowserWindow;
  private book=emptyLedger();
  private path=join(app.getPath('userData'),'income-v1.json');
  private timer:NodeJS.Timeout;
  private editing=false;
  private preview={name:'浮窗預覽',gross:2.15,total:8.76,unknown:0,items:[
    {name:'神聖石',count:2,value:2},{name:'混沌石',count:4,value:.15}]};
  constructor(private tracker:MapTracker,private front:()=>boolean|undefined,owner:()=>WebContents|undefined){
    if(existsSync(this.path)){
      const data=JSON.parse(readFileSync(this.path,'utf8'));
      if(Array.isArray(data.defaults)&&data.overrides&&data.ignored)this.book={...emptyLedger(),...data};
    }
    ipcMain.handle('loot:control',(e,a)=>{
      if(e.sender!==owner()||e.senderFrame!==e.sender.mainFrame)throw Error('來源不符');
      if(a==='edit')this.edit(!this.editing);
      if(a==='toggle'){this.book.hud=!this.book.hud;this.edit(false)}
      return {enabled:this.book.hud,editing:this.editing};
    });
    ipcMain.on('loot:lock',this.lock);
    this.timer=setInterval(()=>this.tick(),750);
  }
  private lock=(e:Electron.IpcMainEvent)=>{if(e.sender===this.hud?.webContents)this.edit(false)};
  stop(){
    clearInterval(this.timer);
    if(this.editing)this.save();
    this.hud?.destroy();
    ipcMain.removeHandler('loot:control');ipcMain.off('loot:lock',this.lock);
  }
  private save(){
    if(this.hud&&!this.hud.isDestroyed()){
      const {x,y}=this.hud.getBounds();this.book.position={x,y};
    }
    writeFileSync(this.path+'.tmp',JSON.stringify(this.book));
    renameSync(this.path+'.tmp',this.path);
  }
  edit(on=true){
    this.editing=on;
    if(on)this.book.hud=true;
    this.hud?.setIgnoreMouseEvents(!on);
    this.save();this.tick();
  }
  private tick(){
    const live=this.book.hud&&(this.editing||this.front()===true)?this.tracker.incomeLive():null;
    if(!this.editing&&!live){if(this.hud&&overlayGate.isOpen(this.hud))overlayGate.hide(this.hud);return}
    if(!this.hud){
      const pos=this.book.position;
      const a=screen.getDisplayNearestPoint(pos??screen.getCursorScreenPoint()).workArea;
      const x=Math.max(a.x,Math.min(a.x+a.width-width,pos?.x??(a.x+(this.book.right?a.width-width-18:18))));
      const y=Math.max(a.y,Math.min(a.y+a.height-height,pos?.y??(a.y+Math.floor(a.height*.19))));
      const win=this.hud=new BrowserWindow({x,y,width,height,show:false,frame:false,transparent:true,hasShadow:false,skipTaskbar:true,alwaysOnTop:true,focusable:false,resizable:false,movable:true,webPreferences:{preload:join(__dirname,'../preload/income.js'),sandbox:true,contextIsolation:true,nodeIntegration:false}});
      win.setIgnoreMouseEvents(!this.editing);win.setAlwaysOnTop(true,'screen-saver');overlayGate.track(win);
      win.on('closed',()=>{this.hud=undefined});
      win.on('moved',()=>{if(this.editing)this.save()});
      win.webContents.once('did-finish-load',()=>this.tick());
      void win.loadFile(join(__dirname,'../renderer/loot-hud/index.html'));return;
    }
    if(this.hud.webContents.isLoading())return;
    const frame=live?lootFrame(live,this.tracker.incomeRuns(),this.book,Date.now()):this.preview;
    this.hud.webContents.send('income:frame',{...frame,editing:this.editing});
    if(!overlayGate.isOpen(this.hud))overlayGate.show(this.hud);
  }
}
