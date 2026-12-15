// Entry: keyboard turns, seed from URL, deterministic screenshot staging.
import {newGame} from "./world.js";
import {move,choose,rest,say} from "./rules.js";
import {render} from "./render.js";
const els={map:document.getElementById("map"),hud:document.getElementById("hud"),
  log:document.getElementById("log"),menu:document.getElementById("menu"),over:document.getElementById("over")};
const params=new URLSearchParams(location.search);
let g=newGame(params.get("seed")||"MOUNTAIN-77");
function stage(shot){
  g.clueKnown=true;
  if(shot==="cover"){g.x=13;g.y=23;g.gear=["Rope","Lantern"];g.turn=124;g.food=5;g.hp=9;
    g.stats.regions=new Set([0,1,2,3,4,5,6]);
    g.menu={kind:"warden",tx:14,ty:23,title:"STONE WARDEN — ordinary gate, permanent price",
      lines:["[1] FIGHT  -2 HP, warden gone forever","[2] BRIBE  -2 food, steps aside forever",
             "[3] SNEAK  -1 torch, he waits on the return"]};
    say(g,"The Warden blocks Bramble Hollow. Every price is printed.");}
  if(shot==="climber"){g.x=25;g.y=13;g.gear=["Rope"];g.turn=41;g.food=7;
    g.menu={kind:"climber",tx:25,ty:13,title:"WOUNDED CLIMBER — help, leave, or rob",
      lines:["[1] SHARE  -2 food -> +1 torch + TRUE CLUE","[2] LEAVE  free, nothing gained",
             "[3] TAKE CRAMPONS  free gear, warden bribe locked forever"]};
    say(g,"A wounded climber at the chasm. His Crampons are loose.");}
  if(shot==="return"){g.x=31;g.y=14;g.gear=["Rope","Lantern","Crampons","Torch"];g.turn=168;g.hp=8;g.food=3;
    g.phase="back";g.grid[9][31]="x";g.grid[18][10]="+";
    g.foes.push({x:29,y:16,ch:"w",name:"Return Wolf",hp:4,dmg:1});
    g.stats.regions=new Set([0,1,2,3,4,5,6,7,8]);
    say(g,"QUEST DONE — THE PASS HAS CHANGED: rockfall seals the cave door, wolves return.");}
  if(shot==="end"){g.x=3;g.y=4;g.gear=["Rope","Lantern","Crampons","Torch"];g.turn=191;g.hp=5;g.food=0;
    g.phase="back";g.stats.kills=4;g.stats.regions=new Set([0,1,2,3,4,5,6,7]);
    g.over={win:true,text:"THE MOUNTAIN LETS YOU GO",sub:"Quest done, pass changed, you came back."};}
}
if(params.get("shot")) stage(params.get("shot"));
render(g,els);
const DIRS={ArrowUp:[0,-1],KeyW:[0,-1],KeyK:[0,-1],ArrowDown:[0,1],KeyS:[0,1],KeyJ:[0,1],
  ArrowLeft:[-1,0],KeyA:[-1,0],KeyH:[-1,0],ArrowRight:[1,0],KeyD:[1,0],KeyL:[1,0]};
addEventListener("keydown",e=>{
  if(g.over&&e.code==="Enter"){g=newGame("MOUNTAIN-"+Math.floor(Math.random()*9000+100));render(g,els);return}
  if(g.menu&&["Digit1","Digit2","Digit3"].includes(e.code)){choose(g,Number(e.code.slice(-1))-1);render(g,els);return}
  if(DIRS[e.code]){move(g,...DIRS[e.code]);render(g,els)}
  else if(e.code==="Period"){g.turn++;render(g,els)}
  else if(e.code==="KeyR"){rest(g);render(g,els)}
});
