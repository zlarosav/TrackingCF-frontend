'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import axios from 'axios';
import {
  Lock, Eye, EyeOff, UserPlus, FileText, Users, LogOut, Filter, X,
  Megaphone, Trash2, RefreshCw, CheckCircle, XCircle, Edit, ChevronDown,
  ChevronUp, MessageSquare, Search, Shield, ShieldCheck, ShieldOff, UserCheck, Clock, ArrowLeft
} from 'lucide-react';
import { CreateNotification } from '@/components/admin/CreateNotification';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { VerifiedBadge } from '@/components/VerifiedBadge';
import { useAuth } from '@/lib/auth';

export default function AdminConsole() {
  const {
    token: userToken,
    account: currentAccount,
    isAuthenticated: isUserAuthenticated,
    loading: authLoading,
    login: userLogin,
    logout: userLogout,
  } = useAuth();

  const [token, setToken] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  const [view, setView] = useState('users');
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [newUser, setNewUser] = useState({ handle: '', leetcodeHandle: '', atcoderHandle: '', codechefHandle: '' });
  const [actionLoading, setActionLoading] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [nicknameEditorOpen, setNicknameEditorOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [nicknameForm, setNicknameForm] = useState({ newHandle: '', leetcodeHandle: '', atcoderHandle: '', codechefHandle: '' });
  const [nicknameSaving, setNicknameSaving] = useState(false);
  const [featureFlags, setFeatureFlags] = useState({ atcoderSubmissions: false });
  const [featureSaving, setFeatureSaving] = useState(false);
  const [filters, setFilters] = useState({ ip: '', method: '', endpoint: '', startDate: '', endDate: '' });
  const [activeFilters, setActiveFilters] = useState({});
  const [auditViewMode, setAuditViewMode] = useState('ip');
  const [auditSummary, setAuditSummary] = useState([]);
  const [expandedIp, setExpandedIp] = useState(null);
  const [ipLogs, setIpLogs] = useState([]);
  const [loadingIpLogs, setLoadingIpLogs] = useState(false);
  const [adminActionsOnly, setAdminActionsOnly] = useState(false);
  const [chatSummary, setChatSummary] = useState([]);
  const [currentBanner, setCurrentBanner] = useState(null);
  const [bannerMsg, setBannerMsg] = useState('');
  const [bannerType, setBannerType] = useState('info');
  const [bannerDuration, setBannerDuration] = useState(24);
  const [backfilling, setBackfilling] = useState(false);

  // Registered Accounts, Manual Tracking Approval & Admin Role management
  const [accounts, setAccounts] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [accountFilter, setAccountFilter] = useState('all');
  const [accountBusy, setAccountBusy] = useState({});
  const [loadingUsers, setLoadingUsers] = useState({});

  const API = () => process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

  // Auto-authorize if logged in as a registered admin account (e.g., zlarosav)
  useEffect(() => {
    if (authLoading) return;
    if (isUserAuthenticated && currentAccount?.is_admin && userToken) {
      setToken(userToken);
      setIsAuthenticated(true);
      fetchAll(userToken);
    } else {
      setToken('');
      setIsAuthenticated(false);
      setLoading(false);
    }
  }, [authLoading, isUserAuthenticated, currentAccount?.is_admin, userToken]);

  const fetchAll = async (t) => {
    setLoading(true);
    try {
      await fetchPendingCount(t);
      if (view === 'users') { await fetchUsers(t); await fetchFlags(t); }
      else if (view === 'accounts') { await fetchAccounts(t, accountFilter); }
      else if (view === 'audit') { if (auditViewMode === 'ip') await fetchSummary(t); else await fetchLogs(t, {}); }
      else if (view === 'announcements') await fetchBanner();
      else if (view === 'chat') await fetchChat(t);
    } catch (e) {
      if (e.response?.status === 401 || e.response?.status === 403) logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && token) {
      if (view === 'users') { fetchUsers(token); fetchFlags(token); }
      if (view === 'accounts') { fetchAccounts(token, accountFilter); fetchPendingCount(token); }
      if (view === 'audit') { if (auditViewMode === 'ip') fetchSummary(token); else fetchLogs(token, activeFilters); }
      if (view === 'announcements') fetchBanner();
      if (view === 'chat') fetchChat(token);
    }
  }, [view, auditViewMode, accountFilter]);

  const logout = () => {
    localStorage.removeItem('admin_token');
    userLogout();
    setToken('');
    setIsAuthenticated(false);
    setUsers([]);
    setLogs([]);
    setAccounts([]);
  };

  const fetchUsers = async (t) => { try { const r = await axios.get(`${API()}/admin/users`, { headers: { Authorization: `Bearer ${t}` } }); setUsers(r.data.data || []); } catch (_) {} };
  const fetchPendingCount = async (t) => { try { const r = await axios.get(`${API()}/admin/accounts?status=pending_approval`, { headers: { Authorization: `Bearer ${t}` } }); setPendingCount((r.data.data || []).length); } catch (_) {} };
  const fetchAccounts = async (t, st = accountFilter) => { try { const r = await axios.get(`${API()}/admin/accounts?status=${encodeURIComponent(st)}`, { headers: { Authorization: `Bearer ${t}` } }); setAccounts(r.data.data || []); } catch (_) {} };
  const fetchFlags = async (t) => { try { const r = await axios.get(`${API()}/admin/feature-flags`, { headers: { Authorization: `Bearer ${t}` } }); setFeatureFlags({ atcoderSubmissions: !!r.data?.data?.atcoderSubmissions }); } catch (_) {} };
  const fetchLogs = async (t, f) => { try { const p = new URLSearchParams(); ['ip','method','startDate','endDate'].forEach(k => { if (f[k]) p.append(k, f[k]); }); const r = await axios.get(`${API()}/admin/audit-logs?${p}`, { headers: { Authorization: `Bearer ${t}` } }); setLogs(r.data.data || []); } catch (_) {} };
  const fetchSummary = async (t) => { setLoading(true); try { const r = await axios.get(`${API()}/admin/audit-summary`, { headers: { Authorization: `Bearer ${t}` } }); setAuditSummary(r.data.data || []); } catch (_) {} finally { setLoading(false); } };
  const fetchChat = async (t) => { setLoading(true); try { const r = await axios.get(`${API()}/admin/audit-summary?action=CHAT_QUERY`, { headers: { Authorization: `Bearer ${t}` } }); setChatSummary(r.data.data || []); } catch (_) {} finally { setLoading(false); } };
  const fetchBanner = async () => { try { const r = await axios.get(`${API()}/notifications`); setCurrentBanner(r.data.data.banner); } catch (_) {} };
  const toggleIpExpand = async (ip, mode = 'audit') => { if (expandedIp === ip) { setExpandedIp(null); return; } setExpandedIp(ip); setIpLogs([]); setLoadingIpLogs(true); try { const r = await axios.get(`${API()}/admin/audit-logs?ip=${encodeURIComponent(ip)}&limit=10${mode === 'chat' ? '&method=CHAT_QUERY' : ''}`, { headers: { Authorization: `Bearer ${token}` } }); setIpLogs(r.data.data || []); } catch (_) {} finally { setLoadingIpLogs(false); } };
  const applyFilter = (k, v) => { const n = { ...activeFilters, [k]: v }; if (!v) delete n[k]; setActiveFilters(n); setFilters(p => ({ ...p, [k]: v || '' })); fetchLogs(token, n); };
  const clearFilters = () => { setActiveFilters({}); setFilters({ ip: '', method: '', endpoint: '', startDate: '', endDate: '' }); setAdminActionsOnly(false); fetchLogs(token, {}); };
  const toggleFlag = async () => { const n = !featureFlags.atcoderSubmissions; setFeatureSaving(true); try { await axios.put(`${API()}/admin/feature-flags/atcoder-submissions`, { enabled: n }, { headers: { Authorization: `Bearer ${token}` } }); setFeatureFlags(p => ({ ...p, atcoderSubmissions: n })); } catch (_) {} finally { setFeatureSaving(false); } };
  const handleAddUser = async (e) => { e.preventDefault(); if (!newUser.handle) return; setActionLoading(true); try { await axios.post(`${API()}/admin/users`, { handle: newUser.handle, leetcodeHandle: newUser.leetcodeHandle || undefined, atcoderHandle: newUser.atcoderHandle || undefined, codechefHandle: newUser.codechefHandle || undefined }, { headers: { Authorization: `Bearer ${token}` } }); setNewUser({ handle: '', leetcodeHandle: '', atcoderHandle: '', codechefHandle: '' }); fetchUsers(token); } catch (e) { alert(e.response?.data?.error || 'Error'); } finally { setActionLoading(false); } };
  const toggleVisibility = async (h, v) => { if (!confirm(`¿${v ? 'Mostrar' : 'Ocultar'} a ${h}?`)) return; try { await axios.put(`${API()}/admin/users/${h}/visibility`, {}, { headers: { Authorization: `Bearer ${token}` } }); fetchUsers(token); } catch (_) {} };
  const toggleEnabled = async (h, v) => { if (!confirm(`¿${v ? 'Deshabilitar' : 'Habilitar'} tracking para ${h}?`)) return; try { await axios.put(`${API()}/admin/users/${h}/enable`, { enabled: !v }, { headers: { Authorization: `Bearer ${token}` } }); fetchUsers(token); } catch (_) {} };
  const handleTrack = async (h) => { setLoadingUsers(p => ({ ...p, [h]: true })); try { await axios.post(`${API()}/admin/users/${h}/track`, {}, { headers: { Authorization: `Bearer ${token}` } }); fetchUsers(token); } catch (_) {} finally { setLoadingUsers(p => ({ ...p, [h]: false })); } };
  const handleDelete = async (h) => { if (!confirm(`⚠️ Eliminar a '${h}'?`)) return; try { await axios.delete(`${API()}/admin/users/${h}`, { headers: { Authorization: `Bearer ${token}` } }); fetchUsers(token); } catch (_) {} };
  const setBannerHandler = async (e) => { e.preventDefault(); if (!bannerMsg) return; try { await axios.post(`${API()}/notifications/banner`, { message: bannerMsg, type: bannerType, duration: bannerDuration }, { headers: { Authorization: `Bearer ${token}` } }); setBannerMsg(''); fetchBanner(); } catch (_) {} };
  const delBanner = async () => { if (!confirm('¿Eliminar banner?')) return; try { await axios.delete(`${API()}/notifications/banner`, { headers: { Authorization: `Bearer ${token}` } }); setCurrentBanner(null); } catch (_) {} };
  const openEditor = (u) => { setEditingUser(u); setNicknameForm({ newHandle: u.handle || '', leetcodeHandle: u.leetcode_handle || '', atcoderHandle: u.atcoder_handle || '', codechefHandle: u.codechef_handle || '' }); setNicknameEditorOpen(true); };
  const closeEditor = () => { setNicknameEditorOpen(false); setEditingUser(null); setNicknameSaving(false); };
  const saveNicknames = async () => { if (!editingUser) return; const cur = editingUser.handle; const d = nicknameForm.newHandle.trim(); if (!d) { alert('Requerido'); return; } setNicknameSaving(true); try { if (d !== cur) await axios.put(`${API()}/admin/users/${cur}/rename`, { newHandle: d }, { headers: { Authorization: `Bearer ${token}` } }); await axios.put(`${API()}/admin/users/${d}/platform-handles`, { leetcodeHandle: nicknameForm.leetcodeHandle.trim() || null, atcoderHandle: nicknameForm.atcoderHandle.trim() || null, codechefHandle: nicknameForm.codechefHandle.trim() || null }, { headers: { Authorization: `Bearer ${token}` } }); fetchUsers(token); closeEditor(); } catch (e) { alert(e.response?.data?.error || 'Error'); setNicknameSaving(false); } };
  const filteredUsers = useMemo(() => { const q = userSearch.trim().toLowerCase(); if (!q) return users; return users.filter(u => [u.handle, u.leetcode_handle, u.atcoder_handle, u.codechef_handle].some(v => String(v || '').toLowerCase().includes(q))); }, [users, userSearch]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (!username.trim() || !password) {
      setLoginError('Ingresa tu usuario o correo y tu contraseña.');
      return;
    }
    setLoginSubmitting(true);
    try {
      const res = await userLogin(username.trim(), password);
      if (!res?.account?.is_admin) {
        setLoginError('Esta cuenta no tiene permisos de administrador.');
      }
    } catch (e) {
      setLoginError(e.response?.data?.error || 'Credenciales inválidas.');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const approveAccount = async (acc) => {
    if (!confirm(`¿Aprobar y activar el tracking para @${acc.username}?`)) return;
    setAccountBusy(p => ({ ...p, [acc.id]: true }));
    try {
      await axios.post(`${API()}/admin/accounts/${acc.id}/approve-tracking`, {}, { headers: { Authorization: `Bearer ${token}` } });
      await Promise.all([fetchAccounts(token, accountFilter), fetchPendingCount(token), fetchUsers(token)]);
    } catch (e) {
      alert(e.response?.data?.error || 'Error al aprobar tracking');
    } finally {
      setAccountBusy(p => ({ ...p, [acc.id]: false }));
    }
  };

  const rejectAccount = async (acc) => {
    if (!confirm(`¿Rechazar la solicitud de tracking de @${acc.username}?`)) return;
    setAccountBusy(p => ({ ...p, [acc.id]: true }));
    try {
      await axios.post(`${API()}/admin/accounts/${acc.id}/reject-tracking`, {}, { headers: { Authorization: `Bearer ${token}` } });
      await Promise.all([fetchAccounts(token, accountFilter), fetchPendingCount(token)]);
    } catch (e) {
      alert(e.response?.data?.error || 'Error al rechazar solicitud');
    } finally {
      setAccountBusy(p => ({ ...p, [acc.id]: false }));
    }
  };

  const toggleAdminRole = async (acc) => {
    const nextAdmin = !acc.is_admin;
    const msg = nextAdmin
      ? `¿Otorgar rol de administrador a @${acc.username}? Tendrá acceso completo a /consola.`
      : `¿Quitar el rol de administrador a @${acc.username}?`;
    if (!confirm(msg)) return;
    setAccountBusy(p => ({ ...p, [acc.id]: true }));
    try {
      await axios.put(`${API()}/admin/accounts/${acc.id}/admin-role`, { is_admin: nextAdmin }, { headers: { Authorization: `Bearer ${token}` } });
      await fetchAccounts(token, accountFilter);
    } catch (e) {
      alert(e.response?.data?.error || 'Error al actualizar rol de administrador');
    } finally {
      setAccountBusy(p => ({ ...p, [acc.id]: false }));
    }
  };

  if (authLoading || (isAuthenticated && loading && !users.length && !accounts.length)) {
    return <div className="min-h-screen bg-canvas flex items-center justify-center text-body-md text-muted">Cargando...</div>;
  }

  // Logged in as a non-admin account
  if (isUserAuthenticated && currentAccount && !currentAccount.is_admin) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-xl bg-surface-card p-6 border border-hairline/60 text-center space-y-4">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-trading-down/10">
              <Lock className="h-6 w-6 text-trading-down" />
            </div>
          </div>
          <div>
            <h2 className="text-title-md text-on-surface">Acceso restringido</h2>
            <p className="text-body-sm text-muted mt-1">
              Tu cuenta <span className="font-semibold text-on-surface">@{currentAccount.username}</span> no tiene permisos de administrador.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 w-full h-10 bg-primary text-on-primary font-semibold text-btn rounded-lg hover:bg-primary-active transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Volver al inicio
            </Link>
            <button
              type="button"
              onClick={logout}
              className="w-full h-9 rounded-lg border border-hairline/60 text-body-sm text-muted hover:text-on-surface hover:bg-surface-elevated transition-colors"
            >
              Cambiar de cuenta
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Not logged in -> sign in with an admin account
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-xl bg-surface-card p-6 border border-hairline/60">
          <div className="flex justify-center mb-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10"><Lock className="h-6 w-6 text-primary" /></div>
          </div>
          <h2 className="text-title-md text-on-surface text-center mb-0.5">Admin Console</h2>
          <p className="text-body-sm text-muted text-center mb-6">Inicia sesión con una cuenta administradora</p>
          <form onSubmit={handleLogin} className="space-y-3">
            <input type="text" placeholder="Usuario o correo"
              className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
              value={username} onChange={e => setUsername(e.target.value)} />
            <input type="password" placeholder="Contraseña"
              className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
              value={password} onChange={e => setPassword(e.target.value)} />
            {loginError && <p className="text-body-sm text-trading-down text-center">{loginError}</p>}
            <button type="submit" disabled={loginSubmitting}
              className="w-full h-10 bg-primary text-on-primary font-semibold text-btn rounded-lg hover:bg-primary-active transition-colors btn-active">
              {loginSubmitting ? 'Entrando...' : 'Iniciar Sesión'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const NavBtn = ({ id, icon: Icon, label, badge }) => (
    <button onClick={() => setView(id)}
      className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-body-md font-medium transition-all whitespace-nowrap ${
        view === id ? 'bg-primary text-on-primary' : 'text-muted hover:text-on-surface hover:bg-surface-elevated'
      }`}>
      <Icon className="w-4 h-4" />
      <span>{label}</span>
      {badge > 0 && (
        <span className={`ml-1 rounded-full px-1.5 py-0.2 text-[11px] font-bold ${
          view === id ? 'bg-on-primary/20 text-on-primary' : 'bg-amber-500/20 text-amber-500'
        }`}>
          {badge}
        </span>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-canvas">
      <nav className="sticky top-0 z-50 border-b border-hairline/60 bg-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-muted hover:text-on-surface transition-colors" title="Volver al sitio">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <span className="text-title-sm text-on-surface">Console</span>
            </div>
            {currentAccount?.username && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-md bg-primary/10 text-primary px-2 py-0.5 text-caption font-medium">
                @{currentAccount.username}
              </span>
            )}
          </div>
          <button onClick={logout} className="flex items-center gap-1.5 text-body-md text-muted hover:text-on-surface transition-colors">
            <LogOut className="w-4 h-4" />Salir
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex gap-1.5 mb-6 overflow-x-auto pb-1 rounded-xl bg-surface-card border border-hairline/60 p-1 w-fit">
          <NavBtn id="users" icon={Users} label="Usuarios" />
          <NavBtn id="accounts" icon={UserCheck} label="Cuentas" badge={pendingCount} />
          <NavBtn id="audit" icon={FileText} label="Auditoría" />
          <NavBtn id="chat" icon={MessageSquare} label="Chat IA" />
          <NavBtn id="announcements" icon={Megaphone} label="Anuncios" />
        </div>

        {view === 'users' && <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-surface-card p-4 border border-hairline/60">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-body-md font-semibold text-on-surface">AtCoder Submissions</span>
                  <span className={`inline-flex items-center rounded-sm px-2 py-0.5 text-caption font-medium ${
                    featureFlags.atcoderSubmissions ? 'bg-trading-up/10 text-trading-up' : 'bg-surface-elevated text-muted'
                  }`}>{featureFlags.atcoderSubmissions ? 'Activo' : 'Desactivado'}</span>
                </div>
                <button onClick={toggleFlag} disabled={featureSaving}
                  className={`px-3 py-1.5 rounded-md text-caption font-medium transition-all ${
                    featureFlags.atcoderSubmissions ? 'bg-trading-up text-on-surface' : 'bg-surface-elevated text-muted hover:text-on-surface'
                  }`}>{featureSaving ? '...' : 'Toggle'}</button>
              </div>
            </div>
            <div className="rounded-xl bg-surface-card p-4 border border-hairline/60">
              <div className="flex items-center justify-between">
                <div><span className="text-body-md font-semibold text-on-surface">Backfill 2024</span><p className="text-caption text-muted mt-0.5">Carga todas las submissions desde enero 2024</p></div>
                <button onClick={async () => { if (!confirm('¿Ejecutar backfill?')) return; setBackfilling(true); try { await axios.post(`${API()}/admin/backfill`, {}, { headers: { Authorization: `Bearer ${token}` } }); alert('Backfill completado!'); } catch (e) { alert('Error: ' + (e.response?.data?.error || e.message)); } finally { setBackfilling(false); } }}
                  disabled={backfilling} className="px-3 py-1.5 rounded-md bg-primary text-on-primary text-caption font-medium hover:bg-primary-active disabled:opacity-50">{backfilling ? 'Procesando...' : 'Ejecutar'}</button>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-surface-card p-4 border border-hairline/60">
            <div className="flex items-center gap-2 mb-3">
              <UserPlus className="w-5 h-5 text-trading-up" />
              <span className="text-body-md font-semibold text-on-surface">Agregar Usuario</span>
            </div>
            <form onSubmit={handleAddUser} className="space-y-2">
              <div className="grid gap-2 grid-cols-2 md:grid-cols-4">
                {[['handle','Handle'],['leetcodeHandle','LeetCode'],['atcoderHandle','AtCoder'],['codechefHandle','CodeChef']].map(([k, label]) => (
                  <input key={k} type="text" placeholder={label}
                    className="h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
                    value={newUser[k]} onChange={e => setNewUser(p => ({ ...p, [k]: e.target.value }))} />
                ))}
              </div>
              <button type="submit" disabled={actionLoading} className="h-10 px-4 bg-primary text-on-primary text-btn rounded-lg hover:bg-primary-active">{actionLoading ? '...' : 'Agregar'}</button>
            </form>
          </div>

          <div className="grid gap-3 grid-cols-3">
            {[
              { label: 'Total', value: users.length, color: 'text-on-surface' },
              { label: 'Visibles', value: users.filter(u => !u.is_hidden).length, color: 'text-trading-up' },
              { label: 'Tracking activo', value: users.filter(u => u.enabled).length, color: 'text-primary' },
            ].map(s => (
              <div key={s.label} className="rounded-xl bg-surface-card p-4 border border-hairline/60">
                <p className="text-caption uppercase tracking-wider text-muted font-medium">{s.label}</p>
                <p className={`text-display-sm mt-1 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-surface-card border border-hairline/60 overflow-hidden">
            <div className="border-b border-hairline/60 px-4 py-3 bg-surface-elevated flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <span className="text-body-md font-semibold text-on-surface">Usuarios</span>
                <span className="text-caption text-muted">({filteredUsers.length})</span>
              </div>
              <div className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5 text-muted" />
                <input type="text" value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="Buscar..."
                  className="w-36 bg-transparent text-body-sm text-body placeholder:text-muted focus:outline-none" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-surface-card">
                    <TableHead className="text-caption uppercase text-muted font-medium">Usuario</TableHead>
                    <TableHead className="text-caption uppercase text-muted font-medium">Estado</TableHead>
                    <TableHead className="text-caption uppercase text-muted font-medium">Última Act.</TableHead>
                    <TableHead className="text-caption uppercase text-muted font-medium text-right w-40">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map(u => (
                    <TableRow key={u.handle} className="hover:bg-surface-elevated/30 transition-colors border-t border-hairline/60">
                      <TableCell className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-elevated text-muted text-caption font-bold">
                            {u.handle.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-body-md font-semibold text-on-surface">{u.handle}</div>
                            <div className="flex gap-1.5 mt-0.5">
                              {['LC','AC','CC'].map((p, i) => {
                                const val = [u.leetcode_handle, u.atcoder_handle, u.codechef_handle][i];
                                return val ? <span key={p} className="text-caption text-muted">{p}:{val}</span> : null;
                              })}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                            u.is_hidden ? 'bg-trading-down' : !u.enabled ? 'bg-amber-400' : 'bg-trading-up'
                          }`} />
                          <span className="text-caption text-muted">
                            {u.is_hidden ? 'Oculto' : !u.enabled ? 'Pausado' : 'Activo'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <span className="text-caption text-muted">
                          {u.last_updated ? new Date(u.last_updated).toLocaleDateString() : '-'}
                        </span>
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <div className="flex justify-end gap-0.5">
                          <button onClick={() => toggleVisibility(u.handle, u.is_hidden)}
                            className="p-1.5 rounded-md text-muted hover:text-on-surface hover:bg-surface-elevated transition-colors"
                            title={u.is_hidden ? "Mostrar" : "Ocultar"}>{u.is_hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}</button>
                          <button onClick={() => toggleEnabled(u.handle, u.enabled)}
                            className={`p-1.5 rounded-md transition-colors ${u.enabled ? 'text-trading-up hover:bg-trading-up/10' : 'text-muted hover:text-on-surface hover:bg-surface-elevated'}`}
                            title={u.enabled ? "Pausar tracking" : "Reanudar tracking"}>{u.enabled ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}</button>
                          <button onClick={() => handleTrack(u.handle)} disabled={loadingUsers[u.handle]}
                            className="p-1.5 rounded-md text-muted hover:text-on-surface hover:bg-surface-elevated transition-colors disabled:opacity-40"
                            title="Sincronizar ahora"><RefreshCw className={`w-3.5 h-3.5 ${loadingUsers[u.handle] ? 'animate-spin' : ''}`} /></button>
                          <button onClick={() => openEditor(u)}
                            className="p-1.5 rounded-md text-muted hover:text-primary hover:bg-primary/10 transition-colors"
                            title="Editar handles"><Edit className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDelete(u.handle)}
                            className="p-1.5 rounded-md text-muted hover:text-trading-down hover:bg-trading-down/10 transition-colors"
                            title="Eliminar"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!filteredUsers.length && (
                    <TableRow><TableCell colSpan="4" className="py-10 text-center text-body-md text-muted">Sin resultados</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          {nicknameEditorOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
              <div className="w-full max-w-sm rounded-xl bg-surface-card p-5 border border-hairline/60">
                <h3 className="text-title-sm text-on-surface mb-0.5">Editar Nicknames</h3>
                <p className="text-body-sm text-muted mb-4">{editingUser?.handle}</p>
                <div className="space-y-2">
                  {['newHandle:Handle principal','leetcodeHandle:LeetCode','atcoderHandle:AtCoder','codechefHandle:CodeChef'].map(f => {
                    const [k, label] = f.split(':');
                    return <input key={k} type="text" placeholder={label}
                      className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
                      value={nicknameForm[k]} onChange={e => setNicknameForm(p => ({ ...p, [k]: e.target.value }))} />;
                  })}
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <button onClick={closeEditor} className="h-9 px-3 rounded-lg border border-hairline/60 text-body-md text-muted hover:text-on-surface hover:bg-surface-elevated transition-colors">Cancelar</button>
                  <button onClick={saveNicknames} disabled={nicknameSaving} className="h-9 px-3 rounded-lg bg-primary text-on-primary text-btn font-medium hover:bg-primary-active transition-colors">{nicknameSaving ? '...' : 'Guardar'}</button>
                </div>
              </div>
            </div>
          )}
        </div>}

        {view === 'accounts' && <div className="space-y-4">
          <div className="rounded-xl bg-surface-card p-4 border border-hairline/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-primary" />
              <div>
                <h2 className="text-body-md font-semibold text-on-surface">Cuentas Registradas, Tracking y Roles Admin</h2>
                <p className="text-caption text-muted">Aprueba solicitudes de tracking y otorga o revoca el rol de administrador.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex rounded-lg bg-surface-elevated p-0.5">
                {[
                  { id: 'pending_approval', label: 'Pendientes' },
                  { id: 'approved', label: 'Aprobadas' },
                  { id: 'all', label: 'Todas' },
                ].map(opt => (
                  <button key={opt.id} onClick={() => setAccountFilter(opt.id)}
                    className={`px-3 py-1.5 rounded-md text-body-sm font-medium transition-all ${
                      accountFilter === opt.id ? 'bg-primary text-on-primary' : 'text-muted hover:text-on-surface'
                    }`}>
                    {opt.label}
                  </button>
                ))}
              </div>
              <button onClick={() => { fetchAccounts(token, accountFilter); fetchPendingCount(token); }}
                className="p-2 rounded-lg bg-surface-elevated text-muted hover:text-on-surface transition-colors" title="Refrescar">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-surface-card border border-hairline/60 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-surface-elevated">
                    <TableHead className="text-caption uppercase text-muted font-medium">Cuenta</TableHead>
                    <TableHead className="text-caption uppercase text-muted font-medium">Perfil</TableHead>
                    <TableHead className="text-caption uppercase text-muted font-medium">Handles</TableHead>
                    <TableHead className="text-caption uppercase text-muted font-medium">Estado</TableHead>
                    <TableHead className="text-caption uppercase text-muted font-medium text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accounts.map(acc => {
                    const cfHandle = (acc.handles || []).find(h => h.platform === 'CODEFORCES');
                    const canApprove = Boolean(cfHandle?.is_verified) && acc.tracking_status !== 'approved';
                    const fullName = [acc.profile?.first_name, acc.profile?.last_name].filter(Boolean).join(' ');
                    const isPrimaryAdmin = String(acc.username || '').toLowerCase() === 'zlarosav';
                    const isSelf = currentAccount?.id === acc.id;
                    const canToggleAdmin = !isPrimaryAdmin && !isSelf;

                    return (
                      <TableRow key={acc.id} className="hover:bg-surface-elevated/30 transition-colors border-t border-hairline/60">
                        <TableCell className="py-3.5 px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-body-md font-semibold text-on-surface">@{acc.username}</span>
                            {acc.is_admin && (
                              <span className="inline-flex items-center gap-1 rounded-sm bg-primary/15 text-primary px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                                <Shield className="w-3 h-3" /> {isPrimaryAdmin ? 'Admin Principal' : 'Admin'}
                              </span>
                            )}
                          </div>
                          <div className="text-caption text-muted">{acc.email}</div>
                          <div className="text-[11px] text-muted mt-0.5">{new Date(acc.created_at).toLocaleDateString()}</div>
                        </TableCell>
                        <TableCell className="py-3.5 px-4">
                          {fullName && <div className="text-body-sm text-on-surface">{fullName}</div>}
                          {acc.profile?.university && <div className="text-caption text-muted">{acc.profile.university}</div>}
                          {acc.profile?.career && <div className="text-caption text-muted">{acc.profile.career}</div>}
                          {!fullName && !acc.profile?.university && <span className="text-caption text-muted">—</span>}
                        </TableCell>
                        <TableCell className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1.5">
                            {(acc.handles || []).map(h => (
                              <span key={h.platform} className="inline-flex items-center gap-1 rounded-sm bg-surface-elevated px-2 py-0.5 text-caption text-on-surface">
                                <span className="text-muted">{h.platform}:</span>
                                <span className="font-medium">{h.handle}</span>
                                <VerifiedBadge verified={h.is_verified} size="xs" />
                              </span>
                            ))}
                            {!(acc.handles || []).length && <span className="text-caption text-muted">Sin handles</span>}
                          </div>
                        </TableCell>
                        <TableCell className="py-3.5 px-4">
                          {acc.tracking_status === 'approved' && (
                            <span className="inline-flex items-center gap-1 rounded-sm bg-trading-up/10 text-trading-up px-2 py-0.5 text-caption font-medium">
                              <CheckCircle className="w-3 h-3" /> Aprobado
                            </span>
                          )}
                          {acc.tracking_status === 'pending_approval' && (
                            <span className="inline-flex items-center gap-1 rounded-sm bg-amber-500/15 text-amber-500 px-2 py-0.5 text-caption font-medium">
                              <Clock className="w-3 h-3" /> Pendiente
                            </span>
                          )}
                          {acc.tracking_status === 'rejected' && (
                            <span className="inline-flex items-center gap-1 rounded-sm bg-trading-down/10 text-trading-down px-2 py-0.5 text-caption font-medium">
                              <XCircle className="w-3 h-3" /> Rechazado
                            </span>
                          )}
                          {(!acc.tracking_status || acc.tracking_status === 'none') && (
                            <span className="text-caption text-muted">Sin solicitar</span>
                          )}
                        </TableCell>
                        <TableCell className="py-3.5 px-4">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            {canApprove && (
                              <button
                                onClick={() => approveAccount(acc)}
                                disabled={Boolean(accountBusy[acc.id])}
                                className="px-2.5 py-1.5 rounded-md bg-trading-up text-on-primary text-caption font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity"
                              >
                                {accountBusy[acc.id] ? '...' : 'Aprobar Tracking'}
                              </button>
                            )}
                            {acc.tracking_status === 'pending_approval' && (
                              <button
                                onClick={() => rejectAccount(acc)}
                                disabled={Boolean(accountBusy[acc.id])}
                                className="px-2.5 py-1.5 rounded-md border border-trading-down/40 text-trading-down hover:bg-trading-down/10 text-caption font-medium disabled:opacity-40 transition-colors"
                              >
                                Rechazar
                              </button>
                            )}
                            {canToggleAdmin && (
                              <button
                                onClick={() => toggleAdminRole(acc)}
                                disabled={Boolean(accountBusy[acc.id])}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-caption font-medium border transition-colors disabled:opacity-40 ${
                                  acc.is_admin
                                    ? 'border-amber-500/40 text-amber-500 hover:bg-amber-500/10'
                                    : 'border-primary/40 text-primary hover:bg-primary/10'
                                }`}
                              >
                                {acc.is_admin ? <ShieldOff className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                                {acc.is_admin ? 'Quitar Admin' : 'Dar Admin'}
                              </button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {!accounts.length && (
                    <TableRow><TableCell colSpan="5" className="py-10 text-center text-body-md text-muted">No hay cuentas en esta vista.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>}

        {view === 'audit' && <div className="space-y-4">
          <div className="rounded-xl bg-surface-card p-4 border border-hairline/60 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex rounded-lg bg-surface-elevated p-0.5">
                <button onClick={() => setAuditViewMode('ip')}
                  className={`px-3 py-1.5 rounded-md text-body-md font-medium transition-all ${auditViewMode === 'ip' ? 'bg-primary text-on-primary' : 'text-muted hover:text-on-surface'}`}>Por IP</button>
                <button onClick={() => setAuditViewMode('list')}
                  className={`px-3 py-1.5 rounded-md text-body-md font-medium transition-all ${auditViewMode === 'list' ? 'bg-primary text-on-primary' : 'text-muted hover:text-on-surface'}`}>Lista</button>
              </div>
              <label className="flex items-center gap-1.5 text-body-sm text-muted cursor-pointer">
                <input type="checkbox" checked={adminActionsOnly} onChange={e => setAdminActionsOnly(e.target.checked)} className="rounded border-hairline/60 text-primary" />Solo Admin</label>
              <div className="flex items-center gap-1.5 ml-auto">
                <input type="date" value={filters.startDate} onChange={e => applyFilter('startDate', e.target.value)}
                  className="h-8 rounded-lg bg-surface-elevated text-body border border-hairline/60 text-body-sm px-2.5" />
                <span className="text-muted text-xs">—</span>
                <input type="date" value={filters.endDate} onChange={e => applyFilter('endDate', e.target.value)}
                  className="h-8 rounded-lg bg-surface-elevated text-body border border-hairline/60 text-body-sm px-2.5" />
              </div>
              {Object.keys(activeFilters).length > 0 && <button onClick={clearFilters} className="text-body-sm text-muted hover:text-on-surface underline">Limpiar</button>}
            </div>
            {Object.keys(activeFilters).length > 0 && (
              <div className="flex gap-1.5 flex-wrap">
                {Object.entries(activeFilters).map(([k, v]) => (
                  <span key={k} className="inline-flex items-center gap-0.5 rounded-sm bg-primary/10 text-primary border border-primary/30 px-2 py-0.5 text-caption">
                    {k}:{v}
                    <button onClick={() => { const n = { ...activeFilters }; delete n[k]; setActiveFilters(n); fetchLogs(token, n); }}><X className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl bg-surface-card border border-hairline/60 overflow-hidden">
            <div className="border-b border-hairline/60 bg-surface-elevated p-3 flex justify-between items-center">
              <span className="text-body-md font-semibold text-on-surface flex items-center gap-1.5"><Filter className="w-4 h-4 text-primary" />{auditViewMode === 'ip' ? 'Por IP' : 'Detallado'}</span>
              <button onClick={() => auditViewMode === 'ip' ? fetchSummary(token) : fetchLogs(token, activeFilters)}
                className="flex items-center gap-0.5 text-body-sm text-primary hover:text-primary/80"><RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />Refrescar</button>
            </div>
            {auditViewMode === 'ip' ? (
              <div className="divide-y divide-hairline/60">
                {auditSummary.filter(i => !activeFilters.ip || i.ip.includes(activeFilters.ip)).map(item => (
                  <div key={item.ip}>
                    <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface-elevated/50 transition-colors" onClick={() => toggleIpExpand(item.ip)}>
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${expandedIp === item.ip ? 'bg-primary' : 'bg-muted/30'}`} />
                        <span className="font-mono text-body-md font-semibold text-primary">{item.ip}</span>
                        <span className="text-caption text-muted">{new Date(item.lastActive).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-body-md font-bold text-on-surface">{item.totalRequests}</span>
                        <span className="text-caption text-muted">req</span>
                        {item.admins?.length > 0 && <span className="font-bold text-caption text-trading-up">{item.admins.join(',')}</span>}
                        {expandedIp === item.ip ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
                      </div>
                    </div>
                    {expandedIp === item.ip && (
                      <div className="border-t border-hairline/60 bg-surface-elevated/30 p-4 pl-8">
                        {loadingIpLogs ? <div className="flex items-center gap-1.5 text-body-sm text-muted">
                          <div className="h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />Cargando...</div>
                        : <div className="space-y-1">
                          {ipLogs.filter(l => !adminActionsOnly || (!l.action.includes('_REQUEST') && l.action !== 'LOGIN_FAILED')).map(l => (
                            <div key={l.id} className="flex items-center gap-2 text-caption py-1 border-b border-hairline/30 last:border-0 hover:bg-surface-elevated/30 rounded px-2">
                              <span className="text-muted font-mono w-24 shrink-0">{new Date(l.timestamp).toLocaleString()}</span>
                              <span className={`font-medium px-1.5 rounded-sm text-caption ${
                                l.action.includes('DELETE') ? 'bg-trading-down/10 text-trading-down' :
                                l.action.includes('CREATE') || l.action.includes('APPROVE') || l.action.includes('ADMIN_ROLE') ? 'bg-trading-up/10 text-trading-up' :
                                l.action.includes('LOGIN') ? 'bg-primary/10 text-primary' :
                                'bg-surface-elevated text-muted'
                              }`}>{l.action}</span>
                              <span className="text-muted truncate flex-1">{l.details?.handle || JSON.stringify(l.details).slice(0, 60)}</span>
                            </div>
                          ))}
                        </div>}
                      </div>
                    )}
                  </div>
                ))}
                {!auditSummary.length && <div className="p-8 text-center text-body-md text-muted">Sin registros.</div>}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-surface-card">
                      <TableHead className="text-caption uppercase text-muted font-medium w-40">Timestamp</TableHead>
                      <TableHead className="text-caption uppercase text-muted font-medium">IP</TableHead>
                      <TableHead className="text-caption uppercase text-muted font-medium">Acción</TableHead>
                      <TableHead className="text-caption uppercase text-muted font-medium">Detalle</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.filter(l => !adminActionsOnly || (!l.action?.includes('_REQUEST') && l.action !== 'LOGIN_FAILED')).map(l => (
                      <TableRow key={l.id} className="hover:bg-surface-elevated/20 transition-colors border-t border-hairline/60">
                        <TableCell className="py-3 px-4 text-muted font-mono text-caption whitespace-nowrap">{new Date(l.timestamp).toLocaleString()}</TableCell>
                        <TableCell className="py-3 px-4 font-mono text-body-sm text-primary">{l.ip}</TableCell>
                        <TableCell className="py-3 px-4">
                          <span className={`text-caption font-medium ${
                            l.action?.includes('DELETE') ? 'text-trading-down' :
                            l.action?.includes('CREATE') || l.action?.includes('APPROVE') || l.action?.includes('ADMIN_ROLE') ? 'text-trading-up' :
                            l.action?.includes('LOGIN') ? 'text-primary' :
                            'text-muted'
                          }`}>{l.action}</span>
                        </TableCell>
                        <TableCell className="py-3 px-4 text-muted text-body-sm truncate max-w-[250px]">{l.details?.handle || JSON.stringify(l.details).slice(0, 60)}</TableCell>
                      </TableRow>
                    ))}
                    {!logs.length && <TableRow><TableCell colSpan="4" className="py-10 text-center text-muted text-body-md">Sin registros.</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>}

        {view === 'chat' && <div className="rounded-xl bg-surface-card border border-hairline/60 overflow-hidden">
          <div className="border-b border-hairline/60 bg-surface-elevated p-4 flex justify-between items-center">
            <span className="text-body-md font-semibold text-on-surface flex items-center gap-1.5"><MessageSquare className="w-4 h-4 text-primary" />Chat IA</span>
            <button onClick={() => fetchChat(token)} className="flex items-center gap-0.5 text-body-sm text-primary hover:text-primary/80">
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />Refrescar</button>
          </div>
          {chatSummary.map(item => (
            <div key={item.ip}>
              <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface-elevated/50 border-b border-hairline/60 transition-colors"
                onClick={() => toggleIpExpand(item.ip, 'chat')}>
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${expandedIp === item.ip ? 'bg-primary' : 'bg-muted/30'}`} />
                  <span className="font-mono text-body-md font-semibold text-primary">{item.ip}</span>
                  <span className="text-caption text-muted">{new Date(item.lastActive).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-body-md font-bold text-on-surface">{item.totalRequests}</span>
                  <span className="text-caption text-muted">consultas</span>
                  {expandedIp === item.ip ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
                </div>
              </div>
              {expandedIp === item.ip && (
                <div className="border-t border-hairline/60 bg-surface-elevated/30 p-4 pl-8">
                  {loadingIpLogs ? <div className="flex items-center gap-1.5 text-body-sm text-muted">
                    <div className="h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />Cargando...</div>
                  : <div className="space-y-1.5">
                    {ipLogs.map(l => (
                      <div key={l.id} className="rounded-lg bg-surface-card p-3 text-body-sm border border-hairline/30">
                        <div className="flex justify-between items-start mb-1.5">
                          <span className="bg-primary/10 text-primary rounded-sm px-2 py-0.5 text-caption font-medium border border-primary/30">
                            User: {l.details?.handle || 'Anon'}
                          </span>
                          <span className="text-caption text-muted">{new Date(l.timestamp).toLocaleString()}</span>
                        </div>
                        <div className="text-body whitespace-pre-wrap font-mono text-caption bg-surface-elevated/50 p-2 rounded-lg">
                          {l.details?.message || JSON.stringify(l.details)}
                        </div>
                      </div>
                    ))}
                  </div>}
                </div>
              )}
            </div>
          ))}
          {!chatSummary.length && <div className="p-8 text-center text-body-md text-muted"><MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-20" /><p>Sin consultas registradas.</p></div>}
        </div>}

        {view === 'announcements' && <div className="space-y-4">
          <div className="rounded-xl bg-surface-card p-5 border border-hairline/60">
            <h3 className="text-body-md font-semibold text-on-surface mb-4 flex items-center gap-1.5"><Megaphone className="w-5 h-5 text-primary" />Banner Global</h3>
            <div className="space-y-3">
              <input type="text" placeholder="Ej: Mantenimiento programado..."
                className="w-full h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
                value={bannerMsg} onChange={e => setBannerMsg(e.target.value)} />
              <div className="grid grid-cols-3 gap-2">
                <select value={bannerType} onChange={e => setBannerType(e.target.value)}
                  className="h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md">
                  <option value="info">ℹ️ Info</option>
                  <option value="warning">⚠️ Warning</option>
                  <option value="error">❌ Error</option>
                </select>
                <input type="number" min="1" value={bannerDuration} onChange={e => setBannerDuration(Number(e.target.value))}
                  className="h-10 rounded-lg bg-surface-elevated text-body border border-hairline/60 px-3 text-body-md" />
                <div className="flex gap-1">
                  <button onClick={setBannerHandler} className="flex-1 h-10 bg-primary text-on-primary text-btn rounded-lg hover:bg-primary-active transition-colors">Publicar</button>
                  {currentBanner && <button onClick={delBanner} className="h-10 px-3 rounded-lg border border-trading-down/30 text-trading-down hover:bg-trading-down/10 text-btn transition-colors">X</button>}
                </div>
              </div>
              {currentBanner && (
                <div className="rounded-lg bg-surface-elevated/50 p-3 border border-hairline/60">
                  <span className="text-caption uppercase font-semibold text-muted">Activo:</span>
                  <p className="text-body-md text-on-surface mt-0.5">{currentBanner.message}</p>
                </div>
              )}
            </div>
          </div>
          <CreateNotification token={token} onSuccess={() => {}} />
        </div>}
      </main>
    </div>
  );
}
