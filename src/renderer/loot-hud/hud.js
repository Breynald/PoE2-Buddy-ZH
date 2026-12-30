const $=s=>document.querySelector(s);
const money=n=>n==null?'未定價':n>0&&n<.001?'<0.001 D':n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:3})+' D';
$('#lock').onclick=()=>window.buddy.lock();
$('#dock').onclick=()=>window.buddy.dock();
let previous='',start=0;
window.buddy.frame(d=>{
  const key=JSON.stringify([d.name,d.items]);
  if(key!==previous){start=Date.now();previous=key}
  const n=d.items.length,i=n?Math.floor((Date.now()-start)/3500)%n:0,item=d.items[i];
  $('main').classList.toggle('edit',d.editing);
  $('#zone').textContent=d.editing?'拖曳兩側調整位置':d.name;
  $('#page').textContent=!d.editing&&n>1?(i+1)+' / '+n:'';
  $('#item').textContent=item?item.name+(item.count>1?' × '+item.count:''):'尚無符合條件的掉落';
  $('#price').textContent=item?money(item.value):'';
  $('#gross').textContent=money(d.gross);
  $('#total').textContent=money(d.total);
  for(const b of document.querySelectorAll('b'))b.style.fontSize=b.textContent.length>10?'12px':b.textContent.length>8?'15px':'';
});

