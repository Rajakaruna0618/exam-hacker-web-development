import { db } from "@/db";
import { files } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FileCard from "@/components/FileCard";

async function getFiles(type: "pdf" | "paper" | "quiz") {
  return db.query.files.findMany({
    where: eq(files.fileType, type),
    orderBy: [desc(files.createdAt)],
  });
}

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [pdfs, papers, quizzes] = await Promise.all([
    getFiles("pdf"),
    getFiles("paper"),
    getFiles("quiz"),
  ]);

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/hero-bg.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-gray-950/60 via-gray-950/70 to-gray-950" />

        {/* Glow effects */}
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-violet-900/40 border border-violet-700/50 rounded-full px-4 py-2 text-violet-300 text-sm font-medium mb-8 backdrop-blur-sm">
            <span className="w-2 h-2 bg-violet-400 rounded-full animate-pulse" />
            Your Ultimate Study Resource
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white leading-tight mb-6">
            Crack Your Exams with{" "}
            <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Exam Hacker
            </span>
          </h1>

          <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Access premium PDFs, past papers, and interactive quizzes. Study smarter, not harder.
            Everything you need to dominate your exams — in one place.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="#pdfs"
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold px-8 py-4 rounded-2xl text-lg transition-all shadow-2xl shadow-violet-500/30 hover:shadow-violet-500/50"
            >
              Browse Resources
            </a>
            <a
              href="/auth/signup"
              className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white font-bold px-8 py-4 rounded-2xl text-lg transition-all"
            >
              Get Free Access
            </a>
          </div>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-3 mt-12">
            <div className="flex items-center gap-2 bg-gray-900/60 backdrop-blur-sm border border-gray-700 rounded-full px-4 py-2 text-sm text-gray-300">
              <span>📄</span> Free PDF Downloads
            </div>
            <div className="flex items-center gap-2 bg-gray-900/60 backdrop-blur-sm border border-gray-700 rounded-full px-4 py-2 text-sm text-gray-300">
              <span>📝</span> Past Papers
            </div>
            <div className="flex items-center gap-2 bg-gray-900/60 backdrop-blur-sm border border-gray-700 rounded-full px-4 py-2 text-sm text-gray-300">
              <span>🧠</span> Smart Quizzes
            </div>
            <div className="flex items-center gap-2 bg-gray-900/60 backdrop-blur-sm border border-gray-700 rounded-full px-4 py-2 text-sm text-gray-300">
              <span>🔐</span> Secure Access
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4">How It Works</h2>
            <p className="text-gray-400 max-w-xl mx-auto">Get started in seconds and access all study materials instantly</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                icon: "📋",
                title: "Create Your Account",
                desc: "Sign up with email or Google in seconds. Free forever.",
                color: "from-violet-500 to-purple-600",
              },
              {
                step: "02",
                icon: "🔍",
                title: "Browse Resources",
                desc: "Explore PDFs, past papers, and quizzes organized by category.",
                color: "from-indigo-500 to-blue-600",
              },
              {
                step: "03",
                icon: "⬇️",
                title: "Download & Study",
                desc: "Download PDFs and papers instantly. Access quizzes after sign-in.",
                color: "from-emerald-500 to-teal-600",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-7 flex flex-col gap-4 hover:border-gray-600 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-2xl shadow-lg`}
                  >
                    {item.icon}
                  </div>
                  <span className="text-5xl font-black text-gray-800">{item.step}</span>
                </div>
                <h3 className="text-white font-bold text-lg">{item.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PDFs Section */}
      <section id="pdfs" className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-2xl shadow-lg">
              📄
            </div>
            <div>
              <h2 className="text-3xl font-black text-white">PDF Resources</h2>
              <p className="text-gray-400 text-sm">Free to download — no sign-in needed</p>
            </div>
            <div className="ml-auto bg-blue-900/40 border border-blue-700/40 text-blue-300 text-sm font-semibold px-4 py-1.5 rounded-full">
              {pdfs.length} files
            </div>
          </div>

          {pdfs.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <div className="text-5xl mb-4">📂</div>
              <p className="text-lg">No PDFs uploaded yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {pdfs.map((file) => (
                <FileCard key={file.id} file={file} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Papers Section */}
      <section id="papers" className="py-16 px-4 bg-gray-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-2xl shadow-lg">
              📝
            </div>
            <div>
              <h2 className="text-3xl font-black text-white">Past Papers</h2>
              <p className="text-gray-400 text-sm">Free to download — no sign-in needed</p>
            </div>
            <div className="ml-auto bg-emerald-900/40 border border-emerald-700/40 text-emerald-300 text-sm font-semibold px-4 py-1.5 rounded-full">
              {papers.length} files
            </div>
          </div>

          {papers.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <div className="text-5xl mb-4">📂</div>
              <p className="text-lg">No papers uploaded yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {papers.map((file) => (
                <FileCard key={file.id} file={file} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quizzes Section */}
      <section id="quizzes" className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-2xl shadow-lg">
              🧠
            </div>
            <div>
              <h2 className="text-3xl font-black text-white">Quizzes</h2>
              <p className="text-gray-400 text-sm">Sign-in required to access</p>
            </div>
            <div className="ml-auto bg-violet-900/40 border border-violet-700/40 text-violet-300 text-sm font-semibold px-4 py-1.5 rounded-full">
              {quizzes.length} files
            </div>
          </div>

          {quizzes.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <div className="text-5xl mb-4">📂</div>
              <p className="text-lg">No quizzes uploaded yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {quizzes.map((file) => (
                <FileCard key={file.id} file={file} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative bg-gradient-to-r from-violet-900 to-indigo-900 rounded-3xl p-10 text-center overflow-hidden border border-violet-700/50">
            <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
                Ready to Hack Your Exams? 🚀
              </h2>
              <p className="text-violet-200 text-lg mb-8 max-w-xl mx-auto">
                Join thousands of students already using Exam Hacker to study smarter and score higher.
              </p>
              <a
                href="/auth/signup"
                className="inline-block bg-white text-violet-900 font-black px-10 py-4 rounded-2xl text-lg hover:bg-violet-50 transition-colors shadow-2xl"
              >
                Get Started Free →
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
