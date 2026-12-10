const inventoryArt=Object.assign(new Image(),{src:'ITEMS_PNG'});
const objectFrames={car:[53,143,347,222],bunny:[505,69,319,346],cloth:[928,126,348,273],picture:[1379,88,323,329],apple:[99,522,245,304],water:[550,527,232,300],flower:[948,494,273,353],book:[1372,528,341,312]};
function drawObject(k){
 const r=objectFrames[k],size=23/Math.max(r[2],r[3]),w=r[2]*size,h=r[3]*size;
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(inventoryArt,...r,-w/2,-h/2,w,h)
}
