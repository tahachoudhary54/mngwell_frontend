"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowLeft, Bell, BookOpen, CreditCard, FileText, LayoutDashboard, LifeBuoy, Lock, Menu, MessageSquare, Search, Settings, Shield, Users, X, Plus, Download, Save, Archive, RefreshCw } from "lucide-react";
import Pagination from "@mui/material/Pagination";
import { API_BASE, apiFetch, clearToken, getToken } from "@/lib/api";
import { WhatsAppConnectionPanel } from "@/components/admin/WhatsAppConnectionPanel";

const NAV = [
  ["Overview", LayoutDashboard], ["User Management", Users], ["Invoices & Payments", CreditCard], ["Plans & Subscriptions", Shield], ["Renewal Guidance", BookOpen], ["Notifications", Bell], ["WhatsApp", MessageSquare], ["Support & Contact", LifeBuoy], ["Activity Logs", Activity], ["Admin Activity & Settings", Settings],
];
const SEARCH_ICONS = { user: Users, invoice: CreditCard, guide: BookOpen, support: LifeBuoy };
const money = (n, currency="INR") => new Intl.NumberFormat("en-IN", { style:"currency", currency, maximumFractionDigits:2 }).format(Number(n||0));
const date = (d) => d ? new Date(d).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}) : "—";
const cx = (...xs) => xs.filter(Boolean).join(" ");

function Button({children,onClick,type="button",tone="blue",disabled=false}) { return <button type={type} disabled={disabled} onClick={onClick} className={cx("inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",tone==="blue"?"bg-[#1557E8] text-white hover:bg-[#1048C8]":tone==="red"?"border border-red-200 bg-white text-red-700 hover:bg-red-50":tone==="cancel"?"border border-[#AFC4F5] bg-[#F1F5FF] text-[#123B9B] hover:border-[#1557E8] hover:bg-[#1557E8] hover:text-white":"border border-[#DDE3EC] bg-white text-[#263249] hover:bg-[#F6F8FC]")}>{children}</button> }
function Field({label,children}) { return <label className="block text-sm font-semibold text-[#344054]">{label}<div className="mt-1.5">{children}</div></label> }
const inputClass="h-10 w-full rounded-xl border border-[#DDE3EC] bg-white px-3 text-sm font-normal text-[#171C28] outline-none focus:border-[#1557E8] focus:ring-4 focus:ring-blue-100";
const textareaClass="w-full rounded-xl border border-[#DDE3EC] bg-white px-3 py-2.5 text-sm font-normal text-[#171C28] outline-none focus:border-[#1557E8] focus:ring-4 focus:ring-blue-100";
function Panel({title,description,action,children}) { return <section className="overflow-hidden rounded-2xl border border-[#E3E8F0] bg-white shadow-[0_4px_18px_rgba(7,26,66,.035)]"><header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EDF0F5] px-5 py-4 sm:px-6"><div><h2 className="font-bold text-[#071A42]">{title}</h2>{description&&<p className="mt-1 text-sm text-[#747B89]">{description}</p>}</div>{action}</header><div className="p-5 sm:p-6">{children}</div></section> }
function Empty({text}) { return <div className="rounded-xl border border-dashed border-[#DDE3EC] bg-[#FAFBFD] px-5 py-10 text-center text-sm text-[#747B89]">{text}</div> }

export default function AdminPage(){
  const router=useRouter();
  const [section,setSection]=useState("Overview"),[user,setUser]=useState(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[mobileNav,setMobileNav]=useState(false);
  const mobileBodyScrollState=useRef(null);
  function openMobileNav(){const body=document.body;mobileBodyScrollState.current={scrollY:window.scrollY,position:body.style.position,top:body.style.top,width:body.style.width,overflow:body.style.overflow};setMobileNav(true);}
  useEffect(()=>{if(!mobileNav||!mobileBodyScrollState.current)return undefined;const body=document.body,previous=mobileBodyScrollState.current;body.style.position="fixed";body.style.top=`-${previous.scrollY}px`;body.style.width="100%";body.style.overflow="hidden";return()=>{body.style.position=previous.position;body.style.top=previous.top;body.style.width=previous.width;body.style.overflow=previous.overflow;window.scrollTo(0,previous.scrollY);mobileBodyScrollState.current=null;};},[mobileNav]);
  const [overview,setOverview]=useState(null),[users,setUsers]=useState([]),[userQuery,setUserQuery]=useState(""),[userPlan,setUserPlan]=useState(""),[userStatus,setUserStatus]=useState(""),[userFrom,setUserFrom]=useState(""),[userTo,setUserTo]=useState(""),[selectedUser,setSelectedUser]=useState(null);
  const [invoices,setInvoices]=useState([]),[invoiceQuery,setInvoiceQuery]=useState(""),[invoiceOpen,setInvoiceOpen]=useState(false),[plans,setPlans]=useState({}),[planHistory,setPlanHistory]=useState([]),[planRevision,setPlanRevision]=useState(1),[subscribers,setSubscribers]=useState({});
  const [verifyingInvoice,setVerifyingInvoice]=useState(null),[paymentReference,setPaymentReference]=useState(""),[paymentSaving,setPaymentSaving]=useState(false);
  const [guides,setGuides]=useState([]),[guideQuery,setGuideQuery]=useState(""),[editingGuide,setEditingGuide]=useState(null),[guideHistory,setGuideHistory]=useState([]);
  const [announcements,setAnnouncements]=useState([]),[tickets,setTickets]=useState([]),[ticketFilter,setTicketFilter]=useState(""),[ticketQuery,setTicketQuery]=useState(""),[activity,setActivity]=useState([]),[logPage,setLogPage]=useState(1),[logTotal,setLogTotal]=useState(0),[logTotalPages,setLogTotalPages]=useState(1),[settings,setSettings]=useState(null);
  const [passwordForm,setPasswordForm]=useState({currentPassword:"",newPassword:""});
  const [globalSearch,setGlobalSearch]=useState(""),[searchResults,setSearchResults]=useState([]),[searchOpen,setSearchOpen]=useState(false),[searchLoading,setSearchLoading]=useState(false);

  const load=useCallback(async (target=section)=>{
    setBusy(true); setError("");
    try {
      if(target==="Overview") setOverview(await apiFetch("/api/admin/overview"));
      if(target==="User Management") { const qs=new URLSearchParams(); if(userQuery)qs.set("q",userQuery);if(userPlan)qs.set("plan",userPlan);if(userStatus)qs.set("status",userStatus);if(userFrom)qs.set("from",userFrom);if(userTo)qs.set("to",userTo);setUsers((await apiFetch(`/api/admin/users?${qs}`)).users||[]); }
      if(target==="Invoices & Payments") { const qs=new URLSearchParams();if(invoiceQuery)qs.set("q",invoiceQuery);setInvoices((await apiFetch(`/api/admin/invoices?${qs}`)).invoices||[]); }
      if(target==="Plans & Subscriptions") { const d=await apiFetch("/api/admin/plans");setPlans(d.plans||{});setPlanHistory(d.history||[]);setPlanRevision(d.revision||1);setSubscribers(d.subscribers||{}); }
      if(target==="Renewal Guidance") { const qs=new URLSearchParams();if(guideQuery)qs.set("q",guideQuery);setGuides((await apiFetch(`/api/admin/guides?${qs}`)).guides||[]); }
      if(target==="Notifications") setAnnouncements((await apiFetch("/api/admin/announcements")).announcements||[]);
      if(target==="Support & Contact") { const qs=new URLSearchParams();if(ticketFilter)qs.set("status",ticketFilter);if(ticketQuery)qs.set("q",ticketQuery);setTickets((await apiFetch(`/api/admin/support?${qs}`)).tickets||[]); }
      if(target==="Activity Logs") { const d=await apiFetch(`/api/admin/activity?page=${logPage}&limit=10`);setActivity(d.activity||[]);setLogTotal(d.total||0);setLogTotalPages(d.totalPages||1); }
      if(target==="Admin Activity & Settings") { const [a,s]=await Promise.all([apiFetch("/api/admin/activity"),apiFetch("/api/admin/settings")]);setActivity(a.activity||[]);setSettings(s); }
    }catch(err){setError(err.message);if(/Authentication|required|session|permission|Admin/i.test(err.message)){clearToken();router.replace("/login");}}
    finally{setBusy(false);}
  },[section,userQuery,userPlan,userStatus,userFrom,userTo,invoiceQuery,guideQuery,ticketFilter,ticketQuery,logPage,router]);

  useEffect(()=>{if(!getToken()){router.replace("/login");return;}apiFetch("/api/auth/me").then(({user:me})=>{if(me?.role!=="admin"){router.replace("/dashboard");return;}setUser(me);setLoading(false);}).catch(()=>{clearToken();router.replace("/login");});},[router]);
  useEffect(()=>{if(!user)return;const timer=window.setTimeout(()=>{load(section);},0);return()=>window.clearTimeout(timer);},[user,section,load]);
  useEffect(()=>{
    if(!user)return;
    let cancelled=false;
    const query=globalSearch.trim();
    const timer=window.setTimeout(async()=>{
      if(query.length<2){setSearchResults([]);setSearchLoading(false);return;}
      setSearchLoading(true);
      try{const data=await apiFetch(`/api/admin/search?q=${encodeURIComponent(query)}`);if(!cancelled)setSearchResults(data.results||[]);}
      catch{if(!cancelled)setSearchResults([]);}
      finally{if(!cancelled)setSearchLoading(false);}
    },250);
    return()=>{cancelled=true;window.clearTimeout(timer);};
  },[globalSearch,user]);
  const flash=(text)=>{setNotice(text);window.setTimeout(()=>setNotice(""),3200);};
  async function logout(){try{await apiFetch("/api/admin/logout",{method:"POST"});}catch{}clearToken();router.replace("/login");}
  async function refresh(){await load(section);}
  function chooseSearchResult(result){
    setGlobalSearch(result.title);setSearchOpen(false);
    if(result.type==="user"){setUserQuery(result.searchTerm);setUserPlan("");setUserStatus("");setUserFrom("");setUserTo("");setSection("User Management");}
    if(result.type==="invoice"){setInvoiceQuery(result.searchTerm);setSection("Invoices & Payments");}
    if(result.type==="guide"){setGuideQuery(result.searchTerm);setSection("Renewal Guidance");}
    if(result.type==="support"){setTicketQuery(result.searchTerm);setTicketFilter("");setSection("Support & Contact");}
  }
  async function downloadPdf(id,name){const res=await fetch(`${API_BASE}/api/admin/invoices/${id}/pdf`,{headers:{Authorization:`Bearer ${getToken()}`}});if(!res.ok){const d=await res.json().catch(()=>({}));throw new Error(d.error||"Could not download invoice.");}const blob=await res.blob(),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`${name||"invoice"}.pdf`;a.click();URL.revokeObjectURL(url);}
  async function verifyPayment(event){event.preventDefault();if(!verifyingInvoice||!paymentReference.trim())return;setPaymentSaving(true);try{await apiFetch(`/api/admin/invoices/${verifyingInvoice._id}`,{method:"PATCH",body:JSON.stringify({status:"paid",paymentReference:paymentReference.trim()})});setVerifyingInvoice(null);setPaymentReference("");await load("Invoices & Payments");flash("Payment reference recorded and invoice marked paid.");}catch(err){setError(err.message);}finally{setPaymentSaving(false);}}
  async function savePlans(event){event.preventDefault();try{const d=await apiFetch("/api/admin/plans",{method:"PUT",body:JSON.stringify({plans})});setPlans(d.plans);setPlanHistory(d.history||[]);setPlanRevision(d.revision);flash("Plan catalog saved. Existing paid terms are not changed automatically.");}catch(err){setError(err.message);}}
  function updatePlan(id,key,value){setPlans(p=>({...p,[id]:{...p[id],[key]:value}}));}
  async function saveGuide(event){event.preventDefault();try{const payload={...editingGuide,steps:String(editingGuide.stepsText||"").split("\n").map(s=>s.trim()).filter(Boolean),requiredDocuments:String(editingGuide.requiredText||"").split("\n").map(s=>s.trim()).filter(Boolean),officialLinks:String(editingGuide.linksText||"").split("\n").filter(Boolean).map((line)=>{const [label,url]=line.split("|");return {label:(label||url||"").trim(),url:(url||label||"").trim()};})};delete payload.stepsText;delete payload.requiredText;delete payload.linksText;const isNew=!payload._id;const path=isNew?"/api/admin/guides":`/api/admin/guides/${payload._id}`;const d=await apiFetch(path,{method:isNew?"POST":"PUT",body:JSON.stringify(payload)});setEditingGuide(null);await load("Renewal Guidance");flash(d.guide.published?"Guide published.":"Guide saved as draft.");}catch(err){setError(err.message);}}
  async function changeTicket(ticket,patch){try{const d=await apiFetch(`/api/admin/support/${ticket._id}`,{method:"PATCH",body:JSON.stringify(patch)});setTickets(items=>items.map(t=>String(t._id)===String(ticket._id)?d.ticket:t));flash("Support request updated.");}catch(err){setError(err.message);}}
  async function createAnnouncement(event){event.preventDefault();const fd=new FormData(event.currentTarget);try{const d=await apiFetch("/api/admin/announcements",{method:"POST",body:JSON.stringify({title:fd.get("title"),message:fd.get("message"),type:fd.get("type"),audience:fd.get("audience")})});setAnnouncements(a=>[d.announcement,...a]);event.currentTarget.reset();flash(`Announcement saved and shown in-app to ${d.recipientCount} users.`);}catch(err){setError(err.message);}}

  const metric=overview?.metrics||{};
  const collectedByCurrency=(metric.collectedRevenueByCurrency||[]).map((entry)=>money(entry.amount,entry.currency)).join(" · ")||money(0);
  if(loading)return <main className="grid min-h-screen place-items-center bg-[#F5F7FB] text-sm text-[#747B89]">Verifying administrator access…</main>;
  return <div className="h-dvh overflow-hidden bg-[#F5F7FB] text-[#171C28]">
    <div className="flex h-full min-h-0">
      {mobileNav&&<button aria-label="Close navigation" onClick={()=>setMobileNav(false)} className="fixed inset-0 z-30 touch-none overscroll-contain bg-[#071A42]/35 lg:hidden"/>}
      <aside className={cx("fixed inset-y-0 left-0 z-40 flex h-dvh w-[min(16rem,88vw)] flex-col overflow-y-auto bg-[#061331] py-5 pl-5 pr-0 text-white transition-transform lg:sticky lg:top-0 lg:w-64 lg:translate-x-0",mobileNav?"translate-x-0":"-translate-x-full")}>
        <div>
          <div className="flex items-center justify-between pr-5">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#2868F5] bg-white p-1.5 shadow-sm">
                <Image src="/logo.png" alt="MngWell" width={22} height={18} className="h-full w-auto object-contain"/>
              </span>
              <span><span className="block text-sm font-bold leading-tight text-white">MngWell</span><span className="block text-[11px] text-slate-400">Admin Console</span></span>
            </Link>
            <button className="rounded-lg p-2 text-blue-100 lg:hidden" aria-label="Close navigation" onClick={()=>setMobileNav(false)}><X size={18}/></button>
          </div>
          <nav aria-label="Admin navigation" className="mt-9 space-y-2">
            {NAV.map(([label,Icon])=>{
              const active=section===label;
              return <button key={label} aria-current={active?"page":undefined} onClick={()=>{setSection(label);setMobileNav(false);}} className={cx("relative flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2868F5]",active?"font-semibold text-[#071A42]":"mr-4 w-[calc(100%-1rem)] rounded-full font-medium text-slate-300 hover:bg-white/10 hover:text-white")}>
                {active&&<span className="pointer-events-none absolute inset-0 rounded-l-full bg-[#F8F9FC]"><svg viewBox="0 0 20 20" aria-hidden="true" className="absolute -top-5 right-0 hidden h-5 w-5 lg:block"><path d="M20 0v20H0c11.046 0 20-8.954 20-20Z" fill="#F8F9FC"/></svg><svg viewBox="0 0 20 20" aria-hidden="true" className="absolute -bottom-5 right-0 hidden h-5 w-5 lg:block"><path d="M20 20V0H0c11.046 0 20 8.954 20 20Z" fill="#F8F9FC"/></svg></span>}
                <Icon className={cx("relative z-10 h-[18px] w-[18px] shrink-0",active?"text-[#1557E8]":"text-slate-300")} strokeWidth={1.85}/><span className="relative z-10">{label}</span>
              </button>;
            })}
          </nav>
        </div>
        <div className="mt-auto space-y-2 border-t border-white/10 pr-5 pt-4">
          <button onClick={()=>{setSection("Admin Activity & Settings");setMobileNav(false);}} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"><Lock className="h-4 w-4 text-[#8AB4FF]"/>Admin settings &amp; access</button>
          <div className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-2.5"><span className="min-w-0 truncate text-xs font-medium text-slate-200" title={user?.email}>{user?.email}</span><button onClick={logout} className="shrink-0 rounded-lg bg-[#1557E8]/15 px-2.5 py-1.5 text-xs font-semibold text-[#AFC9FF] transition-colors hover:bg-[#1557E8] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AB4FF]">Sign Out</button></div>
          <Link href="/" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-white/10 hover:text-white"><ArrowLeft className="h-4 w-4"/>Back to Website</Link>
        </div>
      </aside>
      <main className="h-dvh min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
        <header className="sticky top-0 z-30 flex min-h-[68px] items-center justify-between gap-3 border-b border-[#E7EAF0] bg-white/95 px-4 py-3 backdrop-blur sm:px-7">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button aria-label="Open navigation" className="shrink-0 rounded-lg border border-[#E7EAF0] p-2 lg:hidden" onClick={openMobileNav}><Menu size={18}/></button>
            <div className="relative min-w-0 w-full max-w-xl flex-1" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))window.setTimeout(()=>setSearchOpen(false),120);}}>
              <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#747B89]"/>
              <input type="search" value={globalSearch} onChange={e=>{setGlobalSearch(e.target.value);setSearchOpen(true);}} onFocus={()=>setSearchOpen(true)} onKeyDown={e=>{if(e.key==="Enter"&&searchResults[0]){e.preventDefault();chooseSearchResult(searchResults[0]);}if(e.key==="Escape")setSearchOpen(false);}} aria-label="Search admin records" aria-controls="admin-search-results" placeholder="Search users, invoices, guides, support…" className="h-11 w-full rounded-xl border border-[#DDE3EC] bg-[#F8FAFD] pl-10 pr-10 text-sm text-[#171C28] outline-none transition placeholder:text-[#8A92A2] hover:border-[#C8D2E1] focus:border-[#1557E8] focus:bg-white focus:ring-4 focus:ring-blue-100"/>
              {globalSearch&&<button aria-label="Clear search" onClick={()=>{setGlobalSearch("");setSearchResults([]);setSearchOpen(false);}} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#747B89] hover:bg-[#EEF3FF] hover:text-[#1557E8]"><X size={16}/></button>}
              {searchOpen&&globalSearch.trim().length>=2&&<div id="admin-search-results" role="listbox" className="absolute left-0 right-0 top-[calc(100%+10px)] z-50 max-h-[min(70vh,440px)] overflow-y-auto rounded-2xl border border-[#E3E8F0] bg-white p-2 shadow-[0_16px_50px_rgba(7,26,66,.16)]">
                {searchLoading?<div className="flex items-center gap-2 px-3 py-4 text-sm text-[#747B89]"><RefreshCw size={15} className="animate-spin text-[#1557E8]"/>Searching admin records…</div>:searchResults.length?searchResults.map(result=>{const ResultIcon=SEARCH_ICONS[result.type]||Search;return <button role="option" aria-selected="false" key={`${result.type}-${result.id}`} onMouseDown={e=>e.preventDefault()} onClick={()=>chooseSearchResult(result)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[#F4F7FC] focus:bg-[#F4F7FC] focus:outline-none"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#EEF3FF] text-[#1557E8]"><ResultIcon size={17}/></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-[#071A42]">{result.title}</span><span className="mt-0.5 block truncate text-xs text-[#747B89]">{result.subtitle}</span></span><span className="shrink-0 rounded-full bg-[#F2F4F7] px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#667085]">{result.type}</span></button>;}):<div className="px-3 py-5 text-sm text-[#747B89]">No matching users, invoices, guides or support requests.</div>}
                <div className="border-t border-[#EDF0F5] px-3 pt-2 text-[11px] text-[#98A1B1]">Search is limited to administrative metadata; document contents are excluded.</div>
              </div>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3"><span className="hidden text-sm text-[#747B89] md:inline">{user?.name}</span><Button tone="light" onClick={refresh}><RefreshCw size={15}/><span className="hidden sm:inline">Refresh</span></Button></div>
        </header>
        <div className="mx-auto w-full max-w-[1480px] space-y-5 p-3 sm:space-y-6 sm:p-6 xl:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#1557E8]">MngWell administration</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-[#071A42] sm:text-3xl">{section}</h1><p className="mt-1.5 text-sm text-[#747B89]">Manage accounts and platform operations from one secure workspace.</p></div></div>
          {section==="Plans & Subscriptions"&&<div className="flex flex-wrap gap-2"><Button tone="light" onClick={()=>{setUserPlan("free");setSection("User Management");}}>View Free plan users ({subscribers.free||0})</Button><Button tone="light" onClick={()=>{setUserPlan("premium");setSection("User Management");}}>View Premium plan users ({subscribers.premium||0})</Button></div>}
          {error&&<div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}<button onClick={()=>setError("")}><X size={16}/></button></div>}{notice&&<div className="rounded-xl border border-blue-200 bg-[#EEF3FF] px-4 py-3 text-sm font-medium text-[#1349B8]">{notice}</div>}
          {section==="Overview"&&<>
            <div className="grid gap-5 lg:grid-cols-2">
              <Panel
                title="Users & Plans"
                description="Registered accounts, status, and plan distribution"
                action={
                  <span className="rounded-lg border border-[#DCE6FA] bg-[#EEF3FF] px-3 py-1.5 text-xs font-semibold tabular-nums text-[#1557E8]">
                    {metric.totalUsers ?? 0} total
                  </span>
                }
              >
                <div className="divide-y divide-[#EDF0F5]">
                  {[
                    ["Total users", metric.totalUsers, Users],
                    ["Active users", metric.activeUsers, Activity],
                    ["Suspended users", metric.suspendedUsers, Shield],
                    ["Free plan", metric.freeUsers, Users],
                    ["Premium plan", metric.premiumUsers, Shield],
                  ].map(([label, value, Icon]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#E3E8F0] bg-[#F8FAFC] text-[#536078]">
                          <Icon size={16} strokeWidth={1.75} />
                        </span>
                        <span className="text-sm font-medium text-[#344054]">
                          {label}
                        </span>
                      </div>
                      <span className="text-lg font-bold tabular-nums text-[#071A42]">
                        {value ?? "—"}
                      </span>
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel
                title="Payments & Subscriptions"
                description="Active subscriptions, invoice volume, and collected revenue"
                action={
                  <span className="rounded-lg border border-[#DCE6FA] bg-[#EEF3FF] px-3 py-1.5 text-xs font-semibold tabular-nums text-[#1557E8]">
                    {collectedByCurrency}
                  </span>
                }
              >
                <div className="divide-y divide-[#EDF0F5]">
                  {[
                    ["Active subscriptions", metric.activeSubscriptions, Shield],
                    ["Total invoices", metric.totalInvoices, FileText],
                    ["Pending payments", metric.pendingPayments, CreditCard],
                    ["Collected revenue", collectedByCurrency, CreditCard],
                  ].map(([label, value, Icon], idx) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={cx(
                            "grid h-9 w-9 shrink-0 place-items-center rounded-xl border",
                            idx === 3
                              ? "border-[#C7D7FE] bg-[#EEF3FF] text-[#1557E8]"
                              : "border-[#E3E8F0] bg-[#F8FAFC] text-[#536078]"
                          )}
                        >
                          <Icon size={16} strokeWidth={1.75} />
                        </span>
                        <span className="text-sm font-medium text-[#344054]">
                          {label}
                        </span>
                      </div>
                      <span
                        className={cx(
                          "text-lg font-bold tabular-nums",
                          idx === 3 ? "text-[#1557E8]" : "text-[#071A42]"
                        )}
                      >
                        {value ?? "—"}
                      </span>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
            <div className="grid gap-5 xl:grid-cols-3"><TrendPanel title="User registrations" subtitle="Daily new accounts · last 30 days" rows={overview?.registrationTrend||[]} mode="daily" color="bg-[#2868F5]"/><TrendPanel title="Paid subscriptions" subtitle="Verified paid invoices by month" rows={overview?.subscriptionTrend||[]} mode="monthly" color="bg-[#071A42]"/><Panel title="Current plan distribution" description="Active account plan assignments"><div className="grid grid-cols-2 gap-3"><div className="rounded-xl bg-[#F5F7FB] p-4"><span className="text-sm text-[#747B89]">Free</span><b className="mt-2 block text-2xl text-[#071A42]">{metric.freeUsers??0}</b></div><div className="rounded-xl bg-[#EEF3FF] p-4"><span className="text-sm text-[#747B89]">Premium</span><b className="mt-2 block text-2xl text-[#1557E8]">{metric.premiumUsers??0}</b></div></div><p className="mt-4 text-xs text-[#747B89]">The existing app has no subscription period or renewal-event model. Current assignments and verified payment invoices are shown.</p></Panel></div>
            <div className="grid gap-5 lg:grid-cols-2">
              <Panel
                title="Recent registrations"
                description="Latest user sign-ups"
                action={
                  <Button tone="light" onClick={() => setSection("User Management")}>
                    View more
                  </Button>
                }
              >
                <Rows
                  rows={(overview?.recentUsers || []).slice(0, 3)}
                  empty="No user registrations yet."
                  render={(u) => (
                    <>
                      <span className="font-semibold text-[#071A42]">{u.name}</span>
                      <span className="text-[#747B89]">{u.email}</span>
                      <span className="text-xs text-[#747B89]">
                        {date(u.createdAt)} · {u.planId}
                      </span>
                    </>
                  )}
                />
              </Panel>
              <Panel
                title="Recent invoices"
                description="Latest billing activity"
                action={
                  <Button tone="light" onClick={() => setSection("Invoices & Payments")}>
                    View more
                  </Button>
                }
              >
                <Rows
                  rows={(overview?.recentInvoices || []).slice(0, 3)}
                  empty="No invoices recorded."
                  render={(i) => (
                    <>
                      <span className="font-semibold text-[#071A42]">
                        {i.invoiceNumber || "Invoice request"}
                      </span>
                      <span className="text-[#747B89]">{i.userId?.email || "—"}</span>
                      <span className="text-xs text-[#747B89]">
                        {i.status || i.paymentStatus} · {date(i.createdAt)}
                      </span>
                    </>
                  )}
                />
              </Panel>
            </div>
          </>}
          {section==="User Management"&&<Panel title="Accounts" description="Profile and subscription metadata only. Document contents and extracted data are never included." action={<Button tone="light" onClick={()=>load("User Management")}><RefreshCw size={15}/>Apply filters</Button>}><div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5"><input className={inputClass} placeholder="Search name or email" value={userQuery} onChange={e=>setUserQuery(e.target.value)}/><select className={inputClass} value={userPlan} onChange={e=>setUserPlan(e.target.value)}><option value="">All plans</option><option value="free">Free</option><option value="premium">Premium</option></select><select className={inputClass} value={userStatus} onChange={e=>setUserStatus(e.target.value)}><option value="">All statuses</option><option value="active">Active</option><option value="suspended">Suspended</option></select><input aria-label="Registered from" title="Registered from" type="date" className={inputClass} value={userFrom} onChange={e=>setUserFrom(e.target.value)}/><input aria-label="Registered through" title="Registered through" type="date" className={inputClass} value={userTo} onChange={e=>setUserTo(e.target.value)}/></div><div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-[#F5F7FB] text-xs uppercase tracking-wide text-[#747B89]"><tr>{["User","Plan","Status","Joined","Folders","Saved papers","Actions"].map(x=><th key={x} className="px-3 py-3">{x}</th>)}</tr></thead><tbody className="divide-y divide-[#EDF0F5]">{users.map(u=><tr key={u.id}><td className="px-3 py-3"><b className="block text-[#071A42]">{u.name}</b><span className="text-xs text-[#747B89]">{u.email}</span></td><td className="px-3 py-3 capitalize">{u.planId}</td><td className="px-3 py-3"><span className="rounded-full bg-[#EEF3FF] px-2.5 py-1 text-xs font-semibold text-[#1557E8]">{u.status}</span></td><td className="px-3 py-3">{date(u.createdAt)}</td><td className="px-3 py-3">{u.folderCount}</td><td className="px-3 py-3">{u.documentCount}</td><td className="px-3 py-3"><div className="flex gap-2"><button className="text-sm font-semibold text-[#1557E8]" onClick={async()=>{try{setSelectedUser((await apiFetch(`/api/admin/users/${u.id}`)));}catch(err){setError(err.message);}}}>Details</button><button className="text-sm font-semibold text-red-700" onClick={async()=>{const status=u.status==="suspended"?"active":"suspended";if(!confirm(`${status==="suspended"?"Suspend":"Reactivate"} ${u.name}?`))return;try{await apiFetch(`/api/admin/users/${u.id}/status`,{method:"PATCH",body:JSON.stringify({status})});await load("User Management");flash(`User ${status}.`);}catch(err){setError(err.message);}}}>{u.status==="suspended"?"Reactivate":"Suspend"}</button></div></td></tr>)}</tbody></table>{!users.length&&<Empty text="No matching user accounts."/>}</div></Panel>}
          {section==="Invoices & Payments"&&<Panel title="Invoices" description="Draft, download and track invoices. Email delivery is not configured; invoices are never marked sent automatically." action={<div className="flex flex-wrap items-center gap-2"><label className="relative block w-full sm:w-56"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#747B89]"/><input className={inputClass+" pl-9"} placeholder="Filter invoices" aria-label="Filter invoices" value={invoiceQuery} onChange={e=>setInvoiceQuery(e.target.value)}/></label><Button onClick={()=>setInvoiceOpen(true)}><Plus size={16}/>Create invoice</Button></div>}><div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-[#F5F7FB] text-xs uppercase tracking-wide text-[#747B89]"><tr>{["Invoice","User","Service","Total","Dates","Status","Actions"].map(x=><th key={x} className="px-3 py-3">{x}</th>)}</tr></thead><tbody className="divide-y divide-[#EDF0F5]">{invoices.map(i=><tr key={i._id}><td className="px-3 py-3 font-semibold text-[#071A42]">{i.invoiceNumber||"—"}</td><td className="px-3 py-3">{i.userId?.email||"—"}</td><td className="px-3 py-3">{i.description||i.service||i.planId}</td><td className="px-3 py-3">{money(i.totalAmount??i.amount,i.currency||"INR")}</td><td className="px-3 py-3 text-xs">{date(i.invoiceDate||i.createdAt)}<br/>Due {date(i.dueDate)}</td><td className="px-3 py-3 capitalize">{i.status||i.paymentStatus}</td><td className="px-3 py-3"><div className="flex items-center gap-3"><button className="font-semibold text-[#1557E8]" onClick={()=>downloadPdf(i._id,i.invoiceNumber).catch(e=>setError(e.message))}><Download size={16}/></button>{i.status!=="paid"&&<button className="text-xs font-semibold text-[#1557E8]" onClick={()=>{setVerifyingInvoice(i);setPaymentReference("");}}>Verify payment</button>}</div></td></tr>)}</tbody></table>{!invoices.length&&<Empty text={invoiceQuery?"No invoices match this search.":"No invoices have been created."}/>}</div><p className="mt-4 rounded-xl bg-[#F5F7FB] p-3 text-xs leading-5 text-[#747B89]">Payment status changes require a verified reference. Invoice sending is not available because no email delivery integration is configured; use the PDF download and your approved email process.</p></Panel>}
          {section === "Plans & Subscriptions" && (
            <form onSubmit={savePlans} className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C9D9FF] bg-[#F3F7FF] px-5 py-4">
                <div>
                  <h2 className="font-bold text-[#071A42]">Plan catalog</h2>
                  <p className="mt-1 text-sm text-[#344D7A]">Catalog revision {planRevision}. Changes apply to plan details; existing subscription terms are not changed automatically.</p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#123B9B]">
                  <Shield size={15} /> Manage plan access
                </span>
              </div>

              <div className="grid items-start gap-5 xl:grid-cols-2">
                {["free", "premium"].map((id) => {
                  const p = plans[id] || {};
                  const features = (p.features || []).join("\n");
                  return (
                    <Panel
                      key={id}
                      title={p.name || `${id} plan`}
                      description={id === "free" ? "Set the included features and usage limits for free accounts." : "Set pricing, family features, and usage limits for premium accounts."}
                      action={<span className="whitespace-nowrap rounded-full bg-[#EEF3FF] px-3 py-1.5 text-xs font-bold text-[#1557E8]">{subscribers[id] || 0} subscribers</span>}
                    >
                      <div className="space-y-5">
                        <section>
                          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#123B9B]">Plan details</h3>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Plan name"><input className={inputClass} value={p.name || ""} onChange={e => updatePlan(id, "name", e.target.value)} /></Field>
                            <Field label="Price (INR)"><input className={inputClass} type="number" min="0" step="0.01" value={p.price ?? ""} placeholder="Not set" onChange={e => updatePlan(id, "price", e.target.value === "" ? null : Number(e.target.value))} /></Field>
                            <Field label="Price label"><input className={inputClass} value={p.priceLabel || ""} placeholder="e.g. Free or Contact us" onChange={e => updatePlan(id, "priceLabel", e.target.value)} /></Field>
                            <Field label="Billing period"><input className={inputClass} value={p.billingPeriod || ""} placeholder="Monthly, yearly, or free" onChange={e => updatePlan(id, "billingPeriod", e.target.value)} /></Field>
                            {id === "premium" && (
                              <>
                                <Field label="Plan duration"><input className={inputClass} type="number" min="1" value={p.durationValue ?? ""} placeholder="e.g. 1, 6, 12" onChange={e => updatePlan(id, "durationValue", e.target.value === "" ? null : Number(e.target.value))} /></Field>
                                <Field label="Duration unit"><select className={inputClass} value={p.durationUnit || "years"} onChange={e => updatePlan(id, "durationUnit", e.target.value)}><option value="months">Months</option><option value="years">Years</option></select></Field>
                              </>
                            )}
                          </div>
                        </section>

                        <section className="border-t border-[#DCE6FA] pt-4">
                          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#123B9B]">Usage limits</h3>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Files per folder"><input className={inputClass} type="number" min="1" value={p.folderFileLimit ?? ""} placeholder="No limit set" onChange={e => updatePlan(id, "folderFileLimit", e.target.value === "" ? null : Number(e.target.value))} /></Field>
                            <Field label="Folder limit"><input className={inputClass} type="number" min="1" value={p.folderCountLimit ?? ""} placeholder="No limit set" onChange={e => updatePlan(id, "folderCountLimit", e.target.value === "" ? null : Number(e.target.value))} /></Field>
                            <Field label="Plan status"><select className={inputClass} value={p.enabled === false ? "false" : "true"} onChange={e => updatePlan(id, "enabled", e.target.value === "true")}><option value="true">Enabled</option><option value="false">Disabled</option></select></Field>
                          </div>
                        </section>

                        <section className="border-t border-[#DCE6FA] pt-4">
                          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#123B9B]">What users get</h3>
                          <div className="space-y-4">
                            <Field label="Description"><textarea className={textareaClass} rows="2" value={p.description || ""} onChange={e => updatePlan(id, "description", e.target.value)} /></Field>
                            <Field label="Included features (one per line)"><textarea className={textareaClass} rows="4" value={features} placeholder="Add one feature per line" onChange={e => updatePlan(id, "features", e.target.value.split("\n"))} /></Field>
                            <div className="grid gap-2 sm:grid-cols-2">
                              {[["familyFoldersAllowed", "Family folders"], ["whatsappRemindersAllowed", "WhatsApp reminders"], ["relationshipGraphAllowed", "Document relationship graph"]].map(([key, label]) => (
                                <label key={key} className="flex min-h-11 items-center gap-2.5 rounded-xl border border-[#DCE6FA] bg-[#F8FAFF] px-3 text-sm font-medium text-[#071A42]">
                                  <input type="checkbox" className="h-4 w-4 accent-[#1557E8]" checked={Boolean(p[key])} onChange={e => updatePlan(id, key, e.target.checked)} />
                                  {label}
                                </label>
                              ))}
                            </div>
                          </div>
                        </section>
                      </div>
                    </Panel>
                  );
                })}
              </div>

              <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C9D9FF] bg-white/95 px-4 py-3 shadow-[0_8px_28px_rgba(7,26,66,.12)] backdrop-blur">
                <p className="text-sm text-[#344D7A]">Save once to publish updates to both plans.</p>
                <Button type="submit"><Save size={16} />Save plan changes</Button>
              </div>

              {planHistory.length > 0 && <Panel title="Plan history" description="Previous catalog snapshots retained for review."><Rows rows={planHistory.slice().reverse()} empty="No previous versions." render={h => <><b className="text-[#071A42]">Revision {h.revision}</b><span className="text-xs text-[#747B89]">{date(h.changedAt)} · {h.changedBy?.name || "Administrator"}</span></>} /></Panel>}
            </form>
          )}
          {section==="Renewal Guidance"&&<Panel title="Published guidance and drafts" description="Only publish information after checking an official source and recording the verification date." action={<div className="flex flex-wrap items-center gap-2"><label className="relative block w-full sm:w-56"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#747B89]"/><input className={inputClass+" pl-9"} placeholder="Filter guides" aria-label="Filter guides" value={guideQuery} onChange={e=>setGuideQuery(e.target.value)}/></label><Button onClick={()=>setEditingGuide({slug:"",title:"",category:"",authority:"",stepsText:"",requiredText:"",linksText:"",fees:"",processing:"",notes:"",lastVerifiedAt:"",published:false})}><Plus size={16}/>New guide</Button></div>}><div className="space-y-3">{guides.map(g=><article key={g._id} className="rounded-xl border border-[#E3E8F0] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2"><h3 className="font-bold text-[#071A42]">{g.title}</h3><span className={cx("rounded-full px-2 py-1 text-[11px] font-semibold",g.published?"bg-blue-50 text-blue-700":"bg-slate-100 text-slate-600")}>{g.published?"Published":"Draft"}</span></div><p className="mt-1 text-xs text-[#747B89]">{g.category} · {g.authority||"Authority not set"} · Verified {date(g.lastVerifiedAt)}</p><p className="mt-2 text-sm text-[#596273]">{g.steps?.length||0} steps · {g.requiredDocuments?.length||0} required documents · {g.officialLinks?.length||0} official links</p></div><div className="flex gap-2"><Button tone="light" onClick={()=>{setGuideHistory(g.history||[]);setEditingGuide({...g,stepsText:(g.steps||[]).map(s=>s.text||s).join("\n"),requiredText:(g.requiredDocuments||[]).join("\n"),linksText:(g.officialLinks||[]).map(l=>`${l.label}|${l.url}`).join("\n"),lastVerifiedAt:g.lastVerifiedAt?new Date(g.lastVerifiedAt).toISOString().slice(0,10):""});}}>Edit</Button><Button tone="red" onClick={async()=>{if(!confirm(`Archive “${g.title}”?`))return;try{await apiFetch(`/api/admin/guides/${g._id}`,{method:"DELETE"});await load("Renewal Guidance");}catch(err){setError(err.message);}}}><Archive size={15}/>Archive</Button></div></div></article>)}{!guides.length&&<Empty text={guideQuery?"No guidance matches this search.":"No guides found."}/>}</div></Panel>}
          {section==="Notifications"&&<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><Panel title="Create announcement" description="Announcements appear in users’ in-app notification feed. Email and push delivery are not configured."><form onSubmit={createAnnouncement} className="space-y-4"><Field label="Title"><input name="title" required maxLength="140" className={inputClass}/></Field><Field label="Message"><textarea name="message" required maxLength="4000" rows="4" className={textareaClass}/></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Type"><select name="type" className={inputClass}><option value="general">General announcement</option><option value="maintenance">Maintenance notice</option><option value="platform_update">Platform update</option><option value="subscription">Subscription update</option></select></Field><Field label="Recipients"><select name="audience" className={inputClass}><option value="all">All users</option><option value="free">Free plan</option><option value="premium">Premium plan</option></select></Field></div><Button type="submit"><Bell size={16}/>Publish in app</Button></form></Panel><Panel title="Announcement history" description="Stored announcements and the number of intended recipients."><Rows rows={announcements} empty="No announcements have been published." render={a=><><b className="text-[#071A42]">{a.title}</b><span className="text-sm text-[#596273]">{a.message}</span><span className="text-xs text-[#747B89]">{a.type} · {a.audience} · {a.sentCount} recipients · {date(a.publishedAt)}</span></>}/></Panel></div>}
          {section==="WhatsApp"&&<WhatsAppConnectionPanel onNotice={flash} onError={setError} onAuthError={()=>{clearToken();router.replace("/login");}}/>}
          {section==="Support & Contact"&&<Panel title="Contact submissions" description="Support email replies are unavailable because no email integration is configured." action={<div className="flex gap-2"><input className={inputClass+" !w-44"} placeholder="Search sender or subject" value={ticketQuery} onChange={e=>setTicketQuery(e.target.value)}/><select className={inputClass+" !w-36"} value={ticketFilter} onChange={e=>setTicketFilter(e.target.value)}><option value="">All statuses</option><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></div>}><div className="space-y-3">{tickets.map(t=><article key={t._id} className="rounded-xl border border-[#E3E8F0] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold text-[#071A42]">{t.subject}</h3><p className="mt-1 text-xs text-[#747B89]">{t.name} · {t.email} · {date(t.createdAt)}</p></div><select className={inputClass+" !w-40"} value={t.status} onChange={e=>changeTicket(t,{status:e.target.value})}><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#344054]">{t.message}</p><div className="mt-4 border-t border-[#EDF0F5] pt-3"><p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#747B89]">Internal notes</p>{(t.internalNotes||[]).map(n=><p key={n._id} className="mb-2 text-sm text-[#596273]">{n.body}<span className="ml-2 text-xs text-[#98A1B1]">{n.adminName} · {date(n.createdAt)}</span></p>)}<form className="mt-2 flex gap-2" onSubmit={e=>{e.preventDefault();const input=e.currentTarget.elements.note;const value=input.value.trim();if(value){changeTicket(t,{note:value});input.value="";}}}><input name="note" className={inputClass} placeholder="Add an internal note…"/><Button type="submit" tone="light">Add note</Button></form></div></article>)}{!tickets.length&&<Empty text="No contact submissions match this filter."/>}</div></Panel>}
          {section==="Activity Logs"&&(
            <Panel
              title="Admin Activity Logs"
              description={`Recorded actions from authenticated administrators (${logTotal} total)`}
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="bg-[#F5F7FB] text-xs uppercase tracking-wide text-[#747B89]">
                    <tr>
                      <th className="px-3 py-3">Summary</th>
                      <th className="px-3 py-3">Administrator</th>
                      <th className="px-3 py-3">Action</th>
                      <th className="px-3 py-3">Target</th>
                      <th className="px-3 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF0F5]">
                    {activity.map((a) => (
                      <tr key={a._id}>
                        <td className="px-3 py-3 font-medium text-[#071A42]">
                          {a.summary}
                        </td>
                        <td className="px-3 py-3 text-[#596273]">
                          <span className="block">{a.adminName || "Admin"}</span>
                          <span className="text-xs text-[#747B89]">{a.adminEmail}</span>
                        </td>
                        <td className="px-3 py-3">
                          <span className="rounded-full bg-[#EEF3FF] px-2.5 py-0.5 text-xs font-semibold text-[#1557E8]">
                            {a.action}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-xs text-[#747B89]">
                          {a.targetType || "platform"}
                        </td>
                        <td className="px-3 py-3 text-xs text-[#747B89]">
                          {a.createdAt ? new Date(a.createdAt).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!activity.length && <Empty text="No administrative actions recorded yet." />}
              </div>
              {logTotalPages > 1 && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF0F5] pt-4">
                  <span className="text-xs text-[#747B89]">
                    Page {logPage} of {logTotalPages}
                  </span>
                  <Pagination
                    count={logTotalPages}
                    page={logPage}
                    onChange={(_, page) => setLogPage(page)}
                    color="primary"
                    size="small"
                    shape="rounded"
                  />
                </div>
              )}
            </Panel>
          )}
          {section==="Admin Activity & Settings"&&(
            <div className="grid gap-5 xl:grid-cols-2">
              <Panel title="Admin profile & preferences">
                <form className="space-y-4" onSubmit={async e=>{e.preventDefault();try{const d=await apiFetch("/api/admin/settings/profile",{method:"PATCH",body:JSON.stringify({name:e.currentTarget.elements.name.value,preferences:{email:e.currentTarget.elements.email.checked,inApp:e.currentTarget.elements.inApp.checked}})});setSettings(s=>({...s,...d}));flash("Profile settings saved.");}catch(err){setError(err.message);}}}>
                  <Field label="Name"><input name="name" className={inputClass} defaultValue={settings?.profile?.name||user?.name}/></Field>
                  <Field label="Email"><input className={inputClass} disabled value={settings?.profile?.email||user?.email||""}/></Field>
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="email" defaultChecked={settings?.preferences?.email!==false}/> Email admin notifications (preference only; delivery unavailable)</label>
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="inApp" defaultChecked={settings?.preferences?.inApp!==false}/> In-app admin notifications</label>
                  <Button type="submit"><Save size={16}/>Save profile</Button>
                </form>
              </Panel>
              <Panel
                title="Security & access"
                action={
                  <Button tone="light" onClick={() => setSection("Activity Logs")}>
                    View Activity Logs
                  </Button>
                }
              >
                <form className="space-y-4" onSubmit={async e=>{e.preventDefault();try{await apiFetch("/api/admin/settings/password",{method:"POST",body:JSON.stringify(passwordForm)});clearToken();router.replace("/login");}catch(err){setError(err.message);}}}>
                  <h3 className="font-bold text-[#071A42]">Change password</h3>
                  <Field label="Current password"><input className={inputClass} type="password" required value={passwordForm.currentPassword} onChange={e=>setPasswordForm(v=>({...v,currentPassword:e.target.value}))}/></Field>
                  <Field label="New password (8 characters minimum)"><input className={inputClass} type="password" minLength="8" required value={passwordForm.newPassword} onChange={e=>setPasswordForm(v=>({...v,newPassword:e.target.value}))}/></Field>
                  <Button type="submit" tone="light">Update password</Button>
                </form>
                <div className="mt-6 rounded-xl bg-[#F5F7FB] p-4">
                  <h3 className="font-semibold text-[#071A42]">Current permissions</h3>
                  <p className="mt-2 text-sm text-[#747B89]">{(settings?.permissions||[]).join(" · ")}</p>
                  <p className="mt-2 text-xs text-[#747B89]">This account currently has the administrator role. Fine-grained role assignment is not part of the existing account model.</p>
                </div>
              </Panel>
            </div>
          )}
        </div>
      </main>
    </div>
    {verifyingInvoice&&<div className="fixed inset-0 z-[60] grid place-items-center bg-[#071A42]/55 p-4" onMouseDown={e=>{if(e.target===e.currentTarget){setVerifyingInvoice(null);setPaymentReference("");}}}><form role="dialog" aria-modal="true" aria-labelledby="verify-payment-title" onSubmit={verifyPayment} className="w-full max-w-lg rounded-2xl border border-[#DDE7FF] bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-[#1557E8]">Invoice payment</p><h2 id="verify-payment-title" className="mt-1 text-xl font-bold text-[#071A42]">Verify payment</h2><p className="mt-1 text-sm text-[#52627D]">Enter the payment reference before marking this invoice as paid.</p></div><button type="button" aria-label="Close dialog" onClick={()=>{setVerifyingInvoice(null);setPaymentReference("");}} className="rounded-lg p-2 text-[#52627D] transition hover:bg-[#EEF3FF] hover:text-[#1557E8]"><X size={18}/></button></div><div className="mt-5"><Field label="Payment reference"><input autoFocus required value={paymentReference} onChange={e=>setPaymentReference(e.target.value)} placeholder="e.g. Razorpay payment ID" className={inputClass}/></Field><p className="mt-2 text-xs text-[#52627D]">Invoice {verifyingInvoice.invoiceNumber||"—"} · {money(verifyingInvoice.totalAmount??verifyingInvoice.amount,verifyingInvoice.currency||"INR")}</p></div><div className="mt-6 flex justify-end gap-2"><Button tone="cancel" onClick={()=>{setVerifyingInvoice(null);setPaymentReference("");}}>Cancel</Button><Button type="submit" disabled={paymentSaving||!paymentReference.trim()}><Shield size={16}/>{paymentSaving?"Verifying…":"Confirm payment"}</Button></div></form></div>}
    {invoiceOpen&&<InvoiceModal onClose={()=>setInvoiceOpen(false)} onCreated={async()=>{setInvoiceOpen(false);await load("Invoices & Payments");flash("Draft invoice created.");}} onError={setError}/>}
    {selectedUser&&<div className="fixed inset-0 z-50 grid place-items-center bg-[#071A42]/45 p-4" onClick={()=>setSelectedUser(null)}><div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl" onClick={e=>e.stopPropagation()}><div className="flex items-start justify-between border-b border-[#E7EAF0] p-5"><div><p className="text-xs font-bold uppercase tracking-widest text-[#1557E8]">Account overview</p><h2 className="mt-1 text-xl font-bold text-[#071A42]">{selectedUser.user.name}</h2><p className="text-sm text-[#747B89]">{selectedUser.user.email}</p></div><button onClick={()=>setSelectedUser(null)}><X size={20}/></button></div><div className="grid gap-3 p-5 sm:grid-cols-3">{[["Plan",selectedUser.user.planId],["Status",selectedUser.user.status],["Joined",date(selectedUser.user.createdAt)],["Folders",selectedUser.user.folderCount],["Saved papers",selectedUser.user.documentCount]].map(([l,v])=><div key={l} className="rounded-xl bg-[#F5F7FB] p-3"><span className="text-xs text-[#747B89]">{l}</span><b className="mt-1 block capitalize text-[#071A42]">{v}</b></div>)}</div><div className="px-5 pb-5"><h3 className="mb-3 font-bold text-[#071A42]">Invoice history</h3><Rows rows={selectedUser.invoices||[]} empty="No invoices for this account." render={i=><><b className="text-[#071A42]">{i.invoiceNumber||"Invoice request"}</b><span>{i.status||i.paymentStatus} · {money(i.totalAmount??i.amount,i.currency||"INR")}</span><span className="text-xs text-[#747B89]">{date(i.createdAt)}</span></>}/><p className="mt-4 text-xs text-[#747B89]">Privacy: this view contains account metadata only. Personal files, OCR details and assistant conversations are excluded.</p></div></div></div>}
    {editingGuide&&<div className="fixed inset-0 z-50 grid place-items-center bg-[#071A42]/50 p-3 sm:p-6"><div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"><form onSubmit={saveGuide}><div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E7EAF0] bg-white px-5 py-4"><div><h2 className="text-xl font-bold text-[#071A42]">{editingGuide._id?"Edit renewal guide":"Create renewal guide"}</h2><p className="text-xs text-[#747B89]">A source and verification date are required to publish.</p></div><button type="button" onClick={()=>setEditingGuide(null)}><X size={20}/></button></div><div className="grid gap-4 p-5 sm:grid-cols-2">{[["Guide slug","slug"],["Title","title"],["Document category","category"],["Official authority","authority"],["Applicable fees (verified only)","fees"],["Expected processing (verified only)","processing"]].map(([l,k])=><Field key={k} label={l}><input required={k!=="fees"&&k!=="processing"} className={inputClass} value={editingGuide[k]||""} onChange={e=>setEditingGuide(g=>({...g,[k]:e.target.value}))}/></Field>)}<Field label="Official sources (one per line: label|URL)"><textarea className={textareaClass} rows="3" value={editingGuide.linksText||""} onChange={e=>setEditingGuide(g=>({...g,linksText:e.target.value}))}/></Field><Field label="Last verified"><input type="date" className={inputClass} value={editingGuide.lastVerifiedAt||""} onChange={e=>setEditingGuide(g=>({...g,lastVerifiedAt:e.target.value}))}/></Field><div className="sm:col-span-2"><Field label="Steps (one per line; reorder by moving lines)"><textarea required className={textareaClass} rows="5" value={editingGuide.stepsText||""} onChange={e=>setEditingGuide(g=>({...g,stepsText:e.target.value}))}/></Field></div><div className="sm:col-span-2"><Field label="Required documents (one per line)"><textarea className={textareaClass} rows="3" value={editingGuide.requiredText||""} onChange={e=>setEditingGuide(g=>({...g,requiredText:e.target.value}))}/></Field></div><div className="sm:col-span-2"><Field label="Important notes"><textarea className={textareaClass} rows="3" value={editingGuide.notes||""} onChange={e=>setEditingGuide(g=>({...g,notes:e.target.value}))}/></Field></div><label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2"><input type="checkbox" checked={Boolean(editingGuide.published)} onChange={e=>setEditingGuide(g=>({...g,published:e.target.checked}))}/>Publish this guide for users</label><div className="rounded-xl border border-[#DDE7FF] bg-[#F5F8FF] p-4 text-sm sm:col-span-2"><b className="text-[#071A42]">Preview</b><p className="mt-1 font-semibold">{editingGuide.title||"Guide title"}</p><p className="text-xs text-[#747B89]">{editingGuide.authority||"Authority"} · Last verified {date(editingGuide.lastVerifiedAt)}</p><ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{(editingGuide.stepsText||"").split("\n").filter(Boolean).map((s,i)=><li key={i}>{s}</li>)}</ol></div></div><div className="flex justify-between gap-2 border-t border-[#E7EAF0] p-4"><Button tone="cancel" onClick={()=>setEditingGuide(null)}>Cancel</Button><Button type="submit"><Save size={16}/>Save guide</Button></div></form>{guideHistory.length>0&&<div className="border-t border-[#E7EAF0] p-5"><b className="text-sm text-[#071A42]">Earlier versions</b><div className="mt-2 space-y-2">{guideHistory.slice().reverse().map((h,i)=><div key={i} className="rounded-lg bg-[#F5F7FB] p-3 text-xs"><b>{h.title}</b> · {date(h.savedAt)} · {h.published?"Published":"Draft"}</div>)}</div></div>}</div></div>}
  </div>;
}

function Rows({rows,empty,render}){if(!rows?.length)return <Empty text={empty}/>;return <div className="space-y-3">{rows.map((row,i)=><div key={row._id||row.id||i} className="flex min-w-0 flex-col gap-1 border-b border-[#EDF0F5] pb-3 last:border-0 last:pb-0">{render(row)}</div>)}</div>}
function TrendPanel({title,subtitle,rows,mode,color}){const max=Math.max(1,...rows.map((row)=>row.count||0));return <Panel title={title} description={subtitle}><div className="flex h-44 items-end gap-1.5 border-b border-l border-[#E7EAF0] px-2">{rows.map(row=><div key={row._id} title={`${row._id}: ${row.count}`} className={cx("flex-1 rounded-t transition-opacity hover:opacity-70",color)} style={{height:`${Math.max(4,(row.count/max)*100)}%`}}/>)}{!rows.length&&<div className="grid w-full place-items-center text-sm text-[#747B89]">No activity recorded in this period.</div>}</div>{rows.length>0&&<div className="mt-2 flex justify-between text-[10px] text-[#98A1B1]"><span>{rows[0]._id}</span><span>{mode==="daily"?"Daily": "Monthly"}</span><span>{rows[rows.length-1]._id}</span></div>}</Panel>}
function InvoiceModal({onClose,onCreated,onError}){const[users,setUsers]=useState([]),[saving,setSaving]=useState(false);useEffect(()=>{apiFetch("/api/admin/users?limit=100").then(x=>setUsers(x.users||[])).catch(e=>onError(e.message));},[onError]);async function submit(e){e.preventDefault();setSaving(true);const f=new FormData(e.currentTarget);try{await apiFetch("/api/admin/invoices",{method:"POST",body:JSON.stringify({userId:f.get("userId"),invoiceNumber:f.get("invoiceNumber"),description:f.get("description"),service:f.get("service"),planId:f.get("planId"),amount:Number(f.get("amount")),taxAmount:Number(f.get("taxAmount")||0),invoiceDate:f.get("invoiceDate"),dueDate:f.get("dueDate"),currency:f.get("currency")})});await onCreated();}catch(err){onError(err.message);}finally{setSaving(false);}}return <div className="fixed inset-0 z-50 grid place-items-center bg-[#071A42]/50 p-4"><div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"><form onSubmit={submit}><div className="flex items-center justify-between border-b border-[#E7EAF0] p-5"><div><h2 className="text-xl font-bold text-[#071A42]">Create invoice</h2><p className="text-sm text-[#747B89]">Creates a saved draft and downloadable PDF.</p></div><button type="button" onClick={onClose}><X size={20}/></button></div><div className="grid gap-4 p-5 sm:grid-cols-2"><Field label="User"><select name="userId" required className={inputClass}><option value="">Select user</option>{users.map(u=><option key={u.id} value={u.id}>{u.name} · {u.email}</option>)}</select></Field><Field label="Invoice number"><input name="invoiceNumber" className={inputClass} placeholder="Auto-generate if blank"/></Field><Field label="Description"><input name="description" required className={inputClass}/></Field><Field label="Plan or service"><select name="planId" className={inputClass}><option value="premium">Premium Plan</option><option value="free">Free Plan</option></select></Field><Field label="Service label"><input name="service" className={inputClass} placeholder="Subscription / service"/></Field><Field label="Currency"><select name="currency" className={inputClass}><option>INR</option><option>USD</option><option>EUR</option></select></Field><Field label="Amount"><input name="amount" type="number" min="0" step="0.01" required className={inputClass}/></Field><Field label="Tax"><input name="taxAmount" type="number" min="0" step="0.01" defaultValue="0" className={inputClass}/></Field><Field label="Invoice date"><input name="invoiceDate" type="date" className={inputClass}/></Field><Field label="Due date"><input name="dueDate" type="date" className={inputClass}/></Field></div><div className="flex items-center justify-between gap-3 border-t border-[#E7EAF0] p-4"><p className="text-xs text-[#747B89]">No email is sent from this system.</p><div className="flex gap-2"><Button tone="cancel" onClick={onClose}>Cancel</Button><Button type="submit" disabled={saving}><FileText size={16}/>{saving?"Saving…":"Save draft"}</Button></div></div></form></div></div>}
