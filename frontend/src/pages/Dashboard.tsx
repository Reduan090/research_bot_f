import React from "react";
import { useNavigate } from "react-router-dom";
import { TOOLS } from "../constants";
import { authService } from "../services/authService";

const Dashboard: React.FC = () => {
  const user = authService.getCurrentUser();
  const navigate = useNavigate();

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#1F2937]">Welcome, {user?.name ?? "Researcher"}!</h1>
          <p className="text-[#6B7280] mt-1 font-medium">Ready to enhance your academic output today?</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-primary-green/5 border border-primary-green/10 rounded-xl">
          <div className="w-2 h-2 bg-primary-green rounded-full animate-pulse"></div>
          <span className="text-xs font-bold text-primary-green uppercase tracking-widest">Integrity Engine Online</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {TOOLS.map((tool) => (
          <button
            key={tool.id}
            onClick={() => navigate(tool.path)}
            className="group bg-white p-6 rounded-2xl border border-[#E5E7EB] hover:border-primary-green transition-all hover:shadow-xl text-left"
          >
            <div className="w-12 h-12 bg-[#F9FAFB] rounded-xl flex items-center justify-center text-[#4B5563] mb-5 group-hover:bg-primary-green group-hover:text-white transition-all duration-300">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                {tool.icon}
              </svg>
            </div>
            <h3 className="text-lg font-bold text-[#1F2937]">{tool.name}</h3>
            <p className="text-xs text-[#6B7280] mt-2 line-clamp-2 font-medium leading-relaxed">{tool.description}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5E7EB] p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6 flex items-center justify-between">
            Recent Analysis Reports
            <button onClick={() => navigate("/history")} className="text-xs font-bold text-primary-green hover:underline">
              View All
            </button>
          </h2>
          <div className="space-y-5">
            {[
              { title: "Neuroscience_Abstract_v2.pdf", tool: "Plagiarism", score: "8%", date: "2 hours ago", status: "Clean" },
              { title: "Climate_Change_Report.docx", tool: "Grammar", score: "94%", date: "5 hours ago", status: "Optimized" },
              { title: "Thesis_Chapter_1.pdf", tool: "Paraphraser", score: "12%", date: "Yesterday", status: "Revised" },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-center justify-between p-4 rounded-xl border border-transparent hover:border-gray-100 hover:bg-[#F9FAFB] transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl border border-[#E5E7EB] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                    <svg className="w-6 h-6 text-primary-green" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="font-bold text-[#1F2937] text-sm">{item.title}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">{item.tool}</span>
                      <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                      <span className="text-[10px] font-bold text-[#9CA3AF] uppercase">{item.date}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-xs font-bold ${item.status === "Clean" ? "text-green-600" : "text-primary-green"}`}>
                    {item.status}
                  </div>
                  <div className="text-[10px] font-medium text-[#9CA3AF]">{item.score} Score</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6">Pro Metrics</h2>
          <div className="space-y-8">
            <div className="p-4 bg-[#F9FAFB] rounded-xl border border-gray-100">
              <div className="flex justify-between text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-3">
                <span>Usage Threshold</span>
                <span className="text-[#1F2937]">75% consumed</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-primary-green h-2 rounded-full transition-all duration-1000" style={{ width: "75%" }}></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-5 rounded-xl border border-[#E5E7EB] text-center hover:shadow-md transition-shadow">
                <div className="text-2xl font-extrabold text-[#1F2937]">12</div>
                <div className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mt-1">Documents</div>
              </div>
              <div className="bg-white p-5 rounded-xl border border-[#E5E7EB] text-center hover:shadow-md transition-shadow">
                <div className="text-2xl font-extrabold text-[#1F2937]">48</div>
                <div className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mt-1">Scans</div>
              </div>
            </div>

            <div className="pt-4">
              <button className="w-full bg-white border-2 border-primary-green text-primary-green font-bold py-3 rounded-xl hover:bg-primary-green hover:text-white transition-all shadow-lg shadow-primary-green/5">
                Upgrade to Institution Pro
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
