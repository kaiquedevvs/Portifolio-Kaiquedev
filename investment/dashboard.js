(()=>{const $=s=>document.querySelector(s), LS=sessionStorage, SS=sessionStorage;
const dash=$('#dashboard');if(!dash||typeof db==='undefined')return;
const box=document.createElement('div');box.id='home';
box.innerHTML='<div class="hm-hi" id="hmHi"></div><div class="hm-top" id="hmTop"><button class="on" data-g="dashboard">Resumo</button><button data-g="transactions">Gastos</button><button data-g="goals">Metas</button><button data-g="investments">Investimentos</button><button class="eye" id="hmEye" aria-label="Ocultar valores">◉</button></div><div class="hm-row" id="hmRow"></div><div class="hm-qa"><button onclick="openModal(\'expense\')"><i>－</i>Despesa</button><button onclick="openModal(\'income\')"><i>＋</i>Receita</button><button onclick="go(\'goals\')"><i>◎</i>Metas</button></div><div class="hm-tip" id="hmTip"></div>';
dash.prepend(box);
box.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>go(b.dataset.g));
$('#hmEye').onclick=()=>{const p=$('#pv');p&&p.click()};
const mm=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
function spark(){const n=new Date(),cur=mm(n),pv=mm(new Date(n.getFullYear(),n.getMonth()-1,1)),days=31,A=Array(days).fill(0),B=Array(days).fill(0);
 db.transactions.forEach(x=>{if(x.type!=='expense'||x.status==='pending'||!x.date)return;const k=x.date.slice(0,7),d=+x.date.slice(8,10)-1;if(k===cur)A[d]+=x.amount;else if(k===pv)B[d]+=x.amount});
 let a=0,b=0;const ca=A.map(v=>a+=v),cb=B.map(v=>b+=v),mx=Math.max(1,a,b),today=n.getDate(),
 P=(arr,len)=>arr.slice(0,len).map((v,i)=>(i/(days-1)*200).toFixed(1)+','+(54-v/mx*50).toFixed(1)).join(' ');
 return{a:ca[today-1]||0,b:cb[today-1]||0,pa:P(ca,today),pb:P(cb,days)}}
function render(){const nm=(db.name||(window.CU&&CU.name)||'').split(' ')[0],hr=new Date().getHours();
 $('#hmHi').textContent=(hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite')+(nm?', '+nm:'');
 const T=totals(),s=spark(),pc=s.b?Math.round((s.a/s.b-1)*100):null,pend=db.transactions.filter(x=>x.type==='expense'&&x.status==='pending').reduce((t,x)=>t+x.amount,0),
 mo=new Date().toLocaleDateString('pt-BR',{month:'long'}),nacc=db.transactions.length;
 $('#hmRow').innerHTML=`<button class="hm-w" onclick="go('transactions')"><div><small>Saldo disponível</small><b>${brl(T.balance)}</b></div><small>${nacc} lançamento${nacc===1?'':'s'} · Receitas menos despesas</small></button>
 <button class="hm-w" onclick="go('reports')"><div><small>Gastos em ${mo}</small><b>${brl(s.a)}</b>${pc==null?'':`<span class="${pc>0?'up':'dn'}">${pc>0?'↑':'↓'} ${Math.abs(pc)}% vs mês passado</span>`}</div><svg viewBox="0 0 200 58" preserveAspectRatio="none"><polyline points="${s.pb}" fill="none" stroke="#666" stroke-width="1.5" stroke-dasharray="4 4"/><polyline points="${s.pa}" fill="none" stroke="#30d848" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
 <button class="hm-w" onclick="go('transactions')"><div><small>Contas a pagar</small><b>${brl(pend)}</b></div><small>${pend?'Despesas pendentes ou agendadas':'Tudo em dia'}</small></button>
 <button class="hm-w add" onclick="openModal('expense')" aria-label="Novo lançamento">＋</button>`;
 const inc=totals(db.transactions.filter(x=>x.date&&x.date.slice(0,7)===mm(new Date()))).income,sv=T.balance>0?T.balance:0,rend=sv*0.01;
 $('#hmTip').innerHTML=sv>0?`<b>Seu dinheiro parado pode render</b><span>Se os ${brl(sv)} do saldo rendessem 1% ao mês (taxa de exemplo, não é promessa), seriam cerca de ${brl(rend)} por mês. Veja opções em Investimentos.</span>`:`<b>Comece registrando o que entra e sai</b><span>${inc?'Você já lançou receitas neste mês. Agora registre as despesas ou importe o extrato.':'Importe o extrato do banco para ver tudo organizado em segundos.'}</span>`}
const _r=window.renderAll;window.renderAll=()=>{_r();try{render()}catch(e){console.error(e)}};try{render()}catch(e){}


})();
