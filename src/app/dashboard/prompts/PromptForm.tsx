"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createPromptAction } from "@/app/actions/prompts";
import { ImagePlus, Loader2, Sparkles, X, Layers } from "lucide-react";
import { toast } from "react-hot-toast";

interface PromptFormProps {
  categories: Array<{ _id: string; name: string }>;
}

export default function PromptForm({ categories }: PromptFormProps) {
  const [state, action, isPending] = useActionState(createPromptAction, null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      toast.success(state.message || "Prompt created successfully!");
      formRef.current?.reset();
      setImagePreview(null);
    } else if (state?.error) {
      toast.error(state.error);
    }
  }, [state]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeSelectedImage = () => {
    setImagePreview(null);
    const fileInput = formRef.current?.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-[#111115]/40 border border-slate-900 backdrop-blur-xl shadow-xl space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2">
          <ImagePlus className="w-5 h-5 text-indigo-400" />
          <span>Add New Prompt</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">Upload a prompt card, choose its category, and add its instructions.</p>
      </div>

      <form ref={formRef} action={action} className="space-y-4">

        {/* Prompt Title */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Prompt Title</label>
          <input
            type="text"
            name="title"
            required
            placeholder="Hyper-realistic Cyberpunk Street..."
            className="w-full px-3.5 py-2 bg-slate-900/50 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all"
          />
        </div>

        {/* Category Select */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</label>
          {categories.length === 0 ? (
            <div className="text-xs text-rose-400 border border-rose-950 bg-rose-950/20 p-2.5 rounded-lg">
              No categories available. Please create a category first before adding a prompt.
            </div>
          ) : (
            <select
              name="categoryId"
              required
              className="w-full px-3 py-2 bg-slate-900/50 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all cursor-pointer"
            >
              <option value="" className="bg-slate-950">Select a category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id} className="bg-slate-950">
                  {cat.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Prompt Text */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Prompt Commands/Text</label>
          <textarea
            name="promptText"
            required
            rows={4}
            placeholder="/imagine prompt: Cyberpunk hacker girl sitting in front of neon displays, 8k resolution, photorealistic, Unreal Engine 5 --ar 16:9"
            className="w-full px-3.5 py-2 bg-slate-900/50 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all resize-none font-mono text-[13px] leading-relaxed"
          />
        </div>

        {/* S3 Image Upload */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Prompt Image (AWS S3 Upload)</label>
          
          {/* Always keep the file input in the DOM so it is submitted with the form */}
          <input
            type="file"
            name="image"
            id="prompt-image-input"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />

          {imagePreview ? (
            <div className="relative rounded-lg overflow-hidden border border-slate-800 aspect-video w-full bg-slate-950 flex items-center justify-center">
              <img
                src={imagePreview}
                alt="Upload preview"
                className="object-contain w-full h-full max-h-[160px]"
              />
              <button
                type="button"
                onClick={removeSelectedImage}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-950/80 border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label 
              htmlFor="prompt-image-input"
              className="flex flex-col items-center justify-center w-full h-32 border border-dashed border-slate-800 hover:border-indigo-500/50 bg-slate-900/20 hover:bg-slate-900/40 rounded-lg cursor-pointer transition-all duration-200"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <ImagePlus className="w-8 h-8 text-slate-500 mb-2 group-hover:text-indigo-400 transition-colors" />
                <p className="text-xs text-slate-400 font-medium">Click to select image</p>
                <p className="text-[10px] text-slate-600 mt-1">PNG, JPG, WEBP up to 5MB</p>
              </div>
            </label>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending || categories.length === 0}
          className="w-full flex items-center justify-center py-2.5 px-4 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
        >
          {isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <span>Add Prompt & Upload Image</span>
              <Sparkles className="w-4 h-4 ml-1.5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
