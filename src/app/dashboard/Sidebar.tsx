"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { 
  LayoutDashboard, 
  FolderKanban, 
  ImagePlus, 
  LogOut, 
  User, 
  ShieldAlert,
  Sparkles,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";

interface SidebarProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "Categories", href: "/dashboard/categories", icon: FolderKanban },
    { name: "Prompts", href: "/dashboard/prompts", icon: ImagePlus },
  ];

  const handleLogout = async () => {
    await logoutAction();
    router.push("/login");
  };

  const NavContent = () => (
    <div className="flex flex-col h-full bg-[#0c0c0f]/95 border-r border-slate-900/60 p-6">
      {/* Brand Logo */}
      <div className="flex items-center gap-3 mb-8 px-2">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-500/20">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <span className="font-bold text-slate-100 text-base leading-none block">VisionaryAI</span>
          <span className="text-[10px] text-indigo-400 font-semibold uppercase tracking-wider block mt-0.5">Admin Panel</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/20 shadow-inner"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent"
              }`}
            >
              <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-105 ${isActive ? "text-indigo-400" : "text-slate-400 group-hover:text-slate-300"}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Profile & Logout */}
      <div className="pt-6 border-t border-slate-900/80">
        <div className="flex items-center gap-3 px-2 mb-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-800 text-indigo-400">
            <User className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">{user.name}</p>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-violet-400 uppercase tracking-wide">
              <ShieldAlert className="w-3 h-3" />
              {user.role}
            </span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/20 border border-transparent hover:border-rose-950/30 transition-all duration-200 cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between w-full h-16 px-6 bg-[#0c0c0f] border-b border-slate-900/80 text-slate-100 z-40">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-500 text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-bold text-slate-100 text-sm">VisionaryAI</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 text-slate-400 hover:text-slate-200 focus:outline-none cursor-pointer"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
          <div className="relative w-72 h-full shadow-xl animate-slide-in">
            <NavContent />
          </div>
        </div>
      )}

      {/* Desktop Sidebar (Permanent) */}
      <aside className="hidden md:block w-64 h-screen sticky top-0 flex-shrink-0 z-30">
        <NavContent />
      </aside>
    </>
  );
}
