// Local, reproducible Windows release. Never publishes.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {rcedit} from 'rcedit';
import {createHash} from 'node:crypto';
const meta=JSON.parse(fs.readFileSync('package.json','utf8'));
const version=meta.version;
const dir=path.resolve('release','classic-'+version);
fs.mkdirSync(dir,{recursive:true});
const stage=fs.mkdtempSync(path.join(dir,'stage-'));
const dist=process.env.RUNTIME_DIR||path.resolve('node_modules/electron/dist');
if(fs.readFileSync(path.join(dist,'version'),'utf8').trim()!=='45.7.0')throw Error('Use Electron 45.7.0 win32-x64');
const copy=(a,b)=>fs.cpSync(a,b,{recursive:true,filter:f=>!f.endsWith('.map')&&!f.endsWith('default_app.asar')&&!f.endsWith('check.cjs')});
copy(dist,stage);
const exe=path.join(stage,'PoE2-Buddy-ZH.exe');
fs.renameSync(path.join(stage,'electron.exe'),exe);
await rcedit(exe,{icon:path.resolve('assets/icon.ico'),'file-version':version,'product-version':version,'version-string':{ProductName:'PoE2 Buddy 繁中版',CompanyName:'PoE2 Buddy Community',FileDescription:'PoE2 Buddy 繁中版',OriginalFilename:'PoE2-Buddy-ZH.exe'}});
const app=path.join(stage,'resources/app');
for(const f of ['assets','dist'])copy(f,path.join(app,f));
const {name,main,license,author,dependencies}=meta;
fs.writeFileSync(path.join(app,'package.json'),JSON.stringify({name,version,main,license,author,dependencies,productName:meta.build.productName},null,2));
const npm=process.env.npm_execpath;
if(!npm)throw Error('Please run via npm run local:win');
const modules=execFileSync(process.execPath,[npm,'ls','--omit=dev','--parseable','--all'],{encoding:'utf8'}).trim().split(/\r?\n/);
for(const src of modules){
  const rel=path.relative(process.cwd(),src);
  if(rel.startsWith('node_modules'+path.sep))copy(src,path.join(app,rel));
}
for(const f of ['README-ZH.md','LICENSE-Buddy.txt'])copy(f,path.join(stage,f));
const files=fs.readdirSync(stage,{recursive:true});
const dirs=files.filter(f=>fs.statSync(path.join(stage,f)).isDirectory()).sort((a,b)=>b.length-a.length);
const commands=files.filter(f=>!dirs.includes(f)).map(f=>'Delete "$INSTDIR\\'+f.replaceAll('$','$$$$')+'"');
for(const d of dirs)commands.push('RMDir "$INSTDIR\\'+d.replaceAll('$','$$$$')+'"');
fs.writeFileSync(path.join(dir,'remove-files.nsh'),'\uFEFF'+commands.join('\r\n'));
const installer='PoE2-Buddy-ZH-'+version+'-Setup.exe';
const nsis=process.env.NSISDIR;
if(!nsis)throw Error('Set NSISDIR to NSIS 3.12 (windows directory)');
execFileSync(path.join(nsis,'Bin','makensis.exe'),['/V2','/INPUTCHARSET','UTF8','/DSTAGE='+stage,'/DOUT='+dir,'/DVER='+version,'/DSETUP='+installer,path.resolve('scripts/local.nsi')],{stdio:'inherit'});
const bytes=fs.readFileSync(path.join(dir,installer));
const sha512=createHash('sha512').update(bytes).digest('base64');
fs.writeFileSync(path.join(dir,'latest.yml'),['version: '+version,'files:','  - url: '+installer,'    sha512: '+sha512,'    size: '+bytes.length,'path: '+installer,'sha512: '+sha512,'releaseDate: '+JSON.stringify(new Date().toISOString()),''].join('\n'));
fs.writeFileSync(path.join(dir,'stage.txt'),stage);
console.log('Local release:',dir);


