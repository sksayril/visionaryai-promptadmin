"use client";

import { deleteCategoryAction } from "@/app/actions/categories";
import { FolderHeart, Hash, Layers, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
}

interface CategoryListProps {
  categories: Category[];
}

export default function CategoryList({ categories }: CategoryListProps) {
  const handleDelete = (id: string, name: string) => {
    toast((t) => (
      <div className="flex flex-col gap-2.5 p-1 text-slate-100 min-w-[250px]">
        <div className="flex items-start gap-2">
          <Trash2 className="w-5 h-5 text-rose-450 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-slate-200">
              Delete category "{name}"?
            </p>
            <p className="text-[10px] text-slate-400 mt-1 leading-normal">
              This will remove this category. Prompts belonging to it will become uncategorized.
            </p>
          </div>
        </div>
        
        <div className="flex items-center justify-end gap-2 mt-1">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-2.5 py-1 text-[10px] font-bold text-slate-400 bg-slate-900 hover:bg-slate-800 rounded border border-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              const loadingToastId = toast.loading(`Deleting category "${name}"...`);
              
              try {
                const res = await deleteCategoryAction(id);
                toast.dismiss(loadingToastId);
                
                if (res.success) {
                  toast.success(res.message || "Category deleted successfully.");
                } else {
                  toast.error(res.error || "Failed to delete category.");
                }
              } catch (err: any) {
                toast.dismiss(loadingToastId);
                toast.error(err.message || "An error occurred.");
              }
            }}
            className="px-2.5 py-1 text-[10px] font-bold text-white bg-rose-600 hover:bg-rose-500 rounded shadow-md shadow-rose-600/10 transition-colors cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    ), {
      duration: 10000,
      id: `delete-category-confirm-${id}`,
      style: {
        background: "#0c0c0f",
        border: "1px solid rgba(225, 29, 72, 0.2)",
      }
    });
  };

  return (
    <div className="p-6 rounded-2xl bg-[#111115]/40 border border-slate-900 backdrop-blur-xl shadow-xl space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-900 pb-4">
        <FolderHeart className="w-5 h-5 text-indigo-400" />
        <h2 className="text-lg font-bold text-slate-200">Active Categories</h2>
      </div>

      {categories.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <Layers className="w-10 h-10 mx-auto mb-3 text-slate-700 animate-pulse" />
          <p className="text-sm">No categories exist yet.</p>
          <p className="text-xs text-slate-600 mt-1">Create one using the form on the left.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {categories.map((category) => (
            <div
              key={category._id}
              className="p-4 rounded-xl bg-slate-950/40 border border-slate-900 hover:border-slate-800/80 hover:bg-slate-950/60 transition-all duration-200 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-slate-200 group-hover:text-indigo-400 transition-colors truncate">
                    {category.name}
                  </h3>
                  <button
                    onClick={() => handleDelete(category._id, category.name)}
                    className="p-1 rounded bg-slate-900 border border-slate-800 hover:border-rose-950 text-slate-500 hover:text-rose-455 transition-colors cursor-pointer shrink-0"
                    title="Delete Category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {category.description ? (
                  <p className="text-slate-400 text-xs mt-2.5 line-clamp-3 leading-relaxed">
                    {category.description}
                  </p>
                ) : (
                  <p className="text-slate-600 text-xs mt-2.5 italic">No description provided.</p>
                )}
              </div>
              <div className="mt-4 pt-3 border-t border-slate-900/50 flex justify-end">
                <span className="flex items-center text-[10px] text-slate-500 font-mono bg-slate-900 px-1.5 py-0.5 rounded border border-slate-805">
                  <Hash className="w-2.5 h-2.5 mr-0.5" />
                  {category.slug}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
