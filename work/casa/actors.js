const hero=Object.assign(new Image(),{src:'HERO_PNG'}), relatives=Object.assign(new Image(),{src:'FAMILY_PNG'});
const steps=[[126,2,165,346],[473,2,140,347],[818,2,170,346],[1174,2,145,346],[135,366,143,347],[476,367,139,344],[831,368,138,344],[1176,366,142,347],[117,814,195,259],[475,728,141,346],[806,756,182,315],[1173,728,204,345]];
const kin=[null,[354,315,230,427],[857,92,280,650],[1396,22,245,724]];
let smileUntil=0;
function person(n,x,y,z,dir,walk=0,bend=0,sit=false){
 const sheet=n?relatives:hero;if(!sheet.naturalWidth)return;
 const hug=!n&&hugUntil>t;
 const stride=Math.floor(t*10)%4;
 const pose=hug?11:sit?10:walk?(back?6:front?5:stride):bend>.35?8:s.held?9:smileUntil>t?7:front?5:4;
 const rect=n?kin[n]:steps[pose];
 const h=n?[0,120,207,225][n]:z*(pose===8?45:pose===10?54:60);
 const w=h*rect[2]/rect[3];
 if(hug){x=s.r===2?111:426;y=s.r===2?270:291}
 const bob=walk?Math.abs(walk)*2:Math.sin(t*2.5+n)*.7;
 c.save();c.translate(x,y);
 if(!sit){c.save();c.scale(1,.17);const radius=h*.22,shade=c.createRadialGradient(0,0,0,0,0,radius);shade.addColorStop(0,'#2b0d0ab3');shade.addColorStop(1,'#2b0d0a00');c.fillStyle=shade;c.fillRect(-radius,-radius,radius*2,radius*2);c.restore()}
 c.scale(n?-dir:dir,1);
 if(s.flags['dark'+s.r])c.filter='brightness(.74)';
 c.imageSmoothingEnabled=true;
 const dx=!n&&pose===8?w*.14:!n&&pose===11?w*.18:0;
 c.drawImage(sheet,...rect,-w/2+dx,-h-bob,w,h+bob);
 if(!n&&s.held&&![6,8,11].includes(pose))icon(s.held,pose===9?h*.16:h*.13,-h*(pose===9?.49:.38)-bob,1.08);
 c.restore()
}
