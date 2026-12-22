import {PNG} from 'pngjs';
import sharp from 'sharp';
import {randomInt} from 'node:crypto';

export type SkinModel='steve'|'alex';
export type SkinStyle='classic'|'anime'|'cartoon'|'realistic'|'pvp'|'hoodie'|'medieval'|'futuristic'|'casual'|'fantasy';
export type SkinTheme='wemmbu'|'flamefrags'|'technoblade'|'dream'|'fruitberries'|'clownpierce'|'purpled'|'rekrap'|'camman18'|'minute_tech'|'nether_knight'|'ender_assassin'|'frost_guardian'|'emerald_warrior'|'ocean_ranger'|'cyber_void'|'royal_champion'|'red_pvp'|'shadow_ninja'|'sunset_warrior';
type RGB=[number,number,number];
type Palette={hair:RGB;skin:RGB;cloth:RGB;accent:RGB;boots:RGB};
const clamp=(v:number)=>Math.max(0,Math.min(255,Math.round(v)));
const shade=(c:RGB,k:number):RGB=>c.map(v=>clamp(v*k)) as RGB;
const mix=(a:RGB,b:RGB,t:number):RGB=>a.map((v,i)=>clamp(v*(1-t)+b[i]*t)) as RGB;
const THEME_NAMES:SkinTheme[]=['wemmbu','flamefrags','technoblade','dream','fruitberries','clownpierce','purpled','rekrap','camman18','minute_tech','nether_knight','ender_assassin','frost_guardian','emerald_warrior','ocean_ranger','cyber_void','royal_champion','red_pvp','shadow_ninja','sunset_warrior'];
const THEMES:Record<SkinTheme,Palette>={
 wemmbu:{hair:[48,35,30],skin:[218,169,132],cloth:[35,39,53],accent:[235,190,75],boots:[25,25,35]},
 flamefrags:{hair:[35,24,22],skin:[211,157,120],cloth:[110,28,28],accent:[255,105,35],boots:[35,22,20]},
 technoblade:{hair:[238,220,205],skin:[231,183,148],cloth:[150,35,42],accent:[245,205,95],boots:[65,35,38]},
 dream:{hair:[112,76,48],skin:[230,190,155],cloth:[45,130,75],accent:[175,230,130],boots:[35,75,48]},
 fruitberries:{hair:[95,56,36],skin:[225,177,145],cloth:[42,125,125],accent:[110,230,210],boots:[25,65,70]},
 clownpierce:{hair:[225,220,210],skin:[225,185,160],cloth:[35,35,43],accent:[180,35,45],boots:[20,20,25]},
 purpled:{hair:[50,35,65],skin:[222,177,148],cloth:[85,55,145],accent:[190,120,255],boots:[30,20,55]},
 rekrap:{hair:[75,48,32],skin:[220,172,135],cloth:[100,75,55],accent:[210,170,100],boots:[50,35,25]},
 camman18:{hair:[100,65,38],skin:[225,180,145],cloth:[70,105,55],accent:[170,205,85],boots:[35,55,30]},
 minute_tech:{hair:[55,40,30],skin:[220,175,140],cloth:[45,65,100],accent:[100,170,245],boots:[25,35,60]},
 nether_knight:{hair:[45,18,18],skin:[150,90,80],cloth:[85,25,30],accent:[255,80,35],boots:[35,15,20]},
 ender_assassin:{hair:[25,20,45],skin:[170,145,190],cloth:[30,25,55],accent:[170,80,255],boots:[15,10,30]},
 frost_guardian:{hair:[205,225,240],skin:[220,205,195],cloth:[65,115,155],accent:[155,235,255],boots:[35,65,95]},
 emerald_warrior:{hair:[45,65,40],skin:[205,165,130],cloth:[25,100,65],accent:[100,255,155],boots:[20,55,35]},
 ocean_ranger:{hair:[30,65,85],skin:[215,175,145],cloth:[25,85,125],accent:[70,210,235],boots:[20,45,70]},
 cyber_void:{hair:[25,20,35],skin:[185,165,195],cloth:[35,30,55],accent:[0,245,220],boots:[15,15,30]},
 royal_champion:{hair:[90,55,30],skin:[225,185,150],cloth:[75,40,105],accent:[245,195,75],boots:[45,25,65]},
 red_pvp:{hair:[40,25,25],skin:[215,165,135],cloth:[115,25,35],accent:[255,70,75],boots:[35,15,20]},
 shadow_ninja:{hair:[20,20,28],skin:[175,145,125],cloth:[30,30,38],accent:[115,90,180],boots:[12,12,18]},
 sunset_warrior:{hair:[80,40,30],skin:[225,170,135],cloth:[145,55,45],accent:[255,170,65],boots:[55,30,25]}
};
function fill(p:PNG,x:number,y:number,w:number,h:number,c:RGB,a=255){
 for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){if(xx<0||yy<0||xx>=64||yy>=64)continue;const i=(yy*64+xx)*4;p.data[i]=c[0];p.data[i+1]=c[1];p.data[i+2]=c[2];p.data[i+3]=a;}
}
function box(p:PNG,u:number,v:number,w:number,h:number,d:number,c:RGB){
 fill(p,u,v+d,d,h,shade(c,.78));fill(p,u+d,v+d,w,h,c);fill(p,u+d+w,v+d,d,h,shade(c,.88));fill(p,u+2*d+w,v+d,w,h,shade(c,.68));fill(p,u+d,v,w,d,shade(c,1.14));fill(p,u+d+w,v,w,d,shade(c,.62));
}
function average(data:Buffer,x0:number,y0:number,w:number,h:number):RGB{
 let r=0,g=0,b=0,n=0;for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const i=(y*32+x)*3;r+=data[i]??0;g+=data[i+1]??0;b+=data[i+2]??0;n++;}
 return n?[Math.round(r/n),Math.round(g/n),Math.round(b/n)]:[128,128,128];
}
function samplePatch(p:PNG,data:Buffer,dx:number,dy:number,w:number,h:number,sx:number,sy:number,sw:number,sh:number,tint:RGB,blend=.18){
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const px=Math.min(31,Math.max(0,Math.floor(sx+x/w*sw))),py=Math.min(31,Math.max(0,Math.floor(sy+y/h*sh))),i=(py*32+px)*3;const c:RGB=[data[i]??128,data[i+1]??128,data[i+2]??128];fill(p,dx+x,dy+y,1,1,mix(c,tint,blend));}
}
function styleAccent(style:SkinStyle):RGB{
 const a:Record<SkinStyle,RGB>={classic:[70,120,190],anime:[235,115,155],cartoon:[245,185,55],realistic:[85,115,90],pvp:[115,65,210],hoodie:[120,70,180],medieval:[180,140,70],futuristic:[60,220,220],casual:[70,160,115],fantasy:[155,100,220]};return a[style];
}
export async function generateSkin(photo:Buffer,style:SkinStyle='classic',model:SkinModel='steve'){
 const {data}=await sharp(photo).rotate().resize(32,32,{fit:'cover',position:'attention'}).flatten({background:'#777777'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const hair=average(data,8,1,16,6),face=average(data,8,8,16,12),clothes=average(data,4,21,24,10);
 const p=new PNG({width:64,height:64});p.data.fill(0);
 const accent=styleAccent(style),boots:RGB=style==='medieval'?[75,55,40]:[35,35,48];
 // Head: photo-derived skin pixels, hair cap, ears and simple readable eyes.
 box(p,0,0,8,8,8,face);
 samplePatch(p,data,8,8,8,8,10,8,12,12,face,.24);
 fill(p,8,8,8,2,hair);fill(p,8,10,2,4,shade(hair,.82));fill(p,14,10,2,4,shade(hair,.82));
 fill(p,9,11,2,1,[245,245,235]);fill(p,13,11,2,1,[245,245,235]);fill(p,10,11,1,1,[35,45,65]);fill(p,14,11,1,1,[35,45,65]);
 fill(p,11,13,2,1,mix(face,[70,40,35],.35));fill(p,10,14,4,1,shade(face,.72));
 fill(p,40,0,8,8,shade(hair,1.05));fill(p,40,8,8,2,hair);fill(p,32,8,8,2,shade(hair,.9));fill(p,48,8,8,2,shade(hair,.9));fill(p,56,8,8,2,shade(hair,.75));
 // Torso and limbs retain photo clothing colours and texture.
 const torso=style==='hoodie'?shade(clothes,.9):clothes;
 box(p,16,16,8,12,4,torso);samplePatch(p,data,20,20,8,12,4,19,24,12,torso,.3);
 fill(p,22,22,2,4,accent);fill(p,21,27,6,1,shade(torso,.68));
 const armWidth=model==='alex'?3:4;
 box(p,40,16,armWidth,12,4,shade(clothes,.92));box(p,0,16,4,12,4,shade(clothes,.82));box(p,16,48,4,12,4,shade(clothes,.88));box(p,32,48,armWidth,12,4,shade(clothes,.95));
 fill(p,44,30,armWidth,2,face);fill(p,36,62,armWidth,2,face);fill(p,4,30,4,2,face);fill(p,20,62,4,2,face);
 fill(p,4,28,4,2,boots);fill(p,20,60,4,2,boots);
 if(style==='hoodie'){fill(p,20,16,8,2,shade(hair,.85));fill(p,22,24,1,3,[35,35,45]);fill(p,25,24,1,3,[35,35,45]);}
 if(style==='futuristic'){fill(p,20,20,1,8,[90,245,255]);fill(p,27,20,1,8,[90,245,255]);}
 if(style==='medieval'){fill(p,23,20,2,12,[185,155,95]);fill(p,22,25,4,1,[75,55,35]);}
 if(style==='pvp'){fill(p,20,19,8,1,accent);fill(p,20,30,8,1,shade(accent,.65));}
 if(style==='anime'){fill(p,8,15,8,1,shade(face,1.12));}
 const out=PNG.sync.write(p);await validateSkin(out);return out;
}
export async function generateRandomSkin(style:SkinStyle='classic',model:SkinModel='steve',theme?:SkinTheme){
 const chosen=theme??THEME_NAMES[randomInt(THEME_NAMES.length)],pal=THEMES[chosen];
 const source=new PNG({width:32,height:32});
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){
  const i=(y*32+x)*4;let c:RGB;
  if(y<7)c=pal.hair;else if(y<19)c=pal.skin;else c=pal.cloth;
  // Subtle pixel variation gives each generated texture more depth.
  const variation=((x*7+y*11)%5-2)*5;c=[clamp(c[0]+variation),clamp(c[1]+variation),clamp(c[2]+variation)];
  source.data[i]=c[0];source.data[i+1]=c[1];source.data[i+2]=c[2];source.data[i+3]=255;
 }
 const out=await generateSkin(PNG.sync.write(source),style,model);
 const p=PNG.sync.read(out);
 // Add a recognisable theme accent to the chest and sleeve details.
 fill(p,22,22,2,4,pal.accent);fill(p,21,27,6,1,shade(pal.cloth,.62));fill(p,40,20,2,5,pal.accent);
 if(chosen==='wemmbu'){fill(p,20,18,8,1,pal.accent);fill(p,24,23,1,3,[245,220,150]);}
 if(chosen==='flamefrags'){fill(p,20,20,1,8,[255,95,30]);fill(p,27,20,1,8,[255,95,30]);}
 if(chosen==='technoblade'){fill(p,40,0,8,3,[235,220,205]);fill(p,20,21,8,2,[170,35,45]);}
 if(chosen==='dream'){fill(p,20,20,8,2,[80,190,100]);}
 if(chosen==='clownpierce'){fill(p,9,11,2,1,[190,25,45]);fill(p,13,11,2,1,[190,25,45]);}
 const result=PNG.sync.write(p);await validateSkin(result);return result;
}
export async function validateSkin(buffer:Buffer){
 const p=PNG.sync.read(buffer);if(p.width!==64||p.height!==64||p.data.length!==16384)throw new Error('Skin must be 64x64 RGBA.');
 return {width:p.width,height:p.height,hasAlpha:Array.from({length:4096},(_,i)=>p.data[i*4+3]).some(a=>a<255)};
}
