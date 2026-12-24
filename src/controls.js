export function createControls({camera,canvas,onUse,onFlash,onPause}){
 const move={x:0,y:0};
 let yaw=0,pitch=0,joyId=null,lookId=null,lastX=0,lastY=0;
 const joy=document.getElementById("joy"),stick=document.getElementById("stick");

 function updateStick(e){
  const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;
  const len=Math.hypot(dx,dy),max=39;
  if(len>max){dx=dx/len*max;dy=dy/len*max}
  stick.style.transform="translate("+dx+"px,"+dy+"px)";
  move.x=dx/max;move.y=dy/max;
 }
 joy.addEventListener("pointerdown",e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);updateStick(e)});
 joy.addEventListener("pointermove",e=>{if(e.pointerId===joyId)updateStick(e)});
 const stopJoy=e=>{
  if(e.pointerId===joyId){joyId=null;move.x=0;move.y=0;stick.style.transform="translate(0,0)"}
 };
 joy.addEventListener("pointerup",stopJoy);joy.addEventListener("pointercancel",stopJoy);

 canvas.addEventListener("pointerdown",e=>{
  if(e.clientX<innerWidth*.38)return;
  lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(lookId);
 });
 canvas.addEventListener("pointermove",e=>{
  if(e.pointerId!==lookId)return;
  const dx=e.clientX-lastX,dy=e.clientY-lastY;
  lastX=e.clientX;lastY=e.clientY;
  yaw-=dx*.0042;
  pitch=Math.max(-1.22,Math.min(1.22,pitch-dy*.0035));
 });
 const stopLook=e=>{if(e.pointerId===lookId)lookId=null};
 canvas.addEventListener("pointerup",stopLook);canvas.addEventListener("pointercancel",stopLook);

 document.getElementById("use").addEventListener("click",onUse);
 document.getElementById("flash").addEventListener("click",onFlash);
 document.getElementById("pause").addEventListener("click",onPause);
 function applyRotation(){camera.rotation.order="YXZ";camera.rotation.y=yaw;camera.rotation.x=pitch}
 return {move,applyRotation,dispose(){
  joy.removeEventListener("pointerdown",updateStick);
 }};
}
