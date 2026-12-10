const el = id => document.getElementById(id);
const crayon = (x,y,angle,body,shadow) => `<g transform="translate(${x} ${y}) rotate(${angle})" stroke="#342851" stroke-width="2.6" stroke-linejoin="round"><path fill="${body}" d="M-14 3 -5 -22Q0 -32 5 -22L14 3V102Q14 108 8 108H-8Q-14 108 -14 102Z"/><path fill="${shadow}" d="M-5 -22Q0 -32 5 -22L7 -17Q1 -13 -7 -17Z"/><path fill="${shadow}" d="M-14 10H14V19H-14zM-14 84H14V93H-14z"/><path d="M-6 28v43" fill="none" stroke="#fff" opacity=".55" stroke-linecap="round" stroke-width="4"/></g>`;
el("crayons").innerHTML = '<g fill="none" stroke="#b09ce7" stroke-width="3" stroke-linecap="round"><path d="M13 122q-15-17 1-24t4-20M273 128q24-18 25-2t23-1M78 32l-7-7m16 2-1-8"/></g><g fill="#ffd568"><path d="m40 47 4 11 12 3-11 5-2 12-6-10-12-2 10-7zM287 24l3 7 8 2-7 4-2 8-4-7-8-2 7-4z"/></g><circle cx="69" cy="145" r="4" fill="#fd9c90"/><circle cx="252" cy="82" r="4" fill="#d2c2ff"/>' + crayon(121,53,-20,"#7dd9c7","#49bba5") + crayon(172,33,8,"#ffab9d","#ed796f") + crayon(222,66,29,"#ffd567","#e8aa38");
const meadow = "M-3 123 Q47 110 93 118 T176 119 Q208 114 243 122";
const distantHills = "M-3 145 Q40 126 86 143 T173 141 Q211 130 243 139";
const sea = "M-3 117 Q12 113 27 117 T57 117 T87 117 T117 117 T147 117 T177 117 T207 117 T243 117";
const scenery=new Map([
  ...["Gattino","Dinosauro","Tartaruga","Coniglietto","Casetta","Castello","Fiore","Robot"].map(name=>[name,[meadow,"Prato"]]),
  ...["Farfalla","Mongolfiera","Gufetto"].map(name=>[name,[distantHills,"Prato"]]),
  ...["Barca a vela","Balena"].map(name=>[name,[sea,"Mare"]])
]);
function scene(name,art){
  const setting=scenery.get(name);
  const background='<rect data-region="'+(setting?"Cielo":"Sfondo")+'" width="240" height="160" fill="white" stroke="none"/>';
  if(!setting)return background+art;
  const [horizon,label]=setting;
  return background+'<path data-region="'+label+'" d="'+horizon+' V163 H-3 Z" fill="white" stroke-width="2"/>'+art;
}
const drawings = [...animals.slice(0,2),objects[0],animals[2],animals[3],...objects.slice(1,4),...animals.slice(4,6),...objects.slice(4,6),...animals.slice(6),...objects.slice(6)];
const tape = ["#ffd16a","#b8a5e5","#92d6c6","#f6aa9d"];
function svg(content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" fill="white" stroke="#252329" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
}
drawings.forEach(([name,art],i)=>{
  const card=document.createElement("button");
  card.className="card";
  card.style.setProperty("--tape",tape[(i+Math.floor(i/4))%4]);
  card.style.setProperty("--tilt",i%2?"5deg":"-5deg");
  card.innerHTML=svg(scene(name,art))+"<strong></strong>";
  card.querySelector("strong").textContent=name;
  card.querySelector("svg").setAttribute("aria-hidden","true");
  card.onclick=()=>{location.hash="disegno-"+(i+1)};
  el("grid").append(card);
});
const palette=[["Rosso","#f04756"],["Arancione","#ff903f"],["Giallo","#ffd64a"],["Verde","#67c64b"],["Turchese","#29c6aa"],["Azzurro","#52bcf7"],["Blu","#476be7"],["Viola","#9656ce"],["Rosa","#f983b8"],["Marrone","#a36c48"],["Nero","#292830"],["Bianco","#ffffff"]];
let selected,active=-1;
const levels=[["Chiara",0.48],["Originale",0],["Scura",-0.34]];
function shade(color,amount){
  const target=amount>0?255:0;
  return "#"+color.slice(1).match(/../g).map(pair=>{
    const value=parseInt(pair,16);
    return Math.round(value+(target-value)*Math.abs(amount)).toString(16).padStart(2,"0");
  }).join("");
}
function selectTone(current){
  selected=current.dataset.color;
  for(const button of el("tones").children)button.setAttribute("aria-pressed",String(button===current));
}
for(const [label] of levels){
  const button=document.createElement("button");
  button.className="tone";button.innerHTML='<i aria-hidden="true"></i><span></span>';
  button.lastElementChild.textContent=label;
  button.onclick=()=>selectTone(button);
  el("tones").append(button);
}
function choose(color){
  for(const button of el("colors").children)button.setAttribute("aria-pressed",String(button.dataset.color===color));
  const variants=color==="#ffffff"
    ? [["Bianco",color],["Perla","#e8e8e8"],["Argento","#cecece"]]
    : color==="#292830"
      ? [["Grafite","#626262"],["Carbone","#414141"],["Nero",color]]
      : levels.map(([label,amount])=>[label,shade(color,amount)]);
  variants.forEach(([label,value],index)=>{
    const button=el("tones").children[index];
    button.lastElementChild.textContent=label;
    button.firstElementChild.style.backgroundColor=value;
    button.dataset.color=value;
    if(value===color)selectTone(button);
  });

}
for(const [name,color] of palette){
  const button=document.createElement("button");
  button.className="swatch";button.style.background=color;button.dataset.color=color;
  button.setAttribute("aria-label",name);button.title=name;
  button.onclick=()=>choose(color);el("colors").append(button);
}
let galleryScroll=0;
function show(){
  const match=location.hash.match(/^#disegno-(\d+)$/);
  const index=match?Number(match[1])-1:-1;
  const entry=drawings[index];
  if(entry && active===-1)galleryScroll=window.scrollY;
  const previous=active;
  active=entry?index:-1;
  el("gallery").hidden=!!entry;el("editor").hidden=!entry;
  el("sheet").replaceChildren();el("status").textContent="";
  if(!entry){
    if(previous>=0){el("grid").children[previous].focus({preventScroll:true});window.scrollTo(0,galleryScroll)}
    return;
  }
  window.scrollTo(0,0);
  el("subject").textContent=entry[0];
  el("sheet").innerHTML=svg(scene(...entry));
  choose(palette[0][1]);
  let count=0;
  for(const shape of el("sheet").querySelectorAll("path,rect,circle,ellipse,polygon,polyline")){
    const fill=getComputedStyle(shape).fill;
    if(fill!=="rgb(255, 255, 255)"||shape.closest("defs,clipPath,mask"))continue;
    shape.setAttribute("role","button");shape.setAttribute("tabindex","0");
    shape.setAttribute("aria-label",shape.dataset.region || "Zona "+count);count++;
    const paint=()=>shape.setAttribute("fill",selected);
    shape.onclick=paint;shape.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();paint()}};
  }
  el("back").focus({preventScroll:true});
}
window.addEventListener("hashchange",show);show();
window.addEventListener("pageshow",e=>{if(e.persisted)show()});
el("back").onclick=()=>{location.hash=""};
el("help").onclick=()=>el("guide").showModal();
el("close").onclick=()=>el("guide").close();
const recentDownloads=new Map();
let downloadAttempt=0;
el("camera").onclick=async()=>{
  const sheet=el("sheet").firstElementChild;
  if(!sheet)return;
  const attempt=++downloadAttempt;
  const started=performance.now();
  const colors=Array.from(sheet.querySelectorAll('[role="button"]'),shape=>{
    const fill=shape.getAttribute("fill");
    return !fill || fill==="white" ? "#ffffff" : fill;
  });
  const key=active+":"+colors.join(",");
  for(const [saved,expires] of recentDownloads){
    if(expires<=started)recentDownloads.delete(saved);
  }
  if(recentDownloads.has(key)){
    el("status").textContent="Questo disegno è già stato salvato.";
    return;
  }
  recentDownloads.set(key,Infinity);
  const report=message=>{
    if(attempt===downloadAttempt && sheet===el("sheet").firstElementChild)el("status").textContent=message;
  };
  const canvas=document.createElement("canvas");
  canvas.width=1800;canvas.height=1200;
  const artwork=el("sheet").firstElementChild.cloneNode(true);
  artwork.setAttribute("width","1800");artwork.setAttribute("height","1200");
  const name=drawings[active][0];
  const src=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(artwork)],{type:"image/svg+xml;charset=utf-8"}));
  try{
    const img=new Image();img.src=src;await img.decode();
    canvas.getContext("2d").drawImage(img,0,0);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");link.download="Colorama - "+name+".png";link.href=url;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    recentDownloads.set(key,started+5000);
    report("Download avviato!");
  }catch{recentDownloads.delete(key);report("Download non riuscito. Riprova.")}
  finally{URL.revokeObjectURL(src)}
};
