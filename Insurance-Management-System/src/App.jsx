import React, { useEffect, useMemo, useState } from 'react'
import { LayoutDashboard, ShieldCheck, Users, FileText, Wallet, UserRoundCog, Search, Plus, Pencil, Trash2, LogOut, Menu, X, Check, Clock3, CircleDollarSign, AlertTriangle, ClipboardCheck, Download } from 'lucide-react'
import './styles.css'

const initial = {
  clients: [
    {id:1,name:'Arun Kumar',phone:'9876543210',email:'arun@example.com',city:'Coimbatore'},
    {id:2,name:'Priya Sharma',phone:'9876501234',email:'priya@example.com',city:'Chennai'},
    {id:3,name:'Karthik R',phone:'9840012345',email:'karthik@example.com',city:'Madurai'}
  ],
  policies: [
    {id:'POL-1001',clientId:1,type:'Health Insurance',provider:'SafeLife Insurance',premium:12500,coverage:500000,start:'2026-01-01',end:'2026-12-31',status:'Active'},
    {id:'POL-1002',clientId:2,type:'Life Insurance',provider:'SecureFuture',premium:18000,coverage:1500000,start:'2026-03-01',end:'2046-02-28',status:'Active'},
    {id:'POL-1003',clientId:3,type:'Vehicle Insurance',provider:'Shield General',premium:7200,coverage:350000,start:'2025-11-01',end:'2026-10-31',status:'Expired'},
    {id:'POL-1004',clientId:1,type:'Home Insurance',provider:'SafeLife Insurance',premium:5600,coverage:2500000,start:'2026-06-01',end:'2027-05-31',status:'Active'}
  ],
  claims: [
    {id:'CLM-501',policyId:'POL-1001',clientId:1,amount:45000,date:'2026-11-25',reason:'Hospitalisation',status:'Under Review'},
    {id:'CLM-502',policyId:'POL-1003',clientId:3,amount:28000,date:'2026-11-18',reason:'Vehicle damage',status:'Approved'},
    {id:'CLM-503',policyId:'POL-1002',clientId:2,amount:100000,date:'2026-12-02',reason:'Critical illness',status:'Submitted'}
  ],
  payments: [
    {id:'PAY-9001',policyId:'POL-1001',clientId:1,amount:12500,date:'2026-01-01',method:'UPI',status:'Paid'},
    {id:'PAY-9002',policyId:'POL-1002',clientId:2,amount:18000,date:'2026-03-01',method:'Bank Transfer',status:'Paid'},
    {id:'PAY-9003',policyId:'POL-1004',clientId:1,amount:5600,date:'2026-06-01',method:'Card',status:'Pending'}
  ],
  agents: [
    {id:1,name:'Meena Krishnan',email:'meena@insure.com',phone:'9000011111',region:'Coimbatore',clients:18},
    {id:2,name:'Rahul Menon',email:'rahul@insure.com',phone:'9000022222',region:'Chennai',clients:24}
  ]
}
const read = () => { try { return JSON.parse(localStorage.getItem('ims-data')) || initial } catch { return initial } }
const money = n => '₹' + Number(n || 0).toLocaleString('en-IN')
const makeId = () => Date.now()
const today = () => new Date().toISOString().slice(0,10)

export default function App(){
 const [data,setData]=useState(read), [user,setUser]=useState(()=>localStorage.getItem('ims-user')||'')
 const [page,setPage]=useState('Dashboard'), [query,setQuery]=useState(''), [modal,setModal]=useState(null), [toast,setToast]=useState(''), [mobile,setMobile]=useState(false)
 useEffect(()=>localStorage.setItem('ims-data',JSON.stringify(data)),[data])
 useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(''),2500);return()=>clearTimeout(t)}},[toast])
 const notify=m=>setToast(m), update=(k,v)=>setData(d=>({...d,[k]:v}))
 const nav=[['Dashboard',LayoutDashboard],['Policies',ShieldCheck],['Clients',Users],['Claims',FileText],['Payments',Wallet],['Agents',UserRoundCog]]
 const filtered=(arr,fields)=>arr.filter(x=>fields.some(k=>String(x[k]??'').toLowerCase().includes(query.toLowerCase())))
 if(!user) return <Login onLogin={v=>{setUser(v);localStorage.setItem('ims-user',v)}}/>
 const content={
  Dashboard:<Dashboard data={data} setPage={setPage}/>,
  Policies:<Policies data={data} update={update} query={query} open={setModal} notify={notify}/>,
  Clients:<Clients data={data} update={update} query={query} open={setModal} notify={notify}/>,
  Claims:<Claims data={data} update={update} query={query} open={setModal} notify={notify}/>,
  Payments:<Payments data={data} update={update} query={query} notify={notify}/>,
  Agents:<Agents data={data} update={update} query={query} open={setModal} notify={notify}/>
 }
 return <div className="shell">
  <aside className={`sidebar ${mobile?'show':''}`}><div className="brand"><div className="brand-icon"><ShieldCheck/></div><div><b>InsureFlow</b><small>Insurance Management</small></div></div><div className="nav-label">WORKSPACE</div>
   {nav.map(([n,I])=><button key={n} className={`nav-item ${page===n?'active':''}`} onClick={()=>{setPage(n);setQuery('');setMobile(false)}}><I size={18}/>{n}{n==='Claims'&&<em>{data.claims.filter(c=>!['Approved','Rejected'].includes(c.status)).length}</em>}</button>)}
   <div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{user[0].toUpperCase()}</div><div><b>Administrator</b><small>{user}</small></div></div><button className="logout" onClick={()=>{localStorage.removeItem('ims-user');setUser('')}}><LogOut size={17}/> Sign out</button></div>
  </aside>
  <main className="main"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobile(!mobile)}><Menu/></button><div><span className="eyebrow">INSURANCE MANAGEMENT</span><h1>{page}</h1></div><div className="top-actions"><div className="search"><Search size={17}/><input placeholder="Search this page..." value={query} onChange={e=>setQuery(e.target.value)}/></div><span className="today">{new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</span></div></header><div className="page-content">{content[page]}</div></main>
  {modal&&<RecordModal modal={modal} data={data} close={()=>setModal(null)} save={record=>{const key=modal.toLowerCase();update(key,[record,...data[key]]);setModal(null);notify(`${modal.slice(0,-1)} added successfully`)}}/>}
  {toast&&<div className="toast"><Check size={17}/>{toast}</div>}
 </div>
}
function Login({onLogin}){
 const [email,setEmail]=useState('admin@insureflow.com'),[password,setPassword]=useState('admin123'),[error,setError]=useState('')
 const submit=e=>{e.preventDefault();if(email==='admin@insureflow.com'&&password==='admin123')onLogin(email);else setError('Invalid credentials. Use the demo account below.')}
 return <div className="login-wrap"><div className="login-art"><div className="art-content"><div className="brand-icon large"><ShieldCheck size={36}/></div><span className="eyebrow light">PROTECT WHAT MATTERS</span><h1>InsureFlow</h1><p>A clear view of policies, people, claims and payments.</p><div className="art-stats"><span>POLICIES</span><i/><span>CLAIMS</span><i/><span>PEOPLE</span></div></div></div><div className="login-panel"><form className="login-card" onSubmit={submit}><span className="eyebrow">MANAGEMENT PORTAL</span><h2>Welcome back</h2><p className="muted">Sign in to manage your insurance operations.</p><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{error&&<div className="error">{error}</div>}<button className="primary full">Sign in <span>→</span></button><div className="demo-box"><b>Demo account</b><span>admin@insureflow.com / admin123</span></div></form></div></div>
}
function PageHead({title,desc,action}){return <div className="section-head"><div><h2>{title}</h2><p>{desc}</p></div>{action}</div>}
function Stat({label,value,sub,Icon,accent}){return <div className="stat-card"><div className={`stat-icon ${accent}`}><Icon size={20}/></div><div><span>{label}</span><strong>{value}</strong><small>{sub}</small></div></div>}
function Dashboard({data,setPage}){
 const active=data.policies.filter(p=>p.status==='Active').length, open=data.claims.filter(c=>!['Approved','Rejected'].includes(c.status)).length, premium=data.payments.filter(p=>p.status==='Paid').reduce((s,p)=>s+p.amount,0)
 return <><div className="welcome-banner"><div><span className="eyebrow light">MANAGEMENT OVERVIEW</span><h2>Protection, organised.</h2><p>Track your insurance portfolio and customer service activity.</p></div><div className="banner-mark"><ShieldCheck size={76}/></div></div>
 <div className="stats-grid"><Stat label="Active Policies" value={active} sub={`${data.policies.length} total policies`} Icon={ShieldCheck} accent="green"/><Stat label="Registered Clients" value={data.clients.length} sub="Customer records" Icon={Users} accent="blue"/><Stat label="Open Claims" value={open} sub="Awaiting decision" Icon={AlertTriangle} accent="orange"/><Stat label="Premium Collected" value={money(premium)} sub="Paid premium records" Icon={CircleDollarSign} accent="purple"/></div>
 <div className="dashboard-grid"><section className="panel"><div className="panel-head"><div><h3>Recent claims</h3><p>Latest claim activity</p></div><button className="text-button" onClick={()=>setPage('Claims')}>View all →</button></div><DataTable headers={['CLAIM ID','CLIENT','POLICY','AMOUNT','STATUS']} rows={data.claims.slice(0,5).map(c=>[c.id,clientName(data,c.clientId),c.policyId,money(c.amount),<Status value={c.status}/>])}/></section><section className="panel quick-panel"><div className="panel-head"><div><h3>Quick actions</h3><p>Manage your portfolio</p></div></div>{[['Policies',ShieldCheck,'View policies','Review coverage and renewals'],['Clients',Users,'Manage clients','Maintain customer details'],['Claims',ClipboardCheck,'Review claims','Track claim decisions'],['Payments',Wallet,'View payments','Monitor premium collections']].map(([p,I,t,s])=><button onClick={()=>setPage(p)}><span className="quick-icon"><I/></span><span><b>{t}</b><small>{s}</small></span><b>→</b></button>)}</section></div></>
}
function clientName(d,id){return d.clients.find(c=>c.id===id)?.name||'Unknown client'}
function Status({value}){return <span className={`status ${String(value).toLowerCase().replaceAll(' ','-')}`}>{value}</span>}
function DataTable({headers,rows}){return <div className="table-wrap"><table><thead><tr>{headers.map(h=><th>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td>{v}</td>)}</tr>)}{!rows.length&&<tr><td colSpan={headers.length} className="empty">No records found.</td></tr>}</tbody></table></div>}
function ActionButton({label,onClick}){return <button className="primary" onClick={onClick}><Plus size={17}/>{label}</button>}
function Policies({data,update,query,open,notify}){
 const rows=data.policies.filter(p=>[p.id,p.type,p.provider,clientName(data,p.clientId)].some(v=>v.toLowerCase().includes(query.toLowerCase())))
 return <><PageHead title="Insurance policies" desc="Create and monitor customer insurance coverage." action={<ActionButton label="Add policy" onClick={()=>open('Policies')}/>}/><div className="panel"><DataTable headers={['POLICY ID','CLIENT','TYPE','PROVIDER','PREMIUM','COVERAGE','VALID UNTIL','STATUS','ACTION']} rows={rows.map(p=>[p.id,clientName(data,p.clientId),p.type,p.provider,money(p.premium),money(p.coverage),p.end,<Status value={p.status}/>,<button className="small-action" onClick={()=>{update('policies',data.policies.map(x=>x.id===p.id?{...x,status:x.status==='Active'?'Expired':'Active'}:x));notify('Policy status updated')}}>Toggle status</button>])}/></div></>
}
function Clients({data,update,query,open,notify}){
 const rows=data.clients.filter(c=>[c.name,c.email,c.phone,c.city].some(v=>v.toLowerCase().includes(query.toLowerCase())))
 return <><PageHead title="Clients" desc="Maintain policyholder contact information." action={<ActionButton label="Add client" onClick={()=>open('Clients')}/>}/><div className="panel"><DataTable headers={['CLIENT','PHONE','EMAIL','CITY','POLICIES','ACTION']} rows={rows.map(c=>[<b>{c.name}</b>,c.phone,c.email,c.city,data.policies.filter(p=>p.clientId===c.id).length,<button className="small-action danger" onClick={()=>{update('clients',data.clients.filter(x=>x.id!==c.id));notify('Client deleted')}}><Trash2 size={14}/> Delete</button>])}/></div></>
}
function Claims({data,update,query,open,notify}){
 const rows=data.claims.filter(c=>[c.id,c.policyId,c.reason,clientName(data,c.clientId),c.status].some(v=>v.toLowerCase().includes(query.toLowerCase())))
 const setStatus=(id,status)=>{update('claims',data.claims.map(c=>c.id===id?{...c,status}:c));notify('Claim status updated')}
 return <><PageHead title="Claims management" desc="Register claims and monitor their assessment status." action={<ActionButton label="Register claim" onClick={()=>open('Claims')}/>}/><div className="panel"><DataTable headers={['CLAIM ID','CLIENT','POLICY','REASON','DATE','AMOUNT','STATUS','UPDATE']} rows={rows.map(c=>[c.id,clientName(data,c.clientId),c.policyId,c.reason,c.date,money(c.amount),<Status value={c.status}/>,<select className="compact-select" value={c.status} onChange={e=>setStatus(c.id,e.target.value)}><option>Submitted</option><option>Under Review</option><option>Approved</option><option>Rejected</option></select>])}/></div></>
}
function Payments({data,update,query,notify}){
 const rows=data.payments.filter(p=>[p.id,p.policyId,p.method,clientName(data,p.clientId),p.status].some(v=>v.toLowerCase().includes(query.toLowerCase())))
 return <><PageHead title="Premium payments" desc="Track premium receipts and outstanding payments."/><div className="panel"><DataTable headers={['PAYMENT ID','CLIENT','POLICY','DATE','METHOD','AMOUNT','STATUS','ACTION']} rows={rows.map(p=>[p.id,clientName(data,p.clientId),p.policyId,p.date,p.method,money(p.amount),<Status value={p.status}/>,<button className="small-action" disabled={p.status==='Paid'} onClick={()=>{update('payments',data.payments.map(x=>x.id===p.id?{...x,status:'Paid'}:x));notify('Payment marked as paid')}}>{p.status==='Paid'?'Completed':'Mark paid'}</button>])}/></div></>
}
function Agents({data,update,query,open,notify}){
 const rows=data.agents.filter(a=>[a.name,a.email,a.phone,a.region].some(v=>v.toLowerCase().includes(query.toLowerCase())))
 return <><PageHead title="Insurance agents" desc="Manage agents and their assigned regions." action={<ActionButton label="Add agent" onClick={()=>open('Agents')}/>}/><div className="panel"><DataTable headers={['AGENT','EMAIL','PHONE','REGION','CLIENTS','ACTION']} rows={rows.map(a=>[<b>{a.name}</b>,a.email,a.phone,a.region,a.clients,<button className="small-action danger" onClick={()=>{update('agents',data.agents.filter(x=>x.id!==a.id));notify('Agent removed')}}><Trash2 size={14}/> Remove</button>])}/></div></>
}
function RecordModal({modal,data,close,save}){
 const [form,setForm]=useState({name:'',email:'',phone:'',city:'',type:'Health Insurance',provider:'',premium:'',coverage:'',start:today(),end:'',clientId:data.clients[0]?.id||'',policyId:data.policies[0]?.id||'',amount:'',reason:'',region:'',clients:0})
 const change=(k,v)=>setForm(f=>({...f,[k]:v}))
 const submit=e=>{e.preventDefault();let r={id:makeId(),...form}
  if(modal==='Policies')r={...r,id:`POL-${makeId().toString().slice(-6)}`,clientId:Number(form.clientId),premium:Number(form.premium),coverage:Number(form.coverage),status:'Active'}
  if(modal==='Claims')r={...r,id:`CLM-${makeId().toString().slice(-6)}`,clientId:Number(form.clientId),amount:Number(form.amount),date:today(),status:'Submitted'}
  if(modal==='Clients')r={...r,id:makeId(),name:form.name,email:form.email,phone:form.phone,city:form.city}
  if(modal==='Agents')r={...r,id:makeId(),name:form.name,email:form.email,phone:form.phone,region:form.region,clients:Number(form.clients||0)}
  save(r)
 }
 return <div className="modal-backdrop"><form className="modal" onSubmit={submit}><div className="modal-head"><h3>Add {modal.slice(0,-1).toLowerCase()}</h3><button type="button" onClick={close}><X/></button></div>
 {modal==='Clients'||modal==='Agents'?<><label>Full name<input required value={form.name} onChange={e=>change('name',e.target.value)}/></label><label>Email<input required type="email" value={form.email} onChange={e=>change('email',e.target.value)}/></label><label>Phone<input required value={form.phone} onChange={e=>change('phone',e.target.value)}/></label>{modal==='Clients'?<label>City<input required value={form.city} onChange={e=>change('city',e.target.value)}/></label>:<><label>Region<input required value={form.region} onChange={e=>change('region',e.target.value)}/></label><label>Assigned clients<input type="number" min="0" value={form.clients} onChange={e=>change('clients',e.target.value)}/></label></>}</>:modal==='Policies'?<><label>Policyholder<select value={form.clientId} onChange={e=>change('clientId',e.target.value)}>{data.clients.map(c=><option value={c.id}>{c.name}</option>)}</select></label><label>Policy type<select value={form.type} onChange={e=>change('type',e.target.value)}>{['Health Insurance','Life Insurance','Vehicle Insurance','Home Insurance','Travel Insurance'].map(x=><option>{x}</option>)}</select></label><label>Insurance provider<input required value={form.provider} onChange={e=>change('provider',e.target.value)}/></label><div className="form-grid"><label>Annual premium (₹)<input required type="number" min="1" value={form.premium} onChange={e=>change('premium',e.target.value)}/></label><label>Coverage amount (₹)<input required type="number" min="1" value={form.coverage} onChange={e=>change('coverage',e.target.value)}/></label></div><div className="form-grid"><label>Start date<input type="date" required value={form.start} onChange={e=>change('start',e.target.value)}/></label><label>End date<input type="date" required value={form.end} onChange={e=>change('end',e.target.value)}/></label></div></>:<><label>Policyholder<select value={form.clientId} onChange={e=>change('clientId',e.target.value)}>{data.clients.map(c=><option value={c.id}>{c.name}</option>)}</select></label><label>Policy<select value={form.policyId} onChange={e=>change('policyId',e.target.value)}>{data.policies.map(p=><option>{p.id}</option>)}</select></label><label>Claim reason<input required value={form.reason} onChange={e=>change('reason',e.target.value)}/></label><label>Claim amount (₹)<input required type="number" min="1" value={form.amount} onChange={e=>change('amount',e.target.value)}/></label></>}
 <div className="modal-actions"><button type="button" className="secondary" onClick={close}>Cancel</button><button className="primary">Save record</button></div></form></div>
}
