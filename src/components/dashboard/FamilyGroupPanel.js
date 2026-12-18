"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Alert from "@mui/material/Alert";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import { Users, Plus, UserPlus, Clock3, FolderOpen, ShieldCheck, Trash2, LockKeyhole, Pencil, Check, X } from "lucide-react";

const cardSx = { border: "1px solid #DCE6F6", borderRadius: 3, p: { xs: 2, sm: 2.5 }, backgroundColor: "#FFFFFF", boxShadow: "0 2px 10px rgba(7, 26, 66, 0.035)" };

function scrollToDashboardElement(targetId) {
  const target = document.getElementById(targetId);
  if (!target) return;

  const workspace = target.closest("[data-dashboard-scroll-container]");
  const toolbar = workspace?.querySelector("[data-dashboard-toolbar]");
  const offset = (toolbar?.getBoundingClientRect().height || 0) + 20;

  if (workspace && workspace.scrollHeight > workspace.clientHeight) {
    const top = workspace.scrollTop + target.getBoundingClientRect().top - workspace.getBoundingClientRect().top - offset;
    workspace.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    return;
  }

  const top = window.scrollY + target.getBoundingClientRect().top - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}

export default function FamilyGroupPanel({ documents = [], folders = [], currentPlan, currentUser, onUpgrade, onRefreshDocuments }) {
  const { t } = useLanguage();
  const [data, setData] = useState({ groups: [], premiumActive: false, memberLimit: 5 });
  const [selectedId, setSelectedId] = useState("");
  const [shared, setShared] = useState({ documents: [] });
  const [groupFolders, setGroupFolders] = useState([]);
  const [expiries, setExpiries] = useState([]);
  const [name, setName] = useState("");
  const [editingGroup, setEditingGroup] = useState(false);
  const [editGroupName, setEditGroupName] = useState("");
  const [deleteGroupOpen, setDeleteGroupOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [newFolder, setNewFolder] = useState("");
  const [selectedDocumentMembers, setSelectedDocumentMembers] = useState([]);
  const [selectedFolderMembers, setSelectedFolderMembers] = useState([]);
  const [shareDocumentId, setShareDocumentId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const currentEmail = String(currentUser?.email || "").trim().toLowerCase();

  const load = useCallback(async () => {
    try {
      const response = await apiFetch("/api/family");
      const groups = (response.groups || []).map((group) => {
        const ownerEmail = String(group.owner?.email || group.members?.find((member) => member.role === "owner")?.email || "").trim().toLowerCase();
        const isOwner = Boolean(group.isOwner || (currentEmail && ownerEmail === currentEmail));
        return isOwner ? { ...group, isOwner: true, canManage: Boolean(group.canManage || response.premiumActive), readOnly: Boolean(group.readOnly && !response.premiumActive) } : group;
      });
      const normalizedResponse = { ...response, groups };
      setData(normalizedResponse);
      const firstOwned = groups.find((group) => group.isOwner);
      const chosen = groups.find((group) => group.id === selectedId) || firstOwned || groups.find((group) => !group.invitation);
      setSelectedId(chosen?.id || "");
      if (chosen && !chosen.invitation) {
        const [sharedResponse, expiryResponse, folderResponse] = await Promise.all([
          apiFetch(`/api/family/groups/${chosen.id}/documents`),
          apiFetch(`/api/family/groups/${chosen.id}/expiries`),
          apiFetch(`/api/family/groups/${chosen.id}/folders`),
        ]);
        setShared(sharedResponse);
        setExpiries(expiryResponse.documents || []);
        setGroupFolders(folderResponse.folders || []);
      } else { setShared({ documents: [] }); setExpiries([]); setGroupFolders([]); }
    } catch (err) { setError(t(err?.message || "Family Group could not be loaded.")); }
  }, [currentEmail, selectedId, t]);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") load();
    };
    const initialLoad = window.setTimeout(refresh, 0);
    const refreshInterval = window.setInterval(refresh, 10000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(initialLoad);
      window.clearInterval(refreshInterval);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  const run = async (action, success) => {
    setBusy(true); setError(""); setNotice("");
    try { const result = await action(); setNotice(typeof success === "function" ? success(result) : t(success)); await load(); }
    catch (err) { setError(t(err?.message || "That action could not be completed.")); }
    finally { setBusy(false); }
  };
  const chosen = data.groups.find((group) => group.id === selectedId);
  const members = chosen?.members?.filter((member) => member.role !== "owner") || [];
  const shareMembers = members.filter((member) =>
    String(member.id) !== String(currentUser?.id || "") &&
    (!currentEmail || String(member.email || "").trim().toLowerCase() !== currentEmail)
  );
  const ownerMember = chosen?.members?.find((member) => member.role === "owner");
  const documentTargets = chosen?.isOwner ? shareMembers : [...(ownerMember ? [ownerMember] : []), ...shareMembers];
  const folderTargets = chosen?.isOwner ? members : shareMembers;
  const protectedFolderIds = useMemo(() => new Set(folders.filter((folder) => folder.isProtected).map((folder) => String(folder.id))), [folders]);
  const shareableDocuments = useMemo(() => documents.filter((document) =>
    document.status === "active" && !protectedFolderIds.has(String(document.folderId))
  ), [documents, protectedFolderIds]);
  const manageable = Boolean(chosen?.isOwner && chosen?.canManage);
  const invited = data.groups.filter((group) => group.invitation);

  return <div className="space-y-5">
    <header className="flex flex-wrap items-start gap-3">
      <div><div className="flex items-center gap-2"><Users className="h-6 w-6 text-[#1557E8]" /><h1 className="text-2xl font-bold text-[#071A42]">{t("Family Group")}</h1><span className="rounded-full bg-[#EEF3FF] px-2.5 py-1 text-xs font-bold text-[#1557E8]">{t("PREMIUM")}</span></div><p className="mt-1 text-sm text-[#64748B]">{t("Share selected folders or papers with people you trust. Your personal papers stay private.")}</p></div>
    </header>
    {error && <Alert severity="error" onClose={() => setError("")}>{error}</Alert>}
    {notice && <Alert severity="success" onClose={() => setNotice("")}>{notice}</Alert>}
    {!data.premiumActive && data.groups.length === 0 && <Paper sx={{ ...cardSx, minHeight: { xs: "52vh", md: "62vh" }, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 2.5 }}>
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF3FF]"><Users className="h-8 w-8 text-[#1557E8]" /></div>
      <div><h2 className="text-xl font-bold text-[#071A42]">{t("Share documents with your family")}</h2><p className="mt-2 max-w-lg text-sm text-[#64748B]">{t("Upgrade to Premium to create a family group, invite members, and choose which folders or papers they can access.")}</p></div>
      <Button onClick={onUpgrade} variant="contained" size="large" sx={{ textTransform: "none", fontWeight: 700, px: 3 }}>{t("Upgrade to Premium")}</Button>
    </Paper>}
    {invited.map((group) => <Paper key={group.id} sx={cardSx}><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-bold text-[#071A42]">{t("Invitation to")} {group.invitation.groupName}</p><p className="text-sm text-[#64748B]">{t("From")} {group.invitation.owner?.name || group.invitation.owner?.email || t("a MngWell member")}</p></div><div className="flex gap-2"><Button disabled={busy} variant="outlined" onClick={() => run(() => apiFetch(`/api/family/invitations/${group.id}/respond`, { method: "POST", body: JSON.stringify({ accepted: false }) }), "Invitation declined.")}>{t("Decline")}</Button><Button disabled={busy} variant="contained" onClick={() => run(() => apiFetch(`/api/family/invitations/${group.id}/respond`, { method: "POST", body: JSON.stringify({ accepted: true }) }), "You joined the family group.")}>{t("Accept invitation")}</Button></div></div></Paper>)}
    {!data.groups.some((group) => !group.invitation) && data.premiumActive && <Paper sx={{ ...cardSx, borderColor: "#C9DAFF", background: "linear-gradient(135deg, #FFFFFF 0%, #F7FAFF 100%)" }}>
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EEF3FF] text-[#1557E8]"><Users size={21} /></div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-[#071A42]">{t("Create your family group")}</h2>
          <p className="mt-1 text-sm leading-6 text-[#536A91]">{t("Invite up to")} {data.memberLimit - 1} {t("verified MngWell accounts. Members can only access what you choose to share.")}</p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <TextField size="small" label={t("Family group name")} placeholder={t("e.g. The Choudhary family")} value={name} onChange={(e) => setName(e.target.value)} fullWidth />
            <Button disabled={busy || !name.trim()} variant="contained" startIcon={<Plus size={17} />} sx={{ width: { xs: "100%", sm: "auto" }, minWidth: { sm: 160 }, flexShrink: 0, whiteSpace: "nowrap", py: 1.25, textTransform: "none", fontWeight: 700, boxShadow: "none", "&:hover": { boxShadow: "0 5px 14px rgba(21, 87, 232, 0.2)" }, "&.Mui-disabled": { color: "#6682BE", backgroundColor: "#DCE8FF" } }} onClick={() => run(() => apiFetch("/api/family/groups", { method: "POST", body: JSON.stringify({ name }) }), "Family group created.")}>{t("Create group")}</Button>
          </div>
        </div>
      </div>
    </Paper>}
    {data.groups.filter((group) => !group.invitation).length > 1 && <TextField select size="small" label={t("Family group")} value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>{data.groups.filter((group) => !group.invitation).map((group) => <MenuItem key={group.id} value={group.id}>{group.name}</MenuItem>)}</TextField>}
    {chosen && !chosen.invitation && <>
      {!chosen.canManage && chosen.isOwner && <Alert severity="warning">{t("Your Premium plan is inactive. Group data is preserved and management is read-only until renewal. Members retain access only to content already shared with them.")}</Alert>}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,.8fr)]">
        <Paper sx={cardSx}>
          <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><span className="mb-1 inline-flex items-center rounded-full border border-[#C9DAFF] bg-[#F4F7FF] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#1557E8]">{t("Group name")}</span><h2 className="break-words text-lg font-bold text-[#071A42]">{chosen.name}</h2><p className="mt-1 text-sm text-[#64748B]">{chosen.members?.length || 0} {t("of")} {chosen.memberLimit} {t("people")}</p></div><div className="flex flex-wrap items-center justify-end gap-1.5">{manageable && <><Button size="small" variant="outlined" startIcon={<UserPlus size={14} />} onClick={() => scrollToDashboardElement("family-invite-email")} sx={{ minWidth: 0, height: 34, px: 1.25, borderRadius: "10px", fontSize: "0.75rem", fontWeight: 700, lineHeight: 1, textTransform: "none", whiteSpace: "nowrap" }}>{t("Invite")}</Button><Button size="small" variant="outlined" startIcon={<Pencil size={14} />} onClick={() => { setEditGroupName(chosen.name); setEditingGroup((value) => !value); }} sx={{ minWidth: 0, height: 34, px: 1.25, borderRadius: "10px", borderColor: "#BFD1FF", backgroundColor: "#F5F8FF", color: "#1557E8", fontSize: "0.75rem", fontWeight: 700, lineHeight: 1, textTransform: "none", whiteSpace: "nowrap", transition: "background-color 150ms ease, border-color 150ms ease, transform 150ms ease", "&:hover": { borderColor: "#1557E8", backgroundColor: "#EAF0FF", transform: "translateY(-1px)" }, "& .MuiButton-startIcon": { mr: 0.5 } }}>{editingGroup ? t("Cancel edit") : t("Edit group")}</Button><Button size="small" color="error" variant="outlined" startIcon={<Trash2 size={14} />} disabled={busy} onClick={() => setDeleteGroupOpen(true)} sx={{ minWidth: 0, height: 34, px: 1.25, borderRadius: "10px", borderColor: "#F1B6B2", backgroundColor: "#FFF8F7", color: "#C62828", fontSize: "0.75rem", fontWeight: 700, lineHeight: 1, textTransform: "none", whiteSpace: "nowrap", transition: "background-color 150ms ease, border-color 150ms ease, transform 150ms ease", "&:hover": { borderColor: "#D32F2F", backgroundColor: "#FDECEB", transform: "translateY(-1px)" }, "& .MuiButton-startIcon": { mr: 0.5 } }}>Delete group</Button></>}<Users className="ml-1 hidden h-5 w-5 shrink-0 text-[#1557E8] sm:block" /></div></div>
          {editingGroup && manageable && <form className="mt-4 flex flex-col gap-2 border-t border-[#DCE6F6] pt-4 sm:flex-row" onSubmit={(event) => { event.preventDefault(); run(async () => { await apiFetch(`/api/family/groups/${chosen.id}`, { method: "PATCH", body: JSON.stringify({ name: editGroupName }) }); setEditingGroup(false); }, "Family group name updated."); }}><TextField size="small" label={t("Family group name")} value={editGroupName} onChange={(event) => setEditGroupName(event.target.value)} fullWidth slotProps={{ htmlInput: { maxLength: 80 } }} /><Button type="submit" variant="contained" disabled={busy || !editGroupName.trim() || editGroupName.trim() === chosen.name} startIcon={<Check size={16} />} sx={{ whiteSpace: "nowrap", textTransform: "none" }}>{t("Save name")}</Button><Button type="button" variant="text" disabled={busy} onClick={() => setEditingGroup(false)} startIcon={<X size={16} />} sx={{ whiteSpace: "nowrap", textTransform: "none" }}>{t("Cancel")}</Button></form>}
          <div className="mt-4 space-y-2">{chosen.members?.map((member) => <div key={member.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F9FC] px-3 py-2.5"><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#071A42]">{member.email}</p><p className="text-xs text-[#64748B]">{member.role === "owner" ? t("Group owner") : t("Accepted member")}</p></div>{manageable && member.role !== "owner" && <Button size="small" color="error" disabled={busy} onClick={() => run(() => apiFetch(`/api/family/groups/${chosen.id}/members/${member.id}`, { method: "DELETE" }), "Member access removed.")}>{t("Remove")}</Button>}</div>)}</div>
          {manageable && <div className="mt-4 flex flex-col gap-2 sm:flex-row"><TextField id="family-invite-email" size="small" type="email" label={t("Invite verified account by email")} value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} fullWidth /><Button disabled={busy || !inviteEmail.trim()} variant="outlined" startIcon={<UserPlus size={17} />} onClick={() => run(async () => { const result = await apiFetch(`/api/family/groups/${chosen.id}/invitations`, { method: "POST", body: JSON.stringify({ email: inviteEmail }) }); setInviteEmail(""); return result; }, (result) => result.emailSent ? "Invitation created and emailed. The recipient can also accept it from Notifications." : "Invitation created. The recipient can accept it from Notifications; email delivery is unavailable, so check the backend Resend configuration.")}>{t("Invite")}</Button></div>}
          {manageable && chosen.pendingInvitations?.length > 0 && <div className="mt-4 border-t border-[#E2E8F0] pt-3"><p className="mb-2 text-sm font-semibold text-[#071A42]">{t("Pending invitations")}</p>{chosen.pendingInvitations.map((invite) => <div key={invite.id} className="flex flex-wrap items-center justify-between gap-2 py-1 text-sm text-[#536078]"><span>{invite.email}</span><div className="flex items-center gap-1"><Button size="small" onClick={() => run(() => apiFetch(`/api/family/groups/${chosen.id}/invitations`, { method: "POST", body: JSON.stringify({ email: invite.email }) }), (result) => result.emailSent ? "Invitation email resent. The invite is also available in Notifications." : "Invitation remains available in Notifications, but email delivery is unavailable. Check the backend Resend configuration.")}>{t("Resend")}</Button><Button size="small" color="error" onClick={() => run(() => apiFetch(`/api/family/groups/${chosen.id}/members/${invite.id}`, { method: "DELETE" }), "Invitation cancelled.")}>{t("Cancel")}</Button></div></div>)}</div>}
        </Paper>
        <Paper sx={cardSx}>
          <h2 className="text-lg font-bold text-[#071A42]">{chosen.isOwner ? t("Share existing paper") : t("Share a paper with family members")}</h2>
          <p className="mt-1 text-sm text-[#64748B]">{t("Choose who can view your paper. It stays in your account and is view-only for selected members.")}</p>
          {manageable || !chosen.isOwner ? documentTargets.length ? shareableDocuments.length ? <><TextField select size="small" fullWidth label={t("Choose your paper")} value={shareDocumentId} onChange={(e) => setShareDocumentId(e.target.value)} sx={{ mt: 2 }}><MenuItem value="">{t("Select a paper")}</MenuItem>{shareableDocuments.map((doc) => <MenuItem key={doc.id} value={doc.id}>{doc.title}</MenuItem>)}</TextField><MemberChoices members={documentTargets} value={selectedDocumentMembers} onChange={setSelectedDocumentMembers} /><Button disabled={busy || !shareDocumentId || !shareableDocuments.some((document) => document.id === shareDocumentId) || !selectedDocumentMembers.length} fullWidth variant="contained" sx={{ mt: 2 }} onClick={() => run(async () => { try { await apiFetch(`/api/family/groups/${chosen.id}/documents/${shareDocumentId}/share`, { method: "POST", body: JSON.stringify({ memberIds: selectedDocumentMembers }) }); } catch (err) { if (err.status === 404) { await onRefreshDocuments?.(); setShareDocumentId(""); throw new Error("Your paper list was refreshed because that paper is no longer available in this account. Please select it again."); } throw err; } setShareDocumentId(""); setSelectedDocumentMembers([]); }, "Paper shared with selected family members.")}>{t("Share paper")}</Button></> : <p className="mt-4 rounded-xl bg-[#F7F9FC] p-3 text-sm text-[#64748B]">No shareable papers are available. {t("Papers in protected folders must be moved to an unprotected folder first.")}</p> : <p className="mt-4 rounded-xl bg-[#F7F9FC] p-3 text-sm text-[#64748B]">{t("Invite and accept another account before sharing papers.")}</p> : <p className="mt-4 rounded-xl bg-[#F7F9FC] p-3 text-sm text-[#64748B]">{t("Your Premium plan must be active to change sharing.")}</p>}
        </Paper>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Paper sx={cardSx}>
          <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><FolderOpen className="h-5 w-5 text-[#1557E8]" /><h2 className="text-lg font-bold text-[#071A42]">{t("Shared folders")}</h2></div>{manageable && <Button size="small" variant="outlined" startIcon={<Plus size={15} />} onClick={() => scrollToDashboardElement("create-family-folder")} sx={{ whiteSpace: "nowrap", textTransform: "none", fontWeight: 700 }}>{t("Create folder")}</Button>}</div>
          {groupFolders.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{groupFolders.map((folder) => <article key={folder.id} className="flex min-w-0 items-center gap-3 rounded-[22px] border border-[#DCE6F6] bg-white p-3 sm:p-4">
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl bg-[#F5F8FF] p-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#EAF0FF] text-[#1557E8] sm:h-14 sm:w-14"><FolderOpen className="h-7 w-7" /></span>
              <div className="min-w-0"><h3 className="truncate font-bold text-[#071A42]">{folder.name}</h3><p className="mt-1 text-xs text-[#64748B]">{folder.protected ? t("Password protected · members cannot open") : t("Shared family folder")}</p></div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {folder.protected && <span className="grid h-9 w-9 place-items-center text-[#64748B]" title="Password protected"><LockKeyhole size={18} /></span>}
              {manageable && <Button aria-label={`Delete ${folder.name}`} title={t("Delete folder")} size="small" color="error" disabled={busy} onClick={() => { if (window.confirm(`Delete “${folder.name}” and all documents stored in it? This cannot be undone.`)) run(() => apiFetch(`/api/family/groups/${chosen.id}/folders/${folder.id}`, { method: "DELETE" }), "Family folder and its documents deleted."); }} sx={{ minWidth: 38, width: 38, height: 38, p: 0, borderRadius: 2 }}><Trash2 size={18} /></Button>}
            </div>
          </article>)}</div> : <div className="mt-4 flex min-h-28 items-center gap-3 rounded-2xl border border-dashed border-[#C9DAFF] bg-[#F7FAFF] p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#EAF0FF] text-[#1557E8]"><FolderOpen size={21} /></span><p className="text-sm leading-6 text-[#536A91]">{t("Your shared family folders will appear here after you create one.")}</p></div>}
        </Paper>
        <Paper sx={cardSx}><div className="flex items-center gap-2"><FolderOpen className="h-5 w-5 text-[#1557E8]" /><h2 className="text-lg font-bold text-[#071A42]">{t("Shared papers")}</h2></div>{shared.documents?.length ? <div className="mt-3 divide-y divide-[#E2E8F0]">{shared.documents.map((doc) => <div key={doc._id || doc.id} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="truncate font-semibold text-[#071A42]">{doc.title}</p><p className="text-xs text-[#64748B]">{doc.folder?.name ? t(doc.folder.name) : t("Shared paper")} · {t("Shared by")} {doc.sharedBy || t("you")}</p></div><div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-[#1557E8]" />{doc.canRevokeShare && <Button size="small" color="error" onClick={() => run(() => apiFetch(`/api/family/groups/${chosen.id}/documents/${doc.id || doc._id}/share`, { method: "DELETE" }), "Paper access revoked.")}>{t("Revoke")}</Button>}</div></div>)}</div> : <div className="mt-4 flex min-h-28 items-center gap-3 rounded-2xl border border-dashed border-[#C9DAFF] bg-[#F7FAFF] p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#EAF0FF] text-[#1557E8]"><ShieldCheck size={21} /></span><p className="text-sm leading-6 text-[#536A91]">{t("Papers shared with you or shared by you with the group owner will appear here.")}</p></div>}</Paper>
        <Paper sx={{ ...cardSx, gridColumn: { lg: "1 / -1" } }}><div className="flex items-center gap-2"><Clock3 className="h-5 w-5 text-[#1557E8]" /><h2 className="text-lg font-bold text-[#071A42]">{t("Family expiry overview")}</h2></div>{expiries.length ? <div className="mt-3 grid gap-x-8 divide-y divide-[#E2E8F0] md:grid-cols-2 md:divide-y-0">{expiries.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] py-3"><div className="min-w-0"><p className="truncate font-semibold text-[#071A42]">{item.name}</p><p className="text-xs text-[#64748B]">{item.ownerName} · {item.expiryDate}</p></div><span className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${item.status === "Expired" ? "bg-red-50 text-red-700" : item.status === "Expiring Soon" ? "bg-amber-50 text-amber-800" : "bg-[#EEF3FF] text-[#1557E8]"}`}>{item.status}</span></div>)}</div> : <div className="mt-4 flex min-h-24 items-center gap-3 rounded-2xl border border-dashed border-[#C9DAFF] bg-[#F7FAFF] p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#EAF0FF] text-[#1557E8]"><Clock3 size={21} /></span><p className="text-sm leading-6 text-[#536A91]">{t("Expiry dates from shared papers will appear here so you can plan renewals together.")}</p></div>}</Paper>
      </div>
      {manageable && <Paper id="create-family-folder" sx={{ ...cardSx, borderColor: "#C9DAFF", background: "linear-gradient(135deg, #FFFFFF 0%, #F7FAFF 100%)", scrollMarginTop: 24 }}>
        <div className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#EAF0FF] text-[#1557E8]"><FolderOpen size={21} /></span><div><h2 className="text-lg font-bold text-[#071A42]">{t("Create a shared family folder")}</h2><p className="mt-1 text-sm leading-6 text-[#536A91]">{t("Choose a name and select exactly which accepted members can open it.")}</p></div></div>
        {folderTargets.length === 0 ? <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#DCE6F6] bg-white p-4 sm:flex-row sm:items-center"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EEF3FF] text-[#1557E8]"><UserPlus size={19} /></span><div><p className="font-semibold text-[#071A42]">{t("Invite a member first")}</p><p className="mt-1 text-sm text-[#64748B]">{t("Once another account accepts, you can choose who may access the folder.")}</p></div></div><Button variant="outlined" startIcon={<UserPlus size={16} />} onClick={() => scrollToDashboardElement("family-invite-email")} sx={{ flexShrink: 0, whiteSpace: "nowrap", textTransform: "none", fontWeight: 700 }}>{t("Go to invite")}</Button></div> : <div className="mx-auto mt-5 grid w-full min-w-0 gap-4 lg:max-w-[1040px] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_auto] lg:items-end"><TextField size="small" label={t("Folder name")} placeholder={t("e.g. Shared home records")} value={newFolder} onChange={(e) => setNewFolder(e.target.value)} fullWidth /><div className="min-w-0"><MemberChoices members={folderTargets} value={selectedFolderMembers} onChange={setSelectedFolderMembers} /></div><Button disabled={busy || !newFolder.trim() || !selectedFolderMembers.length} variant="contained" startIcon={<Plus size={17} />} onClick={() => run(async () => { await apiFetch(`/api/family/groups/${chosen.id}/folders`, { method: "POST", body: JSON.stringify({ name: newFolder, memberIds: selectedFolderMembers }) }); setNewFolder(""); setSelectedFolderMembers([]); }, "Family folder created for selected members.")} sx={{ minHeight: 42, minWidth: { xs: "100%", lg: 210 }, textTransform: "none", fontWeight: 700, boxShadow: "none", "&.Mui-disabled": { color: "#6682BE", backgroundColor: "#DCE8FF" } }}>{t("Create shared folder")}</Button></div>}
      </Paper>}
      {manageable && groupFolders.length > 0 && <Paper sx={cardSx}><h2 className="text-lg font-bold text-[#071A42]">{t("Folder access")}</h2><p className="mt-1 text-sm text-[#64748B]">{t("Change who can open each family folder. Protected folders remain inaccessible to members.")}</p><div className="mt-3 space-y-3">{groupFolders.map((folder) => <FolderAccessEditor key={`${folder.id}-${(folder.memberIds || []).join(",")}`} folder={folder} members={shareMembers} busy={busy} onSave={(memberIds) => run(() => apiFetch(`/api/family/groups/${chosen.id}/folders/${folder.id}/access`, { method: "PATCH", body: JSON.stringify({ memberIds }) }), "Folder access updated.")} />)}</div></Paper>}
    </>}
    {chosen?.isOwner && chosen.readOnly && <div className="flex items-start gap-3 rounded-xl border border-[#D6E0F5] bg-[#F4F7FF] p-4 text-sm text-[#536078]"><Trash2 className="h-4 w-4 shrink-0 text-[#1557E8]" />{t("Protected family folders cannot be opened by members. Remove folder protection to share content; existing group files remain stored.")}</div>}
    <Dialog open={deleteGroupOpen} onClose={() => !busy && setDeleteGroupOpen(false)} aria-labelledby="delete-family-group-title" slotProps={{ paper: { sx: { width: "100%", maxWidth: 480, borderRadius: 4, border: "1px solid #DCE6F6", p: 1 } } }}>
      <DialogTitle id="delete-family-group-title" sx={{ color: "#071A42", fontWeight: 800 }}>{t("Delete")} “{chosen?.name || t("family group")}”?</DialogTitle>
      <DialogContent><DialogContentText sx={{ color: "#536A91", lineHeight: 1.65 }}>{t("This deletes the family group, shared family folders, and documents stored inside those folders, and removes member access. Personal papers shared with the group stay in your account.")}</DialogContentText></DialogContent>
      <DialogActions sx={{ px: 2.5, pb: 2, gap: 1 }}><Button disabled={busy} onClick={() => setDeleteGroupOpen(false)} sx={{ textTransform: "none", fontWeight: 700 }}>{t("Cancel")}</Button><Button color="error" variant="contained" disabled={busy || !chosen} startIcon={<Trash2 size={16} />} onClick={() => { const groupId = chosen.id; setDeleteGroupOpen(false); run(() => apiFetch(`/api/family/groups/${groupId}`, { method: "DELETE" }), "Family group deleted."); }} sx={{ textTransform: "none", fontWeight: 700, boxShadow: "none" }}>{busy ? t("Deleting…") : t("Delete group")}</Button></DialogActions>
    </Dialog>
  </div>;
}

function MemberChoices({ members, value, onChange }) {
  const { t } = useLanguage();
  if (!members.length) return <p className="mt-3 text-xs text-[#64748B]">{t("Invite and accept a member before sharing.")}</p>;
  return <div className="mt-3"><p className="mb-1 text-xs font-semibold text-[#536078]">{t("Choose who can access this")}</p><div className="flex flex-wrap gap-2">{members.map((member) => { const checked = value.includes(member.id); return <label key={member.id} className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-2 text-xs ${checked ? "border-[#1557E8] bg-[#EEF3FF] text-[#123B9B]" : "border-[#E2E8F0] text-[#536078]"}`}><input type="checkbox" checked={checked} onChange={() => onChange(checked ? value.filter((id) => id !== member.id) : [...value, member.id])} />{member.email}</label>; })}</div></div>;
}

function FolderAccessEditor({ folder, members, busy, onSave }) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(folder.memberIds || []);
  return <div className="rounded-xl border border-[#E2E8F0] p-3"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold text-[#071A42]">{folder.name}</p>{folder.protected && <p className="text-xs text-amber-700">{t("Protected. Members cannot open it until protection is removed.")}</p>}</div><Button size="small" disabled={busy || folder.protected} onClick={() => onSave(selected)}>{t("Save access")}</Button></div><MemberChoices members={members} value={selected} onChange={setSelected} /></div>;
}
