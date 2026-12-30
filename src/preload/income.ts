import {contextBridge,ipcRenderer} from 'electron';
contextBridge.exposeInMainWorld('buddy',{
  frame:(callback:(data:unknown)=>void)=>ipcRenderer.on('income:frame',(_,data)=>callback(data)),
  dock:()=>ipcRenderer.send('loot:dock'),
  lock:()=>ipcRenderer.send('loot:lock')
});
