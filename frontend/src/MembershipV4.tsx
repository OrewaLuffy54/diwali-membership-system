import {useEffect,useState} from 'react';
import {Bell, CalendarClock, ShieldCheck, RefreshCw, Gift} from 'lucide-react';
type Requester=(path:string,init?:RequestInit)=>Promise<any>;
type Props={request:Requester};
const units={days:86400,hours:3600,minutes:60,seconds:1};
const time=(s:number)=>{if(!s)return 'At expiry';let n=s;return Object.entries({d:86400,h:3600,m:60,s:1}).map(([x,v])=>{const a=Math.floor(n/v);n%=v;return a?a+x:''}).filter(Boolean).join(' ')+' before expiry';};
const date=(s:string)=>new Date(s).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'});
const post=(body:any,method='POST')=>({method,body:JSON.stringify(body)});
export function MembershipV4({request}:Props){
 const [data,setData]=useState<any>(null),[enabled,setEnabled]=useState(true),[timings,setTimings]=useState<number[]>([259200,86400]),[amount,setAmount]=useState('2'),[unit,setUnit]=useState<'days'|'hours'|'minutes'>('hours');
 const [ready,setReady]=useState(false),[note,setNote]=useState(''),[busy,setBusy]=useState(false);
 async function load(){setBusy(true);setNote('');try{const [d,p]=await Promise.all([request('/api/me/dashboard'),request('/api/me/renewal-preferences')]);setData(d);setEnabled(p.enabled);setTimings(p.timings);setReady(true);}catch(e:any){setNote(e.message);}finally{setBusy(false);}}
 useEffect(()=>{void load();},[]);
 async function action(fn:()=>Promise<any>,message:string){setBusy(true);setNote('');try{await fn();setNote(message);}catch(e:any){setNote(e.message);}finally{setBusy(false);}}
 function add(s:number){if(!Number.isInteger(s)||s<0||s>2592000||(s>0&&s<60)||timings.length>=10){setNote('Choose up to 10 reminders from 1 minute to 30 days.');return;}setTimings(v=>[...new Set([...v,s])].sort((a,b)=>b-a));}
 return <section className="content v4-member" id="membership-dashboard">
  <div className="v4-section-head"><div><span className="eyebrow">YOUR ACCOUNT</span><h2>Membership dashboard</h2></div><button className="secondary" onClick={load} disabled={busy}><RefreshCw size={16}/> Refresh</button></div>
  <div className="v4-grid"><article className="card v4-panel"><div className="cardlabel"><ShieldCheck size={18}/> YOUR PASSES</div>
   {!data?<p>Loading your memberships…</p>:!data.memberships.length?<p>No memberships yet. <a href="#join">Get a membership</a> or redeem a gift.</p>:data.memberships.map((m:any)=>{const active=m.memberships.find((x:any)=>x.status==='active'&&Date.parse(x.expires_at)>Date.now());return <div className="v4-pass" key={m.minecraft_username}><div><b>{m.minecraft_username}</b><small>{m.edition?.toUpperCase()} · {active?'Expires '+date(active.expires_at)+' IST':'No active pass'}</small></div><span className={'v4-state '+(active?'active':'')}>{active?'ACTIVE':'INACTIVE'}</span></div>})}
   <h3>Recent payments</h3>{data?.payments?.length?data.payments.map((p:any,i:number)=><div className="v4-pass" key={i}><div><b>{p.minecraft_username}</b><small>{date(p.created_at)} IST</small></div><span>₹{(p.amount_paise/100).toFixed(2)} · {p.status}</span></div>):<p>No payment history.</p>}
   <a className="primary" href="#join">Renew membership</a>
  </article>
  <article className="card v4-panel"><div className="cardlabel"><Bell size={18}/> RENEWAL REMINDERS</div>
   <label className="v4-switch"><div><b>Discord DM reminders</b><small>Choose when you want a reminder.</small></div><input type="checkbox" checked={enabled} disabled={!ready||busy} onChange={e=>setEnabled(e.target.checked)}/></label>
   <div className="v4-chips">{timings.map(s=><button type="button" className="v4-chip" key={s} disabled={!ready||busy} onClick={()=>setTimings(v=>v.filter(x=>x!==s))}>{time(s)} <span>×</span></button>)}</div>
   <div className="v4-quick"><button className="secondary" disabled={!ready||busy} onClick={()=>add(259200)}>+ 3 days</button><button className="secondary" disabled={!ready||busy} onClick={()=>add(86400)}>+ 1 day</button><button className="secondary" disabled={!ready||busy} onClick={()=>add(0)}>+ At expiry</button></div>
   <div className="v4-form"><label>Custom time<input type="number" min="1" value={amount} onChange={e=>setAmount(e.target.value)}/></label><label>Unit<select value={unit} onChange={e=>setUnit(e.target.value as typeof unit)}><option value="days">Days</option><option value="hours">Hours</option><option value="minutes">Minutes</option></select></label><button className="secondary" disabled={!ready||busy} onClick={()=>add(Number(amount)*units[unit])}>Add</button></div>
   <p className="v4-hint">Delivery checks run every 5 minutes; Discord DMs must be enabled. Very short passes may expire before a reminder can be delivered.</p>
   <div className="v4-actions"><button className="primary" disabled={!ready||busy} onClick={()=>action(()=>request('/api/me/renewal-preferences',post({enabled,timings},'PATCH')),'Preferences saved.')}>Save settings</button><button className="secondary" disabled={!ready||busy} onClick={()=>action(()=>request('/api/me/reminder-test',post({})),'Test DM sent.')}>Test DM</button></div>
  </article></div>{note&&<p className="v4-feedback" role="status">{note}</p>}
 </section>;
}
export function OwnerV4({request,onApplied}:Props&{onApplied:()=>void}){
 const [target,setTarget]=useState('active'),[amount,setAmount]=useState('1'),[unit,setUnit]=useState<keyof typeof units>('days'),[preview,setPreview]=useState<any>(null),[confirm,setConfirm]=useState(false),[busy,setBusy]=useState(false),[note,setNote]=useState('');
 function reset(){setPreview(null);setConfirm(false);setNote('');}
 async function exec(fn:()=>Promise<any>,success:(r:any)=>void){setBusy(true);setNote('');try{success(await fn());}catch(e:any){setNote(e.message);}finally{setBusy(false);}}
 return <details className="admin-tools admin-accordion v4-owner"><summary><CalendarClock size={18}/> Owner · Bulk membership extension & Discord role</summary><div className="admin-tools-body">
 <div className="v4-form"><label>Memberships<select disabled={busy} value={target} onChange={e=>{setTarget(e.target.value);reset();}}><option value="active">Active only</option><option value="expired">Expired only</option><option value="all">Active + expired</option></select></label>
 <label>Duration<input disabled={busy} type="number" min="1" value={amount} onChange={e=>{setAmount(e.target.value);reset();}}/></label>
 <label>Unit<select disabled={busy} value={unit} onChange={e=>{setUnit(e.target.value as typeof unit);reset();}}>{Object.keys(units).map(u=><option key={u}>{u}</option>)}</select></label>
 <button className="secondary" disabled={busy} onClick={()=>exec(()=>request('/api/admin/bulk/preview',post({target,duration_seconds:Number(amount)*units[unit]})),r=>{setPreview(r);setConfirm(false);})}>Preview</button></div>
 <p className="v4-hint">Adds time to remaining active membership; expired memberships restart from now. Archived and cancelled accounts are excluded.</p>
 {preview&&<div className="v4-confirm"><b>{preview.count} eligible Minecraft accounts</b><p>{amount} {unit} each. Preview expires after 10 minutes.</p><label><input type="checkbox" checked={confirm} disabled={busy} onChange={e=>setConfirm(e.target.checked)}/> Confirm extension for every previewed account</label><button className="primary" disabled={!confirm||busy||!preview.count} onClick={()=>exec(()=>request('/api/admin/bulk/apply',post({id:preview.id,confirm:true})),r=>{setNote(r.already_applied?'Already applied. No duplicates.':'Extended '+r.count+' accounts.');setPreview(null);setConfirm(false);onApplied();})}>Apply extension</button></div>}
 <div className="v4-role"><div><h3><Gift size={17}/> Discord membership role</h3><p>Sync adds or removes the configured dedicated role based on active memberships.</p></div><button className="secondary" disabled={busy} onClick={()=>exec(()=>request('/api/admin/role-sync',post({})),r=>setNote('Checked '+r.checked+' · Added '+r.added+' · Removed '+r.removed+(r.more?' · More changes will run on cron.':'')))}>Sync role now</button></div>
 {note&&<p className="v4-feedback" role="status">{note}</p>}
 </div></details>;
}
