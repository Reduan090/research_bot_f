import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/Auth/AuthLayout";
import { InputField } from "../components/Auth/AuthFields";

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <AuthLayout title="Reset password" subtitle="We will send reset instructions to your email.">
      {sent ? (
        <div className="space-y-6">
          <div className="w-16 h-16 bg-green-50 text-primary-green rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-center text-sm text-[#6B7280]">
            If an account exists for <span className="font-semibold">{email}</span>, you&apos;ll receive reset instructions.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="w-full bg-primary-green hover:bg-[#43A047] text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-primary-green/20"
          >
            Back to login
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <InputField
            label="Email Address"
            type="email"
            placeholder="name@university.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button
            type="submit"
            disabled={!email}
            className="w-full bg-primary-green hover:bg-[#43A047] text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70"
          >
            Send reset link
          </button>
        </form>
      )}
    </AuthLayout>
  );
};

export default ForgotPassword;
