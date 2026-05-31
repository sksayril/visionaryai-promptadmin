"use client";

import { useActionState, useEffect, useRef } from "react";
import { createCategoryAction } from "@/app/actions/categories";
import { FolderPlus, Loader2, Sparkles } from "lucide-react";
import { toast } from "react-hot-toast";

export default function CategoryForm() {
  const [state, action, isPending] = useActionState(createCategoryAction, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      toast.success(state.message || "Category created successfully!");
      formRef.current?.reset();
    } else if (state?.error) {
      toast.error(state.error);
    }
  }, [state]);

  return (
    <div className="p-6 rounded-2xl bg-[#111115]/40 border border-slate-900 backdrop-blur-xl shadow-xl space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2">
          <FolderPlus className="w-5 h-5 text-indigo-400" />
          <span>Add New Category</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">Create categories to structure your prompt assets.</p>
      </div>

      <form ref={formRef} action={action} className="space-y-4">

        {/* Category Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category Name</label>
          <input
            type="text"
            name="name"
            required
            placeholder="Midjourney Art, Coding Assistant..."
            className="w-full px-3.5 py-2 bg-slate-900/50 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Description (Optional)</label>
          <textarea
            name="description"
            rows={3}
            placeholder="Describe what kind of prompts belong to this category..."
            className="w-full px-3.5 py-2 bg-slate-900/50 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all resize-none"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full flex items-center justify-center py-2.5 px-4 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
        >
          {isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <span>Add Category</span>
              <Sparkles className="w-4 h-4 ml-1.5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
