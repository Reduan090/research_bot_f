import React from "react";
import { useNavigate } from "react-router-dom";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] px-4 py-12 font-inter">
      <div className="max-w-md w-full animate-in fade-in zoom-in duration-300">
        <div className="text-center mb-10">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-3 mb-6 group hover:opacity-90 transition-all"
          >
            <div className="w-12 h-12 bg-primary-green rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-xl shadow-primary-green/20 group-hover:scale-105 transition-transform">
              S
            </div>
            <span className="text-3xl font-extrabold text-[#1F2937] tracking-tight">ScholarAI</span>
          </button>
          <h1 className="text-2xl font-bold text-[#1F2937] tracking-tight">{title}</h1>
          <p className="text-[#6B7280] mt-2 font-medium">{subtitle}</p>
        </div>

        <div className="bg-white p-8 md:p-10 rounded-[1.25rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#E5E7EB]">
          {children}
        </div>

        <div className="mt-8 text-center text-sm text-[#9CA3AF]">
          <p>
            By continuing, you agree to ScholarAI&apos;s{" "}
            <button className="underline hover:text-primary-green">Terms of Service</button> and{" "}
            <button className="underline hover:text-primary-green">Privacy Policy</button>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
