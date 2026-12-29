const money=n=>n==null?'未定價':n>0&&n<.001?'<0.001 D':n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:3})+' D';
const $=s=>document.querySelector(s);
$('button').onclick=()=>window.buddy.lock();
let page=0,previous='';
window.buddy.frame(d=>{
  const key=JSON.stringify(d.items);
  if(key!==previous){page=0;previous=key}
  const pages=Math.max(1,Math.ceil(d.items.length/5)),i=Math.floor(page++/6)%pages;
  $('main').classList.toggle('edit',d.editing);
  $('button').hidden=!d.editing;
  $('header span').textContent=d.name;
  $('small').textContent=d.editing?'拖動後鎖定':(d.unknown?'未定價 ×'+d.unknown+'  ':'')+(pages>1?(i+1)+'/'+pages:'');
  $('section b').textContent=money(d.gross);
  $('section+section b').textContent=money(d.total);
  for(const b of document.querySelectorAll('b'))b.style.fontSize=b.textContent.length>10?'14px':b.textContent.length>8?'17px':'20px';
  const list=$('article');list.replaceChildren();
  for(const item of d.items.slice(i*5,i*5+5)){
    const row=document.createElement('div'),n=document.createElement('span'),p=document.createElement('strong');
    n.textContent=item.name+(item.count>1?' × '+item.count:'');p.textContent=money(item.value);
    row.append(n,p);list.append(row);
  }
  if(!d.items.length)list.textContent='等待符合條件的掉落…';
});
