import React from "react";

import { authService } from "../../services/authService";

type NavbarProps = {
	onOpenSidebar: () => void;
};

const Navbar: React.FC<NavbarProps> = ({ onOpenSidebar }) => {
	const user = authService.getCurrentUser();

	return (
		<header className="h-16 bg-white/80 backdrop-blur-sm border-b border-[#E5E7EB] fixed top-0 left-0 lg:left-64 right-0 z-10 flex items-center justify-between px-4 lg:px-8 shadow-sm transition-shadow">
			<div className="flex items-center gap-2">
				<button className="lg:hidden p-2 text-[#4B5563] hover:bg-[#F9FAFB] rounded-lg" onClick={onOpenSidebar}>
					<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
						<path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16m-7 6h7" />
					</svg>
				</button>
				<div className="hidden sm:flex items-center gap-4 text-xs lg:text-sm text-[#4B5563]">
					<span className="font-medium">Trial Plan</span>
					<div className="h-4 w-[1px] bg-[#E5E7EB]"></div>
					<span>2,500 words remaining</span>
				</div>
			</div>

			<div className="flex items-center gap-2 lg:gap-4">
				<button className="p-2 text-[#4B5563] hover:bg-[#F9FAFB] rounded-full transition-colors" aria-label="Notifications">
					<svg className="w-5 h-5 lg:w-6 lg:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
						/>
					</svg>
				</button>
				<div className="flex items-center gap-3 pl-2 lg:pl-4 border-l border-[#E5E7EB]">
					<div className="text-right hidden sm:block">
						<div className="text-sm font-semibold text-[#1F2937] capitalize">{user?.name}</div>
						<div className="text-xs text-[#6B7280]">{user?.email}</div>
					</div>
					<div className="w-8 h-8 lg:w-10 lg:h-10 bg-[#F3F4F6] rounded-full flex items-center justify-center text-[#4B5563] border border-[#E5E7EB] font-bold">
						{(user?.name?.[0] ?? "U").toUpperCase()}
					</div>
				</div>
			</div>
		</header>
	);
};

export default Navbar;
