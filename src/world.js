import * as THREE from "./three.js";

const material=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
export function createWorld(){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x070b0e);scene.fog=new THREE.FogExp2(0x070b0e,.014);
 const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.08,85);camera.position.set(0,1.65,7);
 const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.42;document.body.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0x9aabb5,0x30363a,.72));
 const solids=[],flickerLights=[];
 const wall=material(0x465156,.88),floor=material(0x343d41,.78),metal=material(0x68757b,.42,.72),warning=material(0x641f22,.7),glowRed=new THREE.MeshStandardMaterial({color:0x9b3034,emissive:0x7d171b,emissiveIntensity:2}),glowCyan=new THREE.MeshStandardMaterial({color:0x58aeb5,emissive:0x1d7b83,emissiveIntensity:1.6});
 function box(w,h,d,x,y,z,mat,collide=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);scene.add(o);if(collide)solids.push({x,z,w,d});return o}
 function point(x,y,z,color,intensity,distance){const l=new THREE.PointLight(color,intensity,distance);l.position.set(x,y,z);scene.add(l);return l}
 function sign(text,x,y,z){const c=document.createElement("canvas");c.width=512;c.height=128;const ctx=c.getContext("2d");ctx.fillStyle="#b8c5c8";ctx.font="bold 42px monospace";ctx.fillText(text,12,78);const texture=new THREE.CanvasTexture(c);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true}));sprite.position.set(x,y,z);sprite.scale.set(2.6,.65,1);scene.add(sprite)}
 // Long main corridor and maintenance wing.
 box(18,.3,42,0,-.18,-10,floor,false);box(18,.3,42,0,3.3,-10,wall,false);
 box(.4,3.5,42,-9,1.55,-10,wall);box(.4,3.5,42,9,1.55,-10,wall);
 for(let z=9;z>-31;z-=4){box(18,.12,.12,0,3.08,z,metal,false);point(0,2.85,z,0xb8c8ce,.72,10)}
 box(28,.3,18,0,-.18,-39,floor,false);box(28,.3,18,0,3.3,-39,wall,false);
 box(12,3.5,.4,-8,1.55,-48,wall);box(12,3.5,.4,8,1.55,-48,wall);box(5,3.5,.4,-11.5,1.55,-30,wall);box(5,3.5,.4,11.5,1.55,-30,wall);
 box(.4,3.5,12,-5,1.55,-38,wall);box(.4,3.5,12,5,1.55,-38,wall);
 for(let z=3;z>-27;z-=8){box(1.3,1.2,.7,-6.8,.6,z,metal,false);box(.12,1.4,.12,-6.8,1.4,z,warning,false)}
 box(2.4,1.1,1.1,6.8,.55,-13,metal,false);box(2.4,.12,1.1,6.8,1.15,-13,warning,false);
 sign("SECTOR A",-2,2.65,-7);sign("MAINTENANCE",-3,2.65,-33);sign("AUTHORIZED ONLY",-2,2.65,-46);sign("EXIT >>>",0,2.7,-43);
 const door=box(3.2,2.8,.35,0,1.4,-46.5,metal,false);door.userData.closed=true;
 // High-contrast airlock frame, warning strips and illuminated EXIT sign.
 box(.22,3.25,.42,-1.82,1.62,-46.12,metal,false);box(.22,3.25,.42,1.82,1.62,-46.12,metal,false);
 box(3.85,.24,.42,0,3.22,-46.12,metal,false);
 box(.075,2.7,.08,-1.68,1.45,-45.88,glowRed,false);box(.075,2.7,.08,1.68,1.45,-45.88,glowRed,false);
 box(1.35,.12,.08,0,2.95,-45.86,glowRed,false);
 sign("EXIT / SHLUZ",-0.1,3.65,-46.0);
 point(0,2.7,-45.2,0xd94a4e,1.8,8);
 // Luminous floor guidance strips lead through the maintenance wing.
 for(let z=-31;z>=-45;z-=2.8){box(.07,.025,.5,-4.55,.015,z,glowCyan,false);box(.07,.025,.5,4.55,.015,z,glowCyan,false)}
 box(.08,.03,10,-4.55,.02,-39,glowCyan,false);box(.08,.03,10,4.55,.02,-39,glowCyan,false);
 const key=new THREE.Group();const card=new THREE.Mesh(new THREE.BoxGeometry(.42,.06,.28),material(0x9b3437,.4,.4));key.add(card);const keyGlow=new THREE.PointLight(0xff3333,.75,2);keyGlow.position.y=.4;key.add(keyGlow);key.position.set(-2.5,1.1,-37);scene.add(key);
 const generator=new THREE.Group();generator.add(new THREE.Mesh(new THREE.BoxGeometry(1.1,1.3,.5),metal));const screen=new THREE.Mesh(new THREE.BoxGeometry(.65,.35,.04),material(0x1e6d69,.35,.1));screen.position.set(0,.25,.27);generator.add(screen);generator.position.set(3.2,.65,-38);scene.add(generator);
 point(0,2.6,-2,0x8c9da4,.9,13);point(0,2.6,-19,0x82949b,.82,12);point(0,2.6,-34,0x9a4144,.85,13);
 for(const x of [-8.7,8.7])flickerLights.push(point(x,2.6,-28,0xb13c40,1.05,12));
 const enemy=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,1.1,4,8),material(0x050607,1));body.position.y=1.05;enemy.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.32,8,8),material(0x020304));head.position.y=1.9;enemy.add(head);
 for(const x of [-.13,.13]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,6,6),new THREE.MeshBasicMaterial({color:0xb51d24}));eye.position.set(x,1.95,.28);enemy.add(eye)}enemy.position.set(2,0,-43);enemy.visible=false;scene.add(enemy);
 const flashlight=new THREE.SpotLight(0xe5f2ff,52,25,Math.PI/5,.32,1.15);flashlight.position.set(0,0,0);flashlight.target.position.set(0,0,-1);camera.add(flashlight);camera.add(flashlight.target);scene.add(camera);
 return {scene,camera,renderer,solids,key,generator,door,enemy,flashlight,flickerLights};
}
export function collides(solids,x,z,radius=.28){return solids.some(s=>x>s.x-s.w/2-radius&&x<s.x+s.w/2+radius&&z>s.z-s.d/2-radius&&z<s.z+s.d/2+radius)}
export function distanceXZ(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
