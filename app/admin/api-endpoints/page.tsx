"use client";

import { useMemo, useState } from "react";
import {
  Server,
  Search,
  Copy,
  Check,
  Play,
  X,
  Shield,
  Globe,
  CheckCircle2,
  Clock,
} from "lucide-react";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "POST/PUT/DELETE" | "PUT/DELETE";
type EndpointStatus = "Dibuat" | "Belum dibuat";

interface ApiEndpointItem {
  id: number;
  module: string;
  method: HttpMethod;
  path: string;
  purpose: string;
  paramsOrBody: string;
  auditLog: string;
  access: string;
  status: EndpointStatus;
  notes?: string;
}

const API_ENDPOINTS_DATA: ApiEndpointItem[] = [
  {
    id: 1,
    module: "Announcement",
    method: "GET",
    path: "/api/v1/announcements",
    purpose: "Daftar pengumuman",
    paramsOrBody: "Query: category_id, status",
    auditLog: "-",
    access: "Publik",
    status: "Dibuat",
  },
  {
    id: 2,
    module: "Announcement",
    method: "GET",
    path: "/api/v1/announcements/:id",
    purpose: "Detail pengumuman",
    paramsOrBody: "Param: id",
    auditLog: "-",
    access: "Publik",
    status: "Dibuat",
  },
  {
    id: 3,
    module: "Announcement",
    method: "POST",
    path: "/api/v1/announcements",
    purpose: "Tambah pengumuman",
    paramsOrBody: "Body: title, content, status, category_id, publish_at",
    auditLog: "ANNOUNCEMENT_PUBLISHED",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 4,
    module: "Announcement",
    method: "PUT",
    path: "/api/v1/announcements/:id",
    purpose: "Ubah pengumuman",
    paramsOrBody: "Param: id; Body sama dengan POST",
    auditLog: "ANNOUNCEMENT_UPDATED",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 5,
    module: "Announcement",
    method: "DELETE",
    path: "/api/v1/announcements/:id",
    purpose: "Hapus pengumuman",
    paramsOrBody: "Param: id",
    auditLog: "ANNOUNCEMENT_DELETED",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 6,
    module: "Event",
    method: "GET",
    path: "/api/v1/events",
    purpose: "Daftar agenda",
    paramsOrBody: "Query: location, status, page, limit",
    auditLog: "-",
    access: "Publik",
    status: "Dibuat",
  },
  {
    id: 7,
    module: "Event",
    method: "GET",
    path: "/api/v1/events/:id",
    purpose: "Detail agenda",
    paramsOrBody: "Param: id",
    auditLog: "-",
    access: "Publik",
    status: "Dibuat",
  },
  {
    id: 8,
    module: "Event",
    method: "POST",
    path: "/api/v1/events",
    purpose: "Tambah agenda",
    paramsOrBody: "Body: title, description, location, start_at, end_at, status",
    auditLog: "EVENT_CREATED",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 9,
    module: "Event",
    method: "PUT",
    path: "/api/v1/events/:id",
    purpose: "Ubah agenda",
    paramsOrBody: "Param: id; Body sama dengan POST",
    auditLog: "EVENT_UPDATED",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 10,
    module: "Event",
    method: "DELETE",
    path: "/api/v1/events/:id",
    purpose: "Hapus agenda",
    paramsOrBody: "Param: id",
    auditLog: "EVENT_DELETED",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 11,
    module: "Audit log",
    method: "GET",
    path: "/api/v1/audit-logs",
    purpose: "Riwayat log",
    paramsOrBody: "Query: action, entity_type, entity_id, page, limit",
    auditLog: "-",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 12,
    module: "Organisasi",
    method: "GET",
    path: "/api/v1/organization",
    purpose: "Profil organisasi (tunggal)",
    paramsOrBody: "Query: name",
    auditLog: "-",
    access: "Publik",
    status: "Dibuat",
  },
  {
    id: 13,
    module: "Organisasi",
    method: "PUT",
    path: "/api/v1/organization",
    purpose: "Ubah profil organisasi",
    paramsOrBody: "Body: name, description, vision, mission, email, logo_url",
    auditLog: "ORGANIZATION_UPDATED",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 14,
    module: "Departemen",
    method: "GET",
    path: "/api/v1/departments",
    purpose: "Daftar bidang",
    paramsOrBody: "Query: name, page, limit",
    auditLog: "-",
    access: "Publik",
    status: "Dibuat",
  },
  {
    id: 15,
    module: "Departemen",
    method: "GET",
    path: "/api/v1/departments/:id",
    purpose: "Detail bidang",
    paramsOrBody: "Param: id",
    auditLog: "-",
    access: "Publik",
    status: "Belum dibuat",
    notes: "Endpoint detail bidang belum diimplementasikan",
  },
  {
    id: 16,
    module: "Departemen",
    method: "POST/PUT/DELETE",
    path: "/api/v1/departments/[:id]",
    purpose: "CRUD bidang",
    paramsOrBody: "Body: name, description, contact_email",
    auditLog: "DEPARTMENT_CREATED / _UPDATED / _DELETED",
    access: "Admin",
    status: "Belum dibuat",
    notes: "Endpoint CRUD bidang belum diimplementasikan",
  },
  {
    id: 17,
    module: "Kategori",
    method: "GET",
    path: "/api/v1/categories",
    purpose: "Daftar kategori (dropdown)",
    paramsOrBody: "Query: name",
    auditLog: "-",
    access: "Publik",
    status: "Dibuat",
  },
  {
    id: 18,
    module: "Rekrutmen",
    method: "POST",
    path: "/api/v1/member-applications",
    purpose: "Pendaftaran publik",
    paramsOrBody: "Body: full_name, email, phone_number",
    auditLog: "APPLICATION_SUBMITTED",
    access: "Publik",
    status: "Dibuat",
  },
  {
    id: 19,
    module: "Rekrutmen",
    method: "GET",
    path: "/api/v1/member-applications",
    purpose: "Daftar pendaftar untuk ditinjau",
    paramsOrBody: "Query: status, search, page, limit",
    auditLog: "-",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 20,
    module: "Rekrutmen",
    method: "POST",
    path: "/api/v1/member-applications/:id/approve",
    purpose: "Setujui pendaftar",
    paramsOrBody: "Param: id",
    auditLog: "APPLICATION_APPROVED",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 21,
    module: "Rekrutmen",
    method: "POST",
    path: "/api/v1/member-applications/:id/reject",
    purpose: "Tolak pendaftar",
    paramsOrBody: "Param: id; Body opsional: reason",
    auditLog: "APPLICATION_REJECTED",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 22,
    module: "Anggota",
    method: "GET",
    path: "/api/v1/members",
    purpose: "Daftar kader aktif",
    paramsOrBody: "Query: search, page, limit",
    auditLog: "-",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 23,
    module: "Anggota",
    method: "GET",
    path: "/api/v1/members/:id",
    purpose: "Detail anggota",
    paramsOrBody: "Param: id",
    auditLog: "-",
    access: "Admin",
    status: "Belum dibuat",
    notes: "Endpoint detail anggota belum diimplementasikan",
  },
  {
    id: 24,
    module: "Anggota",
    method: "PUT/DELETE",
    path: "/api/v1/members/:id",
    purpose: "Ubah / hapus anggota",
    paramsOrBody: "Param: id",
    auditLog: "MEMBER_UPDATED / MEMBER_DELETED",
    access: "Admin",
    status: "Belum dibuat",
    notes: "Usulan pengembangan lanjutan",
  },
  {
    id: 25,
    module: "Auth",
    method: "POST",
    path: "/api/v1/auth/login",
    purpose: "Autentikasi admin & set cookie sesi",
    paramsOrBody: "Body: email, password",
    auditLog: "-",
    access: "Publik",
    status: "Dibuat",
  },
  {
    id: 26,
    module: "Auth",
    method: "POST",
    path: "/api/v1/auth/logout",
    purpose: "Hapus cookie sesi admin",
    paramsOrBody: "-",
    auditLog: "-",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 27,
    module: "Auth",
    method: "GET",
    path: "/api/v1/auth/me",
    purpose: "Profil sesi admin aktif",
    paramsOrBody: "-",
    auditLog: "-",
    access: "Admin",
    status: "Dibuat",
  },
  {
    id: 28,
    module: "System",
    method: "GET",
    path: "/api/health",
    purpose: "Cek kesehatan server & koneksi DB",
    paramsOrBody: "-",
    auditLog: "-",
    access: "Publik",
    status: "Dibuat",
  },
];

const METHOD_BADGE: Record<HttpMethod, string> = {
  GET: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800/60",
  POST: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800/60",
  PUT: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60",
  DELETE: "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 border-red-200 dark:border-red-800/60",
  "POST/PUT/DELETE": "bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300 border-orange-200 dark:border-orange-800/60",
  "PUT/DELETE": "bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700",
};

export default function AdminApiEndpointsPage() {
  const [search, setSearch] = useState("");
  const [selectedModule, setSelectedModule] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | EndpointStatus>("ALL");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const [testResult, setTestResult] = useState<{
    path: string;
    status: number | string;
    body: string;
  } | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const modules = useMemo(
    () => ["ALL", ...Array.from(new Set(API_ENDPOINTS_DATA.map((e) => e.module)))],
    []
  );

  const filteredEndpoints = useMemo(() => {
    const q = search.trim().toLowerCase();
    return API_ENDPOINTS_DATA.filter((item) => {
      if (selectedModule !== "ALL" && item.module !== selectedModule) return false;
      if (selectedStatus !== "ALL" && item.status !== selectedStatus) return false;
      if (!q) return true;
      return (
        item.path.toLowerCase().includes(q) ||
        item.purpose.toLowerCase().includes(q) ||
        item.module.toLowerCase().includes(q) ||
        item.auditLog.toLowerCase().includes(q)
      );
    });
  }, [search, selectedModule, selectedStatus]);

  const stats = useMemo(() => {
    const total = API_ENDPOINTS_DATA.length;
    const ready = API_ENDPOINTS_DATA.filter((e) => e.status === "Dibuat").length;
    const pending = total - ready;
    const adminOnly = API_ENDPOINTS_DATA.filter((e) => e.access === "Admin").length;
    return { total, ready, pending, adminOnly };
  }, []);

  const handleCopyPath = async (id: number, path: string) => {
    try {
      await navigator.clipboard.writeText(path);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Abaikan jika clipboard diblokir
    }
  };

  const handleTestGet = async (path: string) => {
    setIsTesting(true);
    setTestResult({ path, status: "Loading...", body: "" });
    try {
      const res = await fetch(path, { credentials: "include" });
      const text = await res.text();
      let formatted = text;
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // Biarkan teks mentah jika bukan JSON
      }
      setTestResult({
        path,
        status: `${res.status} ${res.statusText}`,
        body: formatted,
      });
    } catch (err) {
      setTestResult({
        path,
        status: "Network Error",
        body: err instanceof Error ? err.message : "Gagal menghubungi endpoint",
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white flex items-center gap-2.5">
            <Server className="w-5 h-5 text-red-600" />
            Dokumentasi & Status API Endpoint
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Daftar kontrak REST API backend Next.js (<code className="font-mono">/api/v1/*</code>), hak akses, log audit, dan uji cepat endpoint GET.
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-950 border border-black/[0.06] dark:border-white/[0.07]">
          <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Total Endpoint
          </p>
          <p className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">
            {stats.total}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-950 border border-black/[0.06] dark:border-white/[0.07]">
          <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Sudah Dibuat
          </p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {stats.ready}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-950 border border-black/[0.06] dark:border-white/[0.07]">
          <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Belum Dibuat
          </p>
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
            {stats.pending}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-950 border border-black/[0.06] dark:border-white/[0.07]">
          <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Khusus Admin
          </p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
            {stats.adminOnly}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-zinc-950 border border-black/[0.06] dark:border-white/[0.07] flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari path, modul, fungsi, atau aksi audit..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <select
          value={selectedModule}
          onChange={(e) => setSelectedModule(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
        >
          {modules.map((mod) => (
            <option key={mod} value={mod}>
              {mod === "ALL" ? "Semua Modul" : mod}
            </option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) =>
            setSelectedStatus(e.target.value as "ALL" | EndpointStatus)
          }
          className="px-3 py-2 text-xs rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
        >
          <option value="ALL">Semua Status</option>
          <option value="Dibuat">Dibuat</option>
          <option value="Belum dibuat">Belum dibuat</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-zinc-950 border border-black/[0.06] dark:border-white/[0.07] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-900/70 border-b border-black/[0.06] dark:border-white/[0.06] text-zinc-500 dark:text-zinc-400">
              <tr>
                <th className="py-3 px-4 font-semibold">#</th>
                <th className="py-3 px-4 font-semibold">Modul</th>
                <th className="py-3 px-4 font-semibold">Method</th>
                <th className="py-3 px-4 font-semibold">Path</th>
                <th className="py-3 px-4 font-semibold">Fungsi & Parameter</th>
                <th className="py-3 px-4 font-semibold">Log Audit</th>
                <th className="py-3 px-4 font-semibold">Akses</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.05]">
              {filteredEndpoints.map((ep) => {
                const isTestableGet =
                  ep.method === "GET" &&
                  ep.status === "Dibuat" &&
                  !ep.path.includes(":");
                return (
                  <tr
                    key={ep.id}
                    className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors align-top"
                  >
                    <td className="py-3 px-4 font-mono text-zinc-400">
                      {ep.id}
                    </td>
                    <td className="py-3 px-4 font-semibold text-zinc-800 dark:text-zinc-200 whitespace-nowrap">
                      {ep.module}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${METHOD_BADGE[ep.method]}`}
                      >
                        {ep.method}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                      {ep.path}
                    </td>
                    <td className="py-3 px-4 min-w-[220px]">
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                        {ep.purpose}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono mt-0.5">
                        {ep.paramsOrBody}
                      </p>
                      {ep.notes && (
                        <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                          {ep.notes}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      {ep.auditLog === "-" ? (
                        <span className="text-zinc-400">-</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-amber-300">
                          {ep.auditLog}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                          ep.access === "Admin"
                            ? "text-red-600 dark:text-red-400"
                            : "text-emerald-700 dark:text-emerald-400"
                        }`}
                      >
                        {ep.access === "Admin" ? (
                          <Shield className="w-3 h-3" />
                        ) : (
                          <Globe className="w-3 h-3" />
                        )}
                        {ep.access}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {ep.status === "Dibuat" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-3 h-3" />
                          Dibuat
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                          <Clock className="w-3 h-3" />
                          Belum dibuat
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleCopyPath(ep.id, ep.path)}
                          title="Salin path"
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                          {copiedId === ep.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {isTestableGet && (
                          <button
                            type="button"
                            onClick={() => handleTestGet(ep.path)}
                            disabled={isTesting}
                            title="Uji GET endpoint"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-amber-300 hover:bg-red-100 dark:hover:bg-red-950/70 transition-colors cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            Uji
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredEndpoints.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="py-10 text-center text-xs text-zinc-500 dark:text-zinc-400"
                  >
                    Tidak ada endpoint yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Response Preview Panel */}
      {testResult && (
        <div className="rounded-2xl bg-zinc-950 text-zinc-100 border border-white/[0.08] overflow-hidden shadow-xl">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-zinc-900/80">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-300 font-bold">
                GET
              </span>
              <span className="text-zinc-200">{testResult.path}</span>
              <span className="text-amber-400 font-semibold">
                ({testResult.status})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setTestResult(null)}
              className="p-1 text-zinc-400 hover:text-white rounded-lg cursor-pointer"
              aria-label="Tutup hasil uji"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <pre className="p-4 text-[11px] font-mono overflow-x-auto max-h-80 text-emerald-300 leading-relaxed">
            {testResult.body || "Memuat respons..."}
          </pre>
        </div>
      )}
    </div>
  );
}
