import { getCategories } from "@/app/actions/categories";
import CategoryForm from "./CategoryForm";
import CategoryList from "./CategoryList";

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 to-indigo-400 bg-clip-text text-transparent">
          Category Management
        </h1>
        <p className="text-slate-400 text-sm mt-1">Manage and create taxonomies for organizing prompts.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form */}
        <div className="lg:col-span-1">
          <CategoryForm />
        </div>

        {/* Right Column: List of Categories */}
        <div className="lg:col-span-2 space-y-4">
          <CategoryList categories={categories} />
        </div>
      </div>
    </div>
  );
}

