const el=s=>document.querySelector(s), random=n=>Math.floor(Math.random()*n);
let mode='mix',round=0,plus,a,b,result,done,prior='';
function fruit(n){return n===1?'1 mela':n+' mele'}
function shuffle(items){for(let i=items.length-1;i>0;i--){const j=random(i+1);[items[i],items[j]]=[items[j],items[i]]}return items}
function problem(){
  done=false;plus=mode==='add'||(mode==='mix'&&round%2===0);
  do {a=1+random(plus?7:9);b=1+random(plus?10-a:a)}while(prior===[plus,a,b].join());
  prior=[plus,a,b].join();result=plus?a+b:a-b;
  el('.round').textContent='Cestino '+(round+1)+' di 5';
  el('#story').textContent=plus?'Hai '+fruit(a)+'. Aggiungi '+fruit(b)+'. Quante mele hai ora?':'Hai '+fruit(a)+'. Raccogli '+fruit(b)+'. Quante ne restano?';
  const scene=el('.scene');scene.replaceChildren();scene.setAttribute('aria-label',plus?fruit(a)+' più '+fruit(b):fruit(a)+' di cui '+b+' da togliere');
  for(let i=0;i<(plus?result:a);i++){const f=document.createElement('span');f.className='fruit '+(plus&&i>=a?'extra':!plus&&i>=result?'gone':'');f.innerHTML='<img src="mela.svg" alt="">';scene.append(f)}
  el('.equation').textContent=a+(plus?' + ':' − ')+b+' = ?';
  const opts=new Set([result]);while(opts.size<3){const v=result+random(7)-3;if(v>=0&&v<=10)opts.add(v)}
  const answers=el('.answers');answers.replaceChildren();for(const n of shuffle([...opts])){const btn=document.createElement('button');btn.textContent=n;btn.onclick=()=>guess(n,btn);answers.append(btn)}
  el('.status').textContent='Scegli il risultato.';el('.next').hidden=true
}
function guess(n,btn){if(done)return;if(n!==result){btn.disabled=true;el('.status').textContent=plus?'Riprova. Conta tutte le mele insieme.':'Riprova. Conta solo le mele senza il segno.';return}
  done=true;btn.className='correct';for(const choice of el('.answers').children)choice.disabled=true;
  el('.equation').textContent=a+(plus?' + ':' − ')+b+' = '+result;
  el('.status').textContent=round===4?'Hai completato tutti e cinque i cestini!':'Esatto! '+(result===0?'Il cestino è vuoto.':'Nel cestino '+(result===1?'c’è ':'ci sono ')+fruit(result)+'.');
  el('.next').textContent=round===4?'Gioca ancora':'Prossimo cestino';el('.next').hidden=false;el('.next').focus()
}
el('.next').onclick=()=>{round=(round+1)%5;problem();el('.answers button').focus()};
for(const btn of document.querySelectorAll('[data-mode]'))btn.onclick=()=>{mode=btn.dataset.mode;round=0;for(const item of document.querySelectorAll('[data-mode]'))item.setAttribute('aria-pressed',String(item===btn));problem()};
problem();
