"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface PublicStats {
  registeredUsers: number;
  pdfDownloads: number;
  paperDownloads: number;
  totalDownloads: number;
}

export default function Footer() {
  const [stats, setStats] = useState<PublicStats>({
    registeredUsers: 0,
    pdfDownloads: 0,
    paperDownloads: 0,
    totalDownloads: 0,
  });

  useEffect(() => {
    fetch("/api/stats/public")
      .then((r) => r.json())
      .then(setStats)
      .catch(() => {});
  }, []);

  return (
    <footer className="bg-gray-900 border-t border-gray-800 mt-20">
      {/* Stats Bar */}
      <div className="bg-gradient-to-r from-violet-900/40 to-indigo-900/40 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl font-black text-violet-400">{stats.registeredUsers.toLocaleString()}</div>
              <div className="text-gray-400 text-sm mt-1">Registered Users</div>
            </div>
            <div>
              <div className="text-3xl font-black text-indigo-400">{stats.pdfDownloads.toLocaleString()}</div>
              <div className="text-gray-400 text-sm mt-1">PDF Downloads</div>
            </div>
            <div>
              <div className="text-3xl font-black text-emerald-400">{stats.paperDownloads.toLocaleString()}</div>
              <div className="text-gray-400 text-sm mt-1">Paper Downloads</div>
            </div>
            <div>
              <div className="text-3xl font-black text-amber-400">{stats.totalDownloads.toLocaleString()}</div>
              <div className="text-gray-400 text-sm mt-1">Total Downloads</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm">
                EH
              </div>
              <span className="text-xl font-black bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                Exam Hacker
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Your ultimate study companion. Access PDFs, past papers, and quizzes to crush your exams.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link href="/" className="text-gray-400 hover:text-violet-400 text-sm transition-colors">Home</Link></li>
              <li><Link href="/#pdfs" className="text-gray-400 hover:text-violet-400 text-sm transition-colors">PDFs</Link></li>
              <li><Link href="/#papers" className="text-gray-400 hover:text-violet-400 text-sm transition-colors">Papers</Link></li>
              <li><Link href="/#quizzes" className="text-gray-400 hover:text-violet-400 text-sm transition-colors">Quizzes</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Account</h4>
            <ul className="space-y-2">
              <li><Link href="/auth/signin" className="text-gray-400 hover:text-violet-400 text-sm transition-colors">Sign In</Link></li>
              <li><Link href="/auth/signup" className="text-gray-400 hover:text-violet-400 text-sm transition-colors">Create Account</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} Exam Hacker. All rights reserved.
          </p>
          <p className="text-gray-600 text-xs">
            Contact: ureshrajakaruna202@gmail.com
          </p>
        </div>
      </div>
    </footer>
  );
}
