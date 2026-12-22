import {PNG} from 'pngjs';
import sharp from 'sharp';
import {randomInt} from 'node:crypto';
export type SkinModel='steve'|'alex';
export type SkinStyle='classic'|'anime'|'cartoon'|'realistic'|'pvp'|'hoodie'|'medieval'|'futuristic'|'casual'|'fantasy';
type RGB=[number,number,number];
const shade=(c:RGB,k:number):RGB=>c.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))) as RGB;
function fill(p:PNG,x:number,y:number,w:number,h:number,c:RGB,a=255){for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){if(xx<0||yy<0||xx>=64||yy>=64)continue;const i=(yy*64+xx)*4;p.data[i]=c[0];p.data[i+1]=c[1];p.data[i+2]=c[2];p.data[i+3]=a;}}
function cuboid(p:PNG,x:number,y:number,w:number,h:number,d:number,c:RGB){fill(p,x+d,y,w,d,shade(c,1.12));fill(p,x+d+w,y,w,d,shade(c,.72));fill(p,x,y+d,d,h,shade(c,.82));fill(p,x+d,y+d,w,h,c);fill(p,x+d+w,y+d,d,h,shade(c,.9));fill(p,x+2*d+w,y+d,w,h,shade(c,.76));}
function avg(data:Buffer,x0:number,y0:number,w:number,h:number):RGB{let r=0,g=0,b=0,n=0;for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){let i=(y*16+x)*3;r+=data[i]??0;g+=data[i+1]??0;b+=data[i+2]??0;n++;}return [r/n,g/n,b/n].map(v=>Math.round(v)) as RGB;}
export async function generateSkin(photo:Buffer,style:SkinStyle='classic',model:SkinModel='steve'){const {data}=await sharp(photo).rotate().resize(16,16,{fit:'cover'}).removeAlpha().raw().toBuffer({resolveWithObject:true});const hair=avg(data,0,0,16,4),skin=avg(data,5,4,6,6),clothes=avg(data,2,10,12,6);const p=new PNG({width:64,height:64});p.data.fill(0);fill(p,8,8,8,8,skin);fill(p,8,8,8,2,hair);fill(p,8,10,2,1,hair);fill(p,14,10,2,1,hair);fill(p,9,11,1,1,[30,30,40]);fill(p,14,11,1,1,[30,30,40]);fill(p,11,13,2,1,shade(skin,.65));fill(p,0,8,8,8,shade(skin,.85));fill(p,16,8,8,8,shade(skin,.8));fill(p,24,8,8,8,shade(hair,.8));fill(p,8,0,8,8,hair);fill(p,16,0,8,8,shade(hair,.7));fill(p,0,0,8,8,shade(hair,.8));fill(p,24,0,8,8,shade(hair,.7));const accent:RGB=style==='futuristic'?[140,70,255]:style==='medieval'?[180,140,70]:style==='pvp'?[90,35,150]:shade(clothes,1.25);cuboid(p,16,16,8,12,4,clothes);fill(p,20,20,8,1,accent);cuboid(p,0,16,4,12,4,shade(clothes,.78));cuboid(p,16,48,4,12,4,shade(clothes,.88));const aw=model==='alex'?3:4;cuboid(p,40,16,aw,12,4,shade(clothes,.92));cuboid(p,32,48,aw,12,4,shade(clothes,.82));fill(p,44,26,aw,2,skin);fill(p,36,58,aw,2,skin);fill(p,4,26,4,2,[35,35,45]);fill(p,20,58,4,2,[35,35,45]);if(style==='hoodie'){fill(p,40,0,8,8,accent,150);fill(p,32,0,8,8,hair,120);}const out=PNG.sync.write(p);await validateSkin(out);return out;}
export async function validateSkin(b:Buffer){const p=PNG.sync.read(b);if(p.width!==64||p.height!==64||p.data.length!==16384)throw new Error('Skin must be 64x64 RGBA.');return {width:p.width,height:p.height,hasAlpha:Array.from({length:4096},(_,i)=>p.data[i*4+3]).some(a=>a<255)};}

export async function generateRandomSkin(style:SkinStyle='classic',model:SkinModel='steve'){
 const source=new PNG({width:16,height:16});
 const skin:RGB=[randomInt(85,236),randomInt(55,190),randomInt(35,165)];
 const hair:RGB=[randomInt(12,100),randomInt(10,85),randomInt(8,70)];
 const shirt:RGB=[randomInt(25,220),randomInt(25,220),randomInt(25,220)];
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const i=(y*16+x)*4,c:RGB=y<4?hair:y>=10?shirt:skin;
  source.data[i]=c[0];source.data[i+1]=c[1];source.data[i+2]=c[2];source.data[i+3]=255;
 }
 return generateSkin(PNG.sync.write(source),style,model);
}
