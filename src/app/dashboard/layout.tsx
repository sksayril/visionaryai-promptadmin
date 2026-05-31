import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Sidebar from "./Sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#070709] text-slate-100 font-sans antialiased overflow-x-hidden">
      {/* Background Decorators */}
      <div className="fixed top-[-20%] right-[-20%] w-[60%] h-[60%] bg-indigo-900/10 rounded-full blur-[150px] pointer-events-none z-0" />
      <div className="fixed bottom-[-20%] left-[-20%] w-[60%] h-[60%] bg-violet-900/10 rounded-full blur-[150px] pointer-events-none z-0" />

      {/* Admin Sidebar Navigation */}
      <Sidebar user={session} />

      {/* Main Content Area */}
      <main className="flex-1 w-full relative z-10 overflow-y-auto px-6 py-8 md:px-10 md:py-10">
        <div className="max-w-6xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
