import {useState,useEffect,useRef} from 'react';
import {Wallet,TrendingUp,ShoppingBag,Users,Receipt,RefreshCw,ChevronDown} from 'lucide-react';
import type {Locale} from './Locale';
const money=(n:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(n/100);
type Props={request:(p:string,i?:RequestInit)=>Promise<any>;locale:Locale;refresh:number};
export function SalesV41({request,locale,refresh}:Props){
 const [open,setOpen]=useState(false);
 const [period,setPeriod]=useState('all'),[data,setData]=useState<any>(null),[error,setError]=useState(''),[loading,setLoading]=useState(false),[saving,setSaving]=useState(false),[version,setVersion]=useState(0);
 const [description,setDescription]=useState(''),[amount,setAmount]=useState(''),[day,setDay]=useState(()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()));
 const attempt=useRef<{key:string,id:string}|null>(null);
 useEffect(()=>{if(!open)return;let cancelled=false;setData(null);setLoading(true);setError('');request('/api/admin/sales?period='+period).then(v=>{if(!cancelled)setData(v);}).catch(e=>{if(!cancelled)setError(e.message);}).finally(()=>{if(!cancelled)setLoading(false);});return()=>{cancelled=true;};},[period,refresh,version,open]);
 const paise=Math.round(Number(amount)*100),valid=/^\d+(\.\d{1,2})?$/.test(amount)&&paise>0&&paise<=100000000000&&description.trim().length>0&&day;
 async function record(){
  if(!valid||saving)return;const key=JSON.stringify([description.trim(),paise,day]);if(attempt.current?.key!==key)attempt.current={key,id:crypto.randomUUID()};
  setSaving(true);setError('');
  try{await request('/api/admin/sales/expenses',{method:'POST',body:JSON.stringify({id:attempt.current.id,description,amount_paise:paise,incurred_on:day})});attempt.current=null;setDescription('');setAmount('');setVersion(v=>v+1);}
  catch(e:any){setError(e.message);}finally{setSaving(false);}
 }
 async function voidExpense(id:string){
  if(saving||!window.confirm('Void this expense? It will be excluded from profit calculations but kept in the audit history.'))return;
  setSaving(true);setError('');
  try{await request('/api/admin/sales/expenses/void',{method:'POST',body:JSON.stringify({id,confirm:true})});setVersion(v=>v+1);}
  catch(e:any){setError(e.message);}finally{setSaving(false);}
 }
 const cards=data?[
  {label:'Verified revenue',value:money(data.revenue_paise),icon:Wallet,sub:'Approved payments only'},
  {label:'Paid purchases',value:data.paid_orders,icon:ShoppingBag,sub:data.approved_orders+' approvals including free orders'},
  {label:'Paying customers',value:data.buyers,icon:Users,sub:'Unique purchasing accounts'},
  {label:'Recorded costs',value:money(data.cost_paise),icon:Receipt,sub:data.expense_count+' expense records'},
  {label:'Estimated profit',value:money(data.net_paise),icon:TrendingUp,sub:'Revenue minus recorded costs'},
  {label:'Awaiting verification',value:money(data.pending_paise),icon:Wallet,sub:data.pending_orders+' pending · all time'}
 ]:[];
 return <section className="sales-v41"><button type="button" className="v42-sales-toggle" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><TrendingUp size={20}/><span>{locale.t('Sales & finance')}</span><small>{locale.t(open?'Hide':'Show')}</small><ChevronDown size={18}/></button><div hidden={!open}><div className="sales-head"><div><h3><TrendingUp size={20}/> Sales &amp; finance</h3><p>Private owner overview · INR · verified transactions</p></div><div className="sales-filter"><button type="button" aria-pressed={period==='all'} onClick={()=>setPeriod('all')}>All time</button><button type="button" aria-pressed={period==='30d'} onClick={()=>setPeriod('30d')}>Last 30 days</button><button type="button" aria-label="Refresh sales" onClick={()=>setVersion(v=>v+1)} disabled={loading}><RefreshCw size={16}/></button></div></div>
 {loading?<p>Loading verified sales…</p>:data&&<><div className="sales-metrics">{cards.map(({label,value,icon:Icon,sub})=><div className="sales-metric" key={label}><Icon size={18}/><span>{label}</span><strong>{value}</strong><small>{sub}</small></div>)}</div><div className="sales-breakdown"><h4>Revenue by pass</h4>{data.plans?.length?data.plans.map((p:any)=><div className="sales-plan" key={p.plan_id}><div><b>{p.plan_id.replace(/-/g,' ')}</b><small>{p.orders} approved</small></div><div className="sales-track"><i style={{width:Math.min(100,data.revenue_paise?100*p.revenue_paise/data.revenue_paise:0)+'%'}}/></div><strong>{money(p.revenue_paise)}</strong></div>):<p>No approved purchases in this period.</p>}</div></>}
 <details className="sales-expenses"><summary>Record hosting or other costs</summary><form className="sales-expense-form" onSubmit={e=>{e.preventDefault();void record();}}><label>Description<input value={description} maxLength={100} placeholder="Hosting renewal" onChange={e=>setDescription(e.target.value)} required/></label><label>Amount (₹)<input inputMode="decimal" value={amount} placeholder="0.00" onChange={e=>setAmount(e.target.value)} required/></label><label>Expense date (India)<input type="date" value={day} onChange={e=>setDay(e.target.value)} required/></label><button className="primary" type="submit" disabled={!valid||saving}>{saving?'Recording…':'Record expense'}</button></form>{data?.expenses?.map((e:any)=><div className="sales-expense" key={e.id}><span><b>{e.description}</b><small>{e.incurred_on}</small></span><strong>{money(e.amount_paise)}</strong><button type="button" className="secondary" disabled={saving} onClick={()=>void voidExpense(e.id)}>Void</button></div>)}<p>Latest 10 expenses in this period. Expenses are recorded in INR; the report uses India calendar days.</p></details>
 {error&&<p className="v4-feedback" role="alert">{error}</p>}<p className="sales-disclaimer">Profit is an estimate, not an accounting statement. Record all expenses and refunds as costs for a more accurate estimate. Pending requests and gift codes do not count as revenue.</p>
 </div></section>
}
