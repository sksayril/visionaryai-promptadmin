import { getCategories } from "@/app/actions/categories";
import { getPrompts } from "@/app/actions/prompts";
import PromptForm from "./PromptForm";
import PromptList from "./PromptList";

export default async function PromptsPage() {
  const categories = await getCategories();
  const prompts = await getPrompts();

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 to-indigo-400 bg-clip-text text-transparent">
          Prompt Library
        </h1>
        <p className="text-slate-400 text-sm mt-1">Compose and distribute prompts to AWS S3 storage.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form */}
        <div className="lg:col-span-1">
          <PromptForm categories={categories} />
        </div>

        {/* Right Column: List of Prompts */}
        <div className="lg:col-span-2 space-y-4">
          <PromptList initialPrompts={prompts} categories={categories} />
        </div>
      </div>
    </div>
  );
}
