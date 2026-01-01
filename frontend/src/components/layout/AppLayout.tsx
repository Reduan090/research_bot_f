import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const AppLayout: React.FC = () => {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const location = useLocation();

	return (
		<div className="min-h-screen bg-[#F9FAFB]">
			<Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
			<Navbar onOpenSidebar={() => setIsSidebarOpen(true)} />
			<main className="lg:pl-64 pt-16 min-h-screen">
				<div className="p-4 lg:p-8 max-w-7xl mx-auto">
					<div key={location.pathname} className="page-transition">
						<Outlet />
					</div>
				</div>
			</main>
		</div>
	);
};

export default AppLayout;
