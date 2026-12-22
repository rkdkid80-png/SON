import {PNG} from 'pngjs';
import sharp from 'sharp';
import {randomInt} from 'node:crypto';

export type SkinModel='steve'|'alex';
export type SkinStyle='classic'|'anime'|'cartoon'|'realistic'|'pvp'|'hoodie'|'medieval'|'futuristic'|'casual'|'fantasy';
type RGB=[number,number,number];
const clamp=(v:number)=>Math.max(0,Math.min(255,Math.round(v)));
const shade=(c:RGB,k:number):RGB=>c.map(v=>clamp(v*k)) as RGB;

function fill(p:PNG,x:number,y:number,w:number,h:number,c:RGB,a=255){
 for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){
  if(xx<0||yy<0||xx>=64||yy>=64)continue;
  const i=(yy*64+xx)*4;p.data[i]=c[0];p.data[i+1]=c[1];p.data[i+2]=c[2];p.data[i+3]=a;
 }
}
function box(p:PNG,u:number,v:number,w:number,h:number,d:number,c:RGB){
 // Standard Java 64x64 skin UV layout for a cuboid.
 fill(p,u+d,v+d,d,h,shade(c,.78));                 // right
 fill(p,u+d,v+d,w,h,c);                            // front
 fill(p,u+d+w,v+d,d,h,shade(c,.88));               // left
 fill(p,u+2*d+w,v+d,w,h,shade(c,.68));             // back
 fill(p,u+d,v,w,d,shade(c,1.14));                  // top
 fill(p,u+d+w,v,w,d,shade(c,.62));                 // bottom
}
function average(data:Buffer,x0:number,y0:number,w:number,h:number):RGB{
 let r=0,g=0,b=0,n=0;
 for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const i=(y*16+x)*3;r+=data[i]??0;g+=data[i+1]??0;b+=data[i+2]??0;n++;}
 return [Math.round(r/n),Math.round(g/n),Math.round(b/n)];
}
function skinPalette(style:SkinStyle,clothes:RGB):{accent:RGB;boots:RGB}{
 const accents:Record<SkinStyle,RGB>={classic:[70,120,190],anime:[235,115,155],cartoon:[245,185,55],realistic:[85,115,90],pvp:[115,65,210],hoodie:[120,70,180],medieval:[180,140,70],futuristic:[60,220,220],casual:[70,160,115],fantasy:[155,100,220]};
 return {accent:accents[style]??shade(clothes,1.2),boots:style==='medieval'?[75,55,40]:[35,35,48]};
}
export async function generateSkin(photo:Buffer,style:SkinStyle='classic',model:SkinModel='steve'){
 const {data}=await sharp(photo).rotate().resize(16,16,{fit:'cover'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const hair=average(data,0,0,16,4),face=average(data,4,4,8,6),clothes=average(data,2,10,12,6);
 const p=new PNG({width:64,height:64});p.data.fill(0);
 const {accent,boots}=skinPalette(style,clothes);
 // Head, body, right arm, right leg, left leg and left arm base UV islands.
 box(p,0,0,8,8,8,face);
 fill(p,8,8,8,2,hair);fill(p,8,8,2,3,shade(hair,.9));fill(p,14,8,2,3,shade(hair,.9));
 fill(p,9,11,1,1,[35,35,45]);fill(p,14,11,1,1,[35,35,45]);
 fill(p,11,13,2,1,shade(face,.7));
 // Outer hat: only the hair cap surfaces are opaque; remaining pixels stay transparent.
 fill(p,40,0,8,8,shade(hair,1.05));fill(p,40,8,8,2,hair);
 fill(p,32,8,8,2,shade(hair,.9));fill(p,48,8,8,2,shade(hair,.9));fill(p,56,8,8,2,shade(hair,.75));
 const torso=style==='hoodie'?shade(clothes,.9):clothes;
 box(p,16,16,8,12,4,torso);
 // Chest detail on the front face.
 fill(p,22,22,2,4,accent);fill(p,21,27,6,1,shade(torso,.72));
 const armWidth=model==='alex'?3:4;
 box(p,40,16,armWidth,12,4,shade(clothes,.92));
 box(p,0,16,4,12,4,shade(clothes,.82));
 box(p,16,48,4,12,4,shade(clothes,.88));
 box(p,32,48,armWidth,12,4,shade(clothes,.95));
 // Hands and footwear occupy the bottom rows of each limb's front UV.
 fill(p,41,26,armWidth,2,face);fill(p,1,26,4,2,face);
 fill(p,17,58,4,2,boots);fill(p,33,58,armWidth,2,boots);
 // Style-specific hoodie hood and futuristic/medieval accents on the jacket front.
 if(style==='hoodie'){fill(p,20,16,8,2,shade(hair,.85));fill(p,22,24,1,3,[35,35,45]);fill(p,25,24,1,3,[35,35,45]);}
 if(style==='futuristic'){fill(p,20,20,1,8,[90,245,255]);fill(p,27,20,1,8,[90,245,255]);}
 if(style==='medieval'){fill(p,23,20,2,12,[185,155,95]);fill(p,22,25,4,1,[75,55,35]);}
 const out=PNG.sync.write(p);await validateSkin(out);return out;
}
export async function generateRandomSkin(style:SkinStyle='classic',model:SkinModel='steve'){
 const source=new PNG({width:16,height:16});
 const palette=[[randomInt(90,235),randomInt(55,195),randomInt(35,170)],[randomInt(10,105),randomInt(8,85),randomInt(5,70)],[randomInt(25,220),randomInt(25,220),randomInt(25,220)]];
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){const i=(y*16+x)*4,c=y<4?palette[1]:y>=10?palette[2]:palette[0];source.data[i]=c[0];source.data[i+1]=c[1];source.data[i+2]=c[2];source.data[i+3]=255;}
 return generateSkin(PNG.sync.write(source),style,model);
}
export async function validateSkin(buffer:Buffer){
 const p=PNG.sync.read(buffer);
 if(p.width!==64||p.height!==64||p.data.length!==16384)throw new Error('Skin must be 64x64 RGBA.');
 return {width:p.width,height:p.height,hasAlpha:Array.from({length:4096},(_,i)=>p.data[i*4+3]).some(a=>a<255)};
}
