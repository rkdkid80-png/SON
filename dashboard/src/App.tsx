import {useEffect,useRef,useState} from 'react';
import SkinPreview from './SkinPreview';
import PixelEditor from './PixelEditor';

type Style='classic'|'anime'|'cartoon'|'realistic'|'pvp'|'hoodie'|'medieval'|'futuristic'|'casual'|'fantasy';
type Model='steve'|'alex';
const styles:Style[]=['classic','anime','cartoon','realistic','pvp','hoodie','medieval','futuristic','casual','fantasy'];

export default function App(){
 const [photo,setPhoto]=useState<File|null>(null);
 const [style,setStyle]=useState<Style>('classic');
 const [model,setModel]=useState<Model>('steve');
 const [skin,setSkin]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [status,setStatus]=useState('Ready to create');
 const [dragging,setDragging]=useState(false);
 const fileInput=useRef<HTMLInputElement>(null);
 const [photoUrl,setPhotoUrl]=useState<string|null>(null);

 useEffect(()=>{if(!photo){setPhotoUrl(null);return;}const url=URL.createObjectURL(photo);setPhotoUrl(url);return()=>URL.revokeObjectURL(url);},[photo]);
 useEffect(()=>()=>{if(skin)URL.revokeObjectURL(skin);},[skin]);

 const chooseFile=(file?:File)=>{
  if(!file)return;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)){setError('Please choose a JPG, PNG or WEBP image.');return;}
  if(file.size>8*1024*1024){setError('Your image is over the 8 MB limit.');return;}
  setPhoto(file);setError('');setStatus('Photo ready · Made by Sinan');
 };
 const convert=async()=>{
  if(!photo){setError('Add a photo to begin.');return;}
  setBusy(true);setError('');setStatus('Building your Minecraft texture…');
  try{
   const form=new FormData();form.append('photo',photo);form.append('style',style);form.append('model',model);
   const response=await fetch('/api/convert',{method:'POST',body:form});
   if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.error||'Conversion failed. Please try another image.');}
   const blob=await response.blob();const url=URL.createObjectURL(blob);
   setSkin(old=>{if(old)URL.revokeObjectURL(old);return url;});
   setStatus('Skin created · 64 × 64 PNG');
   window.setTimeout(()=>document.getElementById('preview')?.scrollIntoView({behavior:'smooth',block:'center'}),80);
  }catch(e){setError(e instanceof Error?e.message:'Could not connect to SKINOVA.');setStatus('Something went wrong');}
  finally{setBusy(false);}
 };
 const download=()=>{if(!skin)return;const a=document.createElement('a');a.href=skin;a.download='skinova-made-by-sinan.png';a.click();};

 return <main className="shell" id="home">
  <header className="topbar">
   <a className="brand" href="#home" aria-label="SKINOVA home"><img src="/skinova-logo.svg" alt="SKINOVA logo"/><span>SKINOVA<small>YOUR PHOTO. YOUR MINECRAFT SKIN.</small></span></a>
   <nav aria-label="Main navigation"><a href="#convert">Create</a><a href="#preview">3D Preview</a><a href="#editor">Pixel Lab</a></nav>
   <span className="online"><i/> STUDIO ONLINE</span>
  </header>

  <section className="hero">
   <img className="hero-banner" src="/skinova-banner.svg" alt="SKINOVA Minecraft skin studio banner — Made by Sinan"/>
   <div className="hero-copy">
    <div className="eyebrow">✦ YOUR PERSONAL MINECRAFT SKIN WORKSHOP</div>
    <h1>Your photo.<br/><em>Your block-world identity.</em></h1>
    <p>Turn a photo into a Minecraft-style skin, preview it in 3D, and fine-tune the pixels. Designed for desktop and mobile.</p>
    <a className="primary-link" href="#convert">Create your skin <b>↘</b></a>
    <div className="hero-stats"><span><b>64 × 64</b><small>SKIN TEXTURE</small></span><span><b>3D</b><small>LIVE PREVIEW</small></span><span><b>10</b><small>VISUAL STYLES</small></span></div>
    <p className="creator-line">A SKINOVA original experience · <strong>Made by Sinan</strong></p>
   </div>
   <div className="hero-art" aria-hidden="true"><div className="art-ring ring-a"/><div className="art-ring ring-b"/><div className="pixel-avatar"><div className="avatar-hair"/><div className="avatar-face"><i/><i/><b/></div><div className="avatar-body"><i/><i/></div></div><span className="art-chip chip-top">SKIN / STUDIO</span><span className="art-chip chip-bottom">MADE BY SINAN</span></div>
  </section>

  <section className="studio" id="convert">
   <div className="section-head"><div><span className="eyebrow">01 / PHOTO TO SKIN</span><h2>Start with a photo</h2><p className="section-sub">A simple upload flow that works with touch, mouse and keyboard.</p></div><span className="status-pill"><i/> {status}</span></div>
   <div className="studio-grid">
    <div className="panel form-panel">
     <div className="chat-label"><span className="chat-avatar">S</span><div><b>SKINOVA Studio</b><small>Your creative space · Made by Sinan</small></div><span className="secure-tag">IN-MEMORY PROCESSING</span></div>
     <div className={'upload-box'+(dragging?' dragging':'')+(photo?' has-photo':'')} onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);chooseFile(e.dataTransfer.files?.[0]);}} onClick={()=>fileInput.current?.click()} role="button" tabIndex={0} aria-label="Choose a photo to convert" onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fileInput.current?.click();}}}>
      <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>chooseFile(e.target.files?.[0])}/>
      {photo?<><img className="photo-thumb" src={photoUrl??undefined} alt="Selected photo preview"/><div className="upload-copy"><strong>{photo.name}</strong><small>{(photo.size/1024/1024).toFixed(2)} MB · Tap to replace</small></div><span className="upload-icon">✓</span></>:<><span className="upload-icon">＋</span><strong>Choose a photo or drop it here</strong><small>Tap to browse on your phone, tablet or computer</small><span className="upload-formats">JPG · PNG · WEBP <i/> MAX 8 MB</span></>}
     </div>
     <div className="upload-tip"><span>✦</span> Best results: a clear, front-facing photo with good lighting and visible clothing.</div>
     <div className="field-row"><label className="field-label">CHOOSE YOUR LOOK</label><span className="field-hint">Change any time</span></div>
     <div className="style-grid">{styles.map(s=><button type="button" key={s} onClick={()=>setStyle(s)} className={style===s?'choice selected':'choice'} aria-pressed={style===s}>{s}</button>)}</div>
     <label className="field-label">PLAYER MODEL</label>
     <div className="model-row"><button type="button" className={model==='steve'?'model selected':'model'} onClick={()=>setModel('steve')} aria-pressed={model==='steve'}>STEVE <small>Classic · 4px arms</small></button><button type="button" className={model==='alex'?'model selected':'model'} onClick={()=>setModel('alex')} aria-pressed={model==='alex'}>ALEX <small>Slim · 3px arms</small></button></div>
     <button className="generate" disabled={busy||!photo} onClick={convert}>{busy?<><span className="spinner"/> BUILDING YOUR SKIN…</>:'✦  GENERATE MY SKIN'}</button>
     {error&&<p className="error" role="alert">{error}</p>}
     <p className="privacy-note">Your photo is processed in memory and is not intentionally saved. Avoid uploading private or sensitive images. Conversion is an image-processing approximation, not a guaranteed exact likeness.</p>
    </div>
    <div className="panel preview-panel" id="preview"><div className="panel-heading"><div><span className="field-label">YOUR CHARACTER</span><h3>3D Preview</h3></div><span className="live-tag">LIVE VIEW</span></div><SkinPreview skinUrl={skin}/><div className="preview-footer"><span>{model.toUpperCase()} MODEL · DRAG TO ROTATE</span><button className="download" disabled={!skin} onClick={download}>↓ Download PNG</button></div><p className="preview-credit">SKINOVA Studio · Made by Sinan</p></div>
   </div>
  </section>

  <section className="editor-section" id="editor"><div className="section-head"><div><span className="eyebrow">02 / MAKE IT YOURS</span><h2>Pixel Lab</h2><p className="section-sub">Edit your generated skin one pixel at a time.</p></div><span className="editor-note">64 × 64 TEXTURE</span></div><div className="panel editor-panel"><PixelEditor skinUrl={skin} onChange={setSkin}/><p className="editor-credit">A little pixel magic, made by Sinan.</p></div></section>
  <footer><span>SKINOVA © 2026</span><span>Original skins. Your own style. · <strong>Made by Sinan</strong></span></footer>
 </main>;
}
