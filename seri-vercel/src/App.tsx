import React, { useEffect, useMemo, useState } from 'react';
import { Search, Plus, LayoutDashboard, Boxes, FolderTree, BarChart3, Settings, Download, Upload, Eye, Pencil, Trash2, X, ChevronDown, ShieldCheck, Wrench, Building2, MapPin, CalendarDays, DollarSign, Package, AlertTriangle, Clock, User, CheckCircle2, Database, Filter, LogOut, Users, Lock, UserPlus, Activity, KeyRound, Mail, Phone, Shield, EyeOff } from 'lucide-react';

type Asset = {
  name:string; tag:string; category:string; serial:string; purchaseDate:string; cost:number;
  supplier:string; location:string; department:string; assignedTo:string; condition:string;
  status:string; description:string; warrantyExpiry:string; history:{date:string;event:string}[];
  createdBy?:string; updatedBy?:string;
};
type FormState = Omit<Asset,'history'>;
type View = 'dashboard'|'assets'|'categories'|'reports'|'settings'|'users'|'activity';
type Toast = {id:number; title:string; body:string} | null;
type Role = 'Admin' | 'Technical Staff';
type UserValue = { name:string; email:string; password:string; role:Role; department:string; phone:string; status:'Active'|'Inactive'|'Deleted'; lastLogin:string; createdDate:string };
type StoredUser = { id:string; value:UserValue; created_at:string };
type DisplayUser = UserValue & { id:string; isDemo:boolean; created_at:string };
type ActivityEntry = { timestamp:string; userName:string; userEmail:string; action:string; detail:string };

const CATEGORIES = ['IT Equipment','Furniture','Vehicles','Machinery','Office Equipment','Electronics'];
const STATUSES = ['Active','Assigned','Available','In Maintenance','Retired'];
const CONDITIONS = ['Excellent','Good','Fair','Needs Repair'];
const DEPARTMENTS = ['Engineering','Operations','Finance','Human Resources','IT Services','Facilities'];
const LOCATIONS = ['Head Office — Level 4','Head Office — Level 2','Warehouse North','Warehouse South','Service Centre','Remote Site A'];

const emptyForm: FormState = { name:'', tag:'', category:'IT Equipment', serial:'', purchaseDate:new Date().toISOString().slice(0,10), cost:0, supplier:'', location:LOCATIONS[0], department:DEPARTMENTS[0], assignedTo:'', condition:'Good', status:'Active', description:'', warrantyExpiry:'' };

const DEMO_USERS: UserValue[] = [
  { name:'Aisha Rahman', email:'admin@seri.com', password:'admin123', role:'Admin', department:'IT Services', phone:'+1 (555) 010-2201', status:'Active', lastLogin:'—', createdDate:'2024-01-15' },
  { name:'Daniel Tan', email:'tech@seri.com', password:'tech123', role:'Technical Staff', department:'Operations', phone:'+1 (555) 010-2202', status:'Active', lastLogin:'—', createdDate:'2024-01-15' },
];

const SAMPLE: FormState[] = [
  {name:'Dell Latitude 5540 Laptop',tag:'SERI-IT-1001',category:'IT Equipment',serial:'DL5540-88412',purchaseDate:'2024-02-14',cost:1849,supplier:'TechServe Solutions',location:'Head Office — Level 4',department:'Engineering',assignedTo:'A. Rahman',condition:'Excellent',status:'Assigned',description:'Primary engineering workstation with 16GB RAM and 512GB SSD.',warrantyExpiry:'2027-02-14'},
  {name:'HP LaserJet Enterprise Printer',tag:'SERI-OE-1002',category:'Office Equipment',serial:'HP LJ-55201',purchaseDate:'2023-08-03',cost:1299,supplier:'OfficeLine',location:'Head Office — Level 2',department:'Finance',assignedTo:'Finance Team',condition:'Good',status:'Active',description:'Shared colour printer for finance and operations.',warrantyExpiry:'2026-08-03'},
  {name:'Toyota Hilux 2.8 Utility Vehicle',tag:'SERI-VH-1003',category:'Vehicles',serial:'JTDBR32E842091',purchaseDate:'2022-11-18',cost:42800,supplier:'City Motors',location:'Warehouse North',department:'Operations',assignedTo:'Field Operations',condition:'Good',status:'Active',description:'Field service vehicle with canopy and tow package.',warrantyExpiry:'2027-11-18'},
  {name:'CNC Milling Machine',tag:'SERI-MC-1004',category:'Machinery',serial:'CNC-MX-22048',purchaseDate:'2021-06-22',cost:68400,supplier:'Precision Industrial',location:'Warehouse South',department:'Operations',assignedTo:'Workshop Team',condition:'Fair',status:'In Maintenance',description:'Three-axis milling machine used for prototype parts.',warrantyExpiry:'2025-06-22'},
  {name:'Herman Miller Aeron Chair',tag:'SERI-FN-1005',category:'Furniture',serial:'HM-AER-09112',purchaseDate:'2024-01-10',cost:1295,supplier:'Workspace Co.',location:'Head Office — Level 4',department:'Engineering',assignedTo:'S. Patel',condition:'Excellent',status:'Assigned',description:'Ergonomic task chair for design workstation.',warrantyExpiry:'2034-01-10'},
  {name:'Sony 65-inch Display Panel',tag:'SERI-EL-1006',category:'Electronics',serial:'SN-65X90-3310',purchaseDate:'2024-03-05',cost:2199,supplier:'AV Direct',location:'Head Office — Level 2',department:'IT Services',assignedTo:'Meeting Room B',condition:'Excellent',status:'Active',description:'Presentation display for collaboration room.',warrantyExpiry:'2026-03-05'},
  {name:'MacBook Pro 14-inch',tag:'SERI-IT-1007',category:'IT Equipment',serial:'MBP14-77834',purchaseDate:'2024-05-20',cost:2499,supplier:'TechServe Solutions',location:'Head Office — Level 4',department:'Engineering',assignedTo:'J. Kim',condition:'Excellent',status:'Assigned',description:'Development laptop for mobile product work.',warrantyExpiry:'2027-05-20'},
  {name:'Forklift — 2.5 Tonne',tag:'SERI-MC-1008',category:'Machinery',serial:'FL-25-44190',purchaseDate:'2020-09-14',cost:31200,supplier:'LiftWorks',location:'Warehouse North',department:'Operations',assignedTo:'Warehouse Team',condition:'Fair',status:'Active',description:'Electric forklift for warehouse handling.',warrantyExpiry:'2025-09-14'},
  {name:'Standing Desk — Electric',tag:'SERI-FN-1009',category:'Furniture',serial:'SD-EL-22045',purchaseDate:'2023-10-11',cost:749,supplier:'Workspace Co.',location:'Head Office — Level 2',department:'Human Resources',assignedTo:'M. Chen',condition:'Good',status:'Available',description:'Height-adjustable workstation, currently unassigned.',warrantyExpiry:'2028-10-11'},
  {name:'Canon EOS R6 Camera Kit',tag:'SERI-EL-1010',category:'Electronics',serial:'CN-R6-90281',purchaseDate:'2023-04-17',cost:3299,supplier:'AV Direct',location:'Service Centre',department:'Facilities',assignedTo:'Media Team',condition:'Good',status:'Assigned',description:'Documentation and site photography kit.',warrantyExpiry:'2026-04-17'},
  {name:'Dell PowerEdge Server',tag:'SERI-IT-1011',category:'IT Equipment',serial:'PE-750-11823',purchaseDate:'2022-03-08',cost:8740,supplier:'TechServe Solutions',location:'Head Office — Level 2',department:'IT Services',assignedTo:'IT Services',condition:'Good',status:'Active',description:'On-premises file and application server.',warrantyExpiry:'2026-03-08'},
  {name:'Old Desktop Workstation',tag:'SERI-IT-1012',category:'IT Equipment',serial:'DT-2018-55301',purchaseDate:'2018-07-02',cost:980,supplier:'TechServe Solutions',location:'Warehouse South',department:'IT Services',assignedTo:'—',condition:'Needs Repair',status:'Retired',description:'Retired after hardware failure; kept for parts audit.',warrantyExpiry:'2021-07-02'},
];

// Vercel build: localStorage-backed records store (same API shape as the hosted version)
function _read(col:string){ try{ return JSON.parse(localStorage.getItem('seri_'+col)||'[]'); }catch{ return []; } }
function _write(col:string, rows:any[]){ localStorage.setItem('seri_'+col, JSON.stringify(rows)); }
async function api(action:string, args:any){
  const col = args?.collection || 'assets';
  const rows = _read(col);
  if(action==='records.list') return { records: rows };
  if(action==='records.create'){ const id = 'rec-'+Date.now()+'-'+Math.random().toString(36).slice(2,8); const rec={id, value:args.value, created_at:new Date().toISOString()}; _write(col,[...rows, rec]); return { id }; }
  if(action==='records.replace'){ const next=rows.map((r:any)=> r.id===args.id ? {...r, value:args.value} : r); _write(col,next); return { ok:true }; }
  if(action==='records.delete'){ _write(col, rows.filter((r:any)=> r.id!==args.id)); return { ok:true }; }
  throw new Error('Unknown action '+action);
}
function fmt(n:number){ return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n); }
function genTag(category:string, existing:Asset[]){
  const map:Record<string,string>={ 'IT Equipment':'IT','Furniture':'FN','Vehicles':'VH','Machinery':'MC','Office Equipment':'OE','Electronics':'EL'};
  const prefix = map[category]||'AS';
  const n = 1001 + existing.length + Math.floor(Math.random()*40);
  return `SERI-${prefix}-${n}`;
}
function lifecycle(a:Asset){
  const rows = [...(a.history||[])];
  return rows.sort((x,y)=> y.date.localeCompare(x.date));
}
function initials(name:string){ return name.split(' ').filter(Boolean).slice(0,2).map(s=>s[0]).join('').toUpperCase() || 'S'; }
function stamp(){ return new Date().toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}); }
function Shell({className, children}:{className:string; children:React.ReactNode}){ return <div data-safe-area-inset-root style={{boxSizing:'border-box', paddingTop:'var(--safe-area-inset-top)'}} className={className}>{children}</div>; }

export default function App(){
  const [view,setView]=useState<View>('dashboard');
  const [assets,setAssets]=useState<Asset[]>([]);
  const [records,setRecords]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);
  const [loadError,setLoadError]=useState<string|null>(null);
  const [search,setSearch]=useState('');
  const [cat,setCat]=useState('All categories');
  const [status,setStatus]=useState('All statuses');
  const [dept,setDept]=useState('All departments');
  const [loc,setLoc]=useState('All locations');
  const [sort,setSort]=useState('name');
  const [grid,setGrid]=useState(false);
  const [showForm,setShowForm]=useState(false);
  const [editing,setEditing]=useState<{recordId:string; data:FormState}|null>(null);
  const [detail,setDetail]=useState<Asset|null>(null);
  const [confirmDelete,setConfirmDelete]=useState<Asset|null>(null);
  const [form,setForm]=useState<FormState>(emptyForm);
  const [busy,setBusy]=useState(false);
  const [toast,setToast]=useState<Toast>(null);
  const [importResult,setImportResult]=useState<{saved:number;remaining:number;error:string|null;reloadError:string|null}|null>(null);
  const [mobileNav,setMobileNav]=useState(false);

  // Auth / users / activity
  const [currentUser,setCurrentUser]=useState<DisplayUser|null>(null);
  const [authBusy,setAuthBusy]=useState(false);
  const [loginEmail,setLoginEmail]=useState('');
  const [loginPassword,setLoginPassword]=useState('');
  const [loginError,setLoginError]=useState<string|null>(null);
  const [showLoginPassword,setShowLoginPassword]=useState(false);
  const [storedUsers,setStoredUsers]=useState<StoredUser[]>([]);
  const [usersLoading,setUsersLoading]=useState(false);
  const [profileOpen,setProfileOpen]=useState(false);
  const [profileView,setProfileView]=useState(false);
  const [pwCurrent,setPwCurrent]=useState('');
  const [pwNew,setPwNew]=useState('');
  const [pwConfirm,setPwConfirm]=useState('');
  const [pwError,setPwError]=useState<string|null>(null);
  const [pwDone,setPwDone]=useState(false);
  const [activity,setActivity]=useState<ActivityEntry[]>([]);
  const [activitySearch,setActivitySearch]=useState('');
  const [userSearch,setUserSearch]=useState('');
  const [userRoleFilter,setUserRoleFilter]=useState('All roles');
  const [userStatusFilter,setUserStatusFilter]=useState('All statuses');
  const [showUserForm,setShowUserForm]=useState(false);
  const [editingUser,setEditingUser]=useState<DisplayUser|null>(null);
  const [userForm,setUserForm]=useState<UserValue>({name:'',email:'',password:'',role:'Technical Staff',department:DEPARTMENTS[0],phone:'',status:'Active',lastLogin:'—',createdDate:new Date().toISOString().slice(0,10)});
  const [userFormError,setUserFormError]=useState<string|null>(null);
  const [confirmDeleteUser,setConfirmDeleteUser]=useState<DisplayUser|null>(null);
  const [confirmToggleUser,setConfirmToggleUser]=useState<DisplayUser|null>(null);

  const isAdmin = currentUser?.role==='Admin';
  const isTech = currentUser?.role==='Technical Staff';

  const displayUsers: DisplayUser[] = useMemo(()=>{
    const storedByEmail = new Map(storedUsers.map(r=>[String(r.value.email||'').toLowerCase(), r]));
    const list: DisplayUser[] = storedUsers
      .filter(r=>r.value.status!=='Deleted')
      .map(r=>({...r.value, id:r.id, isDemo:false, created_at:r.created_at}));
    DEMO_USERS.forEach(d=>{
      if(!storedByEmail.has(d.email.toLowerCase())) list.push({...d, id:`demo-${d.email}`, isDemo:true, created_at:`${d.createdDate}T00:00:00Z`});
    });
    return list.sort((a,b)=>a.name.localeCompare(b.name));
  },[storedUsers]);

  async function reloadRecords(){
    const out = await api('records.list',{collection:'assets'});
    setRecords(out.records||[]);
    setAssets((out.records||[]).map((r:any)=>r.value as Asset));
  }
  async function reloadUsers(){
    try{
      setUsersLoading(true);
      const out = await api('records.list',{collection:'users'});
      setStoredUsers(out.records||[]);
    }catch{ /* demo accounts remain available */ }
    finally{ setUsersLoading(false); }
  }
  async function reloadActivity(){
    try{
      const out = await api('records.list',{collection:'activity'});
      const rows = (out.records||[]).map((r:any)=>r.value as ActivityEntry).sort((a:any,b:any)=> String(b.timestamp).localeCompare(String(a.timestamp)));
      setActivity(rows);
    }catch{ setActivity([]); }
  }
  async function logActivity(action:string, detail:string, actor?:DisplayUser){
    const who = actor || currentUser;
    const entry: ActivityEntry = { timestamp: stamp(), userName: who?.name || 'System', userEmail: who?.email || '—', action, detail };
    // Optimistic local copy so Admin sees the event even if the records service is briefly unavailable.
    setActivity(prev=>[entry, ...prev].slice(0,200));
    try{ await api('records.create',{collection:'activity', value:entry, idempotency_key:`activity-${Date.now()}-${Math.random().toString(36).slice(2,8)}`}); }catch{ /* keep local copy */ }
  }

  useEffect(()=>{ if(!toast) return; const t=setTimeout(()=>setToast(null),4200); return ()=>clearTimeout(t); },[toast]);

  async function handleLogin(email:string, password:string){
    setLoginError(null); setAuthBusy(true);
    const cleanEmail = email.trim().toLowerCase();
    try{
      let stored: StoredUser[] = storedUsers;
      try{ const out = await api('records.list',{collection:'users'}); stored = out.records||[]; setStoredUsers(stored); }catch{ /* fall back to demo accounts */ }
      const found = stored.find(r=>String(r.value.email||'').toLowerCase()===cleanEmail);
      let user: DisplayUser | null = null;
      if(found){
        if(found.value.status==='Deleted'){ throw new Error('This account is no longer available. Contact an Admin.'); }
        if(found.value.status!=='Active'){ throw new Error('This account is inactive. Contact an Admin to reactivate it.'); }
        if(found.value.password!==password){ throw new Error('Incorrect email or password.'); }
        user = {...found.value, id:found.id, isDemo:false, created_at:found.created_at};
        const updated: UserValue = {...found.value, lastLogin: stamp()};
        try{ await api('records.replace',{collection:'users', id:found.id, value:updated}); user = {...user, lastLogin: updated.lastLogin}; await reloadUsers(); }catch{ /* session still valid */ }
      } else {
        const demo = DEMO_USERS.find(d=>d.email.toLowerCase()===cleanEmail);
        if(!demo || demo.password!==password) throw new Error('Incorrect email or password.');
        if(demo.status!=='Active') throw new Error('This account is inactive. Contact an Admin to reactivate it.');
        user = {...demo, id:`demo-${demo.email}`, isDemo:true, created_at:`${demo.createdDate}T00:00:00Z`, lastLogin: stamp()};
      }
      setCurrentUser(user);
      setLoginPassword(''); setLoginEmail(user.email);
      setView('dashboard'); setLoading(true);
      try{ await reloadRecords(); await reloadActivity(); }catch(e:any){ setLoadError(e.message||'Records service is unavailable.'); } finally{ setLoading(false); }
      await logActivity('Signed in', `${user.name} signed in as ${user.role}.`, user);
    }catch(e:any){ setLoginError(e.message||'Could not sign in.'); }
    setAuthBusy(false);
  }
  async function handleLogout(){
    if(currentUser) await logActivity('Signed out', `${currentUser.name} signed out.`, currentUser);
    setCurrentUser(null); setProfileOpen(false); setProfileView(false); setView('dashboard');
    setAssets([]); setRecords([]); setLoginEmail(''); setLoginPassword('');
  }

  const stats = useMemo(()=>{
    const total = assets.length;
    const value = assets.reduce((s,a)=>s+(Number(a.cost)||0),0);
    const active = assets.filter(a=>['Active','Assigned','Available'].includes(a.status)).length;
    const maint = assets.filter(a=>a.status==='In Maintenance').length;
    const warrantySoon = assets.filter(a=>a.warrantyExpiry && a.warrantyExpiry < '2026-12-31' && a.status!=='Retired').length;
    return {total,value,active,maint,warrantySoon};
  },[assets]);

  const filtered = useMemo(()=>{
    let list=[...assets];
    const q=search.trim().toLowerCase();
    if(q) list=list.filter(a=>[a.name,a.tag,a.serial,a.assignedTo,a.supplier,a.location,a.department].join(' ').toLowerCase().includes(q));
    if(cat!=='All categories') list=list.filter(a=>a.category===cat);
    if(status!=='All statuses') list=list.filter(a=>a.status===status);
    if(dept!=='All departments') list=list.filter(a=>a.department===dept);
    if(loc!=='All locations') list=list.filter(a=>a.location===loc);
    if(sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name));
    if(sort==='cost-desc') list.sort((a,b)=>b.cost-a.cost);
    if(sort==='cost-asc') list.sort((a,b)=>a.cost-b.cost);
    if(sort==='date-desc') list.sort((a,b)=>b.purchaseDate.localeCompare(a.purchaseDate));
    if(sort==='date-asc') list.sort((a,b)=>a.purchaseDate.localeCompare(b.purchaseDate));
    return list;
  },[assets,search,cat,status,dept,loc,sort]);

  const filteredUsers = useMemo(()=>{
    let list=[...displayUsers];
    const q=userSearch.trim().toLowerCase();
    if(q) list=list.filter(u=>[u.name,u.email,u.department,u.phone].join(' ').toLowerCase().includes(q));
    if(userRoleFilter!=='All roles') list=list.filter(u=>u.role===userRoleFilter);
    if(userStatusFilter!=='All statuses') list=list.filter(u=>u.status===userStatusFilter);
    return list;
  },[displayUsers,userSearch,userRoleFilter,userStatusFilter]);

  const filteredActivity = useMemo(()=>{
    const q=activitySearch.trim().toLowerCase();
    if(!q) return activity;
    return activity.filter(a=>[a.userName,a.userEmail,a.action,a.detail,a.timestamp].join(' ').toLowerCase().includes(q));
  },[activity,activitySearch]);

  const byCategory = useMemo(()=>{
    return CATEGORIES.map(c=>{
      const rows=assets.filter(a=>a.category===c);
      return {name:c,count:rows.length,value:rows.reduce((s,a)=>s+a.cost,0)};
    }).sort((a,b)=>b.count-a.count);
  },[assets]);
  const maxCat = Math.max(1,...byCategory.map(x=>x.count));

  function openAdd(){
    setForm({...emptyForm, tag: genTag('IT Equipment', assets)});
    setEditing(null); setShowForm(true);
  }
  function openEdit(a:Asset){
    const rec = records.find(r=>r.value.tag===a.tag);
    if(!rec) return;
    const {history, ...rest} = a;
    setForm(rest); setEditing({recordId:rec.id, data:rest}); setShowForm(true);
  }
  async function saveAsset(e:React.FormEvent){
    e.preventDefault();
    if(!form.name.trim() || !form.tag.trim()){ setToast({id:Date.now(),title:'Missing details',body:'Asset name and asset tag are required.'}); return; }
    setBusy(true);
    try{
      if(editing){
        const old = assets.find(a=>a.tag===editing.data.tag);
        const history = [...(old?.history||[]), {date:new Date().toISOString().slice(0,10), event:`Asset record updated — status: ${form.status}; assigned to ${form.assignedTo||'unassigned'}.`}];
        const value = {...form, history, createdBy: old?.createdBy || currentUser?.name || '—', updatedBy: currentUser?.name || '—'};
        await api('records.replace',{collection:'assets', id:editing.recordId, value});
        setToast({id:Date.now(),title:'Asset updated',body:`${form.name} was saved.`});
        await logActivity('Updated asset', `${currentUser?.name||'A user'} updated ${form.name} (${form.tag}).`);
      } else {
        const value:Asset = {...form, createdBy: currentUser?.name || '—', updatedBy: currentUser?.name || '—', history:[{date:form.purchaseDate,event:'Asset purchased and registered.'},{date:new Date().toISOString().slice(0,10),event:'Asset record created in SERI registry.'}]};
        await api('records.create',{collection:'assets', value, idempotency_key:`asset-${form.tag}-${Date.now()}`});
        setToast({id:Date.now(),title:'Asset added',body:`${form.name} (${form.tag}) is now in the registry.`});
        await logActivity('Added asset', `${currentUser?.name||'A user'} added ${form.name} (${form.tag}).`);
      }
      await reloadRecords(); setShowForm(false); setEditing(null);
    }catch(err:any){ setToast({id:Date.now(),title:'Could not save asset',body:err.message||'Please try again.'}); }
    setBusy(false);
  }
  async function deleteAsset(){
    if(!confirmDelete) return;
    if(isTech){ setToast({id:Date.now(),title:'Restricted',body:'Technical Staff cannot delete assets.'}); setConfirmDelete(null); return; }
    const rec = records.find(r=>r.value.tag===confirmDelete.tag);
    setBusy(true);
    try{
      if(rec) await api('records.delete',{collection:'assets', id:rec.id});
      await reloadRecords();
      setToast({id:Date.now(),title:'Asset deleted',body:`${confirmDelete.name} was removed from the registry.`});
      await logActivity('Deleted asset', `${currentUser?.name||'A user'} deleted ${confirmDelete.name} (${confirmDelete.tag}).`);
      setConfirmDelete(null); setDetail(null);
    }catch(err:any){ setToast({id:Date.now(),title:'Delete failed',body:err.message}); }
    setBusy(false);
  }
  async function importSample(){
    const existingTags = new Set(assets.map(a=>a.tag));
    const rows = SAMPLE.filter(s=>!existingTags.has(s.tag));
    if(rows.length===0){ setImportResult({saved:0,remaining:0,error:'All sample assets are already in the registry.',reloadError:null}); return; }
    setBusy(true); let saved=0; let error:string|null=null;
    try{
      for(const row of rows){
        const value:Asset = {...row, createdBy: currentUser?.name || '—', updatedBy: currentUser?.name || '—', history:[{date:row.purchaseDate,event:'Asset purchased and registered.'},{date:new Date().toISOString().slice(0,10),event:'Sample asset imported into the registry.'}]};
        await api('records.create',{collection:'assets', value, idempotency_key:`sample-${row.tag}`});
        saved+=1;
      }
      if(saved) await logActivity('Imported sample assets', `${currentUser?.name||'A user'} imported ${saved} sample asset${saved===1?'':'s'}.`);
    }catch(e:any){ error=e instanceof Error?e.message:String(e); }
    let reloadError:string|null=null;
    try{ await reloadRecords(); }catch(e:any){ reloadError=e.message; }
    setImportResult({saved, remaining: rows.length-saved, error, reloadError});
    setBusy(false);
  }
  function exportCSV(){
    if(isTech){ setToast({id:Date.now(),title:'Export restricted',body:'Technical Staff cannot export the registry. Ask an Admin.'}); return; }
    if(filtered.length===0){ setToast({id:Date.now(),title:'Nothing to export',body:'Adjust filters to include at least one asset.'}); return; }
    const head=['Asset Name','Asset Tag','Category','Serial Number','Purchase Date','Purchase Cost','Supplier','Location','Department','Assigned To','Condition','Status','Warranty Expiry','Created By','Last Updated By'];
    const esc=(v:any)=>`"${String(v??'').replace(/"/g,'""')}"`;
    const lines=[head.join(','), ...filtered.map(a=>[a.name,a.tag,a.category,a.serial,a.purchaseDate,a.cost,a.supplier,a.location,a.department,a.assignedTo,a.condition,a.status,a.warrantyExpiry,a.createdBy||'',a.updatedBy||''].map(esc).join(','))];
    const blob=new Blob([lines.join('\n')],{type:'text/csv'});
    const url=URL.createObjectURL(blob); const link=document.createElement('a'); link.href=url; link.download='seri-asset-registry.csv'; link.click(); URL.revokeObjectURL(url);
    setToast({id:Date.now(),title:'CSV exported',body:`${filtered.length} asset${filtered.length===1?'':'s'} exported.`});
  }

  // ---- User management ----
  function openNewUser(){
    setEditingUser(null);
    setUserForm({name:'',email:'',password:'',role:'Technical Staff',department:DEPARTMENTS[0],phone:'',status:'Active',lastLogin:'—',createdDate:new Date().toISOString().slice(0,10)});
    setUserFormError(null); setShowUserForm(true);
  }
  function openEditUser(u:DisplayUser){
    setEditingUser(u);
    setUserForm({...u, password:''});
    setUserFormError(null); setShowUserForm(true);
  }
  function adminCount(excludeEmail?:string){
    return displayUsers.filter(u=>u.role==='Admin' && u.status==='Active' && u.email.toLowerCase()!==excludeEmail?.toLowerCase()).length;
  }
  async function saveUser(e:React.FormEvent){
    e.preventDefault();
    setUserFormError(null);
    const name=userForm.name.trim(); const email=userForm.email.trim().toLowerCase();
    if(!name || !email){ setUserFormError('Full name and email are required.'); return; }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ setUserFormError('Enter a valid email address.'); return; }
    const duplicate = displayUsers.some(u=>u.email.toLowerCase()===email && u.email.toLowerCase()!==editingUser?.email.toLowerCase());
    if(duplicate){ setUserFormError('This email is already registered. Email must be unique.'); return; }
    if(!editingUser && userForm.password.length<6){ setUserFormError('Password must be at least 6 characters.'); return; }
    if(editingUser && userForm.password && userForm.password.length<6){ setUserFormError('New password must be at least 6 characters.'); return; }
    if(editingUser && userForm.status==='Inactive' && editingUser.role==='Admin' && adminCount(editingUser.email)===0){ setUserFormError('Cannot deactivate the last active Admin.'); return; }
    setBusy(true);
    try{
      if(editingUser){
        const base = {...editingUser, ...userForm, email, name};
        const value: UserValue = {...base, password: userForm.password ? userForm.password : editingUser.password, lastLogin: editingUser.lastLogin, createdDate: editingUser.createdDate};
        if(editingUser.isDemo){
          const created = await api('records.create',{collection:'users', value, idempotency_key:`user-${email}-${Date.now()}`});
          if(currentUser?.email.toLowerCase()===email) setCurrentUser({...value, id:created.id, isDemo:false, created_at:created.created_at});
        } else {
          await api('records.replace',{collection:'users', id:editingUser.id, value});
          if(currentUser?.email.toLowerCase()===email) setCurrentUser({...value, id:editingUser.id, isDemo:false, created_at:editingUser.created_at});
        }
        await logActivity('Updated user', `${currentUser?.name||'Admin'} updated ${name} (${email}) — ${value.role}, ${value.status}.`);
        setToast({id:Date.now(),title:'Staff member updated',body:`${name} was saved.`});
      } else {
        const value: UserValue = {...userForm, email, name, lastLogin:'—', createdDate:new Date().toISOString().slice(0,10)};
        await api('records.create',{collection:'users', value, idempotency_key:`user-${email}-${Date.now()}`});
        await logActivity('Created user', `${currentUser?.name||'Admin'} created ${name} (${email}) as ${value.role}.`);
        setToast({id:Date.now(),title:'Staff member added',body:`${name} can now sign in with ${email}.`});
      }
      await reloadUsers(); setShowUserForm(false); setEditingUser(null);
    }catch(err:any){ setUserFormError(err.message||'Could not save user.'); }
    setBusy(false);
  }
  async function toggleUserStatus(u:DisplayUser){
    const next = u.status==='Active' ? 'Inactive' : 'Active';
    if(next==='Inactive' && u.role==='Admin' && adminCount(u.email)===0){ setToast({id:Date.now(),title:'Cannot deactivate',body:'This is the last active Admin.'}); return; }
    setBusy(true);
    try{
      const value: UserValue = {...u, status: next as 'Active'|'Inactive'};
      if(u.isDemo){ await api('records.create',{collection:'users', value, idempotency_key:`user-${u.email.toLowerCase()}-${Date.now()}`}); }
      else { await api('records.replace',{collection:'users', id:u.id, value}); }
      await logActivity(next==='Active'?'Activated user':'Deactivated user', `${currentUser?.name||'Admin'} ${next==='Active'?'activated':'deactivated'} ${u.name} (${u.email}).`);
      await reloadUsers(); setToast({id:Date.now(),title: next==='Active'?'User activated':'User deactivated',body:`${u.name} is now ${next.toLowerCase()}.`});
    }catch(err:any){ setToast({id:Date.now(),title:'Could not update status',body:err.message}); }
    setBusy(false); setConfirmToggleUser(null);
  }
  async function deleteUser(){
    const u = confirmDeleteUser; if(!u) return;
    if(currentUser?.email.toLowerCase()===u.email.toLowerCase()){ setToast({id:Date.now(),title:'Cannot delete yourself',body:'You cannot delete your own account.'}); setConfirmDeleteUser(null); return; }
    if(u.role==='Admin' && adminCount(u.email)===0){ setToast({id:Date.now(),title:'Cannot delete last Admin',body:'At least one active Admin must remain.'}); setConfirmDeleteUser(null); return; }
    setBusy(true);
    try{
      if(u.isDemo){
        const value: UserValue = {...u, status:'Deleted'};
        await api('records.create',{collection:'users', value, idempotency_key:`user-delete-${u.email.toLowerCase()}-${Date.now()}`});
      } else {
        await api('records.delete',{collection:'users', id:u.id});
      }
      await logActivity('Deleted user', `${currentUser?.name||'Admin'} deleted ${u.name} (${u.email}).`);
      await reloadUsers(); setToast({id:Date.now(),title:'Staff member deleted',body:`${u.name} was removed.`});
    }catch(err:any){ setToast({id:Date.now(),title:'Delete failed',body:err.message}); }
    setBusy(false); setConfirmDeleteUser(null);
  }
  async function changeOwnPassword(e:React.FormEvent){
    e.preventDefault(); setPwError(null); setPwDone(false);
    if(!currentUser) return;
    if(pwCurrent!==currentUser.password){ setPwError('Current password is incorrect.'); return; }
    if(pwNew.length<6){ setPwError('New password must be at least 6 characters.'); return; }
    if(pwNew!==pwConfirm){ setPwError('New passwords do not match.'); return; }
    setBusy(true);
    try{
      const value: UserValue = {...currentUser, password:pwNew};
      if(currentUser.isDemo){
        const created = await api('records.create',{collection:'users', value, idempotency_key:`user-${currentUser.email.toLowerCase()}-${Date.now()}`});
        setCurrentUser({...value, id:created.id, isDemo:false, created_at:created.created_at});
      } else {
        await api('records.replace',{collection:'users', id:currentUser.id, value});
        setCurrentUser({...value, id:currentUser.id, created_at:currentUser.created_at, isDemo:false});
      }
      await logActivity('Changed password', `${currentUser.name} changed their password.`);
      await reloadUsers(); setPwDone(true); setPwCurrent(''); setPwNew(''); setPwConfirm('');
      setToast({id:Date.now(),title:'Password updated',body:'Your password was changed.'});
    }catch(err:any){ setPwError(err.message||'Could not change password.'); }
    setBusy(false);
  }

  const nav: {id:View; label:string; icon:any; adminOnly?:boolean}[] = [
    {id:'dashboard',label:'Dashboard',icon:LayoutDashboard},
    {id:'assets',label:'Assets',icon:Boxes},
    {id:'categories',label:'Categories',icon:FolderTree},
    {id:'reports',label:'Reports',icon:BarChart3},
    {id:'users',label:'User Management',icon:Users,adminOnly:true},
    {id:'activity',label:'Activity Log',icon:Activity,adminOnly:true},
    {id:'settings',label:'Settings',icon:Settings,adminOnly:true},
  ];
  const visibleNav = nav.filter(n=>!n.adminOnly || isAdmin);

  const sidebar = (
    <div className="h-full flex flex-col text-white">
      <div className="p-5 flex items-center gap-3 border-b border-white/10">
        <div className="w-11 h-11 rounded-xl bg-[#1664d6] grid place-items-center font-black text-xl shadow-lg shrink-0">S</div>
        <div className="min-w-0"><div className="font-extrabold leading-tight text-[18px]">SERI</div><div className="text-[11px] text-slate-300 leading-tight [overflow-wrap:anywhere]">Asset Management System</div></div>
      </div>
      <div className="p-3 space-y-1">
        <div className="px-2 pb-2 text-[11px] font-bold tracking-widest text-slate-400">MAIN MENU</div>
        {visibleNav.map(n=>{ const Icon=n.icon; const active=view===n.id; return <button key={n.id} onClick={()=>{setView(n.id); setMobileNav(false);}} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm font-bold ${active?'bg-[#1664d6] text-white shadow':'text-slate-300 hover:bg-white/10 hover:text-white'}`}><Icon size={18}/>{n.label}{active && <span className="ml-auto w-2 h-2 rounded-full bg-emerald-300"/>}</button> })}
        {isTech && <div className="mx-2 mt-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-300 leading-relaxed flex gap-2"><Lock size={14} className="shrink-0 mt-0.5 text-amber-300"/> User Management, Activity Log, Settings and export are Admin-only.</div>}
      </div>
      <div className="mx-3 mt-2 rounded-2xl bg-white/10 border border-white/10 p-4">
        <div className="flex items-center gap-2 text-sm font-extrabold"><ShieldCheck size={17} className="text-emerald-300"/> Registry health</div>
        <p className="text-xs text-slate-300 mt-2 leading-relaxed">Track every asset from purchase to retirement — with a clear lifecycle and owner.</p>
        <div className="mt-3 flex items-end gap-2"><span className="text-2xl font-extrabold">{stats.total}</span><span className="text-xs text-slate-300 pb-1">assets registered</span></div>
      </div>
      {currentUser && <div className="mt-auto p-4 border-t border-white/10"><div className="flex items-center gap-3 min-w-0"><div className="w-10 h-10 rounded-full bg-[#1664d6] grid place-items-center font-extrabold text-sm shrink-0">{initials(currentUser.name)}</div><div className="min-w-0"><div className="text-sm font-extrabold truncate [overflow-wrap:anywhere]">{currentUser.name}</div><div className="text-[11px] text-slate-300 truncate [overflow-wrap:anywhere]">{currentUser.email}</div><span className="inline-block mt-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200">{currentUser.role}</span></div></div><button className="mt-3 w-full flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2 text-sm font-bold" onClick={handleLogout}><LogOut size={16}/> Log out</button></div>}
      <div className="p-4 pt-2 text-xs text-slate-400 leading-relaxed">SERI Operations<br/>Registry stored locally in your browser</div>
    </div>
  );

  if(!currentUser){
    return (
      <Shell className="min-h-[100dvh] bg-[var(--navy)] overflow-x-clip flex items-center justify-center p-4">
        <div className="w-full max-w-[980px] grid lg:grid-cols-2 overflow-hidden rounded-[28px] bg-[var(--surface)] shadow-2xl">
          <div className="bg-[var(--navy)] text-white p-7 sm:p-10 flex flex-col">
            <div className="flex items-center gap-3"><div className="w-12 h-12 rounded-2xl bg-[#1664d6] grid place-items-center font-black text-2xl">S</div><div><div className="font-black text-xl leading-none">SERI</div><div className="text-xs text-slate-300 mt-1">Asset Management System</div></div></div>
            <h1 className="text-[clamp(1.7rem,4vw,2.5rem)] font-black leading-tight mt-10">Every asset.<br/>Every owner.<br/><span className="text-[#6aa3ff]">One registry.</span></h1>
            <p className="text-slate-300 leading-relaxed mt-4 text-sm sm:text-base">Sign in to track purchases, assignments, maintenance and value across SERI — with role-based access for Admins and Technical Staff.</p>
            <div className="mt-auto pt-8 space-y-3 text-sm">
              <div className="flex gap-3"><ShieldCheck className="text-emerald-300 shrink-0" size={19}/><span className="text-slate-200">Admins manage staff, settings and exports.</span></div>
              <div className="flex gap-3"><Wrench className="text-amber-300 shrink-0" size={19}/><span className="text-slate-200">Technical Staff keep assets and status up to date.</span></div>
              <div className="flex gap-3"><Activity className="text-sky-300 shrink-0" size={19}/><span className="text-slate-200">Every sign-in and change is recorded in the Activity Log.</span></div>
            </div>
          </div>
          <div className="p-6 sm:p-9">
            <h2 className="text-2xl font-extrabold">Welcome back</h2>
            <p className="text-sm text-[var(--muted)] mt-1">Sign in with your SERI staff account.</p>
            <form className="mt-6 space-y-4" onSubmit={e=>{e.preventDefault(); handleLogin(loginEmail, loginPassword);}}>
              <div><label className="label" htmlFor="login-email">Email</label><input id="login-email" type="email" className="field" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} placeholder="you@seri.com" required autoComplete="email"/></div>
              <div><label className="label" htmlFor="login-password">Password</label><div className="relative"><input id="login-password" type={showLoginPassword?'text':'password'} className="field pr-12" value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} placeholder="••••••••" required autoComplete="current-password"/><button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[var(--muted)]" aria-label={showLoginPassword?'Hide password':'Show password'} onClick={()=>setShowLoginPassword(!showLoginPassword)}>{showLoginPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></div>
              {loginError && <div className="rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm p-3 flex gap-2"><AlertTriangle size={18} className="shrink-0"/>{loginError}</div>}
              <button className="btn-primary w-full !py-3.5" disabled={authBusy}>{authBusy?'Signing in…':'Sign in'}</button>
            </form>
            <div className="flex items-center gap-3 my-5"><span className="h-px flex-1 bg-[var(--line)]"/><span className="text-xs font-bold text-[var(--muted)]">DEMO ACCOUNTS</span><span className="h-px flex-1 bg-[var(--line)]"/></div>
            <div className="grid sm:grid-cols-2 gap-2">
              <button className="btn-ghost !justify-start text-left" disabled={authBusy} onClick={()=>handleLogin('admin@seri.com','admin123')}><span className="w-9 h-9 rounded-full bg-[#1664d6] text-white grid place-items-center font-extrabold text-xs shrink-0">AR</span><span className="min-w-0"><span className="block font-extrabold text-sm">Admin</span><span className="block text-xs text-[var(--muted)] [overflow-wrap:anywhere]">admin@seri.com</span></span></button>
              <button className="btn-ghost !justify-start text-left" disabled={authBusy} onClick={()=>handleLogin('tech@seri.com','tech123')}><span className="w-9 h-9 rounded-full bg-emerald-600 text-white grid place-items-center font-extrabold text-xs shrink-0">DT</span><span className="min-w-0"><span className="block font-extrabold text-sm">Technical Staff</span><span className="block text-xs text-[var(--muted)] [overflow-wrap:anywhere]">tech@seri.com</span></span></button>
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed mt-4">Quick login uses the demo passwords shown above. New staff created by an Admin can sign in immediately with their own credentials. Passwords are stored as plain demo values for this prototype.</p>
            <p className="text-xs text-[var(--muted)] mt-2">Your sign-in stays active while this tab is open. Closing the tab signs you out.</p>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell className="min-h-[100dvh] bg-[var(--bg)] overflow-x-clip">
      <div className="flex min-h-[calc(100dvh-var(--safe-area-inset-top))]">
        <aside className="hidden lg:block w-[272px] shrink-0 bg-[var(--navy)] sticky top-[var(--safe-area-inset-top)] h-[calc(100dvh-var(--safe-area-inset-top))]">{sidebar}</aside>
        <div className="flex-1 min-w-0">
          <header data-safe-area-sticky-top style={{top:'var(--safe-area-inset-top)'}} className="sticky z-30 bg-[var(--surface)]/95 backdrop-blur border-b border-[var(--line)]">
            <div className="px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3">
              <button className="lg:hidden btn-ghost !px-2.5" aria-label="Open navigation" onClick={()=>setMobileNav(true)}>☰</button>
              <div className="lg:hidden flex items-center gap-2 min-w-0"><div className="w-8 h-8 rounded-lg bg-[#1664d6] text-white grid place-items-center font-black">S</div><span className="font-extrabold">SERI</span></div>
              <div className="hidden md:flex items-center flex-1 max-w-xl relative"><Search className="absolute left-3 text-slate-400" size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search assets, tags, serials, people…" className="field !pl-10 !rounded-full" aria-label="Search assets"/></div>
              <div className="ml-auto flex items-center gap-2">
                <button className="btn-ghost hidden sm:inline-flex" onClick={exportCSV} disabled={isTech} title={isTech?'Export is Admin-only':'Export registry CSV'}>{isTech && <Lock size={15}/>} Export</button>
                <button className="btn-primary" onClick={openAdd}><Plus size={18}/><span className="hidden sm:inline">Add Asset</span><span className="sm:hidden">Add</span></button>
                <div className="relative">
                  <button className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)] pl-1 pr-2 py-1" onClick={()=>setProfileOpen(!profileOpen)} aria-label="Open profile menu"><span className="w-8 h-8 rounded-full bg-[#1664d6] text-white grid place-items-center font-extrabold text-xs">{initials(currentUser.name)}</span><span className="hidden md:block text-left leading-tight"><span className="block text-xs font-extrabold max-w-[120px] truncate">{currentUser.name}</span><span className="block text-[10px] font-bold text-[#1664d6]">{currentUser.role}</span></span><ChevronDown size={15} className="text-[var(--muted)]"/></button>
                  {profileOpen && <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-2xl p-4 z-40">
                    <div className="flex gap-3"><span className="w-11 h-11 rounded-full bg-[#1664d6] text-white grid place-items-center font-extrabold">{initials(currentUser.name)}</span><div className="min-w-0"><div className="font-extrabold [overflow-wrap:anywhere]">{currentUser.name}</div><div className="text-xs text-[var(--muted)] [overflow-wrap:anywhere]">{currentUser.email}</div><span className="inline-block mt-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[#1664d6]">{currentUser.role}</span></div></div>
                    <button className="w-full mt-4 text-left rounded-xl hover:bg-[var(--surface-2)] px-3 py-2.5 text-sm font-bold flex gap-2 items-center" onClick={()=>{setProfileView(true); setProfileOpen(false);}}><User size={17}/> My Profile</button>
                    <button className="w-full text-left rounded-xl hover:bg-[var(--surface-2)] px-3 py-2.5 text-sm font-bold flex gap-2 items-center" onClick={()=>{setProfileView(true); setProfileOpen(false); setPwDone(false);}}><KeyRound size={17}/> Change password</button>
                    <button className="w-full text-left rounded-xl hover:bg-red-50 px-3 py-2.5 text-sm font-bold text-red-600 flex gap-2 items-center" onClick={handleLogout}><LogOut size={17}/> Log out</button>
                  </div>}
                </div>
              </div>
            </div>
            <div className="px-4 sm:px-6 lg:px-8 pb-3 flex lg:hidden gap-2 overflow-x-auto"><Search size={18} className="mt-2 text-slate-400 shrink-0"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search assets…" className="field !py-2" aria-label="Search assets"/></div>
            <nav className="px-4 sm:px-6 lg:px-8 pb-3 flex gap-2 overflow-x-auto lg:hidden">{visibleNav.map(n=><button key={n.id} onClick={()=>setView(n.id)} className={`chip whitespace-nowrap ${view===n.id?'active':''}`}>{n.label}</button>)}</nav>
          </header>

          <main className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto">
            {loadError && <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 flex gap-3"><AlertTriangle className="shrink-0"/> <span><b>Records service unavailable.</b> {loadError} You can still browse the interface; saving will be retried when the service returns.</span></div>}
            {isTech && <div className="mb-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-sm flex gap-2 items-center"><Lock size={16} className="text-amber-600 shrink-0"/><span>Signed in as <b>Technical Staff</b> — you can view and edit assets, but delete, export, user management, activity log and settings are Admin-only.</span></div>}

            {view==='dashboard' && <>
              <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-extrabold tracking-widest text-[#1664d6]">OVERVIEW</p><h1 className="text-[clamp(1.7rem,4vw,2.6rem)] font-extrabold leading-tight">Asset dashboard</h1><p className="text-[var(--muted)]">A live view of value, ownership and maintenance across SERI.</p></div><div className="flex gap-2"><button className="btn-ghost" onClick={importSample} disabled={busy}><Upload size={17}/> Import sample data</button><button className="btn-dark" onClick={()=>setView('assets')}>View registry →</button></div></div>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mt-6">
                {[
                  {label:'Total assets', value:String(stats.total), sub:'Registered in SERI', icon:Package, tint:'#e9effc', color:'#23489d'},
                  {label:'Total asset value', value:fmt(stats.value), sub:'At purchase cost', icon:DollarSign, tint:'#e6f5ee', color:'#116b45'},
                  {label:'Active / assigned', value:String(stats.active), sub:'In use across teams', icon:CheckCircle2, tint:'#e9f6f4', color:'#0d7468'},
                  {label:'In maintenance', value:String(stats.maint), sub:`${stats.warrantySoon} warranty expiries in 2026`, icon:Wrench, tint:'#fff4d6', color:'#8a5700'},
                ].map(c=>{ const I=c.icon; return <div key={c.label} className="card p-4 sm:p-5"><div className="flex justify-between gap-2"><div className="w-10 h-10 rounded-xl grid place-items-center" style={{background:c.tint,color:c.color}}><I size={20}/></div></div><div className="mt-4 text-[clamp(1.35rem,3vw,2rem)] font-extrabold leading-none [overflow-wrap:anywhere]">{c.value}</div><div className="font-bold mt-1.5 text-sm">{c.label}</div><div className="text-xs text-[var(--muted)] mt-1">{c.sub}</div></div> })}
              </div>
              <div className="grid lg:grid-cols-5 gap-4 mt-4">
                <section className="card lg:col-span-3 p-5"><div className="flex items-center justify-between"><h2 className="font-extrabold text-lg">Category breakdown</h2><span className="text-xs text-[var(--muted)]">By asset count</span></div><div className="mt-5 space-y-4">{byCategory.map(c=><div key={c.name}><div className="flex justify-between text-sm font-bold"><span>{c.name}</span><span className="text-[var(--muted)]">{c.count} · {fmt(c.value)}</span></div><div className="h-2.5 bg-[var(--surface-2)] rounded-full mt-2 overflow-hidden"><div className="h-full bg-[#1664d6] rounded-full" style={{width:`${(c.count/maxCat)*100}%`}}/></div></div>)}</div>{assets.length===0 && <p className="text-sm text-[var(--muted)] mt-4">No assets yet. Import sample data or add your first asset.</p>}</section>
                <section className="card lg:col-span-2 p-5"><h2 className="font-extrabold text-lg">Needs attention</h2><div className="mt-4 space-y-3">{assets.filter(a=>a.status==='In Maintenance' || a.condition==='Needs Repair').slice(0,4).map(a=><div key={a.tag} className="flex gap-3 p-3 rounded-xl bg-[var(--surface-2)]"><div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 grid place-items-center shrink-0"><Wrench size={18}/></div><div className="min-w-0"><div className="font-bold text-sm [overflow-wrap:anywhere]">{a.name}</div><div className="text-xs text-[var(--muted)]">{a.tag} · {a.status}</div></div><button className="ml-auto text-sm font-bold text-[#1664d6] shrink-0" onClick={()=>setDetail(a)}>View</button></div>)}{assets.filter(a=>a.status==='In Maintenance' || a.condition==='Needs Repair').length===0 && <p className="text-sm text-[var(--muted)]">All clear — no assets are currently flagged for maintenance.</p>}<div className="border-t border-[var(--line)] pt-4 mt-2 text-sm"><div className="font-bold flex gap-2 items-center"><Clock size={16}/> Recently added</div><div className="mt-2 space-y-2">{filtered.slice(0,3).map(a=><button key={a.tag} onClick={()=>setDetail(a)} className="w-full text-left text-sm hover:text-[#1664d6]"><span className="font-bold [overflow-wrap:anywhere]">{a.name}</span> <span className="text-[var(--muted)]">· {a.tag}</span></button>)}</div></div></div></section>
              </div>
              {importResult && <div className="card p-4 mt-4 text-sm"><b>Sample import:</b> {importResult.saved} saved · {importResult.remaining} remaining{importResult.error && <span className="text-amber-700"> — {importResult.error}</span>}{importResult.reloadError && <span> — reload: {importResult.reloadError}</span>}</div>}
            </>}

            {view==='assets' && <>
              <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-extrabold tracking-widest text-[#1664d6]">REGISTRY</p><h1 className="text-[clamp(1.7rem,4vw,2.5rem)] font-extrabold leading-tight">Assets</h1><p className="text-[var(--muted)]">{filtered.length} of {assets.length} assets shown</p></div><div className="flex gap-2"><button className="btn-ghost" onClick={()=>setGrid(!grid)}>{grid?'Table view':'Grid view'}</button><button className="btn-primary" onClick={openAdd}><Plus size={18}/> Add Asset</button></div></div>
              <div className="card mt-5 p-3 sm:p-4"><div className="flex items-center gap-2 font-bold text-sm"><Filter size={17}/> Filters</div><div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-2 mt-3"><select className="field" value={cat} onChange={e=>setCat(e.target.value)} aria-label="Filter category"><option>All categories</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select><select className="field" value={status} onChange={e=>setStatus(e.target.value)} aria-label="Filter status"><option>All statuses</option>{STATUSES.map(c=><option key={c}>{c}</option>)}</select><select className="field" value={dept} onChange={e=>setDept(e.target.value)} aria-label="Filter department"><option>All departments</option>{DEPARTMENTS.map(c=><option key={c}>{c}</option>)}</select><select className="field" value={loc} onChange={e=>setLoc(e.target.value)} aria-label="Filter location"><option>All locations</option>{LOCATIONS.map(c=><option key={c}>{c}</option>)}</select><select className="field" value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort assets"><option value="name">Sort: Name A–Z</option><option value="cost-desc">Sort: Cost high → low</option><option value="cost-asc">Sort: Cost low → high</option><option value="date-desc">Sort: Newest purchase</option><option value="date-asc">Sort: Oldest purchase</option></select></div>{(cat!=='All categories'||status!=='All statuses'||dept!=='All departments'||loc!=='All locations'||search) && <button className="mt-3 text-sm font-bold text-[#1664d6]" onClick={()=>{setCat('All categories');setStatus('All statuses');setDept('All departments');setLoc('All locations');setSearch('');}}>Clear all filters</button>}</div>

              {loading ? <p className="py-14 text-center text-[var(--muted)]">Loading registry…</p> : filtered.length===0 ? <div className="card mt-4 p-10 text-center"><div className="w-14 h-14 rounded-2xl bg-[var(--surface-2)] grid place-items-center mx-auto"><Package/></div><h2 className="font-extrabold text-xl mt-4">No assets match this view</h2><p className="text-[var(--muted)] mt-1">Try a different search or filter — or add a new asset.</p><div className="flex justify-center gap-2 mt-5"><button className="btn-primary" onClick={openAdd}>Add asset</button><button className="btn-ghost" onClick={importSample} disabled={busy}>Import sample data</button></div></div> : !grid ? <div className="card mt-4 overflow-x-auto"><table className="w-full min-w-[1050px] text-sm"><thead><tr className="text-left text-xs uppercase tracking-wide text-[var(--muted)] border-b border-[var(--line)]"><th className="p-4">Asset</th><th className="p-4">Category</th><th className="p-4">Assigned to</th><th className="p-4">Location</th><th className="p-4">Cost</th><th className="p-4">Status</th><th className="p-4">Created By</th><th className="p-4">Last Updated By</th><th className="p-4 text-right">Actions</th></tr></thead><tbody>{filtered.map(a=><tr key={a.tag} className="border-b border-[var(--line)] last:border-0 hover:bg-[var(--surface-2)]/50"><td className="p-4"><button className="font-extrabold text-left hover:text-[#1664d6] [overflow-wrap:anywhere]" onClick={()=>setDetail(a)}>{a.name}</button><div className="mono text-xs text-[var(--muted)]">{a.tag}</div></td><td className="p-4">{a.category}</td><td className="p-4"><div className="flex items-center gap-1.5"><User size={14} className="text-[var(--muted)]"/>{a.assignedTo}</div><div className="text-xs text-[var(--muted)]">{a.department}</div></td><td className="p-4">{a.location}</td><td className="p-4 font-bold">{fmt(a.cost)}</td><td className="p-4"><span className={`status st-${a.status}`}>{a.status}</span></td><td className="p-4 text-[var(--muted)]">{a.createdBy||'—'}</td><td className="p-4 text-[var(--muted)]">{a.updatedBy||'—'}</td><td className="p-4"><div className="flex justify-end gap-1"><button className="p-2 rounded-lg hover:bg-[var(--surface-2)]" aria-label={`View ${a.name}`} onClick={()=>setDetail(a)}><Eye size={18}/></button><button className="p-2 rounded-lg hover:bg-[var(--surface-2)]" aria-label={`Edit ${a.name}`} onClick={()=>openEdit(a)}><Pencil size={17}/></button><button className="p-2 rounded-lg hover:bg-red-50 text-red-600 disabled:opacity-40 disabled:cursor-not-allowed" aria-label={isTech?`Delete disabled for Technical Staff: ${a.name}`:`Delete ${a.name}`} disabled={isTech} title={isTech?'Delete is Admin-only':`Delete ${a.name}`} onClick={()=>setConfirmDelete(a)}>{isTech?<Lock size={17}/>:<Trash2 size={17}/>}</button></div></td></tr>)}</tbody></table></div> : <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">{filtered.map(a=><article key={a.tag} className="card p-5"><div className="flex justify-between gap-2"><span className="text-xs font-bold text-[#1664d6] uppercase tracking-wide">{a.category}</span><span className={`status st-${a.status}`}>{a.status}</span></div><h3 className="font-extrabold text-lg mt-3 leading-snug [overflow-wrap:anywhere]">{a.name}</h3><p className="mono text-xs text-[var(--muted)] mt-1">{a.tag} · SN {a.serial}</p><p className="text-sm text-[var(--muted)] mt-3 line-clamp-2">{a.description}</p><div className="text-sm mt-4 space-y-1"><div className="flex gap-2"><MapPin size={15} className="text-[var(--muted)] shrink-0 mt-0.5"/>{a.location}</div><div className="flex gap-2"><Building2 size={15} className="text-[var(--muted)] shrink-0 mt-0.5"/>{a.department} · {a.assignedTo}</div><div className="text-xs text-[var(--muted)]">Created by {a.createdBy||'—'} · Updated by {a.updatedBy||'—'}</div></div><div className="flex items-end justify-between mt-5 pt-4 border-t border-[var(--line)]"><div><div className="text-xs text-[var(--muted)]">Purchase cost</div><div className="font-extrabold text-lg">{fmt(a.cost)}</div></div><div className="flex gap-1"><button className="btn-ghost !px-2.5 !py-2" onClick={()=>setDetail(a)}>Details</button><button className="btn-ghost !px-2.5 !py-2" aria-label={`Edit ${a.name}`} onClick={()=>openEdit(a)}><Pencil size={16}/></button><button className="btn-ghost !px-2.5 !py-2 disabled:opacity-40" disabled={isTech} title={isTech?'Delete is Admin-only':'Delete asset'} aria-label={isTech?`Delete disabled: ${a.name}`:`Delete ${a.name}`} onClick={()=>setConfirmDelete(a)}>{isTech?<Lock size={16}/>:<Trash2 size={16}/>}</button></div></div></article>)}</div>}
            </>}

            {view==='categories' && <><h1 className="text-[clamp(1.7rem,4vw,2.5rem)] font-extrabold">Categories</h1><p className="text-[var(--muted)]">Select a category to filter the registry.</p><div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-6">{byCategory.map(c=><button key={c.name} onClick={()=>{setCat(c.name); setView('assets');}} className="card p-5 text-left hover:border-[#1664d6]"><div className="flex justify-between"><span className="font-extrabold text-lg">{c.name}</span><span className="text-2xl font-extrabold">{c.count}</span></div><p className="text-sm text-[var(--muted)] mt-1">Total value {fmt(c.value)}</p><div className="h-2 bg-[var(--surface-2)] rounded-full mt-4 overflow-hidden"><div className="h-full bg-[#1664d6]" style={{width:`${(c.count/maxCat)*100}%`}}/></div><span className="inline-block mt-4 text-sm font-bold text-[#1664d6]">Open in registry →</span></button>)}</div></>}

            {view==='reports' && <><h1 className="text-[clamp(1.7rem,4vw,2.5rem)] font-extrabold">Reports</h1><p className="text-[var(--muted)]">A snapshot of the current registry for review and export.</p><div className="grid md:grid-cols-3 gap-4 mt-6"><div className="card p-5"><div className="text-sm text-[var(--muted)]">Registry value</div><div className="text-3xl font-extrabold mt-2">{fmt(stats.value)}</div></div><div className="card p-5"><div className="text-sm text-[var(--muted)]">Average asset cost</div><div className="text-3xl font-extrabold mt-2">{fmt(assets.length? stats.value/assets.length:0)}</div></div><div className="card p-5"><div className="text-sm text-[var(--muted)]">Retired assets</div><div className="text-3xl font-extrabold mt-2">{assets.filter(a=>a.status==='Retired').length}</div></div></div><div className="card p-5 mt-4"><h2 className="font-extrabold">Status mix</h2><div className="space-y-3 mt-4">{STATUSES.map(s=>{ const n=assets.filter(a=>a.status===s).length; return <div key={s}><div className="flex justify-between text-sm font-bold"><span>{s}</span><span>{n}</span></div><div className="h-2 bg-[var(--surface-2)] rounded-full mt-1 overflow-hidden"><div className="h-full bg-[#0f9d8a]" style={{width:`${assets.length? (n/assets.length)*100:0}%`}}/></div></div> })}</div></div><div className="flex gap-2 mt-5"><button className="btn-primary" onClick={exportCSV} disabled={isTech} title={isTech?'Export is Admin-only':'Export registry CSV'}>{isTech && <Lock size={18}/>} Export registry CSV</button><button className="btn-ghost" onClick={importSample} disabled={busy}>Import sample data</button></div>{importResult && <div className="card p-4 mt-4 text-sm"><b>Sample import:</b> {importResult.saved} saved · {importResult.remaining} remaining{importResult.error && <span> — {importResult.error}</span>}</div>}</>}

            {view==='users' && (isAdmin ? <><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-extrabold tracking-widest text-[#1664d6]">STAFF</p><h1 className="text-[clamp(1.7rem,4vw,2.5rem)] font-extrabold leading-tight">User Management</h1><p className="text-[var(--muted)]">{filteredUsers.length} of {displayUsers.length} staff shown · Demo accounts are marked below.</p></div><button className="btn-primary" onClick={openNewUser}><UserPlus size={18}/> Add New Staff</button></div>
              <div className="card mt-5 p-3 sm:p-4"><div className="grid sm:grid-cols-3 gap-2"><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17}/><input className="field !pl-9" value={userSearch} onChange={e=>setUserSearch(e.target.value)} placeholder="Search name, email, department…" aria-label="Search users"/></div><select className="field" value={userRoleFilter} onChange={e=>setUserRoleFilter(e.target.value)} aria-label="Filter by role"><option>All roles</option><option>Admin</option><option>Technical Staff</option></select><select className="field" value={userStatusFilter} onChange={e=>setUserStatusFilter(e.target.value)} aria-label="Filter by status"><option>All statuses</option><option>Active</option><option>Inactive</option></select></div></div>
              {usersLoading ? <p className="py-10 text-center text-[var(--muted)]">Loading staff…</p> : <div className="card mt-4 overflow-x-auto"><table className="w-full min-w-[900px] text-sm"><thead><tr className="text-left text-xs uppercase tracking-wide text-[var(--muted)] border-b border-[var(--line)]"><th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Role</th><th className="p-4">Department</th><th className="p-4">Status</th><th className="p-4">Last Login</th><th className="p-4">Created Date</th><th className="p-4 text-right">Actions</th></tr></thead><tbody>{filteredUsers.map(u=><tr key={u.email} className="border-b border-[var(--line)] last:border-0"><td className="p-4"><div className="flex items-center gap-2"><span className="w-8 h-8 rounded-full bg-[#1664d6] text-white grid place-items-center text-xs font-extrabold shrink-0">{initials(u.name)}</span><span className="font-extrabold [overflow-wrap:anywhere]">{u.name}{u.isDemo && <span className="ml-2 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">DEMO</span>}</span></div><div className="text-xs text-[var(--muted)]">{u.phone||'—'}</div></td><td className="p-4 [overflow-wrap:anywhere]">{u.email}</td><td className="p-4"><span className={`status ${u.role==='Admin'?'st-Assigned':'st-Available'}`}>{u.role}</span></td><td className="p-4">{u.department}</td><td className="p-4"><span className={`status ${u.status==='Active'?'st-Active':'st-Retired'}`}>{u.status}</span></td><td className="p-4 text-[var(--muted)]">{u.lastLogin}</td><td className="p-4 text-[var(--muted)]">{u.createdDate}</td><td className="p-4"><div className="flex justify-end gap-1"><button className="p-2 rounded-lg hover:bg-[var(--surface-2)]" aria-label={`Edit ${u.name}`} onClick={()=>openEditUser(u)}><Pencil size={17}/></button><button className="p-2 rounded-lg hover:bg-[var(--surface-2)] text-xs font-extrabold" title={u.status==='Active'?'Deactivate user':'Activate user'} onClick={()=>setConfirmToggleUser(u)}>{u.status==='Active'?'Deactivate':'Activate'}</button><button className="p-2 rounded-lg hover:bg-red-50 text-red-600 disabled:opacity-40" disabled={currentUser.email.toLowerCase()===u.email.toLowerCase()} title={currentUser.email.toLowerCase()===u.email.toLowerCase()?'Cannot delete yourself':'Delete user'} aria-label={`Delete ${u.name}`} onClick={()=>setConfirmDeleteUser(u)}><Trash2 size={17}/></button></div></td></tr>)}</tbody></table></div>}
              {filteredUsers.length===0 && <p className="text-sm text-[var(--muted)] mt-4 text-center">No staff match this view.</p>}
            </> : <div className="card p-8 text-center"><Lock className="mx-auto text-amber-600"/><h2 className="font-extrabold text-xl mt-3">Admin-only</h2><p className="text-[var(--muted)] mt-1">User Management is available to Admins only.</p></div>)}

            {view==='activity' && (isAdmin ? <><h1 className="text-[clamp(1.7rem,4vw,2.5rem)] font-extrabold">Activity Log</h1><p className="text-[var(--muted)]">Audit trail of sign-ins, asset changes and staff changes.</p><div className="card mt-5 p-3"><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17}/><input className="field !pl-9" value={activitySearch} onChange={e=>setActivitySearch(e.target.value)} placeholder="Search activity, user, or action…" aria-label="Search activity"/></div></div><div className="card mt-4 overflow-x-auto"><table className="w-full min-w-[760px] text-sm"><thead><tr className="text-left text-xs uppercase tracking-wide text-[var(--muted)] border-b border-[var(--line)]"><th className="p-4">Timestamp</th><th className="p-4">User</th><th className="p-4">Action</th><th className="p-4">Details</th></tr></thead><tbody>{filteredActivity.map((a,i)=><tr key={i} className="border-b border-[var(--line)] last:border-0"><td className="p-4 whitespace-nowrap text-[var(--muted)]">{a.timestamp}</td><td className="p-4"><div className="font-bold [overflow-wrap:anywhere]">{a.userName}</div><div className="text-xs text-[var(--muted)] [overflow-wrap:anywhere]">{a.userEmail}</div></td><td className="p-4"><span className="status st-Assigned">{a.action}</span></td><td className="p-4 [overflow-wrap:anywhere]">{a.detail}</td></tr>)}</tbody></table></div>{filteredActivity.length===0 && <p className="text-sm text-[var(--muted)] mt-4 text-center">No activity yet in this session.</p>}</> : <div className="card p-8 text-center"><Lock className="mx-auto text-amber-600"/><h2 className="font-extrabold text-xl mt-3">Admin-only</h2><p className="text-[var(--muted)] mt-1">The Activity Log is available to Admins only.</p></div>)}

            {view==='settings' && (isAdmin ? <><h1 className="text-[clamp(1.7rem,4vw,2.5rem)] font-extrabold">Settings</h1><p className="text-[var(--muted)]">Registry configuration and data controls.</p><div className="grid lg:grid-cols-2 gap-4 mt-6"><div className="card p-5"><h2 className="font-extrabold flex gap-2 items-center"><Database size={18}/> Data & storage</h2><p className="text-sm text-[var(--muted)] mt-2 leading-relaxed">Assets are saved durably through the SERI records service. The app supports up to 1,000 records across all collections, with a 16 KB limit per record.</p><div className="mt-4 p-4 rounded-xl bg-[var(--surface-2)] text-sm"><b>{assets.length}</b> assets currently stored · <b>{displayUsers.length}</b> staff accounts</div></div><div className="card p-5"><h2 className="font-extrabold">Data actions</h2><p className="text-sm text-[var(--muted)] mt-2">Export a CSV copy or load the 12 realistic sample assets.</p><div className="flex flex-wrap gap-2 mt-4"><button className="btn-ghost" onClick={exportCSV}><Download size={17}/> Export CSV</button><button className="btn-ghost" onClick={importSample} disabled={busy}><Upload size={17}/> Import sample data</button></div>{importResult && <p className="text-sm mt-3">{importResult.saved} saved · {importResult.remaining} remaining{importResult.error ? ` — ${importResult.error}`:''}</p>}</div></div></> : <div className="card p-8 text-center"><Lock className="mx-auto text-amber-600"/><h2 className="font-extrabold text-xl mt-3">Admin-only</h2><p className="text-[var(--muted)] mt-1">Settings are available to Admins only.</p></div>)}
          </main>
          <footer className="px-6 lg:px-8 pb-8 text-xs text-[var(--muted)] max-w-[1400px] mx-auto">SERI Asset Management System · Asset records are saved in this browser (localStorage) on the Vercel build. No file uploads are available yet.</footer>
        </div>
      </div>

      {mobileNav && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6" onClick={()=>setMobileNav(false)}><div className="min-h-full flex items-center justify-center p-4"><div className="w-full max-w-xs bg-[var(--navy)] rounded-3xl overflow-hidden" onClick={e=>e.stopPropagation()}>{sidebar}</div></div></div>}

      {showForm && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="min-h-full flex items-center justify-center p-3 sm:p-6"><form onSubmit={saveAsset} className="w-full max-w-3xl bg-[var(--surface)] rounded-3xl shadow-2xl overflow-hidden"><div className="p-5 sm:p-6 flex items-start justify-between border-b border-[var(--line)]"><div><h2 className="text-xl font-extrabold">{editing?'Edit asset':'Add new asset'}</h2><p className="text-sm text-[var(--muted)]">Fields marked with care keep the lifecycle accurate.</p></div><button type="button" className="p-2 rounded-lg hover:bg-[var(--surface-2)]" onClick={()=>{setShowForm(false);setEditing(null);}} aria-label="Close form"><X/></button></div><div className="p-5 sm:p-6 grid sm:grid-cols-2 gap-4"><div><label className="label" htmlFor="f-name">Asset Name *</label><input id="f-name" className="field" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required placeholder="e.g. Dell Latitude Laptop"/></div><div><label className="label" htmlFor="f-tag">Asset ID / Tag *</label><input id="f-tag" className="field mono" value={form.tag} onChange={e=>setForm({...form,tag:e.target.value})} required/></div><div><label className="label" htmlFor="f-cat">Category</label><select id="f-cat" className="field" value={form.category} onChange={e=>{setForm({...form,category:e.target.value, tag: editing? form.tag : genTag(e.target.value, assets)});}}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div><div><label className="label" htmlFor="f-serial">Serial Number</label><input id="f-serial" className="field mono" value={form.serial} onChange={e=>setForm({...form,serial:e.target.value})} placeholder="Manufacturer serial"/></div><div><label className="label" htmlFor="f-date">Purchase Date</label><input id="f-date" type="date" className="field" value={form.purchaseDate} onChange={e=>setForm({...form,purchaseDate:e.target.value})}/></div><div><label className="label" htmlFor="f-cost">Purchase Cost (USD)</label><input id="f-cost" type="number" min="0" step="0.01" className="field" value={form.cost} onChange={e=>setForm({...form,cost:Number(e.target.value)})}/></div><div><label className="label" htmlFor="f-supplier">Supplier / Vendor</label><input id="f-supplier" className="field" value={form.supplier} onChange={e=>setForm({...form,supplier:e.target.value})} placeholder="Supplier name"/></div><div><label className="label" htmlFor="f-warranty">Warranty Expiry</label><input id="f-warranty" type="date" className="field" value={form.warrantyExpiry} onChange={e=>setForm({...form,warrantyExpiry:e.target.value})}/></div><div><label className="label" htmlFor="f-location">Location</label><select id="f-location" className="field" value={form.location} onChange={e=>setForm({...form,location:e.target.value})}>{LOCATIONS.map(c=><option key={c}>{c}</option>)}</select></div><div><label className="label" htmlFor="f-dept">Department</label><select id="f-dept" className="field" value={form.department} onChange={e=>setForm({...form,department:e.target.value})}>{DEPARTMENTS.map(c=><option key={c}>{c}</option>)}</select></div><div><label className="label" htmlFor="f-assigned">Assigned To</label><input id="f-assigned" className="field" value={form.assignedTo} onChange={e=>setForm({...form,assignedTo:e.target.value})} placeholder="Person or team"/></div><div><label className="label" htmlFor="f-condition">Condition</label><select id="f-condition" className="field" value={form.condition} onChange={e=>setForm({...form,condition:e.target.value})}>{CONDITIONS.map(c=><option key={c}>{c}</option>)}</select></div><div><label className="label" htmlFor="f-status">Status</label><select id="f-status" className="field" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>{STATUSES.map(c=><option key={c}>{c}</option>)}</select></div><div className="sm:col-span-2"><label className="label" htmlFor="f-desc">Description</label><textarea id="f-desc" rows={3} className="field" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Purpose, key specs, and notes"/></div></div><div className="p-5 sm:p-6 border-t border-[var(--line)] flex flex-col sm:flex-row justify-end gap-2"><button type="button" className="btn-ghost" onClick={()=>{setShowForm(false);setEditing(null);}}>Cancel</button><button className="btn-primary" disabled={busy}>{busy?'Saving…': editing?'Save changes':'Add asset'}</button></div></form></div></div>}

      {detail && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="min-h-full flex items-center justify-center p-3 sm:p-6"><div className="w-full max-w-2xl bg-[var(--surface)] rounded-3xl shadow-2xl overflow-hidden"><div className="p-5 sm:p-6 flex justify-between gap-3 border-b border-[var(--line)]"><div><span className={`status st-${detail.status}`}>{detail.status}</span><h2 className="text-2xl font-extrabold mt-3 leading-tight [overflow-wrap:anywhere]">{detail.name}</h2><p className="mono text-sm text-[var(--muted)] mt-1">{detail.tag}</p></div><button className="p-2 h-fit rounded-lg hover:bg-[var(--surface-2)]" onClick={()=>setDetail(null)} aria-label="Close details"><X/></button></div><div className="p-5 sm:p-6"><p className="leading-relaxed [overflow-wrap:anywhere]">{detail.description||'No description provided.'}</p><div className="grid sm:grid-cols-2 gap-3 mt-5 text-sm">{[['Category',detail.category],['Serial Number',detail.serial||'—'],['Purchase Date',detail.purchaseDate],['Purchase Cost',fmt(detail.cost)],['Supplier / Vendor',detail.supplier||'—'],['Warranty Expiry',detail.warrantyExpiry||'—'],['Location',detail.location],['Department',detail.department],['Assigned To',detail.assignedTo||'—'],['Condition',detail.condition],['Created By',detail.createdBy||'—'],['Last Updated By',detail.updatedBy||'—']].map(([k,v])=><div key={k} className="p-3 rounded-xl bg-[var(--surface-2)]"><div className="text-xs font-bold text-[var(--muted)] uppercase tracking-wide">{k}</div><div className="font-bold mt-1 [overflow-wrap:anywhere]">{v}</div></div>)}</div><h3 className="font-extrabold mt-6 flex gap-2 items-center"><CalendarDays size={18}/> History / lifecycle</h3><div className="mt-3 space-y-3 border-l-2 border-[var(--line)] pl-4">{lifecycle(detail).map((h,i)=><div key={i}><div className="text-xs font-bold text-[var(--muted)]">{h.date}</div><div className="text-sm font-semibold [overflow-wrap:anywhere]">{h.event}</div></div>)}{lifecycle(detail).length===0 && <p className="text-sm text-[var(--muted)]">No lifecycle events recorded yet.</p>}</div><div className="flex flex-wrap gap-2 mt-6"><button className="btn-primary" onClick={()=>{const a=detail; setDetail(null); openEdit(a);}}><Pencil size={17}/> Edit asset</button><button className="btn-ghost !text-red-600" disabled={isTech} title={isTech?'Delete is Admin-only':'Delete asset'} onClick={()=>setConfirmDelete(detail)}>{isTech?<Lock size={17}/>:<Trash2 size={17}/>} Delete</button><button className="btn-ghost" onClick={()=>setDetail(null)}>Close</button></div></div></div></div></div>}

      {confirmDelete && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="min-h-full flex items-center justify-center p-4"><div className="w-full max-w-md bg-[var(--surface)] rounded-3xl p-6 text-center"><div className="w-12 h-12 rounded-full bg-red-50 text-red-600 grid place-items-center mx-auto"><Trash2/></div><h2 className="text-xl font-extrabold mt-4">Delete this asset?</h2><p className="text-sm text-[var(--muted)] mt-2 leading-relaxed [overflow-wrap:anywhere]"><b className="text-[var(--ink)]">{confirmDelete.name}</b> ({confirmDelete.tag}) will be permanently removed from the SERI registry.</p><div className="flex gap-2 mt-6"><button className="btn-ghost flex-1" onClick={()=>setConfirmDelete(null)}>Cancel</button><button className="btn-primary !bg-red-600 flex-1" disabled={busy} onClick={deleteAsset}>{busy?'Deleting…':'Delete asset'}</button></div></div></div></div>}

      {showUserForm && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="min-h-full flex items-center justify-center p-3 sm:p-6"><form onSubmit={saveUser} className="w-full max-w-2xl bg-[var(--surface)] rounded-3xl shadow-2xl overflow-hidden"><div className="p-5 sm:p-6 flex justify-between border-b border-[var(--line)]"><div><h2 className="text-xl font-extrabold">{editingUser?'Edit staff member':'Add New Staff'}</h2><p className="text-sm text-[var(--muted)]">New staff can sign in immediately with these credentials.</p></div><button type="button" className="p-2 rounded-lg hover:bg-[var(--surface-2)]" aria-label="Close user form" onClick={()=>{setShowUserForm(false);setEditingUser(null);}}><X/></button></div><div className="p-5 sm:p-6 grid sm:grid-cols-2 gap-4"><div><label className="label" htmlFor="u-name">Full Name *</label><input id="u-name" className="field" value={userForm.name} onChange={e=>setUserForm({...userForm,name:e.target.value})} required placeholder="Full name"/></div><div><label className="label" htmlFor="u-email">Email *</label><input id="u-email" type="email" className="field" value={userForm.email} onChange={e=>setUserForm({...userForm,email:e.target.value})} required placeholder="name@seri.com"/></div><div><label className="label" htmlFor="u-password">{editingUser?'Reset Password (leave blank to keep)':'Password *'}</label><input id="u-password" type="password" className="field" value={userForm.password} onChange={e=>setUserForm({...userForm,password:e.target.value})} placeholder="Min 6 characters" required={!editingUser}/></div><div><label className="label" htmlFor="u-role">Role</label><select id="u-role" className="field" value={userForm.role} onChange={e=>setUserForm({...userForm,role:e.target.value as Role}) }><option>Admin</option><option>Technical Staff</option></select></div><div><label className="label" htmlFor="u-dept">Department</label><select id="u-dept" className="field" value={userForm.department} onChange={e=>setUserForm({...userForm,department:e.target.value})}>{DEPARTMENTS.map(d=><option key={d}>{d}</option>)}</select></div><div><label className="label" htmlFor="u-phone">Phone</label><input id="u-phone" className="field" value={userForm.phone} onChange={e=>setUserForm({...userForm,phone:e.target.value})} placeholder="Phone number"/></div><div><label className="label" htmlFor="u-status">Status</label><select id="u-status" className="field" value={userForm.status} onChange={e=>setUserForm({...userForm,status:e.target.value as 'Active'|'Inactive'})}><option>Active</option><option>Inactive</option></select></div><div className="flex items-end"><p className="text-xs text-[var(--muted)] leading-relaxed">Email must be unique. Inactive users cannot sign in. Demo accounts: passwords are stored as plain demo values for this prototype.</p></div></div>{userFormError && <div className="mx-5 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm p-3">{userFormError}</div>}<div className="p-5 border-t border-[var(--line)] flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={()=>{setShowUserForm(false);setEditingUser(null);}}>Cancel</button><button className="btn-primary" disabled={busy}>{busy?'Saving…':editingUser?'Save changes':'Add staff member'}</button></div></form></div></div>}

      {confirmToggleUser && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="min-h-full flex items-center justify-center p-4"><div className="w-full max-w-md bg-[var(--surface)] rounded-3xl p-6 text-center"><h2 className="text-xl font-extrabold">{confirmToggleUser.status==='Active'?'Deactivate':'Activate'} {confirmToggleUser.name}?</h2><p className="text-sm text-[var(--muted)] mt-2">{confirmToggleUser.status==='Active'?'They will no longer be able to sign in until reactivated.':'They will be able to sign in again.'}</p><div className="flex gap-2 mt-6"><button className="btn-ghost flex-1" onClick={()=>setConfirmToggleUser(null)}>Cancel</button><button className="btn-primary flex-1" disabled={busy} onClick={()=>toggleUserStatus(confirmToggleUser)}>{busy?'Updating…':confirmToggleUser.status==='Active'?'Deactivate':'Activate'}</button></div></div></div></div>}

      {confirmDeleteUser && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="min-h-full flex items-center justify-center p-4"><div className="w-full max-w-md bg-[var(--surface)] rounded-3xl p-6 text-center"><div className="w-12 h-12 rounded-full bg-red-50 text-red-600 grid place-items-center mx-auto"><Trash2/></div><h2 className="text-xl font-extrabold mt-4">Delete this staff member?</h2><p className="text-sm text-[var(--muted)] mt-2 [overflow-wrap:anywhere]"><b className="text-[var(--ink)]">{confirmDeleteUser.name}</b> ({confirmDeleteUser.email}) will be permanently removed.</p><div className="flex gap-2 mt-6"><button className="btn-ghost flex-1" onClick={()=>setConfirmDeleteUser(null)}>Cancel</button><button className="btn-primary !bg-red-600 flex-1" disabled={busy} onClick={deleteUser}>{busy?'Deleting…':'Delete staff member'}</button></div></div></div></div>}

      {profileView && currentUser && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="min-h-full flex items-center justify-center p-3 sm:p-6"><div className="w-full max-w-lg bg-[var(--surface)] rounded-3xl shadow-2xl overflow-hidden"><div className="p-5 sm:p-6 flex justify-between border-b border-[var(--line)]"><div><h2 className="text-xl font-extrabold">My Profile</h2><p className="text-sm text-[var(--muted)]">Your SERI account details.</p></div><button className="p-2 rounded-lg hover:bg-[var(--surface-2)]" aria-label="Close profile" onClick={()=>{setProfileView(false);setPwError(null);setPwDone(false);}}><X/></button></div><div className="p-5 sm:p-6"><div className="flex gap-4 items-center"><span className="w-16 h-16 rounded-full bg-[#1664d6] text-white grid place-items-center font-black text-xl shrink-0">{initials(currentUser.name)}</span><div className="min-w-0"><div className="font-extrabold text-lg [overflow-wrap:anywhere]">{currentUser.name}</div><div className="text-sm text-[var(--muted)] [overflow-wrap:anywhere]">{currentUser.email}</div><span className="inline-block mt-1 text-xs font-extrabold px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[#1664d6]">{currentUser.role}</span></div></div><div className="grid sm:grid-cols-2 gap-3 mt-5 text-sm"><div className="p-3 rounded-xl bg-[var(--surface-2)]"><div className="text-xs font-bold text-[var(--muted)]">DEPARTMENT</div><div className="font-bold mt-1">{currentUser.department}</div></div><div className="p-3 rounded-xl bg-[var(--surface-2)]"><div className="text-xs font-bold text-[var(--muted)]">PHONE</div><div className="font-bold mt-1">{currentUser.phone||'—'}</div></div><div className="p-3 rounded-xl bg-[var(--surface-2)]"><div className="text-xs font-bold text-[var(--muted)]">STATUS</div><div className="font-bold mt-1">{currentUser.status}</div></div><div className="p-3 rounded-xl bg-[var(--surface-2)]"><div className="text-xs font-bold text-[var(--muted)]">LAST LOGIN</div><div className="font-bold mt-1">{currentUser.lastLogin}</div></div></div><form className="mt-6 border-t border-[var(--line)] pt-5 space-y-3" onSubmit={changeOwnPassword}><h3 className="font-extrabold flex gap-2 items-center"><KeyRound size={18}/> Change password</h3><div><label className="label" htmlFor="pw-current">Current password</label><input id="pw-current" type="password" className="field" value={pwCurrent} onChange={e=>setPwCurrent(e.target.value)} required/></div><div><label className="label" htmlFor="pw-new">New password</label><input id="pw-new" type="password" className="field" value={pwNew} onChange={e=>setPwNew(e.target.value)} required placeholder="Min 6 characters"/></div><div><label className="label" htmlFor="pw-confirm">Confirm new password</label><input id="pw-confirm" type="password" className="field" value={pwConfirm} onChange={e=>setPwConfirm(e.target.value)} required/></div>{pwError && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{pwError}</div>}{pwDone && <div className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">Password updated.</div>}<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={()=>setProfileView(false)}>Close</button><button className="btn-primary" disabled={busy}>{busy?'Saving…':'Update password'}</button></div></form></div></div></div></div>}

      {toast && <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-md bg-[var(--ink)] text-[var(--surface)] rounded-2xl shadow-2xl p-4 flex gap-3"><CheckCircle2 className="text-emerald-400 shrink-0"/><div className="min-w-0"><div className="font-extrabold">{toast.title}</div><div className="text-sm opacity-80 [overflow-wrap:anywhere]">{toast.body}</div></div><button className="ml-auto shrink-0" aria-label="Dismiss notification" onClick={()=>setToast(null)}><X size={18}/></button></div>}
    </Shell>
  );
}
