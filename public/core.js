(function(root){'use strict';
const ENDPOINTS={site:'https://jazzyjonah.github.io/duke-basketball/',repo:'https://raw.githubusercontent.com/JazzyJonah/duke-basketball/main/site/data.js',schedule:'https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/teams/150/schedule?season=2027&seasontype=2'};
const number=x=>x===null||x===undefined||x===''?null:(Number.isFinite(Number(x))?Number(x):null);
const key=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const aliases={army:'armywestpoint',coastal:'coastalcarolina',michiganst:'michiganstate',washingtonst:'washingtonstate',grambling:'gramblingstate',cal:'california',californiagoldenbears:'california',duke:'duke'};
const canon=x=>aliases[key(x)]||key(x);
const safeUrl=u=>{try{const p=new URL(u);return p.protocol==='https:'?p.href:'';}catch{return '';}};
function extract(text){
 if(typeof text!=='string'||text.length>10000000)throw Error('Source exceeds size limit');
 let start=text.indexOf('globalThis.DUKE_DATA');if(start<0)throw Error('No DUKE_DATA snapshot found');start=text.indexOf('=',start)+1;
 while(/\s/.test(text[start]||''))start++;if(text[start]!=='{')throw Error('Expected a JSON object');
 let depth=0,string=false,escape=false;
 for(let i=start;i<text.length;i++){const c=text[i];if(string){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')string=false;}else if(c==='"')string=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0)return JSON.parse(text.slice(start,i+1));}
 throw Error('Incomplete source JSON');
}
function validDate(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d));}
function gameDate(value){if(typeof value!=='string')return '';if(/^\d{4}-\d{2}-\d{2}$/.test(value))return value;const d=new Date(value);if(Number.isNaN(d.valueOf()))return '';const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).map(p=>[p.type,p.value]));return `${parts.year}-${parts.month}-${parts.day}`;}
function player(p){
 const name=String(p.name||p.id||'').trim();if(!name||name.length>150)return null;
 const q={name,starter:p.starter===true};for(const f of ['pts','reb','ast','stl','blk','to','pf','orb','drb','sec']){q[f]=number(p[f]);if(q[f]!==null&&(q[f]<0||q[f]>5000))q[f]=null;}
 for(const f of ['fg','three','ft'])q[f]=/^\d+\s*-\s*\d+$/.test(p[f]||'')?p[f].replace(/\s/g,''):null;
 return q;
}
function normalize(raw,label,url){
 if(!raw||raw.season!==2027||!Array.isArray(raw.games)||raw.games.length>100)throw Error('Expected 2026–27 Duke dataset');
 const games=[];const seen=new Set();
 for(const g of raw.games){if(!validDate(g.date)||g.date<'2026-07-01'||g.date>'2027-01-06')continue;
 const score=number(g.duke),oppScore=number(g.oppScore);if(score===null||oppScore===null||score===oppScore||score<0||score>250||oppScore<0||oppScore>250)continue;
 const id=String(g.id||g.date+'-'+canon(g.opp));if(seen.has(id))throw Error('Duplicate source game');seen.add(id);
 const players=(Array.isArray(g.players)?g.players:[]).map(player).filter(Boolean);
 const ptsComplete=players.length>=5&&players.every(p=>p.pts!==null)&&players.reduce((s,p)=>s+p.pts,0)===score;
 const pNames=players.map(p=>key(p.name));if(new Set(pNames).size!==players.length)throw Error('Duplicate player in box');
 const team={};for(const f of ['reb','ast','stl','blk','to','orb','drb','paint','fastBreak','secondChance','bench','offTurnovers'])team[f]=number(g.team?.[f]);for(const f of ['fg','three','ft'])team[f]=g.team?.[f]||null;
 games.push({id,date:g.date,opp:String(g.opp||'Unknown opponent'),duke:score,oppScore,players,boxComplete:ptsComplete,venue:String(g.venue||''),neutral:g.neutral===true||g.neutralSite===true,team,source:safeUrl(g.source||url),officialBoxSource:safeUrl(g.officialBoxSource||((g.source||'').startsWith('https://goduke.com/')?g.source:'')),reference:safeUrl(g.reference||g.source||url),provider:String(g.provider||label),quality:String(g.quality||'source snapshot'),rank:number(g.rank),oppRank:number(g.oppRank),notes:(g.notes||[]).filter(x=>typeof x==='string').slice(0,6)});
 }
 if(!games.length)throw Error('No completed entry-season games found');
 games.sort((a,b)=>a.date.localeCompare(b.date));return {season:2027,asOf:validDate(raw.asOf)?raw.asOf:games.at(-1).date,games,provider:label,source:url};
}
function choose(candidates,previous){
 const sorted=[...candidates,previous].filter(Boolean).sort((a,b)=>b.games.at(-1).date.localeCompare(a.games.at(-1).date)||b.games.length-a.games.length||b.asOf.localeCompare(a.asOf)||b.games.filter(g=>g.boxComplete).length-a.games.filter(g=>g.boxComplete).length);
 let best=sorted[0];if(!best&&previous)return structuredClone(previous);if(!best)throw Error('No valid snapshot');best=structuredClone(best);
 for(const other of [...sorted.slice(1),previous].filter(Boolean))for(const g of other.games){
  let old=best.games.find(x=>x.id===g.id||(x.date===g.date&&canon(x.opp)===canon(g.opp)));
  if(!old){best.games.push(structuredClone(g));continue;}
  if(!old.boxComplete&&g.boxComplete&&old.duke===g.duke&&old.oppScore===g.oppScore){old.players=structuredClone(g.players);old.boxComplete=true;old.source=g.source;old.officialBoxSource=g.officialBoxSource;old.provider=g.provider;old.team=g.team;old.quality=g.quality;}
 }
 best.games.sort((a,b)=>a.date.localeCompare(b.date));return best;
}
function espnSchedule(raw){
 const season=number(raw?.season?.year);if(season!==2027)throw Error('ESPN schedule is not season 2027');
 const out=[];for(const e of raw.events||[]){const c=e.competitions?.[0];if(!c)continue;const ours=c.competitors?.find(t=>String(t.team?.id)==='150'),opp=c.competitors?.find(t=>String(t.team?.id)!=='150');if(!ours||!opp)continue;
 const date=gameDate(e.date||c.date||'');if(!validDate(date)||date<'2026-07-01'||date>'2027-01-06')continue;
 if(!(c.status?.type?.completed||e.status?.type?.completed))continue;
 const value=t=>number(typeof t.score==='object'?t.score.value:t.score);if(value(ours)===null||value(opp)===null)continue;
 out.push({id:String(e.id),date,opp:opp.team.shortDisplayName||opp.team.displayName,duke:value(ours),oppScore:value(opp),players:[],venue:c.venue?.fullName||'',neutral:!!c.neutralSite,rank:ours.curatedRank?.current,oppRank:opp.curatedRank?.current,source:`https://www.espn.com/mens-college-basketball/game/_/gameId/${e.id}`});}
 return out;
}
function espnBox(raw,game){
 const team=raw.boxscore?.players?.find(t=>String(t.team?.id)==='150');if(!team)throw Error('ESPN Duke box missing');
 const players=[];for(const s of team.statistics||[]){const labels=s.labels||s.keys||[];for(const a of s.athletes||[]){if(a.didNotPlay)continue;const row=Object.fromEntries(labels.map((k,i)=>[String(k).toUpperCase(),a.stats?.[i]]));const p={name:a.athlete?.displayName,starter:!!a.starter,pts:row.PTS,reb:row.REB,ast:row.AST,stl:row.STL,blk:row.BLK,to:row.TO,pf:row.PF,orb:row.OREB,drb:row.DREB,fg:row.FG,three:row['3PT'],ft:row.FT};const min=row.MIN;if(min!==undefined){const parts=String(min).split(':');p.sec=Number(parts[0])*60+Number(parts[1]||0);}players.push(p);}}
 const dates=raw.header?.competitions?.[0];if(raw.header?.id&&String(raw.header.id)!==String(game.id))throw Error('ESPN event identity mismatch');if(dates?.date&&gameDate(dates.date)!==game.date)throw Error('ESPN summary date mismatch');const opponents=dates?.competitors?.filter(t=>String(t.team?.id)!=='150');if(opponents?.[0]?.team?.displayName&&canon(opponents[0].team.shortDisplayName||opponents[0].team.displayName)!==canon(game.opp))throw Error('ESPN opponent mismatch');for(const t of dates?.competitors||[]){const score=number(typeof t.score==='object'?t.score.value:t.score);if(score!==null&&score!==(String(t.team?.id)==='150'?game.duke:game.oppScore))throw Error('ESPN final score mismatch');}
 const result=normalize({season:2027,asOf:game.date,games:[{...game,players,provider:'ESPN',source:`https://www.espn.com/mens-college-basketball/game/_/gameId/${game.id}`,officialBoxSource:game.officialBoxSource||((game.source||'').startsWith('https://goduke.com/')?game.source:''),quality:'ESPN final box'}]},'ESPN',game.source).games[0];if(!result.boxComplete)throw Error('ESPN player points do not match final score');return result;
}
function officialBox(text,game){
 const script=text.match(/<script[^>]*id=["']__NUXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i);if(!script)throw Error('Official structured box missing');const flat=JSON.parse(script[1]);if(!Array.isArray(flat)||flat.length>100000)throw Error('Official data format changed');const memo=new Map();let count=0;
 function read(i,depth=0){if(i<0)return null;if(depth>50||++count>200000)throw Error('Official structure too deep');if(memo.has(i))return memo.get(i);const v=flat[i];if(v===null||typeof v!=='object')return v;const o=Array.isArray(v)?[]:{};memo.set(i,o);for(const [k,x] of Object.entries(v)){if(['__proto__','constructor','prototype'].includes(k))continue;o[k]=typeof x==='number'?read(x,depth+1):x;}return o;}
 const d=read(0),teams=[d.homeTeam,d.visitingTeam],ours=teams.find(t=>/^duke$/i.test(t?.name||'')),other=teams.find(t=>t&&t!==ours);if(!ours||!other||number(ours.scoreSummary?.score)!==game.duke||number(other.scoreSummary?.score)!==game.oppScore||canon(other.name)!==canon(game.opp))throw Error('Official box identity or score mismatch');
 const gd=String(d.gameDate||'').split('/');if(gd.length===3){let [m,day,y]=gd;const date=`${y.length===2?'20'+y:y}-${m.padStart(2,'0')}-${day.padStart(2,'0')}`;if(date!==game.date)throw Error('Official box date mismatch');}
 const players=(ours.players||[]).filter(p=>number(p.gamePlayed)===1).map(p=>{const s=p.stats||{};return {name:p.playerFirstLastName||(p.name||'').split(',').reverse().map(x=>x.trim()).join(' '),pts:s.totalPointsScored,reb:s.totalRebounds,ast:s.assists,stl:s.steals,blk:s.blockedShots,to:s.turnovers,pf:s.personalFouls,sec:number(s.minutesPlayed)*60+number(s.secondsPlayed||0),fg:s.totalFieldGoalsMade+'-'+s.totalFieldGoalsAttempted,three:s.threePointFieldGoalsMade+'-'+s.threePointFieldGoalsAttempted,ft:s.freeThrowsMade+'-'+s.freeThrowsAttempted,starter:number(p.gameStarted)===1};});
 const out=normalize({season:2027,asOf:game.date,games:[{...game,players,provider:'Duke Athletics',source:game.officialBoxSource||game.source,quality:'Duke Athletics structured box'}]},'Duke Athletics',game.source).games[0];if(!out.boxComplete)throw Error('Official box points do not reconcile');return out;
}
function aggregate(data){
 const by=new Map(),complete=data.games.filter(g=>g.boxComplete);for(const g of complete)for(const p of g.players){if(p.sec===0&&p.pts===0)continue;let row=by.get(p.name);if(!row){row={name:p.name,gp:0,pts:0,reb:0,ast:0,stl:0,blk:0,fgm:0,fga:0,tpm:0,tpa:0,ftm:0,fta:0,missing:[],doubleDoubles:[],high:0,sources:[]};by.set(p.name,row);}row.gp++;for(const k of ['pts','reb','ast','stl','blk']){if(p[k]===null){if(!row.missing.includes(k))row.missing.push(k);}else row[k]+=p[k];}for(const [k,a,b] of [['fg','fgm','fga'],['three','tpm','tpa'],['ft','ftm','fta']]){const m=(p[k]||'').match(/^(\d+)-(\d+)$/);if(m){row[a]+=Number(m[1]);row[b]+=Number(m[2]);}else if(!row.missing.includes(a))row.missing.push(a);}row.high=Math.max(row.high,p.pts||0);if(['pts','reb','ast','stl','blk'].filter(k=>p[k]!==null&&p[k]>=10).length>=2)row.doubleDoubles.push({date:g.date,opp:g.opp,source:g.source});row.sources.push(g.source);}
 const players=[...by.values()].map(p=>{for(const k of p.missing){p[k]=null;const attempt={fgm:'fga',tpm:'tpa',ftm:'fta'}[k];if(attempt)p[attempt]=null;}return {...p,ppg:p.pts===null?null:p.pts/p.gp,rpg:p.reb===null?null:p.reb/p.gp,apg:p.ast===null?null:p.ast/p.gp};}).sort((a,b)=>(b.ppg||0)-(a.ppg||0));
 return {players,coverage:complete.length,total:data.games.length,full:complete.length===data.games.length,wins:data.games.filter(g=>g.duke>g.oppScore).length,losses:data.games.filter(g=>g.duke<g.oppScore).length,scored:data.games.reduce((s,g)=>s+g.duke,0),allowed:data.games.reduce((s,g)=>s+g.oppScore,0)};
}
function changes(old,next){if(!old)return ['First source snapshot loaded.'];const out=[];for(const g of next.games){const a=old.games.find(x=>x.id===g.id);if(!a)out.push(`New final: ${g.opp}, ${g.duke}–${g.oppScore} (${g.date}).`);else if(JSON.stringify(a.players)!==JSON.stringify(g.players)||a.duke!==g.duke||a.oppScore!==g.oppScore)out.push(`Updated box: ${g.opp} (${g.date}).`);}return out.length?out:['No statistical changes since the last check.'];}
async function fetchText(fetcher,url){const r=await fetcher(url,{cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error(`HTTP ${r.status}`);const t=await r.text();if(t.length>10000000)throw Error('Response too large');return t;}
async function refresh(previous,{fetcher=fetch,official=true}={}){
 const reports=[],candidates=[];await Promise.all(Object.entries({site:ENDPOINTS.site,repo:ENDPOINTS.repo}).map(async([id,url])=>{try{const data=normalize(extract(await fetchText(fetcher,url)),id==='site'?'Blue Devil Index website':'Blue Devil Index repository',url);candidates.push(data);reports.push({name:data.provider,url,status:'ok',asOf:data.asOf,latest:data.games.at(-1).date});}catch(e){reports.push({name:id==='site'?'Blue Devil Index website':'Blue Devil Index repository',url,status:'failed',error:e.message});}}));
 let data=choose(candidates,previous);let espnGames=[];try{const payload=JSON.parse(await fetchText(fetcher,ENDPOINTS.schedule));espnGames=espnSchedule(payload);if(!espnGames.length)throw Error('No completed eligible games returned');const es=normalize({season:2027,asOf:espnGames.at(-1).date,games:espnGames},'ESPN schedule',ENDPOINTS.schedule);data=choose([data,es],previous);reports.push({name:'ESPN schedule',url:ENDPOINTS.schedule,status:'ok',latest:es.games.at(-1).date});}catch(e){reports.push({name:'ESPN schedule',url:ENDPOINTS.schedule,status:'failed',error:e.message});}
 const targets=data.games.filter(g=>!g.boxComplete||g.date===data.games.at(-1).date).slice(-8);
 for(let offset=0;offset<targets.length;offset+=3)await Promise.all(targets.slice(offset,offset+3).map(async game=>{const i=data.games.indexOf(game);try{const url=`https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/summary?event=${encodeURIComponent(game.id)}`;data.games[i]=espnBox(JSON.parse(await fetchText(fetcher,url)),game);reports.push({name:`ESPN box · ${game.opp}`,url,status:'ok'});return;}catch(e){reports.push({name:`ESPN box · ${game.opp}`,status:'failed',error:e.message});}
 const officialUrl=game.officialBoxSource||game.source;if(official&&officialUrl.startsWith('https://goduke.com/')){try{data.games[i]=officialBox(await fetchText(fetcher,officialUrl),game);reports.push({name:`Duke Athletics · ${game.opp}`,url:officialUrl,status:'ok'});}catch(e){reports.push({name:`Duke Athletics · ${game.opp}`,url:officialUrl,status:'failed',error:e.message});}}
 }));
 const checkedAt=new Date().toISOString(),live=reports.some(r=>r.status==='ok');return {...data,checkedAt,reports,lastSuccessfulCheck:live?checkedAt:previous?.lastSuccessfulCheck||null,refreshOk:live,changes:changes(previous,data)};
}
const api={ENDPOINTS,key,canon,number,safeUrl,gameDate,extract,normalize,choose,espnSchedule,espnBox,officialBox,aggregate,changes,refresh};if(typeof module!=='undefined')module.exports=api;else root.StudyCore=api;
})(globalThis);
