// Turn rules: movement, gear gates, priced encounters, changed return, death.
import {W,H,regionAt} from "./world.js";
const say=(g,m)=>{g.log.unshift(m);g.log=g.log.slice(0,7)};
export function tile(g,x,y){return g.grid[y]?.[x] ?? "#"}
function hurt(g,n,why){g.hp-=n;say(g,why+" (-"+n+" HP)");if(g.hp<=0){g.hp=0;g.over={win:false,text:"THE MOUNTAIN KEEPS YOU",sub:why}}}
function questDone(g){
  g.phase="back";g.grid[9][31]="x";g.grid[18][10]="+";
  g.foes.push({x:14,y:5,ch:"w",name:"Return Wolf",hp:4,dmg:1},{x:33,y:16,ch:"w",name:"Return Wolf",hp:4,dmg:1});
  say(g,"QUEST DONE — THE PASS HAS CHANGED: rockfall seals the cave door, a new door opens, wolves return.");
}
function foeAt(g,x,y){return g.foes.find(f=>f.hp>0&&f.x===x&&f.y===y)}
function attack(g,f){
  const dmg=f.beast?(g.gear.includes("Torch")?4:1):2; f.hp-=dmg;
  say(g,"You hit "+f.name+" for "+dmg+" (HP "+Math.max(0,f.hp)+").");
  if(f.beast&&f.hp<=2&&g.phase==="out"){f.hp=0;say(g,"The beast flees the torchlight!");questDone(g);return}
  if(f.hp<=0){g.stats.kills++;say(g,f.name+" falls.")}
}
export function choose(g,i){
  const m=g.menu; if(!m) return; g.menu=null; g.turn++;
  if(m.kind==="warden"){
    g.wardenMet=true; const w=g.foes.find(f=>f.warden);
    if(i===0){w.hp=0;hurt(g,2,"You fight the Stone Warden and win, bleeding")}
    if(i===1&&g.wardenBribeLocked){say(g,"The Warden smells the stolen Crampons. No bribe. Fight or sneak.")}
    else if(i===1){g.food=Math.max(0,g.food-2);w.hp=0;say(g,"Bribed with 2 food. The Warden steps aside forever.")}
    if(i===2){g.torch=Math.max(0,g.torch-1);g.x=m.tx;g.y=m.ty;say(g,"You sneak past for 1 torch. The Warden waits on your way back.")}
  }
  if(m.kind==="climber"){
    g.climberMet=true;
    if(i===0){g.food=Math.max(0,g.food-2);g.torch++;g.clueKnown=true;say(g,"Shared 2 food: +1 torch and the true clue, spoken plainly.")}
    if(i===1)say(g,"You leave the climber to the cold. The pass notices.");
    if(i===2){if(!g.gear.includes("Crampons"))g.gear.push("Crampons");g.wardenBribeLocked=true;say(g,"Took his Crampons. The Warden will never take your bribe now.")}
  }
  if(m.kind==="chasm"){
    if(i===0){g.x=m.tx;g.y=m.ty;say(g,g.gear.includes("Rope")?"Rope bridge: crossed free.":"You cross on the old planks.")}
    if(i===1){g.x=m.tx;g.y=m.ty;hurt(g,2,"You climb the chasm wall barehanded")}
    if(i===2)say(g,"You turn back from the chasm.");
  }
  endTurn(g);
}
function encounter(g,kind,tx,ty){
  if(kind==="warden") g.menu={kind,tx,ty,title:"STONE WARDEN — ordinary gate, permanent price",
    lines:["[1] FIGHT  -2 HP, warden gone forever",
           g.wardenBribeLocked?"[2] BRIBE  LOCKED — you robbed the climber":"[2] BRIBE  -2 food, steps aside forever",
           "[3] SNEAK  -1 torch, he waits on the return"]};
  if(kind==="climber") g.menu={kind,tx,ty,title:"WOUNDED CLIMBER — help, leave, or rob",
    lines:["[1] SHARE  -2 food -> +1 torch + TRUE CLUE","[2] LEAVE  free, nothing gained",
           "[3] TAKE CRAMPONS  free gear, warden bribe locked forever"]};
  if(kind==="chasm") g.menu={kind,tx,ty,title:"CHASM — gear decides the price",
    lines:[g.gear.includes("Rope")?"[1] ROPE BRIDGE  free (Rope owned)":"[1] OLD PLANKS  free, one crossing only",
           "[2] CLIMB  -2 HP, always works","[3] TURN BACK  free, long way round"]};
}
export function move(g,dx,dy){
  if(g.over||g.menu) return;
  const nx=g.x+dx, ny=g.y+dy, t=tile(g,nx,ny);
  if(nx<1||ny<1||nx>=W-1||ny>=H-1||t==="#"||t==="x"){say(g,t==="x"?"Rockfall. The old door is gone.":"Stone. No way through.");return}
  const f=foeAt(g,nx,ny);
  if(f){g.turn++; if(f.warden&&!g.wardenMet){encounter(g,"warden",nx,ny);return} attack(g,f); endTurn(g); return}
  if(t===":"&&!g.chasmCrossed){encounter(g,"chasm",nx,ny);g.chasmCrossed=true;return}
  g.x=nx;g.y=ny;g.turn++;
  if(t==="*"&&!g.gear.includes("Crampons")){const sx=nx+dx,sy=ny+dy;if(tile(g,sx,sy)!=="#"){g.x=sx;g.y=sy;say(g,"Ice! No Crampons — you slide a tile.")}}
  if(t===":"&&!g.gear.includes("Rope")) hurt(g,1,"Unroped on the chasm edge");
  const it=g.items.find(i=>i.x===g.x&&i.y===g.y&&!i.taken);
  if(it){it.taken=true;if(it.name==="Food cache"){g.food+=3;say(g,"Food cache +3 food.")}else{g.gear.push(it.name);say(g,"Gear: "+it.name+" — "+it.gate+".")}}
  if(g.x===25&&g.y===13&&!g.climberMet) encounter(g,"climber",g.x,g.y);
  if(g.phase==="out"&&g.quest!=="beast"&&g.x===g.target.x&&g.y===g.target.y){
    if(g.quest==="curse"&&!g.gear.includes("Lantern")) say(g,"The cairn drinks the dark. You need Lantern light.");
    else questDone(g);
  }
  if(g.phase==="back"&&g.x===3&&g.y===4) g.over={win:true,text:"THE MOUNTAIN LETS YOU GO",sub:"Quest done, pass changed, you came back."};
  g.stats.regions.add(regionAt(g.x,g.y));
  endTurn(g);
}
export function rest(g){if(g.over||g.menu)return;g.turn++;if(g.food>0){g.food--;g.hp=Math.min(g.maxhp,g.hp+2);say(g,"Rest: -1 food, +2 HP.")}else hurt(g,1,"No food to rest on");endTurn(g)}
function endTurn(g){
  if(g.over) return;
  if(g.turn>0&&g.turn%20===0){if(g.food>0){g.food--;say(g,"Hunger: -1 food.")}else hurt(g,1,"Starving")}
  for(const f of g.foes){ if(f.hp<=0||f.warden) continue;
    const d=Math.abs(f.x-g.x)+Math.abs(f.y-g.y);
    if(d===1) hurt(g,f.dmg,f.name+" hits you");
    else if(d<7){const nx=f.x+Math.sign(g.x-f.x),ny=f.y+Math.sign(g.y-f.y);
      if(tile(g,nx,f.y)!=="#"&&!foeAt(g,nx,f.y))f.x=nx; else if(tile(g,f.x,ny)!=="#"&&!foeAt(g,f.x,ny))f.y=ny;}
    if(g.over) return;
  }
}
export {say};
