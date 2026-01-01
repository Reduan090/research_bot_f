import React, { useState } from "react";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const InputField: React.FC<InputFieldProps> = ({ label, error, ...props }) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-semibold text-[#374151]">{label}</label>
    <input
      {...props}
      className={`w-full px-4 py-3 rounded-xl border transition-all outline-none text-[#1F2937] ${
        error
          ? "border-red-300 bg-red-50 focus:border-red-500"
          : "border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5"
      }`}
    />
    {error && <p className="text-xs font-medium text-red-500 mt-1">{error}</p>}
  </div>
);

export const PasswordField: React.FC<InputFieldProps> = ({ label, error, ...props }) => {
  const [show, setShow] = useState(false);

  return (
    <div className="space-y-1.5 relative">
      <label className="block text-sm font-semibold text-[#374151]">{label}</label>
      <div className="relative">
        <input
          {...props}
          type={show ? "text" : "password"}
          className={`w-full px-4 py-3 rounded-xl border transition-all outline-none text-[#1F2937] pr-12 ${
            error
              ? "border-red-300 bg-red-50 focus:border-red-500"
              : "border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5"
          }`}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-primary-green transition-colors"
        >
          {show ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"
              />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
          )}
        </button>
      </div>
      {error && <p className="text-xs font-medium text-red-500 mt-1">{error}</p>}
    </div>
  );
};
