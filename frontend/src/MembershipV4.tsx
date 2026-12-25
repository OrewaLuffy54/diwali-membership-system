import {useEffect,useRef,useState} from 'react';
import {Bell, CalendarClock, ShieldCheck, RefreshCw, Gift, Plus, Minus, X, Check, Clock3, MessageCircle, ArrowUpRight, Gamepad2, Headphones} from 'lucide-react';
import type {Locale} from './Locale';
type Requester=(path:string,init?:RequestInit)=>Promise<any>;
type Props={request:Requester};
const units={days:86400,hours:3600,minutes:60,seconds:1};
const post=(body:any,method='POST')=>({method,body:JSON.stringify(body)});
type Unit='days'|'hours'|'minutes';
type Preferences={enabled:boolean;timings:number[]};
const unitNames={days:'Days',hours:'Hours',minutes:'Minutes'};
function duration(s:number){let n=Math.max(0,Math.floor(s));return Object.entries({d:86400,h:3600,m:60,s:1}).map(([x,v])=>{const a=Math.floor(n/v);n%=v;return a?a+x:''}).filter(Boolean).join(' ')||'0s';}
function timing(s:number,l:Locale){if(!s)return l.t('At expiry');const unit=(Object.keys(unitNames) as Unit[]).find(u=>s%units[u]===0);if(!unit)return duration(s)+' '+l.t('before expiry');return s/units[unit]+' '+l.t(unitNames[unit])+' '+l.t('before expiry');}
function pickerDraft(userId:string):{amount:string,unit:Unit}{try{const d=JSON.parse(localStorage.getItem('dn-reminder-builder-'+userId)||'null');if(d&&typeof d.amount==='string'&&Object.keys(unitNames).includes(d.unit))return d;}catch{}return {amount:'2',unit:'hours'};}
export function MembershipV4({request,locale:l,userId,onSaved,refresh}:{request:Requester;locale:Locale;userId:string;onSaved:()=>void;refresh:number}){
 const t=l.t;
 const [data,setData]=useState<any>(null),[prefs,setPrefs]=useState<Preferences|null>(null),[draft,setDraft]=useState(()=>pickerDraft(userId));
 const [note,setNote]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(false),[saving,setSaving]=useState(false),[clock,setClock]=useState(Date.now());
 const inFlight=useRef(false),loadId=useRef(0);
 const enabled=prefs?.enabled??false,timings=prefs?.timings??[];
 const max=2592000/units[draft.unit],seconds=Number(draft.amount)*units[draft.unit];
 const valid=!!draft.amount&&Number.isInteger(Number(draft.amount))&&Number(draft.amount)>=1&&Number(draft.amount)<=max;
 const locked=!prefs||busy||saving;
 useEffect(()=>{try{localStorage.setItem('dn-reminder-builder-'+userId,JSON.stringify(draft));}catch{}},[userId,draft]);
 useEffect(()=>{const tick=setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(tick);},[]);
 async function load(){
   if(inFlight.current)return;
   const id=++loadId.current;setBusy(true);setError(false);setNote('');
   try{const [d,p]=await Promise.allSettled([request('/api/me/dashboard'),request('/api/me/renewal-preferences')]);if(id!==loadId.current)return;if(d.status==='fulfilled')setData(d.value);if(p.status==='fulfilled')setPrefs({enabled:p.value.enabled,timings:p.value.timings});if(d.status==='rejected'||p.status==='rejected')throw Error('Some data could not load. Refresh to retry.');}
   catch(e:any){if(id===loadId.current){setError(true);setNote(e.message);}}
   finally{if(id===loadId.current)setBusy(false);}
 }
 useEffect(()=>{void load();return()=>{loadId.current++;};},[refresh]);
 async function save(next:Preferences){
   if(inFlight.current||locked)return;
   if(next.enabled&&!next.timings.length){setError(true);setNote('Add a reminder or pause DMs before removing the last one.');return;}
   inFlight.current=true;setSaving(true);setError(false);setNote('');
   try{const p=await request('/api/me/renewal-preferences',{...post(next,'PATCH'),keepalive:true});setPrefs({enabled:p.enabled,timings:p.timings});setNote(t('Saved automatically'));onSaved();}
   catch(e:any){setError(true);setNote(e.message+' — refresh to verify saved settings before retrying.');}
   finally{inFlight.current=false;setSaving(false);}
 }
 function add(s:number){if(!Number.isInteger(s)||s<0||s>2592000||(s>0&&s<60)||timings.length>=10||timings.includes(s))return;void save({enabled,timings:[...timings,s].sort((a,b)=>b-a)});}
 async function test(){if(inFlight.current||locked)return;inFlight.current=true;setBusy(true);setNote('');setError(false);try{await request('/api/me/reminder-test',post({}));setNote('Test DM sent.');}catch(e:any){setError(true);setNote(e.message);}finally{inFlight.current=false;setBusy(false);}}
 const changeUnit=(unit:Unit)=>setDraft(v=>({unit,amount:String(Math.max(1,Math.min(Number(v.amount)||1,2592000/units[unit])))}));
 const adjust=(step:number)=>setDraft(v=>({...v,amount:String(Math.max(1,Math.min(max,(Number(v.amount)||1)+step)))}));
 return <section className="content v4-member v41-member" id="membership-dashboard">
  <div className="v4-section-head"><div><span className="eyebrow">{t('YOUR ACCOUNT')}</span><h2>{t('Membership dashboard')}</h2></div><button className="secondary" onClick={()=>void load()} disabled={busy||saving}><RefreshCw size={16}/> {t('Refresh')}</button></div>
  <div className="v4-grid"><article className="card v4-panel v41-passes"><div className="cardlabel"><ShieldCheck size={18}/> {t('YOUR PASSES')}</div>
   {!data?<p>{error?'Unable to load memberships. Refresh to retry.':'Loading your memberships…'}</p>:!data.memberships.length?<div className="v41-empty"><Gamepad2 size={30}/><p>{t('No memberships yet.')}</p><a href="#join">{t('Get Membership')}</a></div>:data.memberships.map((m:any)=>{const active=m.memberships.find((x:any)=>x.status==='active'&&Date.parse(x.expires_at)>clock);return <div className="v41-pass" key={m.minecraft_username}><div className="v41-pass-top"><span className="v41-pass-icon"><Gamepad2 size={19}/></span><div><b>{m.minecraft_username}</b><small>{m.edition?.toUpperCase()} · {active?t('Active pass'):t('No active pass')}</small></div><span className={'v4-state '+(active?'active':'')}>{t(active?'ACTIVE':'INACTIVE')}</span></div>{active&&<div className="v41-pass-expiry"><div><small>{t('Remaining access')}</small><strong>{duration((Date.parse(active.expires_at)-clock)/1000)}</strong></div><small>{t('Expires')} {l.date(active.expires_at)}</small></div>}</div>})}
   <h3>{t('Recent payments')}</h3>{data?.payments?.length?data.payments.map((p:any,i:number)=><div className="v4-pass" key={i}><div><b>{p.minecraft_username}</b><small>{l.date(p.created_at)}</small></div><span>₹{(p.amount_paise/100).toFixed(2)} · {p.status}</span></div>):<p>{data?t('No payment history.'):''}</p>}
   <a className="primary" href="#join">{t('Renew membership')} <ArrowUpRight size={14}/></a>
   <div className="v41-help-inline"><MessageCircle size={18}/><div><b>{t('Discord bot commands')}</b><small><code>/member me</code> · <code>/member renew</code> · <code>/member help</code></small></div><a href="https://discord.gg/Pdz2yCdvSQ" target="_blank" rel="noreferrer" aria-label={t('Join Discord for help')}><ArrowUpRight size={16}/></a></div>
  </article>
  <article className="card v4-panel v41-reminder"><div className="cardlabel"><Bell size={18}/> {t('RENEWAL REMINDERS')}</div>
   <label className="v41-switch"><div><b>{t('Discord DM reminders')}</b><small>{t('Choose when you want a reminder.')}</small></div><input type="checkbox" role="switch" checked={enabled} disabled={locked} onChange={e=>void save({enabled:e.target.checked,timings:timings.length?timings:[259200,86400]})}/><span aria-hidden="true" className="v41-switch-track"/></label>
   <div className="v41-reminder-heading"><b>{t('Active reminders')}</b><span>{prefs?timings.length+'/10':'—'}</span></div>
   <div className="v41-timings">{timings.length?timings.map(s=><div className="v41-timing" key={s}><Clock3 size={15}/><span>{timing(s,l)}</span><button type="button" disabled={locked} aria-label={'Remove '+timing(s,l)} onClick={()=>void save({enabled,timings:timings.filter(x=>x!==s)})}><X size={16}/></button></div>):<small>{prefs?t('No reminders selected.'):'Loading saved preferences…'}</small>}</div>
   <div className="v41-shortcuts">{[[259200,'3 '+t('Days')],[86400,'1 '+t('Days')],[0,t('At expiry')]].map(([s,label])=><button type="button" key={s} disabled={locked||timings.includes(Number(s))||timings.length>=10} onClick={()=>add(Number(s))}><Plus size={13}/> {label}</button>)}</div>
   <div className="v41-builder"><div className="v41-builder-title"><Clock3 size={17}/><b>{t('Custom time')}</b></div><div className="v41-stepper"><button type="button" aria-label="Decrease custom time" disabled={locked||Number(draft.amount)<=1} onClick={()=>adjust(-1)}><Minus size={20}/></button><input aria-label={t('Custom time')} type="number" inputMode="numeric" min="1" max={max} step="1" value={draft.amount} disabled={locked} onChange={e=>setDraft(v=>({...v,amount:e.target.value}))}/><button type="button" aria-label="Increase custom time" disabled={locked||Number(draft.amount)>=max} onClick={()=>adjust(1)}><Plus size={20}/></button></div>
   <div className="v41-units" role="group" aria-label="Time unit">{(Object.keys(unitNames) as Unit[]).map(u=><button type="button" key={u} disabled={locked} aria-pressed={draft.unit===u} onClick={()=>changeUnit(u)}>{t(unitNames[u])}{draft.unit===u&&<Check size={13}/>}</button>)}</div>
   <div className="v41-next">{valid?timing(seconds,l):'Enter 1–'+max.toLocaleString(l.locale)}</div><button className="primary v41-add" type="button" disabled={locked||!valid||timings.length>=10||timings.includes(seconds)} onClick={()=>add(seconds)}><Plus size={16}/> {t('Add reminder')}</button></div>
   <p className="v4-hint">{t('Delivery checks run every 5 minutes. Discord DMs must be enabled.')} {t('Your web alerts stay available even when DMs are paused.')}</p>
   <div className="v41-reminder-footer"><span className={error?'v41-save-error':'v41-saved'} role="status">{saving?t('Saving…'):error?note:note||(!prefs?'Loading…':!enabled?t('DM reminders paused'):t('Changes are saved to your account.'))}</span><button className="secondary" type="button" disabled={locked} onClick={()=>void test()}>{t('Test DM')}</button></div>
  </article></div>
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
