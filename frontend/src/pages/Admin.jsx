import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { LogOut, Trash2, Mail, MailOpen, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { LogoMark } from "../components/Logo";
import { ContentEditor } from "../components/admin/ContentEditor";
import { Accounts } from "../components/admin/Accounts";
import { PasswordForm } from "../components/admin/PasswordForm";
import { ForgotForm } from "./ResetPassword";
import { useAT, useAdminLang, AdminLangToggle } from "../lib/adminI18n";
import { unsaved } from "../lib/adminDraft";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const http = axios.create({ baseURL: API, withCredentials: true });

const errText = (e, fallback) => {
  const d = e?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x?.msg).filter(Boolean).join(" ");
  return fallback;
};

const Login = ({ onDone }) => {
  const a = useAT();
  const [forgot, setForgot] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await http.post("/auth/login", { email, password });
      onDone(data);
    } catch (err) {
      setError(errText(err, a.error));
    } finally {
      setBusy(false);
    }
  };
  if (forgot) return <ForgotForm onBack={() => setForgot(false)} />;
  return (
    <form onSubmit={submit} className="mx-auto mt-24 w-full max-w-sm space-y-8" data-testid="admin-login-form">
      <h1 className="font-display text-5xl text-white">Admin</h1>
      <label className="op-field"><span className="op-label !text-[10px] !text-zinc-400">Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required data-testid="admin-email-input" /></label>
      <label className="op-field"><span className="op-label !text-[10px] !text-zinc-400">{a.password}</span>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required data-testid="admin-password-input" /></label>
      {error && <p className="font-body text-sm text-red-400" data-testid="admin-login-error">{error}</p>}
      <button type="submit" disabled={busy} className="op-btn" data-testid="admin-login-submit">{busy ? "…" : a.signIn}</button>
      <button type="button" onClick={() => setForgot(true)} className="op-underline block font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400" data-testid="admin-forgot-link">{a.forgot}</button>
    </form>
  );
};

const MessageRow = ({ m, onToggle, onDelete }) => {
  const a = useAT();
  const lang = useAdminLang();
  return (
  <article className={`border-t border-white/10 py-6 ${m.read ? "opacity-60" : ""}`} data-testid={`admin-message-${m.id}`}>
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="font-display text-2xl text-white">{m.name} {!m.read && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-white align-middle" />}</p>
        <p className="mt-1 font-body text-sm text-zinc-300">
          <a href={`mailto:${m.email}`} className="op-underline">{m.email}</a>{m.company && ` · ${m.company}`}{m.project_type && ` · ${m.project_type}`}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-zinc-400">{new Date(m.created_at).toLocaleString(lang === "en" ? "en-GB" : "fr-FR")} · {a.emailStatus[m.email_status] || m.email_status}</span>
        <button onClick={() => onToggle(m)} className="op-icon-btn" aria-label="toggle read" data-testid={`admin-toggle-read-${m.id}`}>
          {m.read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
        </button>
        <button onClick={() => onDelete(m)} className="op-icon-btn hover:!border-red-400 hover:!text-red-400" aria-label="delete" data-testid={`admin-delete-${m.id}`}>
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
    <p className="mt-4 whitespace-pre-line font-body text-sm leading-relaxed text-zinc-200">{m.message}</p>
  </article>
  );
};

export default function Admin() {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [view, setView] = useState(null);
  const isAdmin = user?.role === "admin";
  const a = useAT();
  const lang = useAdminLang();
  const load = useCallback(async () => {
    try {
      const { data } = await http.get("/admin/messages");
      setMessages(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e?.response?.status === 401) setUser(false);
    }
  }, []);

  useEffect(() => {
    http.get("/auth/me").then((r) => setUser(r.data)).catch(() => setUser(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    setView((v) => v || (user.role === "admin" ? "messages" : "content"));
    if (user.role === "admin") load();
  }, [user, load]);

  const toggle = async (m) => {
    const { data } = await http.patch(`/admin/messages/${m.id}`, { read: !m.read });
    setMessages((list) => list.map((x) => (x.id === m.id ? data : x)));
  };
  const remove = async (m) => {
    if (!window.confirm(a.confirmDeleteMsg)) return;
    await http.delete(`/admin/messages/${m.id}`);
    setMessages((list) => list.filter((x) => x.id !== m.id));
    toast.success(a.msgDeleted);
  };
  // Leaving the content editor drops its draft: ask first when something is not saved.
  const leaveOk = () => !unsaved.current || window.confirm(a.confirmLeave);
  const go = (k) => { if (k !== view && leaveOk()) setView(k); };
  const logout = async () => {
    if (!leaveOk()) return;
    await http.post("/auth/logout");
    setUser(false);
    setView(null);
    setMessages([]);
  };

  const unread = messages.filter((m) => !m.read).length;
  const tabs = isAdmin
    ? [["messages", `${a.tabMessages} (${unread})`], ["content", a.tabContent], ["accounts", a.tabAccounts], ["password", a.tabPassword]]
    : [["content", a.tabContent], ["password", a.tabPassword]];

  return (
    <main className="min-h-screen bg-[#050505] px-5 py-8 text-white sm:px-10" data-testid="admin-page">
      <header className="mx-auto flex max-w-5xl items-center justify-between">
        <Link to="/" onClick={(e) => { if (!leaveOk()) e.preventDefault(); }} className="flex items-center gap-3 text-zinc-300 hover:text-white" data-testid="admin-back-link">
          <ArrowLeft className="h-4 w-4" /><LogoMark className="h-5" /><span className="op-label !text-white">Outsiders</span>
        </Link>
        <div className="flex items-center gap-4">
          <AdminLangToggle />
          {user && <button onClick={logout} className="op-icon-btn" aria-label="logout" data-testid="admin-logout-btn"><LogOut className="h-4 w-4" /></button>}
        </div>
      </header>
      {user === null && <p className="mt-24 text-center font-mono text-xs text-zinc-400">…</p>}
      {user === false && <Login onDone={setUser} />}
      {user && (
        <nav className="mx-auto mt-12 flex max-w-5xl flex-wrap items-center gap-2" data-testid="admin-tabs">
          {tabs.map(([k, l]) => (
            <button key={k} onClick={() => go(k)} data-testid={`admin-tab-${k}`}
              className={`rounded-full px-5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] ${view === k ? "bg-white text-black" : "border border-white/15 text-zinc-300 hover:text-white"}`}>{l}</button>
          ))}
          <div className="ml-auto flex flex-wrap items-center gap-5">
            <a href={lang === "en" ? "/admin-guide-outsiders-en.pdf" : "/guide-admin-outsiders.pdf"} target="_blank" rel="noreferrer" className="op-underline font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-300 hover:text-white" data-testid="admin-guide-link">{a.guide}</a>
            <span className="font-mono text-[11px] text-zinc-400" data-testid="admin-current-user">{user.email} · {isAdmin ? a.roleAdmin : a.roleEditor}</span>
          </div>
        </nav>
      )}
      {user && view === "content" && <section className="mx-auto mt-6 max-w-5xl"><ContentEditor /></section>}
      {isAdmin && view === "accounts" && <section className="mx-auto mt-12 max-w-5xl"><Accounts /></section>}
      {user && view === "password" && <section className="mx-auto mt-12 max-w-5xl"><PasswordForm /></section>}
      {isAdmin && view === "messages" && (
        <section className="mx-auto mt-16 max-w-5xl">
          <div className="flex items-end justify-between">
            <h1 className="font-display text-5xl sm:text-6xl">Messages</h1>
            <p className="font-mono text-xs text-zinc-400" data-testid="admin-unread-count">{a.unread(unread, messages.length)}</p>
          </div>
          <div className="mt-10" data-testid="admin-messages-list">
            {messages.length === 0 && <p className="border-t border-white/10 py-10 font-body text-zinc-400">{a.noMessages}</p>}
            {messages.map((m) => <MessageRow key={m.id} m={m} onToggle={toggle} onDelete={remove} />)}
          </div>
        </section>
      )}
    </main>
  );
}
