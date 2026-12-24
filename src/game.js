import * as THREE from "./three.js";
import {createWorld,collides,distanceXZ} from "./world.js";
import {createControls} from "./controls.js";

const $=id=>document.getElementById(id);
export function startGame(){
 const world=createWorld(),{scene,camera,renderer,solids,key,generator,door,enemy,flashlight,flickerLights}=world;
 const clock=new THREE.Clock(),controls=createControls({camera,canvas:renderer.domElement,onUse:interact,onFlash:toggleFlash,onPause:togglePause});
 const state={started:false,paused:false,hasKey:false,power:false,flashOn:true,battery:100,enemyActive:false,finished:false,doorProgress:0};
 let waypoint={label:"КЛЮЧ-КАРТА",x:-2.5,z:-37},waypointTick=0;
 function hint(text){$("hint").textContent=text}
 function objective(text){$("objective").textContent=text}
 function updateWaypoint(now){if(!waypoint||now-waypointTick<450)return;waypointTick=now;const dx=waypoint.x-camera.position.x,dz=waypoint.z-camera.position.z,dist=Math.hypot(dx,dz);const yaw=camera.rotation.y,fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw),forward=dx*fx+dz*fz,right=dx*rx+dz*rz;const dir=Math.abs(right)>Math.abs(forward)*.55?(right>0?"СПРАВА":"СЛЕВА"):(forward>0?"ВПЕРЁД":"ПОЗАДИ");$("objective").textContent="ЦЕЛЬ: "+waypoint.label+" · "+dir+" · "+Math.round(dist)+" м"}
 function inventory(){ $("inventory").textContent="СНАРЯЖЕНИЕ: ФОНАРЬ · "+(state.hasKey?"КЛЮЧ-КАРТА":"ПУСТО") }
 function finish(success){state.paused=true;state.finished=true;$("ending").classList.remove("hidden");$("endTitle").textContent=success?"ЭВАКУАЦИЯ УСПЕШНА":"СВЯЗЬ ПРЕРВАНА";$("endText").textContent=success?"Вы открыли шлюз и покинули Объект 09. Но камеры продолжали запись даже после отключения питания.":"Сущность настигла вас в техническом секторе. Последний сигнал с камеры: неизвестный силуэт рядом с объективом."}
 function interact(){if(!state.started||state.paused||state.finished)return;const p=camera.position;
  if(!state.hasKey&&distanceXZ(p,key.position)<2.2){state.hasKey=true;scene.remove(key);inventory();waypoint={label:"ГЕНЕРАТОР",x:3.2,z:-38};objective("Ключ-карта получена. Генератор справа в техническом секторе.");hint("КЛЮЧ-КАРТА ПОЛУЧЕНА");return}
  if(!state.power&&distanceXZ(p,generator.position)<2.4){if(!state.hasKey){hint("ДОСТУП ЗАПРЕЩЁН. НУЖНА КЛЮЧ-КАРТА");return}state.power=true;waypoint={label:"ШЛЮЗ / EXIT",x:0,z:-46.5};generator.children[1].material=new THREE.MeshStandardMaterial({color:0x35d6a0,emissive:0x0b382a,roughness:.25});state.enemyActive=true;enemy.visible=true;enemy.position.set(1,0,-44);$("state").textContent="POWER: ONLINE";objective("Питание восстановлено. Доберитесь до шлюза.");hint("ПИТАНИЕ ВОССТАНОВЛЕНО. ДВИЖЕНИЕ В СЕКТОРЕ");return}
  if(distanceXZ(p,{x:0,z:-45.5})<3){if(!state.hasKey||!state.power){hint("ШЛЮЗ ЗАБЛОКИРОВАН. НУЖНЫ КАРТА И ПИТАНИЕ");return}hint("ШЛЮЗ ОТКРЫВАЕТСЯ...");return}
  hint("НИЧЕГО НЕ ОБНАРУЖЕНО. ПОДОЙДИТЕ БЛИЖЕ К ОБЪЕКТУ")
 }
 function toggleFlash(){if(state.battery<=0){hint("БАТАРЕЯ ФОНАРЯ РАЗРЯЖЕНА");return}state.flashOn=!state.flashOn;flashlight.intensity=state.flashOn?35:0;$("flash").innerHTML=state.flashOn?"СВЕТ<br><small>ON</small>":"СВЕТ<br><small>OFF</small>";$("flash").classList.toggle("active",state.flashOn)}
 function togglePause(){if(!state.started||state.finished)return;state.paused=!state.paused;$("pauseScreen").classList.toggle("hidden",!state.paused)}
 function update(dt){
  if(!state.started||state.paused||state.finished)return;
  updateWaypoint(performance.now());
  const forward=new THREE.Vector3(-Math.sin(camera.rotation.y),0,-Math.cos(camera.rotation.y)),right=new THREE.Vector3(Math.cos(camera.rotation.y),0,-Math.sin(camera.rotation.y));
  const velocity=forward.multiplyScalar(-controls.move.y).add(right.multiplyScalar(controls.move.x));if(velocity.length()>1)velocity.normalize();
  const speed=4.4*dt,nx=camera.position.x+velocity.x*speed,nz=camera.position.z+velocity.z*speed;
  if(!collides(solids,nx,camera.position.z))camera.position.x=nx;if(!collides(solids,camera.position.x,nz))camera.position.z=nz;
  controls.applyRotation();
  if(state.flashOn){state.battery=Math.max(0,state.battery-dt*.12);if(state.battery===0){state.flashOn=false;flashlight.intensity=0;$("flash").innerHTML="СВЕТ<br><small>OFF</small>";hint("БАТАРЕЯ ФОНАРЯ РАЗРЯЖЕНА")}}
  $("battery").style.width=state.battery+"%";
  if(state.enemyActive){const dx=camera.position.x-enemy.position.x,dz=camera.position.z-enemy.position.z,d=Math.hypot(dx,dz);if(d>1.15){const speed=1.05+Math.max(0,13-d)*.13;enemy.position.x+=dx/Math.max(d,.01)*dt*speed;enemy.position.z+=dz/Math.max(d,.01)*dt*speed}enemy.lookAt(camera.position.x,0,camera.position.z);if(d<1.25)finish(false)}
  for(const light of flickerLights)light.intensity=.34+Math.random()*.42;
  if(state.power&&distanceXZ(camera.position,{x:0,z:-45.5})<3&&state.hasKey){state.doorProgress=Math.min(1,state.doorProgress+dt*.65);door.position.y=1.4+state.doorProgress*2.9;if(state.doorProgress>=1)finish(true)}
 }
 function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera)}
 $("begin").addEventListener("click",()=>{state.started=true;$("intro").classList.add("hidden");hint("СМЕНА НАЧАЛАСЬ. ИДИТЕ ПО КОРИДОРУ К СЕКТОРУ A")},{once:true});
 window.addEventListener("below-start",()=>{state.started=true;hint("СМЕНА НАЧАЛАСЬ. ПРОВЕРЬТЕ СЕКТОР A")},{once:true});
 $("resume").addEventListener("click",()=>{state.paused=false;$("pauseScreen").classList.add("hidden")});
 $("again").addEventListener("click",()=>location.reload());
 addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.35))});
 document.addEventListener("visibilitychange",()=>{if(document.hidden&&state.started&&!state.paused&&!state.finished)togglePause()});
 frame();
 return {state,world};
}
