import{useEffect,useRef}from'react';import{SkinViewer,IdleAnimation}from'skinview3d';
export default function SkinPreview({skinUrl}:{skinUrl:string|null}){
 const canvas=useRef<HTMLCanvasElement>(null),viewer=useRef<SkinViewer|null>(null);
 useEffect(()=>{if(!canvas.current)return;const v=new SkinViewer({canvas:canvas.current,width:420,height:480});v.controls.enableRotate=true;v.controls.enableZoom=true;v.zoom=0.85;v.animation=new IdleAnimation();viewer.current=v;return()=>{v.dispose();viewer.current=null};},[]);
 useEffect(()=>{if(skinUrl&&viewer.current){viewer.current.loadSkin(skinUrl).catch(console.error);}},[skinUrl]);
 const camera=(side:'front'|'back'|'left'|'right')=>{const v=viewer.current;if(!v)return;const positions={front:[0,18,42],back:[0,18,-42],left:[-42,18,0],right:[42,18,0]} as const;const p=positions[side];v.camera.position.set(p[0],p[1],p[2]);v.controls.target.set(0,16,0);v.controls.update();};
 return <div className="preview-stage"><canvas ref={canvas}/><div className="camera-tools"><button onClick={()=>camera('front')}>Front</button><button onClick={()=>camera('back')}>Back</button><button onClick={()=>camera('left')}>Left</button><button onClick={()=>camera('right')}>Right</button></div><span className="preview-hint">DRAG TO ROTATE · SCROLL TO ZOOM</span></div>;
}