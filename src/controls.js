export function createControls({camera,canvas,onUse,onFlash,onPause}){
 const move={x:0,y:0};
 let yaw=camera.rotation.y||0,pitch=camera.rotation.x||0,joyId=null,lookId=null,lastX=0,lastY=0;
 const joy=document.getElementById("joy"),stick=document.getElementById("stick");
 const keys=new Set();

 function updateStick(e){
  const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;
  const len=Math.hypot(dx,dy),max=Math.max(1,Math.min(r.width,r.height)*.34);
  if(len>max){dx=dx/len*max;dy=dy/len*max}
  stick.style.transform="translate("+dx+"px,"+dy+"px)";
  move.x=dx/max;move.y=dy/max;
 }
 function stopJoy(e){
  if(e.pointerId===joyId){joyId=null;move.x=0;move.y=0;stick.style.transform="translate(0,0)"}
 }
 joy.addEventListener("pointerdown",e=>{e.preventDefault();joyId=e.pointerId;joy.setPointerCapture(e.pointerId);updateStick(e)});
 joy.addEventListener("pointermove",e=>{if(e.pointerId===joyId){e.preventDefault();updateStick(e)}});
 joy.addEventListener("pointerup",stopJoy);joy.addEventListener("pointercancel",stopJoy);joy.addEventListener("lostpointercapture",stopJoy);

 // Listen on document rather than the WebGL canvas: mobile browsers can retarget
 // touch events when the HUD or fullscreen layer is involved.
 function lookDown(e){
  if(e.pointerType==="mouse"&&e.button!==0)return;
  if(e.target.closest("#joy, .actions, .fullscreen-btn, .overlay, button"))return;
  if(e.clientX<innerWidth*.38)return;
  lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;
 }
 function lookMove(e){
  if(e.pointerId!==lookId)return;
  const dx=e.clientX-lastX,dy=e.clientY-lastY;
  lastX=e.clientX;lastY=e.clientY;
  yaw-=dx*.0042;
  pitch=Math.max(-1.22,Math.min(1.22,pitch-dy*.0035));
 }
 function lookUp(e){if(e.pointerId===lookId)lookId=null}
 document.addEventListener("pointerdown",lookDown,{passive:false});
 document.addEventListener("pointermove",lookMove,{passive:false});
 document.addEventListener("pointerup",lookUp);
 document.addEventListener("pointercancel",lookUp);

 function keyDown(e){
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","w","a","s","d","W","A","S","D"].includes(e.key))e.preventDefault();
  keys.add(e.key.toLowerCase());
 }
 function keyUp(e){keys.delete(e.key.toLowerCase())}
 window.addEventListener("keydown",keyDown);window.addEventListener("keyup",keyUp);
 document.getElementById("use").addEventListener("click",onUse);
 document.getElementById("flash").addEventListener("click",onFlash);
 document.getElementById("pause").addEventListener("click",onPause);
 function applyRotation(){
  const kx=(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0);
  const ky=(keys.has("w")||keys.has("arrowup")?1:0)-(keys.has("s")||keys.has("arrowdown")?1:0);
  if(kx||ky){move.x=kx;move.y=-ky}
  else if(!joyId){move.x=0;move.y=0}
  camera.rotation.order="YXZ";camera.rotation.y=yaw;camera.rotation.x=pitch;
 }
 return {move,applyRotation,dispose(){
  document.removeEventListener("pointerdown",lookDown);
  document.removeEventListener("pointermove",lookMove);
  document.removeEventListener("pointerup",lookUp);
  document.removeEventListener("pointercancel",lookUp);
  window.removeEventListener("keydown",keyDown);window.removeEventListener("keyup",keyUp);
 }};
}
