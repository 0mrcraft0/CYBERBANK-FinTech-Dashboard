
(()=>{
 const {L,read,save,esc,download,modal,on}=DemoKit;
 const prices={'BTC / USD':67842.12,'ETH / USD':3482.66,'AAPL / USD':228.47,'XAU / USD':2642.80};
 const key='cyber-demo-ledger';let state=read(key,{cash:21480,units:{'BTC / USD':.523,'ETH / USD':5.24,'AAPL / USD':55,'XAU / USD':0},orders:[]});
 const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
 const select=document.querySelector('#trade-asset');select.add(new Option('XAU / USD','XAU / USD'));
 const status=document.createElement('p');status.className='demo-note';status.setAttribute('role','status');document.querySelector('.trade-drawer').after(status);
 function commit(){save(key,state);document.querySelector('#available-balance').textContent=money(state.cash);
  const total=state.cash+Object.keys(prices).reduce((v,k)=>v+prices[k]*state.units[k],0);
  const bal=document.querySelector('.balance-value');if(bal)bal.textContent=money(total);
  const high=document.querySelector('.portfolio-highlight .big-number');if(high)high.textContent=money(total);
  document.querySelectorAll('.portfolio-stat strong')[1].textContent=money(state.cash);
  const invested=Object.keys(prices).reduce((v,k)=>v+prices[k]*state.units[k],0);
  const stats=[...document.querySelectorAll('.portfolio-stat')];if(stats[0])stats[0].querySelector('strong').textContent=money(invested);if(stats[2])stats[2].querySelector('strong').textContent=Object.values(state.units).filter(v=>v>0).length;
  const names=['Bitcoin','Ethereum','Apple Inc.','Gold'],symbols=['BTC','ETH','AAPL','XAU'];
  const table=document.querySelector('#portfolio-view .asset-table');if(table){
   table.querySelectorAll('.asset-row').forEach(r=>r.remove());
   Object.keys(prices).forEach((k,i)=>{if(!state.units[k])return;const r=document.createElement('div');r.className='asset-row';r.innerHTML='<div class="asset-name"><span class="coin">'+symbols[i].slice(0,1)+'</span><span><strong>'+names[i]+'</strong><small>'+symbols[i]+'</small></span></div><strong>'+Number(state.units[k].toFixed(8)).toLocaleString(document.documentElement.lang,{maximumFractionDigits:8})+' '+symbols[i]+'</strong><span>'+money(prices[k])+'</span><strong>'+money(state.units[k]*prices[k])+'</strong>';table.append(r)});
  }
  const list=document.querySelector('#transactions-view .table-panel');if(list){list.querySelectorAll(':scope > .transaction-item').forEach(r=>r.remove());let block=list.querySelector('.demo-ledger');if(!block){block=document.createElement('div');block.className='demo-ledger';list.append(block)}block.innerHTML=state.orders.map(o=>'<div class="transaction-item" data-side="'+esc(o.side)+'" data-asset="'+esc(o.asset)+'"><b>'+esc(o.side)+'</b><span>'+esc(o.asset)+(o.asset==='USD'?'':'<small>'+esc(o.qty)+'</small>')+'</span><time>'+esc(o.date.slice(0,10))+'</time><span>'+L('Completed','Выполнено')+'</span><strong>'+(o.side==='Buy'?'−':'+')+money(o.total)+'</strong></div>').join('');filterLedger()}
  window.dispatchEvent(new CustomEvent('ledger-change'));
 }
 on('#place-order',(e)=>{e.preventDefault();e.stopImmediatePropagation();const asset=select.value,qty=Number(document.querySelector('#trade-amount').value),buy=document.querySelectorAll('.order-side')[0].classList.contains('active'),total=qty*prices[asset];
  if(!Number.isFinite(qty)||qty<=0||Math.abs(qty-Number(qty.toFixed(8)))>1e-12||total<.005||!Number.isFinite(total)||(buy?total>state.cash:qty>state.units[asset])){status.textContent=L('Invalid quantity or insufficient balance.','Некорректное количество или недостаточно средств.');return}
  state.cash+=buy?-total:total;state.units[asset]=Number((state.units[asset]+(buy?qty:-qty)).toFixed(8));state.orders.unshift({side:buy?'Buy':'Sell',asset,qty,total,date:new Date().toISOString()});commit();status.textContent=L('Paper order recorded: ','Учебная заявка записана: ')+money(total);
 });
 on('#deposit-button',e=>{e.preventDefault();e.stopImmediatePropagation();state.cash+=5000;state.orders.unshift({side:'Deposit',asset:'USD',qty:5000,total:5000,date:new Date().toISOString()});commit();status.textContent=L('Demo funds added.','Учебные средства добавлены.')});
 const lines=[...document.querySelectorAll('.market-line')];const tabs=[...document.querySelectorAll('.market-tab')];const categories=['All markets','Crypto','Stocks','Forex','Commodities','Indices'];
 const empty=document.createElement('p');empty.className='demo-note';empty.hidden=true;empty.textContent=L('No assets in this demo category.','В этой категории нет учебных активов.');document.querySelector('.market-list').append(empty);
 tabs.forEach((b,i)=>b.addEventListener('click',e=>{e.stopImmediatePropagation();tabs.forEach(t=>t.classList.toggle('active',t===b));let n=0;lines.forEach((line,j)=>{const ok=i===0||['Crypto','Crypto','Stocks','Commodities'][j]===categories[i];line.hidden=!ok;if(ok)n++});empty.hidden=n>0},true));
 on('#export-button',e=>{e.preventDefault();e.stopImmediatePropagation();const rows=[['date','side','asset','quantity','USD'],...state.orders.map(o=>[o.date,o.side,o.asset,o.qty,o.total.toFixed(2)])];download('cyberbank-demo.csv',rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n'),'text/csv')});
 const toggles=[...document.querySelectorAll('.toggle')],prefs=read('cyber-demo-controls',toggles.map(()=>true));
 toggles.forEach((b,i)=>{b.classList.toggle('on',prefs[i]);b.setAttribute('aria-pressed',String(prefs[i]));b.addEventListener('click',e=>{e.stopImmediatePropagation();prefs[i]=!prefs[i];b.classList.toggle('on',prefs[i]);b.setAttribute('aria-pressed',String(prefs[i]));save('cyber-demo-controls',prefs)},true)});
 on('.settings-panel .text-button',(e,b)=>{e.preventDefault();const sessions=b===document.querySelectorAll('.settings-panel .text-button')[1];modal(sessions?L('Demo sessions','Учебные сеансы'):L('Password settings','Настройки пароля'),'<p>'+ (sessions?L('Two simulated devices: desktop and mobile.','Два учебных устройства — компьютер и телефон.'):L('This demo does not store or change real passwords.','Демо не хранит и не меняет реальные пароли.'))+'</p>')});

 const filters=document.querySelector('#transactions-view .filters');if(filters){
  filters.innerHTML='<label>'+L('Activity','Операция')+' <select id="ledger-side"><option value="">'+L('All','Все')+'</option><option value="Buy">Buy</option><option value="Sell">Sell</option><option value="Deposit">Deposit</option></select></label> <label>'+L('Asset','Актив')+' <select id="ledger-asset"><option value="">'+L('All','Все')+'</option>'+Object.keys(prices).concat('USD').map(k=>'<option>'+k+'</option>').join('')+'</select></label>';
  filters.querySelectorAll('select').forEach(x=>x.onchange=filterLedger);
  const clear=document.createElement('button');clear.className='outline-button';clear.textContent=L('Reset filters','Сбросить фильтры');clear.onclick=()=>{filters.querySelectorAll('select').forEach(x=>x.selectedIndex=0);filterLedger()};filters.append(clear);
 }
 function filterLedger(){
  const side=document.querySelector('#ledger-side').value,asset=document.querySelector('#ledger-asset').value;
  const box=document.querySelector('.demo-ledger');let visible=0;
  box.querySelectorAll('.transaction-item').forEach(row=>{row.hidden=!!((side&&row.dataset.side!==side)||(asset&&row.dataset.asset!==asset));if(!row.hidden)visible++});
  box.querySelector('.no-results')?.remove();if(!visible){const p=document.createElement('p');p.className='no-results';p.textContent=state.orders.length?L('No matches. Try resetting filters.','Совпадений нет. Сбросьте фильтры.'):L('No demo transactions yet.','Учебных операций пока нет.');box.append(p)}
 }

 commit();
})();
