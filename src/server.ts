import express from 'express';
import multer from 'multer';
import helmet from 'helmet';
import {config} from './config.js';
import {generateSkin,type SkinModel,type SkinStyle} from './minecraft/skin.js';
import {validatePhoto} from './security/uploads.js';

const styles=new Set<SkinStyle>(['classic','anime','cartoon','realistic','pvp','hoodie','medieval','futuristic','casual','fantasy']);
const buckets=new Map<string,{count:number;reset:number}>();
const WINDOW_MS=60_000,MAX_PER_WINDOW=8,MAX_TRACKED_IPS=10_000;

export function createServer(){
 const app=express();
 app.disable('x-powered-by');
 app.use(helmet());
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:config.MAX_UPLOAD_MB*1048576,files:1}});
 app.get('/health',(_,res)=>res.json({ok:true,name:'SKINOVA'}));
 app.post('/api/convert',(req,res,next)=>{
  const now=Date.now(),key=req.ip||'unknown';
  for(const [ip,b] of buckets)if(b.reset<=now)buckets.delete(ip);
  if(buckets.size>=MAX_TRACKED_IPS&&!buckets.has(key)){const oldest=buckets.keys().next().value;if(oldest)buckets.delete(oldest);}
  const current=buckets.get(key);
  if(current&&current.reset>now&&current.count>=MAX_PER_WINDOW)return res.status(429).json({error:'Rate limit reached. Try again in a minute.'});
  if(!current||current.reset<=now)buckets.set(key,{count:1,reset:now+WINDOW_MS});else current.count++;
  next();
 },upload.single('photo'),async(req,res)=>{
  try{
   if(!req.file)return res.status(400).json({error:'photo is required'});
   await validatePhoto(req.file.buffer,req.file.mimetype,config.MAX_UPLOAD_MB*1048576);
   const requestedStyle=typeof req.body.style==='string'?req.body.style:'classic';
   const style=(styles.has(requestedStyle as SkinStyle)?requestedStyle:'classic') as SkinStyle;
   const model:SkinModel=req.body.model==='alex'?'alex':'steve';
   const skin=await generateSkin(req.file.buffer,style,model);
   res.type('png').setHeader('Content-Disposition','attachment; filename=skinova-skin.png').send(skin);
  }catch(e){res.status(400).json({error:e instanceof Error?e.message:'Conversion failed'});}
 });
 app.use((err:unknown,_req:express.Request,res:express.Response,next:express.NextFunction)=>{
  if(err instanceof multer.MulterError)return res.status(413).json({error:err.code==='LIMIT_FILE_SIZE'?'Photo exceeds upload limit.':'Upload rejected.'});
  if(res.headersSent)return next(err);
  console.error('SKINOVA request error:',err);
  return res.status(500).json({error:'Internal server error.'});
 });
 return app;
}
