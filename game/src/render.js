// Rendering: dense ASCII map, HUD panel, priced menu, end screen. Judge-readable.
import {W,H,REGIONS,regionAt} from "./world.js";
const COLORS=["#9fd08a","#57b06a","#e8c96a","#7ab8d8","#8a7ad8","#bfe8f2","#d88a5a","#e8e0b0","#f2f2f2"];
export function render(g,els){
  const reg=regionAt(g.x,g.y), dark=reg===4&&!g.gear.includes("Lantern");
  let html="";
  for(let y=0;y<H;y++){for(let x=0;x<W;x++){
    let ch=g.grid[y][x], cls="t"+regionAt(x,y);
    const it=g.items.find(i=>!i.taken&&i.x===x&&i.y===y);
    const f=g.foes.find(f=>f.hp>0&&f.x===x&&f.y===y);
    if(it){ch=it.ch;cls="gear"}
    if(g.quest!=="beast"&&g.phase==="out"&&x===g.target.x&&y===g.target.y){ch=g.target.ch;cls="quest"}
    if(f){ch=f.ch;cls=f.warden||f.beast?"boss":"foe"}
    if(x===25&&y===13&&!g.climberMet){ch="c";cls="npc"}
    if(x===g.x&&y===g.y){ch="@";cls="hero"}
    if(dark&&Math.abs(x-g.x)+Math.abs(y-g.y)>4){ch=" ";cls="dark"}
    html+='<span class="'+cls+'">'+ch+"</span>";
  }html+="\n"}
  els.map.innerHTML=html;
  const questLine=g.phase==="back"?"QUEST DONE -> RETURN to Trailhead (1)"
    :g.quest==="relic"?"QUEST: RECOVER the Sunstone (region 8)"
    :g.quest==="curse"?"QUEST: BREAK the curse cairn (region 5)"
    :"QUEST: DRIVE OFF the Summit beast (region 9)";
  els.hud.innerHTML=
    "<b>WHEN THE MOUNTAIN CALLS</b><br>Seed <b>"+g.seed+"</b> · Turn "+g.turn+
    "<br>Region <b>"+REGIONS[reg]+"</b> / 9 · visited "+g.stats.regions.size+"/9"+
    "<br><span class=q>"+questLine+"</span>"+
    "<br>"+(g.clueKnown?g.clue:"Clue: help the wounded climber (region 4).")+
    "<br>HP <b>"+g.hp+"/"+g.maxhp+"</b> · Food "+g.food+" · Torches "+g.torch+" · Kills "+g.stats.kills+
    "<br>Gear: <b>"+(g.gear.join(" · ")||"none yet")+"</b>"+
    "<br><span class=dim>) gear gates danger · : chasm · * ice · + door · x rockfall</span>"+
    "<br><span class=dim>Move WASD/arrows/HJKL · . wait · R rest (-1 food +2 HP) · 1/2/3 choose</span>"+
    (g.phase==="back"?"<br><span class=warn>THE PASS HAS CHANGED — rockfall, new door, return wolves.</span>":"");
  els.log.innerHTML=g.log.map(l=>"<div>"+l+"</div>").join("");
  if(g.menu){els.menu.style.display="block";
    els.menu.innerHTML="<b>"+g.menu.title+"</b><br>"+g.menu.lines.join("<br>")+
      "<br><span class=dim>Every price is exact. No hidden dice. Press 1, 2 or 3.</span>";
  } else els.menu.style.display="none";
  if(g.over){els.over.style.display="flex";
    els.over.innerHTML="<div><h1>"+g.over.text+"</h1><p>"+g.over.sub+"</p><p>Seed "+g.seed+
      " · turns "+g.turn+" · regions "+g.stats.regions.size+"/9 · kills "+g.stats.kills+
      " · HP "+g.hp+"</p><p>Press Enter for a new seed.</p></div>";
  } else els.over.style.display="none";
}
export {COLORS};
