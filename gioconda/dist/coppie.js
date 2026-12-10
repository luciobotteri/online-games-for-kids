const themes=[
 ['Animali domestici','🐶','🐶 Cane|🐱 Gatto|🐰 Coniglio|🐹 Criceto|🐢 Tartaruga|🐠 Pesciolino|🦜 Pappagallo|🐴 Cavallo|🐮 Mucca|🐷 Maialino|🐑 Pecora|🐐 Capretta|🐥 Pulcino|🐓 Gallo|🦆 Anatra|🦃 Tacchino|🫏 Asinello|🦙 Lama|🐩 Barboncino|🐈‍⬛ Gatto nero'],
 ['Animali selvatici','🦊','🦊 Volpe|🐻 Orso|🐼 Panda|🐨 Koala|🐯 Tigre|🦁 Leone|🦒 Giraffa|🐘 Elefante|🦓 Zebra|🦔 Riccio|🐿️ Scoiattolo|🦉 Gufo|🦘 Canguro|🦥 Bradipo|🦦 Lontra|🦝 Procione|🦌 Cervo|🐒 Scimmia|🦛 Ippopotamo|🦇 Pipistrello'],
 ['Veicoli a motore','🚗','🚗 Auto|🏎️ Auto da corsa|🚕 Taxi|🚓 Volante|🚑 Ambulanza|🚒 Camion dei pompieri|🚜 Trattore|🛵 Motorino|🏍️ Moto|🚌 Autobus|🚚 Furgone|🚛 Tir|🚂 Locomotiva|🚄 Treno veloce|🚁 Elicottero|✈️ Aereo|🛥️ Motoscafo|🚢 Nave|🚠 Funivia|🚋 Tram'],
 ['Spazio','🚀','🚀 Razzo|🛰️ Satellite|🛸 Disco volante|🧑‍🚀 Astronauta|👽 Alieno|🤖 Robot|🌍 Terra|🪐 Pianeta con anelli|🌕 Luna piena|🌙 Luna crescente|⭐ Stella|🌟 Stella luminosa|☄️ Cometa|🌌 Via Lattea|🔭 Telescopio|☀️ Sole|🌠 Stella cadente|🌑 Luna nuova|🪨 Roccia lunare|🌞 Sole sorridente'],
 ['Dinosauri','🦕',null],
 ['Frutta','🍓','🍎 Mela rossa|🍐 Pera|🍊 Mandarino|🍋 Limone|🍌 Banana|🍉 Anguria|🍇 Uva|🍓 Fragola|🫐 Mirtilli|🍈 Melone|🍒 Ciliegie|🍑 Pesca|🥭 Mango|🍍 Ananas|🥥 Cocco|🥝 Kiwi|🍏 Mela verde|🥑 Avocado|🍅 Pomodoro|🫒 Oliva'],
 ['Il tempo','🌈','🌈 Arcobaleno|☀️ Sole|🌤️ Sole con nuvoletta|🌥️ Sole coperto|☁️ Nuvola|🌧️ Pioggia|⛈️ Temporale|🌩️ Nube con fulmine|🌨️ Nevicata|❄️ Fiocco di neve|🌪️ Tornado|🌫️ Nebbia|💨 Raffica|🌬️ Vento|💧 Goccia|☔ Ombrello sotto la pioggia|🌡️ Termometro|⚡ Fulmine|☃️ Pupazzo di neve|🌦️ Sole e pioggia'],
 ['Sotto il mare','🐙','🐙 Polpo|🦑 Calamaro|🐬 Delfino|🦈 Squalo|🐳 Balena|🦀 Granchio|🦞 Aragosta|🦐 Gamberetto|🪼 Medusa|🐡 Pesce palla|🐠 Pesce tropicale|🐟 Pesce azzurro|🦭 Foca|🐚 Conchiglia|🪸 Corallo|🦪 Ostrica|🐢 Tartaruga marina|🧽 Spugna|⚓ Ancora|🔱 Tridente']
];
const $=id=>document.getElementById(id);
const dinosaurs = [
  {name: "Tirannosauro", image: "dinosauri/01.png"},
  {name: "Triceratopo", image: "dinosauri/02.png"},
  {name: "Stegosauro", image: "dinosauri/03.png"},
  {name: "Brachiosauro", image: "dinosauri/04.png"},
  {name: "Anchilosauro", image: "dinosauri/05.png"},
  {name: "Spinosauro", image: "dinosauri/06.png"},
  {name: "Parasaurolofo", image: "dinosauri/07.png"},
  {name: "Velociraptor", image: "dinosauri/08.png"},
  {name: "Diplodoco", image: "dinosauri/09.png"},
  {name: "Carnotauro", image: "dinosauri/10.png"},
  {name: "Iguanodonte", image: "dinosauri/11.png"},
  {name: "Pachicefalosauro", image: "dinosauri/12.png"},
  {name: "Stiracosauro", image: "dinosauri/13.png"},
  {name: "Terizinosauro", image: "dinosauri/14.png"},
  {name: "Dilofosauro", image: "dinosauri/15.png"},
  {name: "Kentrosauro", image: "dinosauri/16.png"},
  {name: "Coritosauro", image: "dinosauri/17.png"},
  {name: "Amargasauro", image: "dinosauri/18.png"},
  {name: "Oviraptor", image: "dinosauri/19.png"},
  {name: "Archeotterige", image: "dinosauri/20.png"},
];
const artwork = {
 "0": [
  "figure/0-00.png",
  "figure/0-01.png",
  "figure/0-02.png",
  "figure/0-03.png",
  "figure/0-04.png",
  "figure/0-05.png",
  "figure/0-06.png",
  "figure/0-07.png",
  "figure/0-08.png",
  "figure/0-09.png",
  "figure/0-10.png",
  "figure/0-11.png",
  "figure/0-12.png",
  "figure/0-13.png",
  "figure/0-14.png",
  "figure/0-15.png",
  "figure/0-16.png",
  "figure/0-17.png",
  "figure/0-18.png",
  "figure/0-19.png"
 ],
 "1": [
  "figure/1-00.png",
  "figure/1-01.png",
  "figure/1-02.png",
  "figure/1-03.png",
  "figure/1-04.png",
  "figure/1-05.png",
  "figure/1-06.png",
  "figure/1-07.png",
  "figure/1-08.png",
  "figure/1-09.png",
  "figure/1-10.png",
  "figure/1-11.png",
  "figure/1-12.png",
  "figure/1-13.png",
  "figure/1-14.png",
  "figure/1-15.png",
  "figure/1-16.png",
  "figure/1-17.png",
  "figure/1-18.png",
  "figure/1-19.png"
 ],
 "2": [
  "figure/2-00.png",
  "figure/2-01.png",
  "figure/2-02.png",
  "figure/2-03.png",
  "figure/2-04.png",
  "figure/2-05.png",
  "figure/2-06.png",
  "figure/2-07.png",
  "figure/2-08.png",
  "figure/2-09.png",
  "figure/2-10.png",
  "figure/2-11.png",
  "figure/2-12.png",
  "figure/2-13.png",
  "figure/2-14.png",
  "figure/2-15.png",
  "figure/2-16.png",
  "figure/2-17.png",
  "figure/2-18.png",
  "figure/2-19.png"
 ],
 "3": [
  "figure/3-00.png",
  "figure/3-01.png",
  "figure/3-02.png",
  "figure/3-03.png",
  "figure/3-04.png",
  "figure/3-05.png",
  "figure/3-06.png",
  "figure/3-07.png",
  "figure/3-08.png",
  "figure/3-09.png",
  "figure/3-10.png",
  "figure/3-11.png",
  "figure/3-12.png",
  "figure/3-13.png",
  "figure/3-14.png",
  "figure/3-15.png",
  "figure/3-16.png",
  "figure/3-17.png",
  "figure/3-18.png",
  "figure/3-19.png"
 ],
 "5": [
  "figure/4-00.png",
  "figure/4-01.png",
  "figure/4-02.png",
  "figure/4-03.png",
  "figure/4-04.png",
  "figure/4-05.png",
  "figure/4-06.png",
  "figure/4-07.png",
  "figure/4-08.png",
  "figure/4-09.png",
  "figure/4-10.png",
  "figure/4-11.png",
  "figure/4-12.png",
  "figure/4-13.png",
  "figure/4-14.png",
  "figure/4-15.png",
  "figure/4-16.png",
  "figure/4-17.png",
  "figure/4-18.png",
  "figure/4-19.png"
 ],
 "6": [
  "figure/5-00.png",
  "figure/5-01.png",
  "figure/5-02.png",
  "figure/5-03.png",
  "figure/5-04.png",
  "figure/5-05.png",
  "figure/5-06.png",
  "figure/5-07.png",
  "figure/5-08.png",
  "figure/5-09.png",
  "figure/5-10.png",
  "figure/5-11.png",
  "figure/5-12.png",
  "figure/5-13.png",
  "figure/5-14.png",
  "figure/5-15.png",
  "figure/5-16.png",
  "figure/5-17.png",
  "figure/5-18.png",
  "figure/5-19.png"
 ],
 "7": [
  "figure/6-00.png",
  "figure/6-01.png",
  "figure/6-02.png",
  "figure/6-03.png",
  "figure/6-04.png",
  "figure/6-05.png",
  "figure/6-06.png",
  "figure/6-07.png",
  "figure/6-08.png",
  "figure/6-09.png",
  "figure/6-10.png",
  "figure/6-11.png",
  "figure/6-12.png",
  "figure/6-13.png",
  "figure/6-14.png",
  "figure/6-15.png",
  "figure/6-16.png",
  "figure/6-17.png",
  "figure/6-18.png",
  "figure/6-19.png"
 ],
 "backs": [
  "figure/7-00.png",
  "figure/7-01.png",
  "figure/7-02.png",
  "figure/7-03.png",
  "figure/7-04.png",
  "figure/7-05.png",
  "figure/7-06.png",
  "figure/7-07.png"
 ]
};
function cardsFor(index){
 const raw=themes[index][2];
 if(!raw)return dinosaurs;
 return raw.split('|').map((entry,i)=>{
   const split=entry.indexOf(' ');
   return {icon:entry.slice(0,split),name:entry.slice(split+1),image:artwork[index][i]};
 });
}
const decks=themes.map((_,index)=>cardsFor(index));
decks[2].push(
  {name:"Escavatore",image:"figure/8-00.png"},
  {name:"Apripista",image:"figure/8-01.png"},
  {name:"Betoniera",image:"figure/8-02.png"},
  {name:"Camion dei rifiuti",image:"figure/8-03.png"},
  {name:"Autogru",image:"figure/8-04.png"},
  {name:"Carrello elevatore",image:"figure/8-05.png"},
  {name:"Rullo compressore",image:"figure/8-06.png"},
  {name:"Spazzatrice stradale",image:"figure/8-07.png"},
  {name:"Camion ribaltabile",image:"figure/8-08.png"},
  {name:"Mietitrebbia",image:"figure/8-09.png"}
);
const emojiSwitch=$('use-emoji');
try{emojiSwitch.checked=localStorage.getItem('gioconda.useEmoji')==='true'}catch{}
function useEmoji(card){return emojiSwitch.checked && Boolean(card.icon)}
function shuffle(items){for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}return items}
let back=0,theme=0,total=10,first=null,timer=null,pairs=0;
function choices(container,labels,selected,change){const buttons=labels.map((label,i)=>{const b=document.createElement('button');b.innerHTML=label;b.setAttribute('aria-pressed',String(i===selected));b.onclick=()=>{change(i);buttons.forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)))};return b});container.append(...buttons)}
const backs=[
 ['Rally','🏎️','repeating-conic-gradient(#40475c 0 25%,#21283a 0 50%) 0 0 / 19px 19px'],
 ['Galassia','🚀','radial-gradient(circle at 20% 27%,#fff5b4 1px,transparent 2px) 0 0 / 16px 21px,linear-gradient(135deg,#193366,#733d8e)'],
 ['Drago','🐉','repeating-radial-gradient(ellipse at 50% 0%,#17634b 0 4px,#287658 5px 7px) 0 0 / 24px 18px'],
 ['Fulmine','⚡','repeating-linear-gradient(125deg,#174080 0 13px,#2162a6 14px 20px,#57a4c4 21px 23px)'],
 ['Arcobaleno','🌈','repeating-linear-gradient(135deg,#ed9db6 0 9px,#f8c284 9px 18px,#e6dc93 18px 27px,#9dd8c0 27px 36px,#aebde4 36px 45px)'],
 ['Oceano','🌊','repeating-radial-gradient(ellipse at 50% 0%,#24869c 0 5px,#63b7c7 6px 8px,#287f9e 9px 13px) 0 0 / 36px 22px'],
 ['Fioritura','🌻','radial-gradient(circle,#ffe3a2 2px,transparent 3px) 0 0 / 14px 14px,#c082a9'],
 ['Robot','🤖','repeating-linear-gradient(0deg,#52c6b83b 0 1px,transparent 1px 12px),repeating-linear-gradient(90deg,#52c6b83b 0 1px,transparent 1px 12px),#244552']
];
function applyBack(element,index){
 const [,mark,pattern]=backs[index];
 element.style.setProperty('--mark',JSON.stringify(emojiSwitch.checked?mark:''));
 element.style.setProperty('--back-art',emojiSwitch.checked?'none':'url("'+artwork.backs[index]+'")');
 element.style.setProperty('--pattern',pattern);
}
choices($('levels'),['Facile · 10 carte','Medio · 20 carte','Difficile · 40 carte'],0,i=>total=[10,20,40][i]);
choices($('backs'),backs.map(([label])=>'<span aria-hidden="true" class="sample"></span>'+label),0,i=>back=i);
function refreshArtwork(){
 Array.from($('backs').children).forEach((button,i)=>applyBack(button,i));
 $('themes').replaceChildren();
 themes.forEach(([label,icon],i)=>{
   const button=document.createElement('button');
   const cover=decks[i].find(card=>card.icon===icon)||decks[i][0];
   button.innerHTML=(useEmoji(cover)?'<b aria-hidden="true">'+icon+'</b>':'<img class="theme-dino" alt="" src="'+cover.image+'">')+label;
   button.onclick=()=>{theme=i;start()};
   $('themes').append(button);
 });
}
emojiSwitch.onchange=()=>{
 try{localStorage.setItem('gioconda.useEmoji',String(emojiSwitch.checked))}catch{}
 refreshArtwork();
};
refreshArtwork();
// Each theme has two pastel palettes. Identical figures always receive the same backdrop.
const palettes=[
 ['#ffe2c2','#f1c0c6','#eee4fb','#bfd9ef'],['#e1efd1','#aed6b8','#ffebc1','#e6cb99'],
 ['#d4eff5','#a9c5eb','#ffedcf','#e7c7b5'],['#e8e3ff','#b4b8e3','#d8e9ff','#a3c4e7'],
 ['#edf2d1','#bfdfb6','#fff0d3','#e9c99c'],['#f5e5fb','#d8bce6','#ddf3ef','#afdbd6'],
 ['#e7e1fb','#bbbfe4','#cbe5f5','#a1c9e8'],['#d5f3e7','#9bd4cb','#dce8fa','#adc9e8']
];
function face(card){
 const colors=palettes[theme],offset=card.name.length%2*2;
 const edge=colors[offset+1];
 return 'radial-gradient(ellipse at 45% 38%, '+colors[offset]+' 8%, '+edge+' 105%)';
}
function render(tile,show){
 tile.className='tile '+(show?'up':'cover');tile.replaceChildren();
 if(show){
   const card=tile.card;
   tile.style.setProperty('--face',face(card));
   if(!useEmoji(card)){
     const illustration=document.createElement('img');
     illustration.src=card.image;
     illustration.alt='';
     tile.append(illustration);
   }else tile.textContent=card.icon;
 }
 tile.setAttribute('aria-label','Carta '+tile.position+', '+(show?tile.card.name:'coperta'));
}
function score(){ $('score').textContent=themes[theme][0]+' • '+pairs+'/'+total/2+' coppie'}
function flip(tile){
 if(timer!==null||tile===first||tile.matched)return;
 render(tile,true);
 if(!first){first=tile;$('message').textContent=tile.card.name+'. Scopri un’altra carta.';return}
 const a=first;first=null;
 if(a.card===tile.card){for(const b of [a,tile]){b.matched=true;b.classList.add('matched');b.setAttribute('aria-disabled','true')}pairs++;score();const won=pairs===total/2;$('message').textContent=won?'Hai trovato tutte le coppie!':'Coppia trovata! '+tile.card.name+'.';$('again').hidden=!won;return}
 $('message').textContent=a.card.name+' e '+tile.card.name+'. Riprova!';
 timer=setTimeout(()=>{render(a,false);render(tile,false);timer=null;$('message').textContent='Scopri due carte.'},1250)
}
function start(){clearTimeout(timer);timer=null;first=null;pairs=0;const pool=shuffle([...decks[theme]]).slice(0,total/2);const board=$('board');applyBack(board,back);board.replaceChildren();board.style.setProperty('--cols',total===40?8:5);board.style.setProperty('--mobile',total===10?5:4);board.style.setProperty('--width',total===10?'540px':total===20?'620px':'900px');
 shuffle([...pool,...pool]).forEach((card,i)=>{const tile=document.createElement('button');tile.position=i+1;tile.card=card;render(tile,false);tile.onclick=()=>flip(tile);board.append(tile)});score();$('setup').hidden=true;$('play').hidden=false;$('again').hidden=true;$('message').textContent='Scopri due carte uguali.';board.firstChild.focus()}
$('again').onclick=start;$('change').onclick=()=>{clearTimeout(timer);timer=null;$('play').hidden=true;$('setup').hidden=false;$('themes').children[theme].focus()};
