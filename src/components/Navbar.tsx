"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdmin = (session?.user as { isAdmin?: boolean })?.isAdmin;

  return (
    <nav className="fixed top-0 w-full z-50 bg-gray-900/95 backdrop-blur-md border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm">
              EH
            </div>
            <span className="text-xl font-black bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
              Exam Hacker
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-gray-300 hover:text-white text-sm font-medium transition-colors">
              Home
            </Link>
            <Link href="/#pdfs" className="text-gray-300 hover:text-white text-sm font-medium transition-colors">
              PDFs
            </Link>
            <Link href="/#papers" className="text-gray-300 hover:text-white text-sm font-medium transition-colors">
              Papers
            </Link>
            <Link href="/#quizzes" className="text-gray-300 hover:text-white text-sm font-medium transition-colors">
              Quizzes
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className="text-amber-400 hover:text-amber-300 text-sm font-semibold transition-colors"
              >
                Admin Panel
              </Link>
            )}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {session ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {session.user?.image ? (
                    <img src={session.user.image} alt="" className="w-8 h-8 rounded-full border border-violet-500" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-bold">
                      {session.user?.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-gray-300 text-sm font-medium">{session.user?.name?.split(" ")[0]}</span>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="bg-gray-700 hover:bg-gray-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/auth/signin"
                  className="text-gray-300 hover:text-white text-sm font-medium transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all shadow-lg shadow-violet-500/20"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-gray-400 hover:text-white"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden py-4 border-t border-gray-800 space-y-3">
            <Link href="/" className="block text-gray-300 hover:text-white text-sm font-medium py-2">Home</Link>
            <Link href="/#pdfs" className="block text-gray-300 hover:text-white text-sm font-medium py-2">PDFs</Link>
            <Link href="/#papers" className="block text-gray-300 hover:text-white text-sm font-medium py-2">Papers</Link>
            <Link href="/#quizzes" className="block text-gray-300 hover:text-white text-sm font-medium py-2">Quizzes</Link>
            {isAdmin && (
              <Link href="/admin" className="block text-amber-400 text-sm font-semibold py-2">Admin Panel</Link>
            )}
            {session ? (
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="w-full bg-gray-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
              >
                Sign Out
              </button>
            ) : (
              <div className="flex gap-3 pt-2">
                <Link href="/auth/signin" className="flex-1 text-center bg-gray-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
                  Sign In
                </Link>
                <Link href="/auth/signup" className="flex-1 text-center bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-lg">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
