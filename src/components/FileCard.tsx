"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

interface FileItem {
  id: number;
  title: string;
  description: string | null;
  fileType: "pdf" | "paper" | "quiz";
  fileName: string;
  fileSize: number | null;
  downloadCount: number;
  createdAt: string | Date;
  driveViewLink: string;
  driveDownloadLink: string;
}

const typeConfig = {
  pdf: {
    label: "PDF",
    gradient: "from-blue-500 to-cyan-500",
    bg: "bg-blue-900/20",
    border: "border-blue-700/30",
    badge: "bg-blue-900/60 text-blue-300",
    icon: "📄",
  },
  paper: {
    label: "Paper",
    gradient: "from-emerald-500 to-teal-500",
    bg: "bg-emerald-900/20",
    border: "border-emerald-700/30",
    badge: "bg-emerald-900/60 text-emerald-300",
    icon: "📝",
  },
  quiz: {
    label: "Quiz",
    gradient: "from-violet-500 to-purple-500",
    bg: "bg-violet-900/20",
    border: "border-violet-700/30",
    badge: "bg-violet-900/60 text-violet-300",
    icon: "🧠",
  },
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileCard({ file }: { file: FileItem }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const config = typeConfig[file.fileType];

  const handleDownload = async () => {
    if (file.fileType === "quiz" && !session) {
      toast.error("Please sign in to access quizzes");
      router.push("/auth/signin");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId: file.id }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.requireAuth) {
          toast.error("Sign in required to access quizzes");
          router.push("/auth/signin");
          return;
        }
        throw new Error(data.error);
      }

      // Open download link
      window.open(data.downloadLink, "_blank");
      toast.success("Download started!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Download failed");
    } finally {
      setLoading(false);
    }
  };

  const handleView = async () => {
    if (file.fileType === "quiz" && !session) {
      toast.error("Please sign in to access quizzes");
      router.push("/auth/signin");
      return;
    }
    window.open(file.driveViewLink, "_blank");
  };

  return (
    <div
      className={`relative rounded-2xl border ${config.border} ${config.bg} backdrop-blur-sm p-5 flex flex-col gap-4 hover:scale-[1.02] transition-all duration-300 group`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center text-xl shadow-lg`}
          >
            {config.icon}
          </div>
          <div>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${config.badge}`}>
              {config.label}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-gray-400 text-xs">{file.downloadCount} downloads</div>
          {file.fileSize && (
            <div className="text-gray-500 text-xs">{formatBytes(file.fileSize)}</div>
          )}
        </div>
      </div>

      {/* Title & Description */}
      <div>
        <h3 className="text-white font-bold text-base leading-snug line-clamp-2">{file.title}</h3>
        {file.description && (
          <p className="text-gray-400 text-sm mt-1 line-clamp-2">{file.description}</p>
        )}
      </div>

      {/* Quiz lock notice */}
      {file.fileType === "quiz" && !session && (
        <div className="flex items-center gap-2 bg-violet-900/30 rounded-lg px-3 py-2 border border-violet-700/30">
          <span className="text-lg">🔒</span>
          <span className="text-violet-300 text-xs font-medium">Sign in required to access</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-auto">
        <button
          onClick={handleView}
          className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
        >
          View
        </button>
        <button
          onClick={handleDownload}
          disabled={loading}
          className={`flex-1 bg-gradient-to-r ${config.gradient} hover:opacity-90 text-white text-sm font-semibold py-2.5 rounded-xl transition-all shadow-lg disabled:opacity-50`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-1">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </span>
          ) : (
            "Download"
          )}
        </button>
      </div>
    </div>
  );
}
