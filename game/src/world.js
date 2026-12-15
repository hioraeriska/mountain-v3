// World generation: seeded nine-region mountain pass, quest, gear gates.
export const W = 63, H = 27;
export const REGIONS = [
  "1 Trailhead","2 Pinewood","3 Lantern Shrine","4 Chasm Crossing","5 Dark Caves",
  "6 Ice Field","7 Bramble Hollow","8 Old Shrine","9 Summit"];
const TERRAIN = [".","t","^","~","#","*","%","^","A"];
export function hashSeed(s){let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function rng(seed){let a=hashSeed(seed);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const regionAt=(x,y)=>Math.min(2,Math.floor(y/9))*3+Math.min(2,Math.floor(x/21));
export function buildWorld(seed){
  const r=rng(seed), grid=[];
  for(let y=0;y<H;y++){grid.push([]);for(let x=0;x<W;x++){
    const reg=regionAt(x,y); let ch=".";
    if(x===0||y===0||x===W-1||y===H-1) ch="#";
    else if(x%21===0||y%9===0) ch="#";
    else if(r()<0.16) ch=TERRAIN[reg];
    else if(r()<0.05) ch=",";
    grid[y].push(ch);
  }}
  // Doors between the nine regions (seeded positions, always connected).
  const doors=[[21,4],[42,5],[10,9],[31,9],[52,9],[21,13],[42,14],[10,18],[31,18],[52,18],[21,22],[42,23]];
  for(const [x,y] of doors) grid[y][x]="+";
  // Chasm band across region 4 with one rope bridge; ice sheet in region 6.
  for(let y=10;y<18;y++){grid[y][34]=":";grid[y][35]=":"}
  grid[13][34]="=";grid[13][35]="=";
  for(let y=10;y<18;y++)for(let x=44;x<61;x++) if(r()<0.55) grid[y][x]="*";
  const quest=["relic","curse","beast"][hashSeed(seed)%3];
  const items=[
    {x:26,y:4,ch:")",name:"Rope",gate:"cross chasms free"},
    {x:48,y:3,ch:")",name:"Lantern",gate:"see in Dark Caves"},
    {x:28,y:15,ch:")",name:"Crampons",gate:"no slide on ice"},
    {x:16,y:21,ch:")",name:"Torch",gate:"beast takes 4 dmg"},
    {x:8,y:14,ch:"!",name:"Food cache",gate:"+3 food"},
    {x:55,y:22,ch:"!",name:"Food cache",gate:"+3 food"}];
  const foes=[
    {x:18,y:6,ch:"b",name:"Bat",hp:3,dmg:1},{x:38,y:6,ch:"w",name:"Wolf",hp:4,dmg:1},
    {x:24,y:20,ch:"w",name:"Wolf",hp:4,dmg:1},{x:50,y:15,ch:"b",name:"Bat",hp:3,dmg:1},
    {x:14,y:23,ch:"W",name:"Stone Warden",hp:5,dmg:2,warden:true}];
  const target = quest==="relic" ? {x:52,y:22,ch:"$",label:"Sunstone relic"}
    : quest==="curse" ? {x:31,y:13,ch:"C",label:"Cursed cairn"}
    : {x:54,y:23,ch:"B",label:"Summit beast",hp:6,dmg:2,beast:true};
  if(quest==="beast") foes.push(target);
  const clue = quest==="relic" ? "TRUE CLUE: SUNSTONE, OLD SHRINE (8). THE CHASM TAKES THE UNROPED."
    : quest==="curse" ? "TRUE CLUE: CAIRN, DARK CAVES (5). IT ONLY BREAKS BY LANTERN LIGHT."
    : "TRUE CLUE: BEAST, SUMMIT (9). TORCH FIRE DRIVES IT OFF AT 2 HP.";
  return {grid,items,foes,target,quest,clue,doors};
}
export function newGame(seed){
  const w=buildWorld(seed);
  return {...w,seed,x:3,y:4,hp:10,maxhp:10,food:8,torch:2,turn:0,gear:[],
    phase:"out",menu:null,over:null,clueKnown:false,wardenMet:false,climberMet:false,
    log:["The pass calls. Cross nine regions, finish the quest, come back changed."],
    stats:{kills:0,regions:new Set([0])}};
}
