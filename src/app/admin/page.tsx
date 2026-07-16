"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import toast from "react-hot-toast";

type FileType = "pdf" | "paper" | "quiz";

interface User {
  id: number;
  name: string;
  email: string;
  provider: string;
  isAdmin: boolean;
  createdAt: string;
}

interface LoginLog {
  id: number;
  userId: number;
  userEmail: string;
  userName: string;
  provider: string;
  ipAddress: string | null;
  loginAt: string;
}

interface FileItem {
  id: number;
  title: string;
  fileType: FileType;
  fileName: string;
  downloadCount: number;
  createdAt: string;
  driveViewLink: string;
}

interface AdminStats {
  totalUsers: number;
  totalFiles: number;
  totalDownloads: number;
  pdfDownloads: number;
  paperDownloads: number;
  fileStats: { fileType: string; count: number }[];
  users: User[];
  loginLogs: LoginLog[];
  files: FileItem[];
}

const tabs = ["Overview", "Users", "Login Records", "Files", "Upload"] as const;
type Tab = (typeof tabs)[number];

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const isAdmin = (session?.user as { isAdmin?: boolean })?.isAdmin;

  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDesc, setUploadDesc] = useState("");
  const [uploadType, setUploadType] = useState<FileType>("pdf");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setStats(data);
    } catch {
      toast.error("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    } else if (status === "authenticated" && !isAdmin) {
      router.push("/");
    } else if (status === "authenticated" && isAdmin) {
      fetchStats();
    }
  }, [status, isAdmin, router, fetchStats]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !uploadTitle) {
      toast.error("Please fill all required fields");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", uploadFile);
    formData.append("title", uploadTitle);
    formData.append("description", uploadDesc);
    formData.append("fileType", uploadType);

    try {
      const res = await fetch("/api/files/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      toast.success("File uploaded successfully!");
      setUploadFile(null);
      setUploadTitle("");
      setUploadDesc("");
      fetchStats();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (fileId: number) => {
    if (!confirm("Are you sure you want to delete this file?")) return;

    try {
      const res = await fetch(`/api/files/delete?id=${fileId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("File deleted");
      fetchStats();
    } catch {
      toast.error("Failed to delete file");
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  const typeColors: Record<FileType, string> = {
    pdf: "bg-blue-900/60 text-blue-300",
    paper: "bg-emerald-900/60 text-emerald-300",
    quiz: "bg-violet-900/60 text-violet-300",
  };

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Admin Header */}
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-black text-xs">
                  EH
                </div>
                <span className="text-lg font-black bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent hidden sm:block">
                  Exam Hacker
                </span>
              </Link>
              <div className="h-6 w-px bg-gray-700" />
              <div className="flex items-center gap-2">
                <span className="bg-amber-400/20 text-amber-400 text-xs font-bold px-2 py-0.5 rounded-full border border-amber-400/30">
                  ADMIN
                </span>
                <span className="text-gray-300 text-sm font-medium hidden sm:block">Control Panel</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {session?.user?.image ? (
                <img src={session.user.image} alt="" className="w-8 h-8 rounded-full" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-bold">
                  {session?.user?.name?.charAt(0)}
                </div>
              )}
              <span className="text-gray-300 text-sm hidden sm:block">{session?.user?.name}</span>
              <Link href="/" className="text-gray-400 hover:text-white text-sm transition-colors">
                ← Back to Site
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-xl p-1 mb-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 min-w-max px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === tab
                  ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "Overview" && stats && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Users", value: stats.totalUsers, icon: "👥", color: "from-violet-500 to-purple-600" },
                { label: "Total Files", value: stats.totalFiles, icon: "📁", color: "from-blue-500 to-cyan-600" },
                { label: "Total Downloads", value: stats.totalDownloads, icon: "⬇️", color: "from-emerald-500 to-teal-600" },
                { label: "PDF Downloads", value: Number(stats.pdfDownloads) + Number(stats.paperDownloads), icon: "📊", color: "from-amber-500 to-orange-600" },
              ].map((stat) => (
                <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-xl mb-3`}>
                    {stat.icon}
                  </div>
                  <div className="text-3xl font-black text-white">{stat.value.toLocaleString()}</div>
                  <div className="text-gray-400 text-sm mt-1">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* File Type Breakdown */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h3 className="text-white font-bold text-lg mb-4">File Type Breakdown</h3>
              <div className="grid md:grid-cols-3 gap-4">
                {["pdf", "paper", "quiz"].map((type) => {
                  const stat = stats.fileStats.find((s) => s.fileType === type);
                  const count = stat?.count ?? 0;
                  const icons: Record<string, string> = { pdf: "📄", paper: "📝", quiz: "🧠" };
                  const colors: Record<string, string> = {
                    pdf: "from-blue-500 to-cyan-500",
                    paper: "from-emerald-500 to-teal-500",
                    quiz: "from-violet-500 to-purple-500",
                  };
                  return (
                    <div key={type} className="bg-gray-800 rounded-xl p-4 flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${colors[type]} flex items-center justify-center text-xl`}>
                        {icons[type]}
                      </div>
                      <div>
                        <div className="text-2xl font-black text-white">{count}</div>
                        <div className="text-gray-400 text-sm capitalize">{type} files</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Login Logs */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h3 className="text-white font-bold text-lg mb-4">Recent Login Activity</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left text-gray-400 font-medium py-2 pr-4">User</th>
                      <th className="text-left text-gray-400 font-medium py-2 pr-4">Email</th>
                      <th className="text-left text-gray-400 font-medium py-2 pr-4">Provider</th>
                      <th className="text-left text-gray-400 font-medium py-2">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.loginLogs.slice(0, 10).map((log) => (
                      <tr key={log.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                        <td className="py-3 pr-4 text-white font-medium">{log.userName}</td>
                        <td className="py-3 pr-4 text-gray-400">{log.userEmail}</td>
                        <td className="py-3 pr-4">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${log.provider === "google" ? "bg-blue-900/60 text-blue-300" : "bg-gray-700 text-gray-300"}`}>
                            {log.provider}
                          </span>
                        </td>
                        <td className="py-3 text-gray-400">{format(new Date(log.loginAt), "MMM d, HH:mm")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "Users" && stats && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-gray-800 flex items-center justify-between">
              <h3 className="text-white font-bold text-lg">All Users ({stats.users.length})</h3>
              <span className="text-gray-400 text-sm">Private — Admin Only</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="text-left text-gray-400 font-medium py-3 px-6">ID</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Name</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Email</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Provider</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Role</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                      <td className="py-4 px-6 text-gray-500">#{user.id}</td>
                      <td className="py-4 px-4 text-white font-medium">{user.name}</td>
                      <td className="py-4 px-4 text-gray-300">{user.email}</td>
                      <td className="py-4 px-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${user.provider === "google" ? "bg-blue-900/60 text-blue-300" : "bg-gray-700 text-gray-300"}`}>
                          {user.provider === "google" ? "🔵 Google" : "🔑 Password"}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        {user.isAdmin ? (
                          <span className="text-xs bg-amber-900/60 text-amber-300 px-2 py-0.5 rounded-full">Admin</span>
                        ) : (
                          <span className="text-xs bg-gray-700 text-gray-400 px-2 py-0.5 rounded-full">User</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-gray-400">{format(new Date(user.createdAt), "MMM d, yyyy")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Login Records Tab */}
        {activeTab === "Login Records" && stats && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-gray-800 flex items-center justify-between">
              <h3 className="text-white font-bold text-lg">Login Records ({stats.loginLogs.length})</h3>
              <span className="text-xs bg-red-900/40 text-red-400 border border-red-800/40 px-3 py-1 rounded-full">
                🔒 Private
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="text-left text-gray-400 font-medium py-3 px-6">User</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Email</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Provider</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">IP Address</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Login Time</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.loginLogs.map((log) => (
                    <tr key={log.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                      <td className="py-3 px-6 text-white font-medium">{log.userName}</td>
                      <td className="py-3 px-4 text-gray-300">{log.userEmail}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${log.provider === "google" ? "bg-blue-900/60 text-blue-300" : "bg-gray-700 text-gray-300"}`}>
                          {log.provider === "google" ? "🔵 Google" : "🔑 Password"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-500 font-mono text-xs">{log.ipAddress ?? "—"}</td>
                      <td className="py-3 px-4 text-gray-400">{format(new Date(log.loginAt), "MMM d, yyyy HH:mm:ss")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Files Tab */}
        {activeTab === "Files" && stats && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white font-bold text-lg">All Files ({stats.files.length})</h3>
              <button
                onClick={() => setActiveTab("Upload")}
                className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
              >
                + Upload New File
              </button>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-800">
                    <tr>
                      <th className="text-left text-gray-400 font-medium py-3 px-6">Title</th>
                      <th className="text-left text-gray-400 font-medium py-3 px-4">Type</th>
                      <th className="text-left text-gray-400 font-medium py-3 px-4">Downloads</th>
                      <th className="text-left text-gray-400 font-medium py-3 px-4">Uploaded</th>
                      <th className="text-left text-gray-400 font-medium py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.files.map((file) => (
                      <tr key={file.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                        <td className="py-3 px-6 text-white font-medium max-w-xs">
                          <div className="truncate">{file.title}</div>
                          <div className="text-gray-500 text-xs truncate">{file.fileName}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${typeColors[file.fileType]}`}>
                            {file.fileType}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-300">{file.downloadCount}</td>
                        <td className="py-3 px-4 text-gray-400">{format(new Date(file.createdAt), "MMM d, yyyy")}</td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <a
                              href={file.driveViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 rounded-lg transition-colors"
                            >
                              View
                            </a>
                            <button
                              onClick={() => handleDelete(file.id)}
                              className="text-xs bg-red-900/50 hover:bg-red-900 text-red-400 hover:text-red-300 px-3 py-1.5 rounded-lg transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Upload Tab */}
        {activeTab === "Upload" && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
              <h3 className="text-white font-bold text-xl mb-6">Upload New File</h3>

              <form onSubmit={handleUpload} className="space-y-6">
                {/* File Drop Zone */}
                <div
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                    dragOver
                      ? "border-violet-500 bg-violet-900/20"
                      : uploadFile
                      ? "border-emerald-500 bg-emerald-900/20"
                      : "border-gray-700 hover:border-gray-500"
                  }`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    const file = e.dataTransfer.files[0];
                    if (file) setUploadFile(file);
                  }}
                  onClick={() => document.getElementById("fileInput")?.click()}
                >
                  <input
                    id="fileInput"
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx,.ppt,.pptx"
                    onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                  />
                  {uploadFile ? (
                    <div>
                      <div className="text-4xl mb-2">✅</div>
                      <p className="text-emerald-400 font-semibold">{uploadFile.name}</p>
                      <p className="text-gray-400 text-sm mt-1">
                        {(uploadFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setUploadFile(null); }}
                        className="mt-2 text-gray-500 hover:text-red-400 text-xs transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="text-4xl mb-3">📤</div>
                      <p className="text-gray-300 font-medium">Drop your file here</p>
                      <p className="text-gray-500 text-sm mt-1">or click to browse</p>
                      <p className="text-gray-600 text-xs mt-2">PDF, DOC, DOCX, PPT, PPTX</p>
                    </div>
                  )}
                </div>

                {/* File Type */}
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-3">File Category</label>
                  <div className="grid grid-cols-3 gap-3">
                    {([["pdf", "📄", "PDF"], ["paper", "📝", "Paper"], ["quiz", "🧠", "Quiz"]] as const).map(([type, icon, label]) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setUploadType(type)}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                          uploadType === type
                            ? "border-violet-500 bg-violet-900/30 text-violet-300"
                            : "border-gray-700 text-gray-400 hover:border-gray-500"
                        }`}
                      >
                        <span className="text-2xl">{icon}</span>
                        <span className="text-sm font-semibold">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Title *</label>
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    required
                    placeholder="e.g. Mathematics Past Paper 2024"
                    className="w-full bg-gray-800 border border-gray-700 focus:border-violet-500 text-white placeholder-gray-500 rounded-xl px-4 py-3 outline-none transition-colors"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Description (optional)</label>
                  <textarea
                    value={uploadDesc}
                    onChange={(e) => setUploadDesc(e.target.value)}
                    rows={3}
                    placeholder="Briefly describe this file..."
                    className="w-full bg-gray-800 border border-gray-700 focus:border-violet-500 text-white placeholder-gray-500 rounded-xl px-4 py-3 outline-none transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={uploading || !uploadFile || !uploadTitle}
                  className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Uploading to Google Drive...
                    </span>
                  ) : (
                    "Upload File to Google Drive"
                  )}
                </button>
              </form>

              <div className="mt-6 p-4 bg-amber-900/20 border border-amber-700/30 rounded-xl">
                <p className="text-amber-300 text-sm font-medium">⚡ Google Drive Integration</p>
                <p className="text-amber-200/70 text-xs mt-1">
                  Files are uploaded directly to your Google Drive folder and shared publicly for download.
                  Configure your Google Service Account credentials in the .env file.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
