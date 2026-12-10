// All six layers share one drawing space, including the anchors for eyes, waist and ankles.
const looks = [
 ['Esploratrice','#cba166','#455e4c','#81573d','#e7af81','#56382a','✦'],
 ['Astronauta','#eee8d8','#a6bbc4','#63778b','#875133','#342925','★'],
 ['Chef','#fffbec','#424953','#be6c4a','#eab798','#723c29','✤'],
 ['Marinaia','#477fa9','#334e78','#c14c41','#b27b51','#3b2a25','⚓'],
 ['Artista','#8175b7','#567c83','#d6a548','#754835','#312624','✿'],
 ['Pompiere','#d45345','#4b5868','#423e44','#edbe93','#a6532d','◆'],
 ['Giardiniera','#519c71','#52758c','#e4ac49','#ad704e','#33292a','✿'],
 ['Pilota','#518da3','#414b6d','#af5941','#efb993','#784332','★'],
 ['Detective','#b7956a','#797074','#4b4546','#98664b','#332925','⌕'],
 ['Cuoca pasticciera','#e989a3','#88597e','#69a8a0','#f0c7a2','#845832','♥'],
 ['Ciclista','#f1b643','#4a6393','#51a391','#855239','#29272c','ϟ'],
 ['Musicista','#7565ad','#444c69','#e59962','#d29670','#48352c','♫'],
 ['Maga','#7361b2','#575079','#d5a248','#a2684d','#513635','☾'],
 ['Meccanico','#497fa2','#384e66','#bb8052','#e1ab83','#855d42','⚙'],
 ['Capitana','#e8bf61','#436e71','#9d4c40','#794d39','#382c2a','★']
];
const parts=['Cappello','Occhiali','Testa','Busto','Pantaloni','Scarpe'];
const selected=parts.map(()=>0);
let preset=0;
const ink='#403936';
const path=(d,fill,more='')=>'<path d="'+d+'" fill="'+fill+'" '+more+'/>';
const oval=(x,y,rx,ry,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
const line=d=>path(d,'none');
const mark=(x,y,value,size)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" stroke="none" fill="#fff5ce" font-family="Georgia,serif" font-size="'+size+'">'+value+'</text>';
function head(i){
 const [, , , ,skin,hair]=looks[i];
 const fringes=['M73 105Q65 62 110 64Q151 60 150 102Q134 95 120 79Q111 96 82 96Z','M72 101Q65 78 82 75Q81 60 102 65Q115 51 129 65Q153 62 151 92L144 101Q127 76 112 86Q92 82 77 103Z','M72 105Q60 69 91 65Q144 44 151 99L143 95Q136 81 126 80Q109 93 86 86L78 105Z','M70 99Q68 63 108 62Q148 56 151 97L140 91L135 83L130 91L122 84L115 92L107 85L97 95L91 88L79 101Z','M72 102Q67 65 96 63Q141 53 150 95Q127 88 122 77Q111 93 78 101Z'];
 const pony=i%5===0?oval(149,103,9,21,hair):i%5===4?oval(145,76,15,16,hair):'';
 return pony+oval(74,108,7,9,skin)+oval(146,108,7,9,skin)+oval(110,104,36+i%3,38,skin)+path(fringes[i%5],hair)+oval(96,106,2.4,3.8,ink)+oval(124,106,2.4,3.8,ink)+line('M90 98q6-3 11 0m18 0q6-3 11 0M108 112q-2 5 3 5M101 123q9 8 19-1');
}
function hat(i){
 if(i===15)return '';
 const [,color,,trim]=looks[i], brim=path('M68 81Q105 76 151 82L155 86Q105 83 63 88Z',trim);
 const crowns=['M76 80L84 57Q88 50 99 57Q113 63 125 55Q137 50 139 63L144 81Z','M68 82Q67 37 108 36Q152 36 153 85L141 85Q139 52 110 52Q82 51 80 82Z','M81 82L79 65Q58 54 72 41Q80 33 90 38Q104 18 122 32Q142 24 149 42Q163 57 140 66L137 82Z','M77 81L70 61Q107 71 148 57L140 82Z','M73 78Q59 62 81 52Q127 35 147 55Q160 71 136 80Z','M70 83Q70 48 101 45L108 38L116 45Q143 46 148 80Z','M75 80Q76 51 98 50L124 50Q141 53 144 81Z','M72 83Q68 54 100 48Q137 43 148 76L146 90L136 89L131 74Q98 67 72 83Z','M72 81L86 52L103 62L125 52L142 81Z','M78 83L80 68Q60 49 84 39Q97 22 112 34Q140 24 149 47Q151 63 137 70L138 83Z','M69 82Q70 47 103 43Q139 40 152 77L139 80L129 73L79 86Z','M76 79L80 58Q110 47 136 56L144 80Z','M78 81L107 21Q112 12 119 27L139 79Z','M72 82Q72 55 95 51L122 51Q143 53 144 74L161 81L128 83Z','M80 80L65 56L90 67L109 45L126 65L151 50L140 82Z'];
 return path(crowns[i],color)+brim+(i===12||i===14?mark(110,71,'★',18):'');
}
function glasses(i){
 if(i===15 || i===0)return '';
 const color=looks[i][3],fill=i%4===0?'#84b5c5':'#e5f7fb';
 const lens=x=>i%3===0?oval(x,105,12,10,fill):i%3===1?path('M'+(x-12)+' 99q11-3 24 0l-2 12q-10 9-20 0Z',fill):path('M'+(x-13)+' 97l24 4-2 10q-12 9-20-2Z',fill);
 return '<g stroke="'+color+'" stroke-width="3.3" fill-opacity=".54">'+line('M75 101l8 3m24 0q3-4 6 0m23 0 9-4')+lens(95)+lens(125)+'</g>';
}
function torso(i,skin){
 const [,color,,accent,, ,symbol]=looks[i];
 const sleeves=path('M85 148Q74 148 68 159L57 196L71 204L88 175M134 148Q147 148 153 161L164 196L150 204L132 173',color);
 const chest=path('M87 147L98 142Q110 151 122 142L135 147L143 211Q112 220 77 211Z',color);
 const detail=[path('M82 171h17v12H81Zm38 0h18v12h-17Z',accent),path('M86 162h49v24H86Z','#b3c9ce')+mark(110,180,symbol,17),line('M98 150l24 17-11 45M94 173h2m19 11h2m-26 7h2'),path('M81 169h58v7H81Zm-2 15h62v7H79Z','#fff3da'),path('M93 151l4 14h25l5-14 3 59H90Z',accent),path('M79 190h61v8H79Zm9-38h6v36h-7Zm38 0h6v36h-7Z','#f4dd79')];
 return sleeves+oval(64,204,8,11,skin)+oval(156,204,8,11,skin)+chest+detail[i%detail.length]+(i%6===4||i%6===0?mark(109,196,symbol,18):'');
}
function pants(i){
 const color=looks[i][2],trim=looks[i][3],width=i%3*3;
 return path('M80 207Q111 213 140 207L'+(143+width)+' 280H117L110 240L104 280H'+(77-width)+'Z',color)+path('M80 209Q111 214 140 209v8q-30 6-60 0Z',trim)+line('M82 220q5 10 16 6m25-6q4 8 14 6')+(i%3===1?path('M119 245h18v12h-18Z',trim):i%3===2?line('M85 260l14 2m24 0 13-2'):'');
}
function shoes(i){
 const [,color,,trim]=looks[i];
 const top=[277,265,280,272,259][i%5];
 const one=path('M78 '+top+'h26l2 27q-11 5-38 3-7-1-5-8 2-7 14-9Z',trim)+path('M62 301q14 4 44-1v6q-23 5-44 0Z','#f2dfb6')+(i%3===0?line('M79 285l12 4m-13-1 12 4'):i%3===1?path('M78 '+(top+3)+'h25v6H78Z',color):oval(82,291,4,3,color));
 return one+'<g transform="translate(220 0) scale(-1 1)">'+one+'</g>';
}
function drawing(s){
 const [cap,spec,face,shirt,legs,feet]=s,skin=looks[face][4];
 return '<g stroke="'+ink+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+oval(110,313,58,5,'#c7aa83')+pants(legs)+shoes(feet)+path('M101 131h18v18q-8 6-18 0Z',skin)+torso(shirt,skin)+head(face)+glasses(spec)+hat(cap)+'</g>';
}
const avatar=document.getElementById('avatar'),status=document.getElementById('feedback');
function redraw(){avatar.innerHTML=drawing(selected)}
function picker(row,label,move){
 const title=document.createElement('strong');title.textContent=label;
 function arrow(delta){
  const button=document.createElement('button');button.textContent=delta<0?'❮':'❯';
  button.setAttribute('aria-label',label+' · '+(delta<0?'precedente':'successivo'));
  button.onclick=()=>move(delta);return button;
 }
 row.append(arrow(-1),title,arrow(1));return title;
}
const wrap=(value,length)=>(value+length)%length;
const presetTitle=picker(document.getElementById('preset'),'Personaggio',delta=>{
 preset=wrap(preset+delta,looks.length);selected.fill(preset);
 presetTitle.textContent=looks[preset][0];status.textContent=looks[preset][0];redraw();
});
presetTitle.textContent=looks[0][0];
parts.forEach((name,index)=>{
 const row=document.createElement('div');row.className='picker';
 picker(row,name,delta=>{
  // The explorer starts without glasses. Only hats need an extra empty position.
  const length=index===0?looks.length+1:looks.length;
  selected[index]=wrap(selected[index]+delta,length);
  const choice=selected[index];
  status.textContent=name+' · '+(choice===15||index===1&&choice===0?'senza accessorio':looks[choice][0]);
  presetTitle.textContent='Il tuo mix';redraw();
 });
 document.getElementById('wardrobe').append(row);
});
redraw();
