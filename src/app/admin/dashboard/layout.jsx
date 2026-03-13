
"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  FiMenu,
  FiUsers,
  FiHome,
  FiSettings,
  FiDollarSign,
  FiX,
  FiLogOut,
} from "react-icons/fi";
import { useAuth } from "@/hooks/useAuth";

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const [openSidebar, setOpenSidebar] = useState(false);
  const { logout } = useAuth();

  const navItems = [
    { label: "Dashboard", href: "/admin/dashboard", icon: <FiHome size={18} /> },
    { label: "Users", href: "/admin/dashboard/manage-users", icon: <FiUsers size={18} /> },
    { label: "All Deposits", href: "/admin/dashboard/all-deposits", icon: <FiDollarSign size={18} /> },
    { label: "All Withdrawals", href: "/admin/dashboard/all-withdraw", icon: <FiDollarSign size={18} /> },
    { label: "Manage Packages", href: "/admin/dashboard/manage-packages", icon: <FiDollarSign size={18} /> },
    { label: "Payment Methods", href: "/admin/dashboard/payment-methods", icon: <FiSettings size={18} /> },
    { label: "All History", href: "/admin/dashboard/all-history", icon: <FiSettings size={18} /> },
    { label: "Global Notice", href: "/admin/dashboard/notice", icon: <FiSettings size={18} /> },

  ];

  return (
    <div className="flex bg-slate-900 min-h-screen text-white">

      {/* ----------- MOBILE OVERLAY ----------- */}
      {openSidebar && (
        <div
          onClick={() => setOpenSidebar(false)}
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
        ></div>
      )}

      {/* ----------- SIDEBAR ----------- */}
      <aside
        className={`
          fixed top-0 left-0 min-h-full w-64 bg-slate-800 shadow-xl border-r border-slate-700 p-5
          transform transition-transform duration-300 z-50
          ${openSidebar ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 md:static 
        `}
      >
        {/* Sidebar Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-xl font-bold">Admin Panel</h1>

          {/* Close button (Mobile only) */}
          <button
            className="md:hidden p-2 bg-slate-700 rounded"
            onClick={() => setOpenSidebar(false)}
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-2">
          {navItems.map((item, index) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={index}
                href={item.href}
                onClick={() => setOpenSidebar(false)} // close on mobile click
                className={`flex items-center gap-3 px-4 py-2 rounded-lg transition 
                  ${isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-700"}
                `}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
          
          <button
            onClick={() => {
                logout();
                window.location.href = "/admin";
            }}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg transition text-red-400 hover:bg-slate-700 hover:text-red-300 mt-4"
          >
            <FiLogOut size={18} />
            <span>Logout</span>
          </button>
        </nav>
      </aside>

      {/* ----------- MAIN CONTENT ----------- */}
      <div className="flex-1">

        {/* ----------- TOPBAR ----------- */}
        <header className="bg-slate-800 border-b border-slate-700 p-4 sticky top-0 z-30 flex items-center gap-4">

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 bg-slate-700 rounded"
            onClick={() => setOpenSidebar(true)}
          >
            <FiMenu size={22} />
          </button>

          <h2 className="text-xl font-semibold">
            {(
              navItems.find((i) => i.href === pathname)?.label || "Admin"
            )}
          </h2>
        </header>

        {/* ----------- PAGE CONTENT ----------- */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
