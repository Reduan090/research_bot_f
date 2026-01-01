import React, { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { TOOLS } from "../constants";
import { authService } from "../services/authService";

interface LandingProps {
  section?: "features" | "about";
}

const Landing: React.FC<LandingProps> = ({ section }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (section) {
      const element = document.getElementById(section);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [section, location.pathname]);

  const handleNav = (path: string) => {
    setIsMenuOpen(false);
    navigate(path);
  };

  const handleToolClick = (toolPath: string) => {
    if (authService.isAuthenticated()) {
      navigate(toolPath);
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="bg-white min-h-screen text-[#0F172A]">
      <nav className="fixed top-0 left-0 right-0 h-20 bg-[#F3FFF6]/85 backdrop-blur-md border-b border-[#0F172A]/10 z-50">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          <button onClick={() => handleNav("/")} className="flex items-center gap-2">
            <span
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-[#0F172A]/10 text-green-600 shadow-sm"
              aria-hidden="true"
            >
              <BookOpen className="w-5 h-5" />
            </span>
            <span className="text-xl font-bold tracking-tight">Scholar AI</span>
          </button>

          <div className="hidden md:flex items-center gap-10 text-sm font-semibold text-[#0F172A]/80">
            <button
              onClick={() => handleNav("/features")}
              className="hover:text-green-600 transition-colors duration-200"
            >
              Features
            </button>
            <button
              onClick={() => handleNav("/about")}
              className="hover:text-green-600 transition-colors duration-200"
            >
              About
            </button>
            <button
              onClick={() => handleNav("/login")}
              className="border border-[#0F172A]/15 bg-white/70 text-[#0F172A] px-5 py-2.5 rounded-xl hover:border-[#0F172A]/25 hover:text-green-600 transition-all duration-200 hover:shadow-sm"
            >
              Login
            </button>
          </div>

          <button className="md:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            <svg className="w-6 h-6 text-[#4B5563]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d={isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16m-7 6h7"}
              />
            </svg>
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 right-0 bg-white border-b border-[#0F172A]/10 p-4 flex flex-col gap-2 shadow-xl">
            <button
              onClick={() => handleNav("/features")}
              className="text-left py-2 px-3 rounded-lg font-semibold text-[#0F172A]/80 hover:bg-green-600/10 hover:text-green-600 transition-colors duration-200"
            >
              Features
            </button>
            <button
              onClick={() => handleNav("/about")}
              className="text-left py-2 px-3 rounded-lg font-semibold text-[#0F172A]/80 hover:bg-green-600/10 hover:text-green-600 transition-colors duration-200"
            >
              About
            </button>
            <button
              onClick={() => handleNav("/login")}
              className="text-left py-2 px-3 rounded-lg font-semibold text-[#0F172A]/80 hover:bg-green-600/10 hover:text-green-600 transition-colors duration-200"
            >
              Login
            </button>
          </div>
        )}
      </nav>

      <section className="pt-36 pb-20 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
              Calm research.
              <br />
              Faster writing.
              <br />
              <span className="text-green-600">Better citations.</span>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-[#0F172A]/70 max-w-2xl">
              Scholar AI is a focused research assistant for students and academics—designed for clarity, integrity, and
              a distraction-free workflow.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => handleNav("/register")}
                className="bg-green-600 text-white px-10 py-4 rounded-2xl text-lg font-bold hover:bg-green-700 transition-colors shadow-lg shadow-green-600/10"
              >
                Start Free Trial
              </button>
              <button
                onClick={() => handleNav("/features")}
                className="bg-white/70 border border-ink/10 text-ink px-10 py-4 rounded-2xl text-lg font-bold hover:border-ink/20 hover:shadow-sm transition-all"
              >
                Explore Tools
              </button>
            </div>

            <div className="mt-10 flex flex-wrap gap-3 text-sm text-ink/60">
              {["Evidence-aware", "Citation-friendly", "Academic tone", "Private by default"].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1.5 rounded-full bg-white/70 border border-ink/10"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/75 border border-[#0F172A]/10 shadow-xl shadow-black/5 p-6">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-ink">Research Workspace</div>
                <div className="text-xs text-ink/50">Preview</div>
              </div>

              <div className="mt-5 rounded-2xl border border-[#0F172A]/10 bg-white/60 px-4 py-3">
                <div className="text-xs text-[#0F172A]/50">Ask a paper</div>
                <div className="mt-1 text-sm font-medium text-[#0F172A]/80">“Summarize the key contributions and limitations.”</div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {["AI Writer", "Citation Manager", "Plagiarism Check", "Document Chat"].map((label) => (
                  <div key={label} className="rounded-2xl bg-white border border-[#0F172A]/10 p-4">
                    <div className="text-xs text-[#0F172A]/50">Module</div>
                    <div className="mt-1 font-semibold text-[#0F172A]/80">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold">Complete Research Toolkit</h2>
            <p className="text-[#0F172A]/65 mt-4 max-w-xl mx-auto">
              Each tool is designed to assist with specific stages of your academic writing and research workflow.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TOOLS.map((tool) => (
              <button
                key={tool.id}
                onClick={() => handleToolClick(tool.path)}
                className="bg-white/75 p-8 rounded-3xl border border-ink/10 shadow-sm hover:shadow-xl hover:border-green-600/25 transition-all text-left group hover:scale-[1.02]"
              >
                <div className="w-12 h-12 bg-green-600/10 rounded-2xl flex items-center justify-center text-green-600 mb-6 group-hover:scale-110 transition-transform">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    {tool.icon}
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2 text-[#0F172A]">{tool.name}</h3>
                <p className="text-[#0F172A]/65 text-sm leading-relaxed">{tool.description}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="py-24 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Built for Academic Integrity</h2>
            <p className="text-[#0F172A]/70 text-lg leading-relaxed mb-8">
              ScholarAI isn&apos;t just another chatbot. It&apos;s a structured platform that maps directly to the needs of
              students and researchers, ensuring citations are handled properly.
            </p>
            <div className="space-y-4">
              {[
                "Context-aware RAG for document analysis",
                "Advanced plagiarism detection logic",
                "Format-specific citation generators",
                "Minimalist, distraction-free interface",
              ].map((text) => (
                <div key={text} className="flex items-center gap-4">
                  <div className="w-7 h-7 bg-green-600/10 rounded-full flex items-center justify-center text-green-600">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="font-medium text-[#0F172A]/75">{text}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <div className="bg-white/75 aspect-video rounded-3xl overflow-hidden border border-[#0F172A]/10 shadow-2xl shadow-black/5 relative">
              <img
                src="https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=800"
                alt="Research Workspace"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-white/70 border-t border-[#0F172A]/10 py-16 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <button onClick={() => handleNav("/")} className="flex items-center gap-2">
            <span
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white border border-[#0F172A]/10 text-green-600 shadow-sm"
              aria-hidden="true"
            >
              <BookOpen className="w-5 h-5" />
            </span>
            <span className="text-xl font-bold text-[#0F172A]">Scholar AI</span>
          </button>
          <div className="flex gap-8 text-sm font-semibold text-[#0F172A]/50">
            <button onClick={() => handleNav("/features")} className="hover:text-green-600 transition-colors duration-200">
              Tools
            </button>
            <button onClick={() => handleNav("/about")} className="hover:text-green-600 transition-colors duration-200">
              Mission
            </button>
            <a
              href="https://ai.google.dev/gemini-api/docs/billing"
              target="_blank"
              rel="noreferrer"
              className="hover:text-green-600 transition-colors duration-200"
            >
              Billing API
            </a>
          </div>
          <p className="text-sm text-[#0F172A]/50">© 2024 ScholarAI Assistant</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
