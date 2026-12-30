(()=>{
 const {L,read,save,esc,modal,intercept,button}=UpgradeKit;
 const prices={'BTC / USD':67842.12,'ETH / USD':3482.66,'AAPL / USD':228.47,'XAU / USD':2642.8};
 const names=['Bitcoin','Ethereum','Apple Inc.','Gold'],symbols=['BTC','ETH','AAPL','XAU'],keys=Object.keys(prices),money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
 function state(){return read('cyber-demo-ledger',{cash:21480,units:{'BTC / USD':.523,'ETH / USD':5.24,'AAPL / USD':55,'XAU / USD':0},orders:[]})}
 function totals(s){const values=keys.map(k=>prices[k]*s.units[k]);return {values,invested:values.reduce((a,b)=>a+b,0),total:s.cash+values.reduce((a,b)=>a+b,0)}}
 let period='1D';
 function chart(s,t){
  const history=read('cyber-value-history',[]),days={'1D':1,'1W':7,'1M':30,'3M':90,'1Y':365,ALL:Infinity}[period],now=Date.now(),points=history.filter(x=>now-x.time<=days*86400000);
  if(!points.length)points.push({time:now,value:t.total});
  document.querySelector('#chart-value').textContent=money(t.total);
  const meta=document.querySelector('.chart-meta span');meta.textContent=L('Demo balance history','История учебного баланса');meta.className='upgrade-muted';
  const vals=points.map(x=>x.value),min=Math.min(...vals),max=Math.max(...vals),range=Math.max(max-min,t.total*.01,1);
  const xy=vals.map((v,i)=>[vals.length===1?720:i*720/(vals.length-1),200-(v-min)/range*160]);
  const line=xy.length===1?'M0 '+xy[0][1]+' L720 '+xy[0][1]:'M'+xy.map(p=>p.join(' ')).join(' L');
  document.querySelector('.chart-line').setAttribute('d',line);document.querySelector('.chart-area').setAttribute('d',line+' L720 245 L0 245 Z');
  const dot=document.querySelector('.chart-point');dot.setAttribute('cy',xy.at(-1)[1]);
  document.querySelector('.chart-y').innerHTML=[200,140,80,40].reverse().map(y=>'<span style="position:absolute;top:'+y/245*100+'%;transform:translateY(-50%)">$'+((min+range*(200-y)/160)/1000).toFixed(1)+'k</span>').join('');
  const panel=document.querySelector('.performance-panel');
  let slider=panel.querySelector('input[type=range]');if(!slider){slider=document.createElement('input');slider.type='range';slider.setAttribute('aria-label',L('Balance history','История баланса'));panel.append(slider)}
  slider.min=0;slider.max=points.length-1;slider.value=slider.max;slider.disabled=points.length<2;
  const show=i=>{const p=points[i];dot.setAttribute('cx',xy[i][0]);dot.setAttribute('cy',xy[i][1]);document.querySelector('#chart-value').textContent=money(p.value);meta.textContent=new Date(p.time).toLocaleString(document.documentElement.lang);slider.value=i;slider.setAttribute('aria-valuetext',meta.textContent+' '+money(p.value))};
  slider.oninput=()=>show(Number(slider.value));show(points.length-1);
  const graph=panel.querySelector('svg.line-chart');graph.onpointermove=e=>{const r=graph.getBoundingClientRect();show(Math.min(points.length-1,Math.max(0,Math.round((e.clientX-r.left)/r.width*(points.length-1)))))};
  graph.onpointerleave=()=>show(Number(slider.max));
  document.querySelector('.chart-x').innerHTML='<span>'+L('Balance history','История баланса')+'</span><span>'+points.length+' · '+period+'</span>';
  }
 function sync(record=false){
  const s=state(),t=totals(s),cards=[...document.querySelectorAll('.metric-card')];
  if(record){const h=read('cyber-value-history',[]);h.push({time:Date.now(),value:t.total});save('cyber-value-history',h.slice(-500))}
  else if(!read('cyber-value-history',[]).length)save('cyber-value-history',[{time:Date.now(),value:t.total}]);
  const labels=[L('Total balance','Общий баланс'),L('Available cash','Доступные средства'),L('Invested value','Стоимость активов'),L('Open positions','Открытые позиции')],vals=[money(t.total),money(s.cash),money(t.invested),String(t.values.filter(Boolean).length)];
  cards.forEach((c,i)=>{c.querySelector('.label').textContent=labels[i];const v=c.querySelector('.balance-value,.metric-value');v.textContent=vals[i];c.querySelectorAll('.pill,.trend-icon,.mini-bars,.roi-ring,.sparkline').forEach(x=>x.hidden=true);if(i>0){const f=c.querySelector('.metric-footer');if(f)f.innerHTML='<span class="muted">'+L('Current demo account','Текущий учебный счёт')+'</span>'}});
  document.querySelector('#available-balance').textContent=money(s.cash);
  const alloc=[t.values[0]+t.values[1],t.values[2],s.cash,t.values[3]],pct=alloc.map(v=>t.total?v/t.total*100:0);
  let cumulative=0;const colors=['#a8ed46','#6a94ff','#e5ad53','#9676ee'];
  const stops=pct.map((v,i)=>{const start=cumulative;cumulative+=v;return colors[i]+' '+start+'% '+cumulative+'%'});document.querySelector('.donut').style.background='conic-gradient('+stops.join(',')+')';
  document.querySelector('.donut strong').textContent=keys.filter(k=>s.units[k]>0).length;
  [...document.querySelectorAll('.allocation-list > div')].forEach((r,i)=>{r.querySelector('strong').textContent=pct[i].toFixed(1)+'%';r.querySelector('.legend-dot').style.background=colors[i]});
  const table=document.querySelector('#dashboard-view .asset-table');table.querySelectorAll('.asset-row').forEach(r=>r.remove());
  keys.forEach((k,i)=>{if(!s.units[k])return;const r=document.createElement('div');r.className='asset-row';r.innerHTML='<div class="asset-name"><span class="coin">'+symbols[i][0]+'</span><span><strong>'+names[i]+'</strong><small>'+symbols[i]+'</small></span></div><strong>'+money(prices[k])+'</strong><span>—</span><strong>'+money(t.values[i])+'</strong>';table.append(r)});
  const activity=document.querySelector('.activity-list');activity.innerHTML=s.orders.length?s.orders.slice(0,4).map(o=>'<div class="activity-row"><span class="activity-icon deposit">↗</span><span><strong>'+esc(L(o.side,({Buy:'Покупка',Sell:'Продажа',Deposit:'Пополнение'})[o.side]))+' · '+esc(o.asset)+'</strong><small>'+esc(o.date.slice(0,10))+'</small></span><strong>'+money(o.total)+'</strong></div>').join(''):'<p class="upgrade-muted">'+L('No demo transactions yet.','Учебных операций пока нет.')+'</p>';
  const high=document.querySelector('#portfolio-view .portfolio-highlight > div:first-child .positive-text');if(high)high.textContent=L('Demo account value','Стоимость учебного счёта');
    chart(s,t);
 }
 intercept('.brand,.mobile-brand',()=>showView('dashboard'));
 intercept('.period',b=>{period=b.dataset.period;document.querySelectorAll('.period').forEach(p=>p.classList.toggle('active',p===b));const s=state();chart(s,totals(s))});
 intercept('.top-actions [data-search-trigger]',()=>{const d=modal(L('Search workspace','Поиск в пространстве'),'<input class="upgrade-input" type="search" placeholder="'+L('Search pages or assets','Поиск страниц и активов')+'"><div class="upgrade-list"></div>');const input=d.querySelector('input'),box=d.querySelector('.upgrade-list');function render(){box.replaceChildren();const entries=[...Object.keys(titles).map(k=>({label:document.querySelector('.nav-item[data-view='+k+']').innerText.trim(),view:k})),...keys.map((k,i)=>({label:names[i]+' '+symbols[i],view:'markets',asset:k}))];entries.filter(x=>x.label.toLowerCase().includes(input.value.toLowerCase())).forEach(x=>box.append(button(x.label,()=>{d.close();showView(x.view);if(x.asset){document.querySelector('#trade-asset').value=x.asset;document.querySelector('.trade-drawer').scrollIntoView({block:'center'})}})))}input.oninput=render;render();input.focus()});
 intercept('.notification',()=>{const s=state();modal(L('Notifications','Уведомления'),s.orders.length?s.orders.slice(0,5).map(o=>'<p>'+esc(L(o.side,({Buy:'Покупка',Sell:'Продажа',Deposit:'Пополнение'})[o.side])+' · '+o.asset)+' · '+money(o.total)+'</p>').join(''):'<p>'+L('No recent activity.','Недавних операций нет.')+'</p>')});
 intercept('.help-button',()=>modal(L('Help center','Справка'),'<p>'+L('Use Markets to place paper orders. Add funds to receive $5,000 of simulated cash. Transactions can be exported as CSV.','В разделе «Рынки» доступны учебные заявки. Пополнение добавляет 5 000 учебных долларов. Операции можно экспортировать в CSV.')+'</p>'));
 intercept('.profile-button',()=>{const d=modal(L('Demo account','Учебный счёт'),'<p>Alex Morgan</p>');d.append(button(L('Open security settings','Открыть настройки безопасности'),()=>{d.close();showView('security')}))});
 window.addEventListener('ledger-change',()=>sync(true));
 intercept('.more-button',()=>{const s=state(),t=totals(s);modal(L('Portfolio breakdown','Структура портфеля'),'<div class="upgrade-list">'+[...symbols,'USD'].map((sym,i)=>{const v=i===4?s.cash:t.values[i];return '<div class="upgrade-row"><b>'+sym+'</b><span>'+money(v)+'</span><strong>'+(v/t.total*100).toFixed(2)+'%</strong></div>'}).join('')+'</div><p>'+L('Total deposits','Сумма пополнений')+' · '+money(s.orders.filter(o=>o.side==='Deposit').reduce((a,o)=>a+o.total,0))+'</p>')});
 sync();
})();
if(new URLSearchParams(location.search).get('try')==='cyber')requestAnimationFrame(()=>{showView('markets')});

(()=>{const ring=document.querySelector('.security-score-ring');function refresh(){const items=[...document.querySelectorAll('.setting-row .toggle')],active=items.filter(b=>b.getAttribute('aria-pressed')==='true').length;ring.querySelector('strong').textContent=active;ring.querySelector('span').textContent='/'+items.length;ring.style.background='conic-gradient(#94c944 '+100*active/items.length+'%,#73847533 0)'}refresh();document.addEventListener('click',e=>{if(e.target.closest('.toggle'))setTimeout(refresh)},true)})();
