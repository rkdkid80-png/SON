import {PNG} from 'pngjs';
import sharp from 'sharp';
import {randomInt} from 'node:crypto';
export type SkinModel='steve'|'alex';
export type SkinStyle='classic'|'anime'|'cartoon'|'realistic'|'pvp'|'hoodie'|'medieval'|'futuristic'|'casual'|'fantasy';
export type SkinTheme='nether_knight'|'ender_assassin'|'frost_guardian'|'emerald_warrior'|'ocean_ranger'|'cyber_void'|'royal_champion'|'red_pvp'|'shadow_ninja'|'sunset_warrior'|'astral_archon'|'prism_wraith'|'lunar_sentinel'|'storm_circuit'|'magma_scholar'|'mossbound'|'crystal_nomad'|'void_cartographer'|'solar_vanguard'|'glacier_rogue';
type RGB=[number,number,number];type Palette={hair:RGB;skin:RGB;cloth:RGB;accent:RGB;boots:RGB};
const clamp=(v:number)=>Math.max(0,Math.min(255,Math.round(v)));
const shade=(c:RGB,k:number):RGB=>c.map(v=>clamp(v*k)) as RGB;
const mix=(a:RGB,b:RGB,t:number):RGB=>a.map((v,i)=>clamp(v*(1-t)+b[i]*t)) as RGB;
const THEME_NAMES:SkinTheme[]=['nether_knight','ender_assassin','frost_guardian','emerald_warrior','ocean_ranger','cyber_void','royal_champion','red_pvp','shadow_ninja','sunset_warrior','astral_archon','prism_wraith','lunar_sentinel','storm_circuit','magma_scholar','mossbound','crystal_nomad','void_cartographer','solar_vanguard','glacier_rogue'];
const THEMES:Record<SkinTheme,Palette>={
 nether_knight:{hair:[45,18,18],skin:[150,90,80],cloth:[85,25,30],accent:[255,80,35],boots:[35,15,20]},
 ender_assassin:{hair:[25,20,45],skin:[170,145,190],cloth:[30,25,55],accent:[170,80,255],boots:[15,10,30]},
 frost_guardian:{hair:[205,225,240],skin:[220,205,195],cloth:[65,115,155],accent:[155,235,255],boots:[35,65,95]},
 emerald_warrior:{hair:[45,65,40],skin:[205,165,130],cloth:[25,100,65],accent:[100,255,155],boots:[20,55,35]},
 ocean_ranger:{hair:[30,65,85],skin:[215,175,145],cloth:[25,85,125],accent:[70,210,235],boots:[20,45,70]},
 cyber_void:{hair:[25,20,35],skin:[185,165,195],cloth:[35,30,55],accent:[0,245,220],boots:[15,15,30]},
 royal_champion:{hair:[90,55,30],skin:[225,185,150],cloth:[75,40,105],accent:[245,195,75],boots:[45,25,65]},
 red_pvp:{hair:[40,25,25],skin:[215,165,135],cloth:[115,25,35],accent:[255,70,75],boots:[35,15,20]},
 shadow_ninja:{hair:[20,20,28],skin:[175,145,125],cloth:[30,30,38],accent:[115,90,180],boots:[12,12,18]},
 sunset_warrior:{hair:[80,40,30],skin:[225,170,135],cloth:[145,55,45],accent:[255,170,65],boots:[55,30,25]},
 astral_archon:{hair:[44,31,83],skin:[205,174,155],cloth:[45,38,91],accent:[191,145,255],boots:[24,20,52]},
 prism_wraith:{hair:[43,56,83],skin:[191,181,210],cloth:[38,48,70],accent:[83,231,220],boots:[20,25,44]},
 lunar_sentinel:{hair:[184,190,214],skin:[218,194,179],cloth:[66,69,105],accent:[227,225,255],boots:[37,39,68]},
 storm_circuit:{hair:[34,52,67],skin:[190,158,137],cloth:[34,65,82],accent:[75,206,255],boots:[17,33,47]},
 magma_scholar:{hair:[71,37,29],skin:[207,161,132],cloth:[77,36,32],accent:[255,133,53],boots:[38,20,21]},
 mossbound:{hair:[55,68,44],skin:[195,159,130],cloth:[54,77,49],accent:[170,199,104],boots:[27,40,25]},
 crystal_nomad:{hair:[93,72,105],skin:[210,177,164],cloth:[76,54,104],accent:[190,165,255],boots:[37,29,54]},
 void_cartographer:{hair:[31,37,59],skin:[184,159,147],cloth:[37,43,71],accent:[120,151,255],boots:[18,22,41]},
 solar_vanguard:{hair:[112,76,39],skin:[222,181,145],cloth:[105,68,35],accent:[255,215,91],boots:[48,31,20]},
 glacier_rogue:{hair:[117,151,166],skin:[211,184,168],cloth:[47,86,107],accent:[144,232,255],boots:[24,46,59]}
};
function fill(p:PNG,x:number,y:number,w:number,h:number,c:RGB,a=255){for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){if(xx<0||yy<0||xx>=64||yy>=64)continue;const i=(yy*64+xx)*4;p.data[i]=c[0];p.data[i+1]=c[1];p.data[i+2]=c[2];p.data[i+3]=a;}}
function box(p:PNG,u:number,v:number,w:number,h:number,d:number,c:RGB){fill(p,u,v+d,d,h,shade(c,.78));fill(p,u+d,v+d,w,h,c);fill(p,u+d+w,v+d,d,h,shade(c,.88));fill(p,u+2*d+w,v+d,w,h,shade(c,.68));fill(p,u+d,v,w,d,shade(c,1.14));fill(p,u+d+w,v,w,d,shade(c,.62));}
function average(data:Buffer,x0:number,y0:number,w:number,h:number):RGB{let r=0,g=0,b=0,n=0;for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const i=(y*32+x)*3;r+=data[i]??0;g+=data[i+1]??0;b+=data[i+2]??0;n++;}return n?[Math.round(r/n),Math.round(g/n),Math.round(b/n)]:[128,128,128];}
function sampledPatch(p:PNG,destX:number,destY:number,destW:number,destH:number,data:Buffer,srcX:number,srcY:number,srcW:number,srcH:number,blend:number){
 for(let y=0;y<destH;y++)for(let x=0;x<destW;x++){
  const sx=Math.min(31,Math.max(0,Math.floor(srcX+(x+.5)*srcW/destW)));
  const sy=Math.min(31,Math.max(0,Math.floor(srcY+(y+.5)*srcH/destH)));
  const si=(sy*32+sx)*3,di=((destY+y)*64+destX+x)*4;
  const sample:RGB=[data[si]??128,data[si+1]??128,data[si+2]??128];
  const base:RGB=[p.data[di]??128,p.data[di+1]??128,p.data[di+2]??128];
  const c=mix(base,sample,blend);p.data[di]=c[0];p.data[di+1]=c[1];p.data[di+2]=c[2];p.data[di+3]=255;
 }
}
function styleAccent(style:SkinStyle):RGB{const a:Record<SkinStyle,RGB>={classic:[70,120,190],anime:[235,115,155],cartoon:[245,185,55],realistic:[85,115,90],pvp:[115,65,210],hoodie:[120,70,180],medieval:[180,140,70],futuristic:[60,220,220],casual:[70,160,115],fantasy:[155,100,220]};return a[style];}
export async function generateSkin(photo:Buffer,style:SkinStyle='classic',model:SkinModel='steve'){
 const {data}=await sharp(photo,{limitInputPixels:25000000}).rotate().resize(32,32,{fit:'cover',position:'attention'}).flatten({background:'#777777'}).removeAlpha().modulate({brightness:1.02,saturation:1.08}).raw().toBuffer({resolveWithObject:true});
 const hair=mix(average(data,8,1,16,6),[43,31,27],.14),face=mix(average(data,8,8,16,12),[214,171,145],.2),clothes=mix(average(data,4,21,24,10),styleAccent(style),style==='realistic'?.08:.2);
 const p=new PNG({width:64,height:64});p.data.fill(0);const accent=styleAccent(style),boots:RGB=style==='medieval'?[75,55,40]:[35,35,48];
 box(p,0,0,8,8,8,face);
 // Add a small, softened sample of the source portrait to the front-facing UV panels.
 // This preserves a recognisable colour layout without pretending to perform face segmentation.
 sampledPatch(p,8,9,8,6,data,10,5,12,13,style==='realistic'?.52:.34);
 fill(p,8,8,8,2,hair);fill(p,8,10,2,4,shade(hair,.82));fill(p,14,10,2,4,shade(hair,.82));
 fill(p,9,11,2,1,[245,245,235]);fill(p,13,11,2,1,[245,245,235]);fill(p,10,11,1,1,[35,45,65]);fill(p,14,11,1,1,[35,45,65]);fill(p,11,13,2,1,mix(face,[70,40,35],.35));fill(p,10,14,4,1,shade(face,.72));
 fill(p,40,0,8,8,shade(hair,1.05));fill(p,40,8,8,2,hair);fill(p,32,8,8,2,shade(hair,.9));fill(p,48,8,8,2,shade(hair,.9));fill(p,56,8,8,2,shade(hair,.75));
 box(p,16,16,8,12,4,clothes);
 sampledPatch(p,20,20,8,12,data,8,17,16,14,style==='realistic'?.42:.25);
 fill(p,22,22,2,4,accent);fill(p,21,27,6,1,shade(clothes,.68));
 const arm=model==='alex'?3:4;
 box(p,40,16,arm,12,4,shade(clothes,.92));box(p,0,16,4,12,4,shade(clothes,.82));
 sampledPatch(p,44,20,arm,10,data,4,18,5,12,.22);sampledPatch(p,4,20,4,10,data,23,18,5,12,.22);
 box(p,16,48,4,12,4,shade(clothes,.88));box(p,32,48,arm,12,4,shade(clothes,.95));
 sampledPatch(p,20,52,4,10,data,8,22,7,10,.18);sampledPatch(p,36,52,arm,10,data,17,22,7,10,.18);
 fill(p,44,30,arm,2,face);fill(p,36,62,arm,2,face);fill(p,4,30,4,2,face);fill(p,20,62,4,2,face);
 fill(p,4,28,4,2,boots);fill(p,20,60,4,2,boots);
 if(style==='hoodie'){fill(p,20,16,8,2,shade(hair,.85));fill(p,22,24,1,3,[35,35,45]);fill(p,25,24,1,3,[35,35,45]);}
 if(style==='futuristic'){fill(p,20,20,1,8,[90,245,255]);fill(p,27,20,1,8,[90,245,255]);}
 if(style==='medieval'){fill(p,23,20,2,12,[185,155,95]);fill(p,22,25,4,1,[75,55,35]);}
 if(style==='pvp'){fill(p,20,19,8,1,accent);fill(p,20,30,8,1,shade(accent,.65));}
 if(style==='anime'){fill(p,8,15,8,1,shade(face,1.12));}
 const out=PNG.sync.write(p);await validateSkin(out);return out;
}
export async function generateRandomSkin(style:SkinStyle='classic',model:SkinModel='steve',theme?:SkinTheme){
 const chosen=theme??THEME_NAMES[randomInt(THEME_NAMES.length)],pal=THEMES[chosen],source=new PNG({width:32,height:32});
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){const i=(y*32+x)*4;let c:RGB=y<7?pal.hair:y<19?pal.skin:pal.cloth;const v=((x*7+y*11)%5-2)*5;c=[clamp(c[0]+v),clamp(c[1]+v),clamp(c[2]+v)];source.data[i]=c[0];source.data[i+1]=c[1];source.data[i+2]=c[2];source.data[i+3]=255;}
 const p=PNG.sync.read(await generateSkin(PNG.sync.write(source),style,model));fill(p,22,22,2,4,pal.accent);fill(p,21,27,6,1,shade(pal.cloth,.62));fill(p,40,20,2,5,pal.accent);
 if(chosen==='astral_archon'){fill(p,20,18,8,1,pal.accent);fill(p,23,23,2,4,[245,225,255]);}
 if(chosen==='prism_wraith'){fill(p,20,20,1,8,pal.accent);fill(p,27,20,1,8,[255,110,220]);}
 if(chosen==='lunar_sentinel'){fill(p,8,8,8,1,pal.accent);fill(p,20,20,8,1,[225,225,255]);}
 if(chosen==='storm_circuit'){fill(p,20,20,1,8,pal.accent);fill(p,27,20,1,8,[90,245,255]);}
 if(chosen==='magma_scholar'){fill(p,22,20,4,7,pal.accent);fill(p,40,18,2,5,[255,90,30]);}
 if(chosen==='mossbound'){fill(p,20,20,8,2,pal.accent);fill(p,40,22,4,2,[190,220,120]);}
 if(chosen==='crystal_nomad'){fill(p,22,18,4,7,pal.accent);fill(p,40,20,4,3,[220,200,255]);}
 if(chosen==='void_cartographer'){fill(p,20,20,1,8,pal.accent);fill(p,27,20,1,8,[150,130,255]);}
 if(chosen==='solar_vanguard'){fill(p,20,18,8,2,pal.accent);fill(p,23,23,2,5,[255,230,120]);}
 if(chosen==='glacier_rogue'){fill(p,20,20,1,8,pal.accent);fill(p,27,20,1,8,[190,245,255]);}
 const result=PNG.sync.write(p);await validateSkin(result);return result;
}
export async function validateSkin(buffer:Buffer){const p=PNG.sync.read(buffer);if(p.width!==64||p.height!==64||p.data.length!==16384)throw new Error('Skin must be 64x64 RGBA.');return {width:p.width,height:p.height,hasAlpha:Array.from({length:4096},(_,i)=>p.data[i*4+3]).some(a=>a<255)};}
