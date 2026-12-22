import {PNG} from 'pngjs';
import sharp from 'sharp';
import {randomInt} from 'node:crypto';

export type SkinModel='steve'|'alex';
export type SkinStyle='classic'|'anime'|'cartoon'|'realistic'|'pvp'|'hoodie'|'medieval'|'futuristic'|'casual'|'fantasy';
export type SkinTheme='astral_archon'|'prism_wraith'|'lunar_sentinel'|'storm_circuit'|'ember_oracle'|'glacier_knight'|'mossbound_ranger'|'solar_paladin'|'void_cartographer'|'crystal_revenant'|'royal_tempest'|'copper_phantom'|'neon_nomad'|'sakura_guardian'|'abyssal_mage'|'obsidian_vanguard'|'aurora_duelist'|'desert_warden'|'celestial_monk'|'thunder_scribe';
type RGB=[number,number,number];
type Palette={hair:RGB;skin:RGB;cloth:RGB;accent:RGB;boots:RGB};
const clamp=(v:number)=>Math.max(0,Math.min(255,Math.round(v)));
const shade=(c:RGB,k:number):RGB=>c.map(v=>clamp(v*k)) as RGB;
const mix=(a:RGB,b:RGB,t:number):RGB=>a.map((v,i)=>clamp(v*(1-t)+b[i]*t)) as RGB;
const THEME_NAMES:SkinTheme[]=["astral_archon","prism_wraith","lunar_sentinel","storm_circuit","ember_oracle","glacier_knight","mossbound_ranger","solar_paladin","void_cartographer","crystal_revenant","royal_tempest","copper_phantom","neon_nconst THEMES:Record<SkinTheme,Palette>={
 astral_archon:{hair:[35,28,65],skin:[205,175,150],cloth:[55,45,105],accent:[170,125,255],boots:[25,20,50]},
 prism_wraith:{hair:[40,35,65],skin:[215,180,155],cloth:[75,55,125],accent:[70,245,220],boots:[30,20,55]},
 lunar_sentinel:{hair:[190,205,225],skin:[225,195,175],cloth:[55,70,110],accent:[155,205,255],boots:[25,35,65]},
 storm_circuit:{hair:[35,45,65],skin:[195,155,130],cloth:[40,65,95],accent:[90,195,255],boots:[20,30,45]},
 ember_oracle:{hair:[75,30,25],skin:[215,165,130],cloth:[95,35,30],accent:[255,145,55],boots:[35,18,18]},
 glacier_knight:{hair:[185,220,240],skin:[225,195,175],cloth:[75,125,165],accent:[180,245,255],boots:[35,65,95]},
 mossbound_ranger:{hair:[55,75,45],skin:[205,165,130],cloth:[45,95,65],accent:[150,205,95],boots:[25,45,30]},
 solar_paladin:{hair:[125,85,45],skin:[225,185,145],cloth:[165,115,45],accent:[255,220,105],boots:[65,40,25]},
 void_cartographer:{hair:[25,20,45],skin:[175,155,190],cloth:[35,30,65],accent:[145,95,255],boots:[15,12,28]},
 crystal_revenant:{hair:[75,65,95],skin:[215,185,170],cloth:[95,85,125],accent:[230,120,220],boots:[40,35,65]},
 royal_tempest:{hair:[45,65,90],skin:[220,180,145],cloth:[55,85,125],accent:[255,185,75],boots:[25,40,65]},
 copper_phantom:{hair:[100,65,40],skin:[205,160,125],cloth:[105,75,45],accent:[230,165,90],boots:[45,30,20]},
 neon_nomad:{hair:[25,25,40],skin:[190,165,175],cloth:[35,35,60],accent:[40,245,220],boots:[15,18,30]},
 sakura_guardian:{hair:[95,45,70],skin:[230,190,170],cloth:[145,65,105],accent:[255,165,195],boots:[55,25,45]},
 abyssal_mage:{hair:[25,50,65],skin:[175,155,145],cloth:[25,75,95],accent:[60,210,230],boots:[12,35,45]},
 obsidian_vanguard:{hair:[35,35,42],skin:[180,155,135],cloth:[55,55,65],accent:[190,150,110],boots:[20,20,25]},
 aurora_duelist:{hair:[105,125,150],skin:[220,190,170],cloth:[75,90,135],accent:[170,235,255],boots:[35,45,75]},
 desert_warden:{hair:[135,85,45],skin:[215,165,125],cloth:[145,90,45],accent:[245,190,105],boots:[60,35,20]},
 celestial_monk:{hair:[65,45,90],skin:[215,185,175],cloth:[75,55,120],accent:[200,165,255],boots:[35,25,55]},
 thunder_scribe:{hair:[45,65,75],skin:[205,165,135],cloth:[45,85,105],accent:[255,205,95],boots:[25,45,55]}
};oots:[12,12,18]},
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
 const {data}=await sharp(photo,{limitInputPixels:20_000_000}).rotate().resize(32,32,{fit:'cover',position:'attention',kernel:'lanczos3'}).modulate({saturation:1.08}).sharpen({sigma:0.7}).flatten({background:'#777777'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const hair=average(data,8,1,16,6),face=mix(average(data,10,8,12,12),average(data,8,8,16,12),.35),clothes=mix(average(data,4,21,24,10),average(data,4,18,24,13),.25);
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

 const result=PNG.sync.write(p);await validateSkin(result);return result;
}
export async function validateSkin(buffer:Buffer){
 const p=PNG.sync.read(buffer);if(p.width!==64||p.height!==64||p.data.length!==16384)throw new Error('Skin must be 64x64 RGBA.');
 return {width:p.width,height:p.height,hasAlpha:Array.from({length:4096},(_,i)=>p.data[i*4+3]).some(a=>a<255)};
}
