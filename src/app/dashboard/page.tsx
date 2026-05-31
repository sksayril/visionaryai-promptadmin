import { getDashboardStats } from "@/app/actions/prompts";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import { 
  FolderKanban, 
  ImagePlus, 
  Sparkles, 
  Plus, 
  Clock, 
  Layers, 
  Compass, 
  ExternalLink 
} from "lucide-react";

export default async function DashboardPage() {
  const session = await getSession();
  const { totalPrompts, totalCategories, recentPrompts } = await getDashboardStats();

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-950 to-[#111115] border border-slate-900 shadow-xl">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 to-indigo-400 bg-clip-text text-transparent">
            Welcome back, {session?.name}!
          </h1>
          <p className="text-slate-400 text-sm mt-1">Here is a snapshot of your Prompt library status.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/categories"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-sm font-medium transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-slate-400" />
            <span>New Category</span>
          </Link>
          <Link
            href="/dashboard/prompts"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-medium shadow-md shadow-indigo-600/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Prompt</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Categories Stat */}
        <div className="relative group p-6 rounded-2xl bg-[#111115]/40 border border-slate-900 hover:border-indigo-500/30 backdrop-blur-xl shadow-xl transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-bl-[100px] group-hover:bg-indigo-500/10 transition-colors" />
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Categories</span>
              <p className="text-4xl font-extrabold text-slate-100 tracking-tight">{totalCategories}</p>
            </div>
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <FolderKanban className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-indigo-400/80 font-medium">
            <Compass className="w-3.5 h-3.5 mr-1" />
            <Link href="/dashboard/categories" className="hover:underline">Manage categories &rarr;</Link>
          </div>
        </div>

        {/* Prompts Stat */}
        <div className="relative group p-6 rounded-2xl bg-[#111115]/40 border border-slate-900 hover:border-violet-500/30 backdrop-blur-xl shadow-xl transition-all duration-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 rounded-bl-[100px] group-hover:bg-violet-500/10 transition-colors" />
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Prompts</span>
              <p className="text-4xl font-extrabold text-slate-100 tracking-tight">{totalPrompts}</p>
            </div>
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
              <ImagePlus className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-violet-400/80 font-medium">
            <Sparkles className="w-3.5 h-3.5 mr-1" />
            <Link href="/dashboard/prompts" className="hover:underline">Compose prompt &rarr;</Link>
          </div>
        </div>
      </div>

      {/* Recent Prompts Section */}
      <div className="p-6 rounded-2xl bg-[#111115]/40 border border-slate-900 backdrop-blur-xl shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-900 pb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-slate-200">Recent Prompts</h2>
          </div>
          <Link
            href="/dashboard/prompts"
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            View all
          </Link>
        </div>

        {recentPrompts.length === 0 ? (
          <div className="text-center py-10">
            <Layers className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No prompts created yet.</p>
            <Link
              href="/dashboard/prompts"
              className="text-xs text-indigo-400 hover:underline mt-2 inline-block"
            >
              Create your first prompt now
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="text-slate-500 border-b border-slate-900/60 font-medium">
                  <th className="pb-3 font-semibold">Prompt Title</th>
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 font-semibold">Image Preview</th>
                  <th className="pb-3 font-semibold text-right">Created At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/40 text-slate-300">
                {recentPrompts.map((prompt: any) => (
                  <tr key={prompt._id} className="group hover:bg-slate-900/25 transition-colors">
                    <td className="py-4 font-semibold text-slate-200 max-w-[200px] truncate">{prompt.title}</td>
                    <td className="py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-900 border border-slate-800 text-indigo-400">
                        {prompt.category?.name || "Uncategorized"}
                      </span>
                    </td>
                    <td className="py-4">
                      {prompt.imageUrl ? (
                        <a
                          href={prompt.imageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                        >
                          <img
                            src={prompt.imageUrl}
                            alt={prompt.title}
                            className="w-10 h-10 object-cover rounded-lg border border-slate-800 group-hover:border-slate-700 transition-colors"
                          />
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-500 italic">No image</span>
                      )}
                    </td>
                    <td className="py-4 text-right text-slate-500 text-xs font-mono">
                      {new Date(prompt.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
