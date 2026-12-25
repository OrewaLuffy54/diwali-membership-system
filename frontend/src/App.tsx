import {MembershipV4, OwnerV4} from './MembershipV4';
import {useLocale,RegionPicker,toLocalInput,fromLocalInput} from './Locale';
import {NotificationBell,PassExtras} from './NetworkV41';
import {SalesV41} from './SalesV41';
import { useEffect, useState, useRef } from 'react';
import { createClient, Session } from '@supabase/supabase-js';
import { ShieldCheck, Gamepad2, Monitor, Smartphone, Wallet, Clock3, LogIn, LogOut, Send, CheckCircle2, Sparkles, Shield, ArrowUpRight, Check, AlertCircle, Bell, X, Copy, ScanLine, RefreshCw, Gift, ChevronRight } from 'lucide-react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
const apiBase = (import.meta.env.VITE_API_BASE as string || '').replace(/\/$/, '');
const supabase = supabaseUrl && supabaseAnon ? createClient(supabaseUrl, supabaseAnon, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;

const durationUnits = {days:86400,hours:3600,minutes:60,seconds:1} as const;
function formatDuration(seconds:number) {
  let n=Math.max(0,Math.floor(seconds)); const parts:string[]=[];
  for(const [unit,size] of [['d',86400],['h',3600],['m',60],['s',1]] as const){const v=Math.floor(n/size);n%=size;if(v)parts.push(v+unit);}
  return parts.join(' ')||'0s';
}
function PaymentQR({t}:{t:(s:string)=>string}){
  return <div className="gpay-panel">
    <div className="gpay-top"><span className="gpay-logo"><b>G</b><strong>Pay</strong></span><span><ScanLine size={14}/> UPI QR</span></div>
    <div className="qr-frame"><div className="qr-corner top-left"/><div className="qr-corner top-right"/><div className="qr-corner bottom-left"/><div className="qr-corner bottom-right"/><div className="qr-pixel-border"/><div className="qr-white"><img className="qr" src="/gpay-qr.png" alt="Diwali Network Google Pay payment QR code"/></div></div>
    <div className="gpay-bottom"><span className="gpay-live-dot"/> {t('Scan with Google Pay or any UPI app')}</div>
    <a className="qr-download" href="/gpay-qr.png" download="diwali-network-upi.png">{t('Save QR for payment on this phone')} <ChevronRight size={13}/></a>
  </div>;
}
export default function App() {
  const locale=useLocale(), t=locale.t;
  const [memberRevision,setMemberRevision]=useState(0);
  const [session,setSession] = useState<Session|null>(null);
  const [authReady,setAuthReady] = useState(false);
  const [mc,setMc] = useState('');
  const [edition,setEdition] = useState<'java'|'bedrock'>('java');
  const [utr,setUtr] = useState('');
  const [plans,setPlans] = useState<any[]>([]);
  const [planId,setPlanId] = useState('monthly');
  const [coupon,setCoupon] = useState('');
  const [redeemCode,setRedeemCode] = useState('');
  const [redeemMc,setRedeemMc] = useState('');
  const [redeemEdition,setRedeemEdition] = useState<'java'|'bedrock'>('java');
  const [codeDays,setCodeDays] = useState('30');
  const [codeUnit,setCodeUnit]=useState<keyof typeof durationUnits>('days');
  const [codeQty,setCodeQty] = useState('1');
  const [generated,setGenerated] = useState<any[]>([]);
  const [couponName,setCouponName] = useState('');
  const [couponValue,setCouponValue] = useState('10');
  const [couponExpiry,setCouponExpiry] = useState('');
  const [couponMaxUses,setCouponMaxUses] = useState('100');
  const [couponUnlimited,setCouponUnlimited] = useState(false);
  const [coupons,setCoupons] = useState<any[]>([]);
  const [editingCoupon,setEditingCoupon] = useState<string|null>(null);
  const [couponQuote,setCouponQuote] = useState<any>(null);
  const [status,setStatus] = useState('');
  const [busy,setBusy] = useState(false);
  const [adminRecord,setAdminMe] = useState<any>(null);
  const adminMe=adminRecord?.userId===session?.user.id?adminRecord?.data:null;
  const authRequestId=useRef(0);
  const [noticeUser,setNoticeUser]=useState<string|null>(null);
  const [admins,setAdmins] = useState<any[]>([]);
  const [members,setMembers] = useState<any[]>([]);
  const [memberSearch,setMemberSearch] = useState('');
  const [memberEditionFilter,setMemberEditionFilter] = useState<'all'|'java'|'bedrock'>('all');
  const [accountDirectorySearch,setAccountDirectorySearch] = useState('');
  const [adminSearch,setAdminSearch] = useState('');
  const [paymentSearch,setPaymentSearch] = useState('');
  const [couponSearch,setCouponSearch] = useState('');
  const [editingAccount,setEditingAccount] = useState<any>(null);
  const [accountForm,setAccountForm] = useState({minecraft_username:'',edition:'java',discord_id:''});
  const [editionMenuOpen,setEditionMenuOpen] = useState(false);
  const [roleMenuOpen,setRoleMenuOpen] = useState(false);

  const [extendTarget,setExtendTarget] = useState<string|null>(null);
  const [extendDays,setExtendDays] = useState('30');
  const [extendDateTime,setExtendDateTime] = useState('');
  const [extendMode,setExtendMode] = useState<'days'|'date'>('days');
  const [editablePlans,setEditablePlans] = useState<any[]>([]);
  const [adminDiscordId,setAdminDiscordId] = useState('');
  const [adminRole,setAdminRole] = useState('custom');
  const [editingAdmin,setEditingAdmin] = useState<string|null>(null);
  const [adminPermissions,setAdminPermissions] = useState<string[]>([]);
  const [auditLogs,setAuditLogs] = useState<any[]>([]);
  const [pending,setPending] = useState<any[]>([]);
  const [message,setMessage] = useState('');
  const [notificationOpen,setNotificationOpen]=useState(false);
  const [myNotifications,setMyNotifications]=useState<any[]>([]);
  const [renewals,setRenewals]=useState<any[]>([]);
  const [ownerFeed,setOwnerFeed]=useState<any[]>([]);
  const [notificationError,setNotificationError]=useState(false);
  const [notificationStatus,setNotificationStatus]=useState<any>(null);
  const [readKeys,setReadKeys]=useState<string[]>([]);
  const [refreshCounter,setRefreshCounter]=useState(0);
  const [clock,setClock]=useState(Date.now());
  const noticeRef=useRef<HTMLDivElement>(null);
  const canReview=!!(adminMe?.active&&(adminMe?.is_owner||adminMe?.permissions?.includes('view_payments')||adminMe?.permissions?.includes('*')));
  const owner=!!(adminMe?.active&&adminMe.is_owner);
  const notificationItems=noticeUser===session?.user.id&&session?[...renewals.map(p=>({...p,key:'renew:'+p.id+':'+p.status,kind:'renewal'})),...(canReview?pending.map(p=>({...p,key:'staff:'+p.id+':'+p.status,staff:true})):[]),...(owner?ownerFeed.map(p=>({...p,key:p.kind==='activity'?'activity:'+p.id:'staff:'+p.id+':'+p.status,staff:true})):[]),...(owner?(notificationStatus?.queued||[]).filter((q:any)=>q.attempts>0).map((q:any)=>({...q,key:'queue:'+q.id,kind:'queue'})):[]),...myNotifications.map(p=>({...p,key:p.id+':'+p.status,staff:false}))]:[];
  const unread=notificationItems.filter(n=>!readKeys.includes(n.key)).length;
  useEffect(()=>{if(!adminMe?.active)return;const t=window.setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(t);},[adminMe?.active]);
  useEffect(()=>{setNoticeUser(session?.user.id||null);setMyNotifications([]);setRenewals([]);setOwnerFeed([]);setAdminMe(null);setAdmins([]);setMembers([]);setCoupons([]);setAuditLogs([]);setGenerated([]);setEditingAccount(null);setNotificationStatus(null);setNotificationOpen(false);setPending([]);setReadKeys([]);if(session){try{setReadKeys(JSON.parse(localStorage.getItem('dn-notice-'+session.user.id)||'[]'));}catch{}}},[session?.user.id]);
  useEffect(()=>{
    if(!session||!apiBase)return;
    let cancelled=false;
    const token=session.access_token;
    const get=async(path:string)=>{const r=await fetch(apiBase+path,{headers:{authorization:'Bearer '+token}});if(!r.ok)throw new Error('Request failed');return r.json();};
    let running=false;
    const refresh=async()=>{
      if(running||cancelled)return;running=true;let failed=false;
      try{const mine=await get('/api/me/notifications');if(!cancelled){setMyNotifications(mine.items||[]);setRenewals(mine.renewals||[]);}}catch{failed=true;}
      if(canReview){
        try{const p=await get('/api/admin/pending');if(!cancelled)setPending(p.items||[]);}catch{failed=true;}
        try{const status=await get('/api/admin/notifications/status');if(!cancelled)setNotificationStatus(status);}catch{if(!cancelled)setNotificationStatus(null);}
      }
      if(owner){try{const feed=await get('/api/admin/notifications/feed');if(!cancelled)setOwnerFeed([...(feed.items||[]),...(feed.activity||[]).map((a:any)=>({...a,kind:'activity'}))]);}catch{failed=true;}}
      if(!cancelled)setNotificationError(failed);running=false;
    };
    void refresh();const tick=()=>{if(document.visibilityState==='visible')void refresh();};
    const timer=window.setInterval(tick,60000);document.addEventListener('visibilitychange',tick);
    return()=>{cancelled=true;clearInterval(timer);document.removeEventListener('visibilitychange',tick);};
  },[session?.access_token,canReview,owner,refreshCounter]);
  useEffect(()=>{if(!notificationOpen)return;const outside=(e:MouseEvent)=>{if(!noticeRef.current?.contains(e.target as Node))setNotificationOpen(false);};const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setNotificationOpen(false);};document.addEventListener('mousedown',outside);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('mousedown',outside);document.removeEventListener('keydown',escape);};},[notificationOpen]);
  function markNotificationsRead(){const keys=[...new Set([...readKeys,...notificationItems.map(n=>n.key)])].slice(-500);setReadKeys(keys);if(session)try{localStorage.setItem('dn-notice-'+session.user.id,JSON.stringify(keys));}catch{}}

  const [copiedItem,setCopiedItem] = useState<string|null>(null);
  async function copyServerValue(value:string, item:'java-ip'|'bedrock-ip'|'bedrock-port') {
    try {
      if (navigator.clipboard?.writeText && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const field = document.createElement('textarea');
        field.value = value;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(field);
        if (!copied) throw new Error('Copy was blocked by the browser');
      }
      setCopiedItem(item);
      window.setTimeout(() => setCopiedItem(current => current === item ? null : current), 1800);
    } catch {
      setMessage('Could not copy automatically. Please select and copy the server details manually.');
    }
  }
  useEffect(()=>{ if(apiBase) fetch(apiBase+'/api/plans').then(r=>r.json()).then(j=>{if(j.items?.length){setPlans(j.items);setPlanId(j.items[0].id);}}).catch(()=>{}); if(!supabase) return; supabase.auth.getSession().then(({data,error})=>{setSession(data.session);setAuthReady(true);if(error)setMessage(error.message);}); const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>{setSession(s);setAuthReady(true);}); return ()=>subscription.unsubscribe(); },[]);
  useEffect(()=>{ if(session) loadAdminMe(); else {authRequestId.current++;setAdminMe(null);setAdmins([]);setPending([]);} },[session]);
  useEffect(()=>{setCouponQuote(null);},[planId]);
  useEffect(()=>{if(adminMe?.active&&(adminMe.is_owner||adminMe.permissions?.includes('manage_coupons')))loadCoupons();},[adminMe]);
  useEffect(()=>{setExtendDateTime('');setCouponExpiry('');},[locale.zone]);
  const permissionList=[['view_members','View members'],['view_payments','View payments'],['approve_payments','Approve payments'],['reject_payments','Reject payments'],['manage_memberships','Manage memberships'],['create_gift_codes','Create gift codes'],['manage_coupons','Manage coupons'],['manage_plans','Manage plans'],['view_audit_logs','View audit logs']];
  const presets:Record<string,string[]>={admin:permissionList.map(x=>x[0]).filter(x=>x!=='manage_admins'),moderator:['view_members','view_payments'],support:['view_members'],payment_manager:['view_payments','approve_payments','reject_payments'],membership_manager:['view_members','manage_memberships'],coupon_manager:['manage_coupons','create_gift_codes'],custom:[]};
  async function adminRequest(path:string,init:RequestInit={}){if(!session)throw new Error('Sign in with Discord first');const r=await fetch(apiBase+path,{...init,headers:{'content-type':'application/json','authorization':`Bearer ${session.access_token}`,...(init.headers||{})}});const j=await r.json();if(!r.ok)throw new Error(j.error||'Admin request failed');return j;}
  async function loadAdminMe(){if(!session)return;const id=++authRequestId.current,userId=session.user.id;try{const r=await fetch(apiBase+'/api/admin/me',{headers:{authorization:`Bearer ${session.access_token}`}});const j=await r.json();if(id===authRequestId.current)setAdminMe(r.ok?{data:j,userId}:null);}catch{if(id===authRequestId.current)setAdminMe(null);}}
  async function loadAdmins(){try{const j=await adminRequest('/api/admin/admins');setAdmins(j.items||[]);}catch(e:any){setMessage(e.message);}}
  async function addAdmin(){try{if(editingAdmin){await updateAdmin(editingAdmin,{role:adminRole,permissions:adminPermissions});setEditingAdmin(null);}else{await adminRequest('/api/admin/admins',{method:'POST',body:JSON.stringify({discord_id:adminDiscordId.trim(),role:adminRole,permissions:adminPermissions})});setMessage('Admin added successfully.');}setAdminDiscordId('');setAdminPermissions([]);await loadAdmins();}catch(e:any){setMessage(e.message);}}
  async function updateAdmin(id:string,patch:any){try{await adminRequest('/api/admin/admins/'+id,{method:'PATCH',body:JSON.stringify(patch)});setMessage('Admin permissions updated.');await loadAdmins();}catch(e:any){setMessage(e.message);}}
  async function removeAdmin(id:string){if(!window.confirm('Remove this admin access?'))return;try{await adminRequest('/api/admin/admins/'+id,{method:'DELETE'});setMessage('Admin access removed.');await loadAdmins();}catch(e:any){setMessage(e.message);}}
  async function loadPlans(){try{const j=await adminRequest('/api/admin/plans');setEditablePlans(j.items||[]);}catch(e:any){setMessage(e.message);}}
  async function savePlan(p:any){try{await adminRequest('/api/admin/plans',{method:'PATCH',body:JSON.stringify({...p,price_paise:Math.round(Number(p.price_rupees)*100)})});setMessage('Subscription plan updated.');await loadPlans();}catch(e:any){setMessage(e.message);}}
  async function loadMembers(){try{const j=await adminRequest('/api/admin/members');setMembers(j.items||[]);}catch(e:any){setMessage(e.message);}}
  async function setMembership(id:string,status:string){try{await adminRequest('/api/admin/members/'+id,{method:'PATCH',body:JSON.stringify({status})});setMessage('Membership updated.');await loadMembers();}catch(e:any){setMessage(e.message);}}
  function localDateTimeToIso(value:string){if(!value)return '';return fromLocalInput(value,locale.zone);}
  async function extendMembership(member:any,membership:any){
    try{
      let expiry:Date;
      if(extendMode==='days'){
        const days=Math.floor(Number(extendDays));
        if(!Number.isInteger(days)||days<1||days>3650)throw new Error('Enter days between 1 and 3650.');
        const result=await adminRequest('/api/admin/members/'+membership.id,{method:'PATCH',body:JSON.stringify({add_days:days})});
        expiry=new Date(result.expires_at);
      }else{
        const iso=localDateTimeToIso(extendDateTime);
        if(!iso)throw new Error('Select a new expiry date and time.');
        expiry=new Date(iso);
        if(expiry.getTime()<=Date.now())throw new Error('New expiry must be in the future.');
        await adminRequest('/api/admin/members/'+membership.id,{method:'PATCH',body:JSON.stringify({expires_at:expiry.toISOString(),status:'active'})});
      }
      setMessage(`${member.minecraft_username} membership extended until ${locale.date(expiry)}.`);
      setExtendTarget(null);setExtendDateTime('');await loadMembers();
    }catch(e:any){setMessage(e.message);}
  }
  async function deleteMember(member:any){
    const ok=window.confirm(`Delete ${member.minecraft_username}'s membership? Access will be revoked and the account archived. Payment and audit history will be retained.`);
    if(!ok)return;
    try{
      await adminRequest('/api/admin/members/'+member.id,{method:'DELETE'});
      setMessage(`${member.minecraft_username} membership revoked and account archived.`);
      setMembers(old=>old.filter(x=>x.id!==member.id));
    }catch(e:any){setMessage(e.message);}
  }

  async function saveAccountDetails(){
    if(!editingAccount)return;
    const username=accountForm.minecraft_username.trim(), discordId=accountForm.discord_id.trim();
    if(!username||!discordId){setMessage('Minecraft username and Discord ID are required.');return;}
    if(!/^[A-Za-z0-9_]{3,16}$/.test(username)){setMessage('Enter a valid Minecraft username (3–16 letters, numbers or underscores).');return;}
    if(!/^\d{15,22}$/.test(discordId)){setMessage('Enter a valid Discord user ID.');return;}
    setBusy(true);
    try{await adminRequest('/api/admin/accounts/'+editingAccount.id,{method:'PATCH',body:JSON.stringify({minecraft_username:username,edition:accountForm.edition,discord_id:discordId})});setMessage('Member details updated successfully.');setEditingAccount(null);await loadMembers();}
    catch(e:any){setMessage(e.message);}finally{setBusy(false);}
  }
  async function loadAudit(){try{const j=await adminRequest('/api/admin/audit');setAuditLogs(j.items||[]);}catch(e:any){setMessage(e.message);}}
  async function loadCoupons(){try{const j=await adminRequest('/api/admin/coupons');setCoupons(j.items||[]);}catch(e:any){setMessage(e.message);}}
  async function validateCoupon(){if(!coupon.trim()){setCouponQuote(null);return;}setBusy(true);try{const r=await fetch(apiBase+'/api/coupons/validate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({coupon_code:coupon.trim(),plan_id:planId})});const j=await r.json();if(!r.ok)throw new Error(j.error||'Coupon validation failed');setCouponQuote(j);setMessage(`${j.code} applied: ₹${(j.discount_paise/100).toFixed(2)} discount.`);}catch(e:any){setCouponQuote(null);setMessage(e.message);}finally{setBusy(false);}}

  const discordId = session?.user?.identities?.find(i=>i.provider==='discord')?.identity_data?.provider_id || session?.user?.user_metadata?.provider_id || '';
  async function login(){ if(!supabase){setMessage('Configure Supabase URL and anon key first.');return;} const {error}=await supabase.auth.signInWithOAuth({provider:'discord',options:{redirectTo:window.location.origin,scopes:'identify email'}}); if(error)setMessage(error.message); }
  async function logout(){await supabase?.auth.signOut();setSession(null);}
  async function submit(){ if(!session||!apiBase){setMessage('Please sign in and configure the API.');return;} if(!mc.trim()||!utr.trim()){setMessage('Enter Minecraft username and UTR.');return;} setBusy(true); try {const r=await fetch(apiBase+'/api/payment-submissions',{method:'POST',headers:{'content-type':'application/json','authorization':`Bearer ${session.access_token}`},body:JSON.stringify({minecraft_username:mc.trim(),edition,utr:utr.trim(),plan_id:planId,coupon_code:coupon.trim()})}); const j=await r.json(); if(r.ok){setRefreshCounter(x=>x+1);setMemberRevision(v=>v+1);}setMessage(r.ok?`Payment request submitted for ₹${(j.amount_paise/100).toFixed(2)} (${j.duration_days} days). Admin verification is pending.`:(j.error||'Submission failed'));}catch{setMessage('Could not contact membership API.');}finally{setBusy(false);} }
  async function loadPending(){setBusy(true);try{const j=await adminRequest('/api/admin/pending');setPending(j.items||[]);setMessage('Pending submissions loaded.');}catch(e:any){setMessage(e.message);}finally{setBusy(false);}}
  async function decide(id:string,action:'approve'|'reject'){if(!window.confirm(action==='approve'?'Have you verified the UPI transaction and amount in your actual payment account?':'Reject this payment request?'))return;setBusy(true);try{await adminRequest(`/api/admin/${action}/${id}`,{method:'POST'});setMessage(`${action==='approve'?'Approved':'Rejected'} successfully.`);await loadPending();setMemberRevision(v=>v+1);setRefreshCounter(v=>v+1);}catch(e:any){setMessage(e.message);}finally{setBusy(false);}}
  async function redeem(){if(!session||!apiBase){setMessage('Sign in with Discord first.');return;}setBusy(true);try{const r=await fetch(apiBase+'/api/redeem',{method:'POST',headers:{'content-type':'application/json','authorization':`Bearer ${session.access_token}`},body:JSON.stringify({code:redeemCode.trim(),minecraft_username:redeemMc.trim(),edition:redeemEdition})});const j=await r.json();if(r.ok){setMemberRevision(v=>v+1);setRefreshCounter(v=>v+1);}setMessage(r.ok?`Gift redeemed! ${formatDuration(j.duration_seconds??j.duration_days*86400)} added to your membership.`:(j.error||'Redeem failed'));}catch{setMessage('Could not contact membership API.');}finally{setBusy(false);}}
  function resetCouponForm(){setCouponName('');setCouponValue('10');setCouponExpiry('');setCouponMaxUses('100');setCouponUnlimited(false);setEditingCoupon(null);}
  async function createCoupon(){setBusy(true);try{const body={code:couponName,discount_type:'percent',discount_value:Number(couponValue),max_uses:Number(couponMaxUses),unlimited:couponUnlimited,expires_at:couponExpiry?fromLocalInput(couponExpiry,locale.zone):null};if(editingCoupon){await adminRequest('/api/admin/coupons/'+editingCoupon,{method:'PATCH',body:JSON.stringify(body)});setMessage('Coupon updated.');}else{await adminRequest('/api/admin/coupons',{method:'POST',body:JSON.stringify(body)});setMessage('Promotional coupon created.');}resetCouponForm();await loadCoupons();}catch(e:any){setMessage(e.message);}finally{setBusy(false);}}
  async function couponAction(id:string,patch:any,success:string){setBusy(true);try{await adminRequest('/api/admin/coupons/'+id,{method:'PATCH',body:JSON.stringify(patch)});setMessage(success);await loadCoupons();}catch(e:any){setMessage(e.message);}finally{setBusy(false);}}
  async function deleteCoupon(id:string){if(!window.confirm('Delete this unused coupon? This is only allowed when it has no payment references.'))return;setBusy(true);try{await adminRequest('/api/admin/coupons/'+id,{method:'DELETE'});setMessage('Coupon deleted.');await loadCoupons();}catch(e:any){setMessage(e.message);}finally{setBusy(false);}}
  function beginCouponEdit(c:any){setEditingCoupon(c.id);setCouponName(c.code);setCouponValue(String(c.discount_value));setCouponExpiry(c.expires_at?toLocalInput(c.expires_at,locale.zone):'');setCouponUnlimited(c.max_uses===null);setCouponMaxUses(c.max_uses===null?'':String(c.max_uses));}
  function couponStatus(c:any){if(!c.active)return 'Disabled';if(c.expires_at&&new Date(c.expires_at)<=new Date())return 'Expired';if(c.max_uses!==null&&c.uses>=c.max_uses)return 'Exhausted';return 'Active';}
  async function generateCodes(){setBusy(true);try{const j=await adminRequest('/api/admin/codes',{method:'POST',body:JSON.stringify({duration_seconds:Number(codeDays)*durationUnits[codeUnit],quantity:Number(codeQty),code_type:'gift'})});setGenerated(j.items||[]);setMessage('Gift codes generated.');}catch(e:any){setMessage(e.message);}finally{setBusy(false);}}
  return <main className="dn-v2">
    <nav className="v41-nav"><a className="brand" href="#" aria-label="Diwali Network home"><span className="mark">DN</span><span>DIWALI <b>NETWORK</b></span></a><div className="v41-navlinks"><a href="#join">{t('Get Membership')}</a>{session&&<a href="#membership-dashboard">{t('Open dashboard')}</a>}<a href="https://discord.gg/Pdz2yCdvSQ" target="_blank" rel="noreferrer">Discord <ArrowUpRight size={12}/></a></div><div className="navright"><RegionPicker locale={locale}/><NotificationBell locale={locale} session={!!session} open={notificationOpen} setOpen={setNotificationOpen} noticeRef={noticeRef} items={notificationItems} readKeys={readKeys} markRead={markNotificationsRead} refresh={()=>setRefreshCounter(x=>x+1)} error={notificationError} canReview={canReview} pendingCount={pending.length} login={login}/>{adminMe?.authenticated&&adminMe?.active&&<a className="admin-nav-link" href="#admin-portal" aria-label="Admin portal"><ShieldCheck size={16}/> ADMIN</a>}{!authReady?<span className="authloading">Checking session…</span>:session?<div className="userchip">{session.user.user_metadata?.avatar_url?<img src={session.user.user_metadata.avatar_url} alt=""/>:<span className="avatarfallback">{(session.user.user_metadata?.full_name||session.user.email||'D').slice(0,1).toUpperCase()}</span>}<span>{session.user.user_metadata?.global_name||session.user.user_metadata?.full_name||session.user.user_metadata?.name||'Discord member'}</span><button className="iconbtn" onClick={logout} title={t('Sign out')} aria-label={t('Sign out')}><LogOut size={15}/></button></div>:<button className="discordbtn" onClick={login}><span className="discordicon"><LogIn size={16}/></span><span>{t('Login with Discord')}</span><ArrowUpRight size={15}/></button>}</div></nav>
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> SURVIVAL ACCESS <i className="eyebrow-divider"/> SMP 2.0 <span className="live-pill"><Sparkles size={11}/> JAVA + BEDROCK</span></div><h1>{t('Your next')}<br/><em>{t('adventure')}</em> {t('starts here.')}</h1><p>{t('Join the Diwali Network survival community. One simple membership keeps your adventure alive.')}</p><div className="heroactions"><a className="primary" href="#join">{t('Get Membership')} <span>↗</span></a><a className="secondary" href="https://discord.gg/Pdz2yCdvSQ" target="_blank">{t('Join Discord')}</a></div><div className="server-connect" aria-label="Minecraft server connection details">
        <div className="server-line"><Gamepad2 size={17}/><span className="server-edition">JAVA</span><strong>diwali-net.hostrium.pro</strong><button type="button" className={copiedItem==='java-ip'?'is-copied':''} onClick={()=>copyServerValue('diwali-net.hostrium.pro','java-ip')}>{copiedItem==='java-ip'?<><Check size={13}/> COPIED!</>:'COPY IP'}</button></div>
        <div className="server-divider"/>
        <div className="server-line"><Gamepad2 size={17}/><span className="server-edition bedrock">BEDROCK</span><strong>diwali-net.hostrium.pro</strong><span className="server-port">PORT <b>25680</b></span><button type="button" className={copiedItem==='bedrock-ip'?'is-copied':''} onClick={()=>copyServerValue('diwali-net.hostrium.pro','bedrock-ip')}>{copiedItem==='bedrock-ip'?<><Check size={13}/> COPIED!</>:'COPY IP'}</button><button type="button" className={`port-copy ${copiedItem==='bedrock-port'?'is-copied':''}`} onClick={()=>copyServerValue('25680','bedrock-port')}>{copiedItem==='bedrock-port'?<><Check size={13}/> COPIED!</>:'COPY PORT'}</button></div>
      </div></div>
      <aside className="hero-showcase" aria-label="Diwali Network membership preview">
        <div className="showcase-glow"></div>
        <div className="showcase-orbit orbit-one"></div><div className="showcase-orbit orbit-two"></div>
        <div className="showcase-float float-java"><Monitor size={15}/><span>JAVA · PC</span><i></i></div>
        <div className="showcase-float float-bedrock"><Smartphone size={15}/><span className="float-label"><strong>BEDROCK</strong><small>Mobile · Console</small></span><i></i></div>
        <div className="showcase-card">
          <div className="showcase-card-top"><span className="showcase-brand-mark"><ShieldCheck size={17}/></span><span>DIWALI NETWORK</span><span className="showcase-card-live">SMP 2.0</span></div>
          <div className="showcase-emblem"><div className="emblem-ring ring-a"></div><div className="emblem-ring ring-b"></div><div className="emblem-core"><Gamepad2 size={42}/></div><span className="emblem-star star-a">✦</span><span className="emblem-star star-b">✧</span></div>
          <div className="showcase-card-title"><span className="showcase-card-kicker">THE DIWALI EXPERIENCE</span>ONE WORLD.<br/><em>EVERY PLAYER.</em></div>
          <div className="showcase-card-bottom"><span>PLAY · CONNECT · BELONG</span><b>DN <span>✦</span> 2026</b></div>
        </div>
        <div className="showcase-stat stat-community"><span className="stat-icon"><Shield size={15}/></span><div><strong>ONE COMMUNITY</strong><small>One network. Every player.</small></div></div>
        <div className="showcase-stat stat-platform"><span className="stat-icon"><Gamepad2 size={15}/></span><div><strong>CROSS-PLATFORM</strong><small>PC · Mobile · Console</small></div></div>
        <div className="showcase-caption"><span></span> BUILT FOR THE ADVENTURE</div>
      </aside></section>
    {session&&<MembershipV4 key={session.user.id} userId={session.user.id} locale={locale} request={adminRequest} refresh={memberRevision} onSaved={()=>setRefreshCounter(x=>x+1)}/>}
    <section className="content" id="join"><div className="sectionhead"><div><div className="eyebrow">SIMPLE. FAIR. READY.</div><h2>{t('Membership access')}</h2></div><span className="tag">{t('MANUAL PAYMENT VERIFICATION')}</span></div>
      <div className="plan-picker"><div className="eyebrow">{t('SELECT YOUR PASS')}</div><div className="plan-options">{plans.map(p=><button type="button" key={p.id} className={`plan-option ${planId===p.id?'selected':''}`} onClick={()=>setPlanId(p.id)}><b>{p.name}</b><strong>₹{(p.price_paise/100).toFixed(0)}</strong><small>{p.duration_days} {t('days')}</small></button>)}</div></div>
      <div className="grid"><article className="price card"><div className="cardlabel"><ShieldCheck size={17}/> {t('NETWORK PASS')}</div><div className="amount">₹{((plans.find(p=>p.id===planId)?.price_paise??5000)/100).toFixed(0)}<span>/ {plans.find(p=>p.id===planId)?.duration_days??30} {t('days')}</span></div><p>{t('Full access to Diwali Network while your membership is active.')}</p><PassExtras locale={locale}/><div className="note">{t('Membership starts when your payment is approved.')}</div></article>
      <article className="pay card"><div className="cardlabel"><Wallet size={17}/> {t('MEMBERSHIP CHECKOUT')} <span className="secure-label"><ShieldCheck size={12}/> SECURE</span></div>{session?<div className="linkedprofile"><span className="connecteddot">✓</span><span>Discord connected: <b>{session.user.user_metadata?.global_name||session.user.user_metadata?.full_name||session.user.email||'Account linked'}</b></span></div>:<div className="discord-login-wrap"><button className="discordwide" onClick={login}><span className="discordicon"><LogIn size={17}/></span><span><b>{t('Login with Discord')}</b><small>Secure sign-in · one click to connect</small></span><ArrowUpRight size={16}/></button><div className="securehint"><Shield size={13}/> Your Discord account is only used to link your membership.</div></div>}<PaymentQR t={t}/><strong>{t('Scan & pay with any UPI app')}</strong><p className="payment-copy">Pay <b>₹{(((couponQuote?.amount_paise)??(plans.find(p=>p.id===planId)?.price_paise??5000))/100).toFixed(2)}</b> to Diwali Network. Apply an available coupon before submitting your UTR.</p>{couponQuote&&<div className="coupon-summary"><span>Plan price <b>₹{(couponQuote.original_amount_paise/100).toFixed(2)}</b></span><span>Promo discount <b>−₹{(couponQuote.discount_paise/100).toFixed(2)}</b></span><strong>Final payable <b>₹{(couponQuote.amount_paise/100).toFixed(2)}</b></strong></div>}<div className="field"><label>{t('MINECRAFT EDITION')}</label><div className="edition-picker" role="group" aria-label="Minecraft edition"><button type="button" className={`edition-option java-option ${edition==='java'?'selected':''}`} onClick={()=>setEdition('java')}><Monitor size={18}/><span className="edition-option-copy"><strong>{t('Java Edition')}</strong><small>PC</small></span></button><button type="button" className={`edition-option bedrock-option ${edition==='bedrock'?'selected':''}`} onClick={()=>setEdition('bedrock')}><span className="bedrock-device-icons"><Smartphone size={17}/><Gamepad2 size={17}/></span><span className="edition-option-copy"><strong>{t('Bedrock Edition')}</strong><small>Mobile · Console · Windows</small></span></button></div></div><div className="field"><label>{t('MINECRAFT USERNAME')}</label><input value={mc} onChange={e=>setMc(e.target.value)} placeholder="Your exact in-game name" maxLength={16}/></div><div className="field"><label>{t('PROMO CODE (OPTIONAL)')}</label><div className="coupon-input"><input value={coupon} onChange={e=>{setCoupon(e.target.value.toUpperCase());setCouponQuote(null);}} placeholder="e.g. DIWALI10" maxLength={24}/><button type="button" className="secondary" disabled={busy||!coupon} onClick={validateCoupon}>{t('Apply')}</button></div></div><div className="field"><label>{t('UPI UTR / TRANSACTION ID')}</label><input value={utr} onChange={e=>setUtr(e.target.value)} placeholder="12-digit reference / UTR" maxLength={40}/></div><button className="primary full submitbtn" disabled={!session||busy} onClick={submit}>{busy?<span className="spinner"/>:<Send size={16}/>} {busy?"Submitting your request…":t("Submit payment for verification")}</button>{!session&&<small className="form-footnote"><Shield size={13}/> Sign in with Discord to securely submit your payment reference.</small>}</article></div>
      <article className="redeem-card card"><div className="cardlabel"><Sparkles size={16}/> {t('HAVE A GIFT CODE?')}</div><h3>{t('Redeem your membership')}</h3><p>Got a Diwali Network gift code? Sign in, enter your Minecraft username and redeem it here.</p><div className="redeem-edition"><label>{t('MINECRAFT EDITION')}</label><div className="edition-picker" role="group" aria-label="Gift redemption Minecraft edition"><button type="button" className={`edition-option java-option ${redeemEdition==='java'?'selected':''}`} onClick={()=>setRedeemEdition('java')}><Monitor size={18}/><span className="edition-option-copy"><strong>{t('Java Edition')}</strong><small>PC</small></span></button><button type="button" className={`edition-option bedrock-option ${redeemEdition==='bedrock'?'selected':''}`} onClick={()=>setRedeemEdition('bedrock')}><span className="bedrock-device-icons"><Smartphone size={17}/><Gamepad2 size={17}/></span><span className="edition-option-copy"><strong>{t('Bedrock Edition')}</strong><small>Mobile · Console · Windows</small></span></button></div></div><div className="redeem-fields"><input value={redeemCode} onChange={e=>setRedeemCode(e.target.value.toUpperCase())} placeholder="DN-XXXXXXXXXXXX"/><input value={redeemMc} onChange={e=>setRedeemMc(e.target.value)} placeholder="Minecraft username" maxLength={16}/><button className="primary" disabled={!session||busy||!redeemCode||!redeemMc} onClick={redeem}>{t('Redeem code')} <ArrowUpRight size={15}/></button></div>{!session&&<small className="form-footnote">Connect Discord before redeeming.</small>}</article>
      <div className="steps"><div><b>01</b><span>{t('Connect Discord')}</span></div><div><b>02</b><span>{t('Pay & submit UTR')}</span></div><div><b>03</b><span>{t('Admin verifies payment')}</span></div><div><b>04</b><span>{t('Whitelist activated')}</span></div></div>
      {message&&<div className="message toast-message" role="status"><span className="message-icon"><AlertCircle size={17}/></span><span>{message}</span><button aria-label="Dismiss message" onClick={()=>setMessage('')}><X size={16}/></button></div>}
    </section>
    {adminMe?.authenticated&&adminMe?.active&&<section className="admin" id="admin-portal"><details open><summary>Diwali Network Admin Dashboard · {adminMe.is_owner?'Owner':adminMe.role}</summary><p>Discord verified admin session. Every action is checked by the Worker using your Discord account permissions.</p>{adminMe.is_owner&&<SalesV41 request={adminRequest} locale={locale} refresh={memberRevision}/>}
      {adminMe.is_owner&&<OwnerV4 request={adminRequest} onApplied={()=>{void loadMembers();void loadAudit();setMemberRevision(v=>v+1);setRefreshCounter(v=>v+1);}}/>}
      {(adminMe.is_owner||adminMe.permissions?.includes('manage_admins'))&&<details className="admin-tools admin-accordion"><summary>Admin access management</summary><div className="admin-tools-body"><div className="admin-row admin-access-row"><label className="admin-discord-field">Discord User ID<input value={adminDiscordId} onChange={e=>setAdminDiscordId(e.target.value)} placeholder="17–20 digit Discord User ID" inputMode="numeric" disabled={!!editingAdmin}/></label><div className="role-preset-field"><span className="edition-field-label">Role preset</span><div className="edition-picker">
<button type="button" className={`edition-picker-trigger ${roleMenuOpen?'is-open':''}`} aria-haspopup="listbox" aria-expanded={roleMenuOpen} onClick={()=>setRoleMenuOpen(v=>!v)}><span className="edition-option-dot"></span><span className="edition-picker-value"><strong>{{custom:'Custom permissions',admin:'Admin',moderator:'Moderator',support:'Support',payment_manager:'Payment Manager',membership_manager:'Membership Manager',coupon_manager:'Coupon Manager'}[adminRole]||'Custom permissions'}</strong><small>Choose an access preset</small></span><svg className="edition-picker-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5"/></svg></button>
{roleMenuOpen&&<div className="edition-picker-menu role-preset-menu" role="listbox" aria-label="Select role preset">{[['custom','Custom permissions'],['admin','Admin'],['moderator','Moderator'],['support','Support'],['payment_manager','Payment Manager'],['membership_manager','Membership Manager'],['coupon_manager','Coupon Manager']].map(([value,label])=><button type="button" role="option" aria-selected={adminRole===value} className={`edition-picker-option ${adminRole===value?'selected':''}`} key={value} onClick={()=>{setAdminRole(value);setAdminPermissions(presets[value]||[]);setRoleMenuOpen(false);}}><span className="edition-option-dot"></span><span><strong>{label}</strong><small>Permission preset</small></span>{adminRole===value&&<span className="edition-option-check">✓</span>}</button>)}</div>}</div></div><button className="primary" onClick={addAdmin} disabled={busy||(!editingAdmin&&!/^\d{17,20}$/.test(adminDiscordId))}>{editingAdmin?'Save permissions':'Add admin'}</button>{editingAdmin&&<button className="secondary" onClick={()=>{setEditingAdmin(null);setAdminDiscordId('');setAdminPermissions([]);}}>Cancel edit</button>}</div><div className="permission-grid">{permissionList.map(([key,label])=><label className="permission-item" key={key}><span className="permission-copy"><strong>{label}</strong><small>Allow this admin permission</small></span><input type="checkbox" checked={adminPermissions.includes(key)} onChange={e=>setAdminPermissions(old=>e.target.checked?[...old,key]:old.filter(x=>x!==key))}/><span className="permission-switch" aria-hidden="true"></span></label>)}</div><div className="premium-search"><span className="premium-search-icon">⌕</span><input aria-label="Search admin access" value={adminSearch} onChange={e=>setAdminSearch(e.target.value)} placeholder="Search admin Discord ID, role or permission…"/>{adminSearch&&<button type="button" onClick={()=>setAdminSearch('')} aria-label="Clear search">×</button>}</div><button className="secondary" onClick={loadAdmins}>Refresh admin list</button>{admins.filter(a=>{const q=adminSearch.trim().toLowerCase();return !q||[a.discord_id,a.role,...(a.permissions||[]),a.active?'active':'disabled'].some(v=>String(v||'').toLowerCase().includes(q));}).map(a=><div className="pending admin-member" key={a.discord_id}><div><b>{a.discord_id}</b><small>{a.role} · {a.active?'Active':'Disabled'} · {(a.permissions||[]).length} permissions</small></div><button className="secondary" onClick={()=>{setEditingAdmin(a.discord_id);setAdminDiscordId(a.discord_id);setAdminRole(a.role);setAdminPermissions(a.permissions||[]);}}>Edit permissions</button><button className="secondary" onClick={()=>updateAdmin(a.discord_id,{active:!a.active})}>{a.active?'Disable':'Enable'}</button><button className="reject" onClick={()=>removeAdmin(a.discord_id)}>Remove</button></div>)}</div></details>}
      {(adminMe.is_owner||adminMe.permissions?.includes('view_members'))&&<details className="admin-tools admin-accordion"><summary>Edit member details</summary><div className="admin-tools-body">
        <div className="member-editor-head"><div><h3>Account directory</h3><p>Search by Discord ID or Minecraft username, then edit the linked account.</p></div><button className="secondary" onClick={loadMembers}>Refresh members</button></div>
        <div className="premium-search member-directory-search"><span className="premium-search-icon">⌕</span><input aria-label="Search account directory" value={accountDirectorySearch} onChange={e=>setAccountDirectorySearch(e.target.value)} placeholder="Search Minecraft username, Discord ID or account UUID…"/>{accountDirectorySearch&&<button type="button" onClick={()=>setAccountDirectorySearch('')} aria-label="Clear search">×</button>}</div>
        <div className="member-editor-list">{members.filter((m:any)=>{const q=accountDirectorySearch.trim().toLowerCase();return !q||[m.discord_id,m.minecraft_username,m.id,m.minecraft_account_id].some(v=>String(v||'').toLowerCase().includes(q));}).map((m:any)=><div className="member-editor-row" key={m.id}><div className="member-editor-info"><b>{m.minecraft_username}</b><small>Discord ID: {m.discord_id}</small><span className={`member-edition-tag ${String(m.edition||'java').toLowerCase()==='bedrock'?'bedrock':''}`}>{String(m.edition||'java').toUpperCase()}</span></div><button className="secondary" onClick={()=>{setEditingAccount(m);setAccountForm({minecraft_username:m.minecraft_username||'',edition:String(m.edition||'java').toLowerCase(),discord_id:m.discord_id||''});}}>Edit details</button></div>)}</div>
        {editingAccount&&<div className="member-edit-form"><div className="member-editor-head"><h3>Edit {editingAccount.minecraft_username}</h3><button className="secondary" onClick={()=>setEditingAccount(null)}>Close</button></div>
          <label>Minecraft username<input value={accountForm.minecraft_username} onChange={e=>setAccountForm(v=>({...v,minecraft_username:e.target.value}))} maxLength={16}/></label>
          <label>Discord ID<input value={accountForm.discord_id} onChange={e=>setAccountForm(v=>({...v,discord_id:e.target.value}))} inputMode="numeric"/></label>
          <div className="edition-field"><span className="edition-field-label">Edition</span><div className="edition-picker">
<button type="button" className={`edition-picker-trigger ${editionMenuOpen?'is-open':''}`} aria-haspopup="listbox" aria-expanded={editionMenuOpen} onClick={()=>setEditionMenuOpen(v=>!v)}>
<span className={`edition-option-dot ${accountForm.edition==='bedrock'?'bedrock':''}`}></span><span className="edition-picker-value"><strong>{accountForm.edition==='bedrock'?'Bedrock':'Java'}</strong><small>{accountForm.edition==='bedrock'?'Bedrock Edition · Mobile, Console & Windows':'Java Edition · PC'}</small></span><svg className="edition-picker-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5"/></svg></button>
{editionMenuOpen&&<div className="edition-picker-menu" role="listbox" aria-label="Select edition">
<button type="button" role="option" aria-selected={accountForm.edition==='java'} className={`edition-picker-option ${accountForm.edition==='java'?'selected':''}`} onClick={()=>{setAccountForm(v=>({...v,edition:'java'}));setEditionMenuOpen(false);}}><span className="edition-option-dot"></span><span><strong>Java</strong><small>Java Edition · PC</small></span>{accountForm.edition==='java'&&<span className="edition-option-check">✓</span>}</button>
<button type="button" role="option" aria-selected={accountForm.edition==='bedrock'} className={`edition-picker-option ${accountForm.edition==='bedrock'?'selected':''}`} onClick={()=>{setAccountForm(v=>({...v,edition:'bedrock'}));setEditionMenuOpen(false);}}><span className="edition-option-dot bedrock"></span><span><strong>Bedrock</strong><small>Bedrock Edition · Mobile, Console & Windows</small></span>{accountForm.edition==='bedrock'&&<span className="edition-option-check">✓</span>}</button>
</div>}</div></div>
          <div className="member-editor-actions"><button className="member-save-button" onClick={saveAccountDetails} disabled={busy}><span className="save-button-icon">✓</span>{busy?"Saving changes…":"Save changes"}</button><button className="secondary" onClick={()=>setEditingAccount(null)}>Cancel</button></div>
        </div>}
      </div></details>}
      {(adminMe.is_owner||adminMe.permissions?.includes('view_members'))&&<details className="admin-tools admin-accordion"><summary>Member management</summary><div className="admin-tools-body"><div className="member-directory-toolbar"><div className="member-directory-heading"><span className="member-directory-kicker">NETWORK DIRECTORY</span><h3>Find a member</h3><p>Filter accounts by edition, Minecraft username or Discord ID.</p></div><button className="secondary member-load-button" onClick={loadMembers} disabled={busy}>↻ <span>Load members</span></button></div><div className="member-management-controls"><div className="member-management-search"><span className="member-search-icon" aria-hidden="true">⌕</span><input aria-label="Search members" value={memberSearch} onChange={e=>setMemberSearch(e.target.value)} placeholder="Search username, Discord ID or account UUID…"/>{memberSearch&&<button type="button" className="member-search-clear" onClick={()=>setMemberSearch('')} aria-label="Clear search">×</button>}</div><div className="member-edition-tabs" role="group" aria-label="Filter members by Minecraft edition"><button type="button" className={memberEditionFilter==='all'?'active':''} onClick={()=>setMemberEditionFilter('all')}>All <span>{members.length}</span></button><button type="button" className={memberEditionFilter==='java'?'active':''} onClick={()=>setMemberEditionFilter('java')}><Monitor size={14}/> Java <span>{members.filter((m:any)=>String(m.edition||'java').toLowerCase()==='java').length}</span></button><button type="button" className={memberEditionFilter==='bedrock'?'active':''} onClick={()=>setMemberEditionFilter('bedrock')}><Gamepad2 size={14}/> Bedrock <span>{members.filter((m:any)=>String(m.edition||'java').toLowerCase()==='bedrock').length}</span></button></div></div>{members.filter((m:any)=>{const q=memberSearch.trim().toLowerCase();const editionValue=String(m.edition||'java').toLowerCase();const matchesEdition=memberEditionFilter==='all'||editionValue===memberEditionFilter;const matchesSearch=!q||[m.minecraft_username,m.discord_id,m.edition,m.id,m.minecraft_account_id].some(v=>String(v||'').toLowerCase().includes(q));return matchesEdition&&matchesSearch;}).length===0?<div className="member-search-empty"><span>⌕</span><b>No members found</b><small>Try a username, Discord ID, account UUID or edition.</small><button type="button" className="secondary" onClick={()=>{setMemberSearch('');setMemberEditionFilter('all');}}>Clear filters</button></div>:members.filter((m:any)=>{const q=memberSearch.trim().toLowerCase();const editionValue=String(m.edition||'java').toLowerCase();return (memberEditionFilter==='all'||editionValue===memberEditionFilter)&&(!q||[m.minecraft_username,m.discord_id,m.edition,m.id,m.minecraft_account_id].some(v=>String(v||'').toLowerCase().includes(q)));}).map(m=>{
        const eligibleMemberships=(m.memberships||[]).filter((x:any)=>x.status==='active'||x.status==='expired');
        const selectedMembership=eligibleMemberships.find((x:any)=>x.id===extendTarget);
        const panelOpen=!!selectedMembership;
        return <div className="pending member-card" key={m.id}>
          <div className="member-main">
            <b>{m.minecraft_username} <span className={`member-edition-tag ${String(m.edition||'java').toLowerCase()==='bedrock'?'bedrock':''}`}>{String(m.edition||'java').toUpperCase()}</span></b>
            <small>Discord {m.discord_id} · {(()=>{
              const rows=(m.memberships||[]).filter((x:any)=>x.expires_at);
              const unique=rows.filter((x:any,i:number)=>rows.findIndex((y:any)=>y.status===x.status&&new Date(y.expires_at).getTime()===new Date(x.expires_at).getTime())===i);
              const active=unique.filter((x:any)=>x.status==='active'&&new Date(x.expires_at).getTime()>clock);
              const expired=unique.filter((x:any)=>x.status==='expired'||(x.status==='active'&&new Date(x.expires_at).getTime()<=clock));
              const fmt=(x:any)=>locale.date(x.expires_at);
              const parts:string[]=[];
              if(m.total_seconds>0)parts.push(`Total granted: ${formatDuration(m.total_seconds)}`);
              if(active.length){
                const current=active.sort((a:any,b:any)=>new Date(b.expires_at).getTime()-new Date(a.expires_at).getTime())[0];
                const remaining=Math.max(0,Math.ceil((new Date(current.expires_at).getTime()-clock)/1000));
                parts.push(`Remaining: ${formatDuration(remaining)}`);
                parts.push(`Expires: ${fmt(current)}`);
              } else if(expired.length){
                const current=expired.sort((a:any,b:any)=>new Date(b.expires_at).getTime()-new Date(a.expires_at).getTime())[0];
                parts.push('Remaining: 0 days');
                parts.push(`Expired: ${fmt(current)}`);
              } else { parts.push('Remaining: 0 days'); parts.push('No membership'); }
              return parts.join(' · ');
            })()}</small>
          </div>
          {(adminMe.is_owner||adminMe.permissions?.includes('manage_memberships'))&&<>
            <div className="member-actions">
              {eligibleMemberships.length>0&&<button type="button" className="member-extend-btn" onClick={()=>{
                setExtendTarget(panelOpen?null:eligibleMemberships[0].id);
                setExtendMode('days');setExtendDays('30');setExtendDateTime('');
              }}><span className="add-days-plus">+</span> Add days</button>}
              {eligibleMemberships.filter((x:any)=>x.status==='active').map((x:any)=><button type="button" className="reject" key={x.id} onClick={()=>setMembership(x.id,'expired')}>Expire</button>)}
              <button type="button" className="member-delete-btn" onClick={()=>deleteMember(m)}>Delete</button>
            </div>
            {panelOpen&&<div className="member-extend-panel">
              <div className="extend-tabs"><button type="button" className={extendMode==='days'?'active':''} onClick={()=>setExtendMode('days')}>Add days</button><button type="button" className={extendMode==='date'?'active':''} onClick={()=>setExtendMode('date')}>Set expiry</button></div>
              {extendMode==='days'?<label>Days to add<input type="number" min="1" max="3650" value={extendDays} onChange={e=>setExtendDays(e.target.value)}/></label>:<label>New expiry ({locale.zone})<input type="datetime-local" value={extendDateTime} onChange={e=>setExtendDateTime(e.target.value)}/></label>}
              <div className="extend-actions"><button type="button" className="member-extend-btn" onClick={()=>extendMembership(m,selectedMembership)} disabled={busy||!selectedMembership}>Save extension</button><button type="button" className="secondary" onClick={()=>setExtendTarget(null)}>Cancel</button></div>
            </div>}
          </>}
        </div>;
      })}</div></details>}
      {(adminMe.is_owner||adminMe.permissions?.includes('view_payments'))&&<details className="admin-tools admin-accordion" id="payment-review"><summary>Payment review <span className="pending-pill">{pending.length} pending</span></summary><div className="admin-tools-body"><div className="payment-control"><button className="secondary" onClick={loadPending} disabled={busy}><RefreshCw size={14}/> Refresh payments</button><span className="payment-auto"><i/> Auto-refresh every 60 seconds</span></div><div className="bot-health"><Bell size={16}/><div><b>Discord payment alerts</b><small>{notificationStatus===null?'Status unavailable — check Worker migration':notificationStatus.configured?'Configured · '+notificationStatus.queued.length+' queued (up to 25 shown)':'Not configured — follow README bot setup'}</small></div></div><div className="premium-search"><span className="premium-search-icon">⌕</span><input aria-label="Search payments" value={paymentSearch} onChange={e=>setPaymentSearch(e.target.value)} placeholder="Search username, Discord ID, UTR or payment UUID…"/>{paymentSearch&&<button type="button" onClick={()=>setPaymentSearch('')} aria-label="Clear search">×</button>}</div>{pending.filter(p=>{const q=paymentSearch.trim().toLowerCase();return !q||[p.minecraft_username,p.discord_id,p.utr,p.id,p.edition,p.status].some(v=>String(v||'').toLowerCase().includes(q));}).map(p=><div className="pending" key={p.id}><div><b>{p.minecraft_username} <span className="edition-tag">{String(p.edition||'java').toUpperCase()}</span></b><small>UTR: {p.utr} · Discord: {p.discord_id} · ₹{(p.amount_paise/100).toFixed(2)}</small></div>{(adminMe.is_owner||adminMe.permissions?.includes('approve_payments'))&&<button disabled={busy} onClick={()=>decide(p.id,'approve')}>Approve</button>}{(adminMe.is_owner||adminMe.permissions?.includes('reject_payments'))&&<button disabled={busy} className="reject" onClick={()=>decide(p.id,'reject')}>Reject</button>}</div>)}</div></details>}
      {(adminMe.is_owner||adminMe.permissions?.includes('manage_coupons'))&&<details className="admin-tools admin-accordion"><summary>{editingCoupon?'Edit promotional coupon':'Create promotional coupon'}</summary><div className="admin-tools-body"><div className="admin-row"><label>Coupon code<input value={couponName} onChange={e=>setCouponName(e.target.value.toUpperCase())} placeholder="FRIEND20"/></label><label>Discount %<input type="number" min="1" max="100" value={couponValue} onChange={e=>setCouponValue(e.target.value)}/></label><label>Expiry date & time ({locale.zone})<input type="datetime-local" value={couponExpiry} onChange={e=>setCouponExpiry(e.target.value)}/></label><label>Maximum uses<input type="number" min="1" value={couponMaxUses} disabled={couponUnlimited} onChange={e=>setCouponMaxUses(e.target.value)}/></label><label className="check-label"><input type="checkbox" checked={couponUnlimited} onChange={e=>setCouponUnlimited(e.target.checked)}/> Unlimited usage</label><button className="secondary" onClick={createCoupon} disabled={busy||!couponName||(!couponUnlimited&&!couponMaxUses)}>{editingCoupon?'Save coupon':'Create coupon'}</button>{editingCoupon&&<button className="secondary" onClick={resetCouponForm}>Cancel</button>}</div><div className="coupon-toolbar"><h3>Coupon management</h3><button className="secondary" onClick={loadCoupons} disabled={busy}>Refresh coupon list</button></div><div className="premium-search"><span className="premium-search-icon">⌕</span><input aria-label="Search coupons" value={couponSearch} onChange={e=>setCouponSearch(e.target.value)} placeholder="Search coupon code or coupon UUID…"/>{couponSearch&&<button type="button" onClick={()=>setCouponSearch('')} aria-label="Clear search">×</button>}</div>{coupons.filter(c=>{const q=couponSearch.trim().toLowerCase();return !q||[c.code,c.id,c.discount_type,c.active?'active':'disabled'].some(v=>String(v||'').toLowerCase().includes(q));}).map(c=><div className="coupon-row" key={c.id}><div><b>{c.code}</b><small>{c.discount_type==='percent'?`${c.discount_value}% off`:`₹${(c.discount_value/100).toFixed(2)} off`} · Created {locale.date(c.created_at)} · Expires {c.expires_at?locale.date(c.expires_at):'Never'} · Limit {c.max_uses===null?'Unlimited':c.max_uses} · Successful uses {c.uses}</small></div><span className={`coupon-status ${couponStatus(c).toLowerCase()}`}>{couponStatus(c)}</span><button className="secondary" onClick={()=>beginCouponEdit(c)}>Edit</button><button className="secondary" onClick={()=>couponAction(c.id,{active:!c.active},c.active?'Coupon disabled.':'Coupon enabled.')} disabled={busy}>{c.active?'Disable':'Enable'}</button><button className="secondary" onClick={()=>couponAction(c.id,{expires_now:true},'Coupon expired immediately.')} disabled={busy}>Expire now</button><button className="reject" onClick={()=>deleteCoupon(c.id)} disabled={busy||c.uses>0}>Delete</button></div>)}</div></details>}
      {(adminMe.is_owner||adminMe.permissions?.includes('create_gift_codes'))&&<details className="admin-tools admin-accordion"><summary>Generate free gift codes</summary><div className="admin-tools-body"><div className="admin-row"><label>Duration<input type="number" min="1" max={Math.floor(3650*86400/durationUnits[codeUnit])} step="1" value={codeDays} onChange={e=>setCodeDays(e.target.value)}/></label><label>Unit<select value={codeUnit} onChange={e=>setCodeUnit(e.target.value as keyof typeof durationUnits)}>{Object.keys(durationUnits).map(u=><option key={u} value={u}>{u[0].toUpperCase()+u.slice(1)}</option>)}</select></label><label>Quantity<input type="number" min="1" max="100" value={codeQty} onChange={e=>setCodeQty(e.target.value)}/></label><button className="primary" onClick={generateCodes} disabled={busy||!Number.isInteger(Number(codeDays))||Number(codeDays)<1||Number(codeDays)*durationUnits[codeUnit]>3650*86400||!Number.isInteger(Number(codeQty))||Number(codeQty)<1||Number(codeQty)>100}><Gift size={16}/> Generate codes</button></div><p className="duration-preview">Membership duration: <strong>{formatDuration(Number(codeDays)*durationUnits[codeUnit])}</strong> · Time starts on redemption.</p>{generated.map(c=><div className="generated-code" key={c.id}><code>{c.code}</code><span>{formatDuration(c.duration_seconds??c.duration_days*86400)}</span><button onClick={async()=>{try{await navigator.clipboard.writeText(c.code);setMessage('Gift code copied.');}catch{setMessage('Copy unavailable. Select the gift code manually.');}}}><Copy size={13}/> Copy</button></div>)}</div></details>}
      {(adminMe.is_owner||adminMe.permissions?.includes('manage_plans'))&&<details className="admin-tools admin-accordion"><summary>Subscription plan settings</summary><div className="admin-tools-body"><button className="secondary" onClick={loadPlans}>Load plans</button>{editablePlans.map((p,i)=><div className="admin-row plan-admin-row" key={p.id}><label>{p.name}<input value={p.name} onChange={e=>setEditablePlans(old=>old.map((x,j)=>j===i?{...x,name:e.target.value}:x))}/></label><label>Duration days<input type="number" min="1" max="3650" value={p.duration_days} onChange={e=>setEditablePlans(old=>old.map((x,j)=>j===i?{...x,duration_days:Number(e.target.value)}:x))}/></label><label>Price ₹<input type="number" min="0" value={p.price_paise/100} onChange={e=>setEditablePlans(old=>old.map((x,j)=>j===i?{...x,price_rupees:e.target.value}:x))}/></label><button className="secondary" onClick={()=>savePlan({...p,price_rupees:p.price_rupees??p.price_paise/100})}>Save</button></div>)}</div></details>}
      {(adminMe.is_owner||adminMe.permissions?.includes('view_audit_logs'))&&<details className="admin-tools admin-accordion"><summary>Admin activity log</summary><div className="admin-tools-body"><button className="secondary" onClick={loadAudit}>Load audit logs</button>{auditLogs.map(log=><div className="pending" key={log.id}><div><b>{log.action}</b><small>By {log.actor_discord_id} · Target {log.target_discord_id||'—'} · {locale.date(log.created_at)}</small></div></div>)}</div></details>}
    </details></section>}
    <footer><span>© {new Date().getFullYear()} DIWALI NETWORK</span><span>Developed By Luffy</span></footer>
  </main>
}
