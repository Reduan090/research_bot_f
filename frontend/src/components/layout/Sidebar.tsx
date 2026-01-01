import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { TOOLS } from "../../constants";
import { authService } from "../../services/authService";

type SidebarProps = {
	isOpen: boolean;
	onClose: () => void;
};

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
	const location = useLocation();
	const navigate = useNavigate();

	const handleNav = (path: string) => {
		onClose();
		navigate(path);
	};

	const handleLogout = () => {
		authService.logout();
		navigate("/");
	};

	return (
		<>
			{isOpen && (
				<div className="fixed inset-0 bg-black/50 z-40 lg:hidden overlay-fade" onClick={onClose}></div>
			)}
			<div
				className={`
				fixed left-0 top-0 h-screen bg-white border-r border-[#E5E7EB] flex flex-col z-50 transition-transform duration-300
				w-64 lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}
			`}
			>
				<div className="p-6 border-b border-[#E5E7EB] flex items-center justify-between">
					<button onClick={() => handleNav("/dashboard")} className="flex items-center gap-3">
						<div
							className="w-9 h-9 rounded-sm flex items-center justify-center text-white brand font-serif"
							aria-hidden="true"
						>
							<svg
								className="w-5 h-5"
								viewBox="0 0 24 24"
								fill="none"
								stroke="white"
								strokeWidth="1.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								<path d="M3 6.5a1 1 0 011-1h13a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1z" />
								<path d="M3 6.5v11M20 6.5v11" />
							</svg>
						</div>
						<div className="leading-tight">
							<span className="text-lg font-semibold tracking-tight text-[#111827]">ScholarAI</span>
							<div className="text-xs text-[#6B7280]">Academic Suite</div>
						</div>
					</button>
					<button className="lg:hidden p-1 text-[#4B5563]" onClick={onClose}>
						<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
						</svg>
					</button>
				</div>

				<nav className="flex-1 p-4 space-y-1 overflow-y-auto">
					<button
						onClick={() => handleNav("/dashboard")}
						style={{
							borderLeft:
								location.pathname === "/dashboard" ? "3px solid #4CAF50" : "3px solid transparent",
						}}
						className={`relative flex items-center w-full px-4 py-3 rounded-lg text-sm font-medium transition-all transform ${
							location.pathname === "/dashboard"
								? "bg-[#F9FAFB] text-primary-green"
								: "text-[#4B5563] hover:bg-[#F9FAFB] hover:scale-[1.01]"
						}`}
					>
						<svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1.1 1.1 0 001 1h3m10-11l2 2m-2-2v10a1.1 1.1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
							/>
						</svg>
						Dashboard
					</button>

					<div className="pt-4 pb-2 text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider px-4">
						Research Tools
					</div>
					{TOOLS.map((tool) => (
						<button
							key={tool.id}
							onClick={() => handleNav(tool.path)}
							style={{
								borderLeft:
									location.pathname === tool.path ? "3px solid #4CAF50" : "3px solid transparent",
							}}
							className={`relative flex items-center w-full px-4 py-3 rounded-lg text-sm font-medium transition-all transform ${
								location.pathname === tool.path
									? "bg-[#F9FAFB] text-primary-green"
									: "text-[#4B5563] hover:bg-[#F9FAFB] hover:scale-[1.01]"
							}`}
						>
							<svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
								{tool.icon}
							</svg>
							{tool.name}
						</button>
					))}

					<div className="pt-4 pb-2 text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider px-4">Account</div>
					<button
						onClick={() => handleNav("/history")}
						style={{
							borderLeft:
								location.pathname === "/history" ? "3px solid #4CAF50" : "3px solid transparent",
						}}
						className={`relative flex items-center w-full px-4 py-3 rounded-lg text-sm font-medium transition-all transform ${
							location.pathname === "/history"
								? "bg-[#F9FAFB] text-primary-green"
								: "text-[#4B5563] hover:bg-[#F9FAFB] hover:scale-[1.01]"
						}`}
					>
						<svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
							<path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
						History
					</button>
					<button
						onClick={() => handleNav("/settings")}
						style={{
							borderLeft:
								location.pathname === "/settings" ? "3px solid #4CAF50" : "3px solid transparent",
						}}
						className={`relative flex items-center w-full px-4 py-3 rounded-lg text-sm font-medium transition-all transform ${
							location.pathname === "/settings"
								? "bg-[#F9FAFB] text-primary-green"
								: "text-[#4B5563] hover:bg-[#F9FAFB] hover:scale-[1.01]"
						}`}
					>
						<svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
							/>
							<path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
						</svg>
						Settings
					</button>
				</nav>

				<div className="p-4 border-t border-[#E5E7EB]">
					<button
						onClick={handleLogout}
						className="flex items-center w-full px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-all transform hover:scale-[1.01]"
					>
						<svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
							/>
						</svg>
						Logout
					</button>
				</div>
			</div>
		</>
	);
};

export default Sidebar;
