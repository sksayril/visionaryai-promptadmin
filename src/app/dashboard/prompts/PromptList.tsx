"use client";

import { useState, useActionState, useEffect, useRef } from "react";
import { editPromptAction, deletePromptAction } from "@/app/actions/prompts";
import { 
  Copy, 
  Check, 
  Search, 
  FileText, 
  Eye, 
  X, 
  Calendar, 
  ArrowUpRight, 
  Edit, 
  Trash2, 
  Loader2, 
  Sparkles, 
  ImagePlus 
} from "lucide-react";
import { toast } from "react-hot-toast";

interface Prompt {
  _id: string;
  title: string;
  promptText: string;
  category?: {
    _id: string;
    name: string;
    slug: string;
  };
  imageUrl?: string;
  createdAt: string;
}

interface PromptListProps {
  initialPrompts: Prompt[];
  categories: Array<{ _id: string; name: string }>;
}

export default function PromptList({ initialPrompts, categories }: PromptListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);

  // Edit form action state handling
  const [editState, editAction, isEditPending] = useActionState(editPromptAction, null);
  const [newImagePreview, setNewImagePreview] = useState<string | null>(null);
  const editFormRef = useRef<HTMLFormElement>(null);

  // Close edit modal on successful update and show Toast
  useEffect(() => {
    if (editState?.success) {
      toast.success(editState.message || "Prompt updated successfully!");
      setEditingPrompt(null);
      setNewImagePreview(null);
    } else if (editState?.error) {
      toast.error(editState.error);
    }
  }, [editState]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Prompt copied to clipboard!");
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  const handleDelete = (id: string) => {
    toast((t) => (
      <div className="flex flex-col gap-2.5 p-1 text-slate-100 min-w-[250px]">
        <div className="flex items-start gap-2">
          <Trash2 className="w-5 h-5 text-rose-450 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-slate-200">
              Delete prompt?
            </p>
            <p className="text-[10px] text-slate-400 mt-1 leading-normal">
              This deletes metadata from MongoDB but preserves the S3 image.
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
              const loadingToastId = toast.loading("Deleting prompt...");
              
              try {
                const res = await deletePromptAction(id);
                toast.dismiss(loadingToastId);
                
                if (res.success) {
                  toast.success(res.message || "Prompt deleted successfully.");
                } else {
                  toast.error(res.error || "Failed to delete prompt.");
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
      id: `delete-confirm-${id}`,
      style: {
        background: "#0c0c0f",
        border: "1px solid rgba(225, 29, 72, 0.2)",
      }
    });
  };

  const handleNewImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeSelectedNewImage = () => {
    setNewImagePreview(null);
    const fileInput = editFormRef.current?.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const filteredPrompts = initialPrompts.filter((prompt) => {
    const matchesSearch = 
      prompt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prompt.promptText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prompt.category?.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Search Filter Bar */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search prompts by title, content, or category..."
          className="w-full pl-10 pr-4 py-2.5 bg-slate-900/40 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all"
        />
      </div>

      {filteredPrompts.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-dashed border-slate-900 bg-slate-950/20 text-slate-500">
          <FileText className="w-12 h-12 mx-auto mb-3 text-slate-800 animate-pulse" />
          <p className="text-sm font-medium">No prompts found matching your search.</p>
          <p className="text-xs text-slate-600 mt-1">Try a different query or compose a new prompt card.</p>
        </div>
      ) : (
        /* Prompt Table List */
        <div className="rounded-2xl border border-slate-900 bg-[#111115]/40 backdrop-blur-xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="text-slate-500 border-b border-slate-900/60 font-semibold bg-slate-950/20">
                  <th className="py-4 px-6">Image</th>
                  <th className="py-4 px-6">Prompt Title</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/40 text-slate-300">
                {filteredPrompts.map((prompt) => (
                  <tr key={prompt._id} className="group hover:bg-slate-900/10 transition-colors">
                    {/* Thumbnail Column */}
                    <td className="py-4 px-6">
                      {prompt.imageUrl ? (
                        <div className="relative w-12 h-12 rounded-lg border border-slate-850 overflow-hidden bg-slate-950">
                          <img
                            src={prompt.imageUrl}
                            alt={prompt.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-lg border border-slate-850 bg-slate-900/40 flex items-center justify-center text-slate-650 text-[10px] italic">
                          No image
                        </div>
                      )}
                    </td>

                    {/* Title Column */}
                    <td className="py-4 px-6 font-bold text-slate-200 group-hover:text-indigo-400 transition-colors max-w-[200px] truncate">
                      {prompt.title}
                    </td>

                    {/* Category Tag Column */}
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-650/10 border border-indigo-500/15 text-indigo-400">
                        {prompt.category?.name || "Uncategorized"}
                      </span>
                    </td>

                    {/* Action Buttons Column */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Eye Button: View Details */}
                        <button
                          onClick={() => setSelectedPrompt(prompt)}
                          className="p-2 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-indigo-400 hover:text-indigo-300 transition-all cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Edit Button */}
                        <button
                          onClick={() => {
                            setEditingPrompt(prompt);
                            setNewImagePreview(null);
                          }}
                          className="p-2 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-violet-400 hover:text-violet-300 transition-all cursor-pointer"
                          title="Edit Prompt"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => handleDelete(prompt._id)}
                          className="p-2 rounded-lg bg-slate-900 hover:bg-[#201014] border border-slate-800 hover:border-rose-950 text-rose-450 hover:text-rose-455 transition-all cursor-pointer"
                          title="Delete Prompt"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        {/* Copy Button */}
                        <button
                          onClick={() => handleCopy(prompt._id, prompt.promptText)}
                          className="flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer"
                          title="Copy text"
                        >
                          {copiedId === prompt._id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-green-400" />
                              <span className="text-green-450 hidden xl:inline">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span className="hidden xl:inline">Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: View Details Overlay */}
      {selectedPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          {/* Modal Backdrop Click Closes */}
          <div className="absolute inset-0" onClick={() => setSelectedPrompt(null)} />

          {/* Modal Container */}
          <div className="relative w-full max-w-2xl bg-[#0e0e12]/95 border border-slate-850 rounded-2xl shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-900 bg-slate-950/40">
              <div>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-650/15 border border-indigo-500/20 text-indigo-400 uppercase tracking-wide">
                  {selectedPrompt.category?.name || "Uncategorized"}
                </span>
                <h3 className="text-lg font-bold text-slate-200 mt-1">{selectedPrompt.title}</h3>
              </div>
              <button
                onClick={() => setSelectedPrompt(null)}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* S3 Image Display */}
              {selectedPrompt.imageUrl ? (
                <div className="relative w-full bg-slate-950 rounded-xl overflow-hidden border border-slate-900 group">
                  <img
                    src={selectedPrompt.imageUrl}
                    alt={selectedPrompt.title}
                    className="w-full object-contain max-h-[320px] mx-auto"
                  />
                  <a
                    href={selectedPrompt.imageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-950/85 border border-slate-850 hover:bg-slate-900 text-indigo-400 hover:text-indigo-300 rounded-lg transition-all backdrop-blur-md cursor-pointer shadow-lg"
                  >
                    <span>Open Full Image</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <div className="w-full h-32 rounded-xl bg-slate-900/30 border border-slate-900 flex flex-col items-center justify-center text-slate-500 italic">
                  <p className="text-sm">No image uploaded to S3 for this prompt.</p>
                </div>
              )}

              {/* Prompt Instruction Text Box */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Prompt Instructions</span>
                  <button
                    onClick={() => handleCopy(selectedPrompt._id, selectedPrompt.promptText)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer"
                  >
                    {copiedId === selectedPrompt._id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-400" />
                        <span className="text-green-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Text</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="relative rounded-xl bg-slate-950 border border-slate-900 p-4 font-mono text-sm leading-relaxed text-slate-300 whitespace-pre-wrap select-all">
                  {selectedPrompt.promptText}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-900 bg-slate-950/40">
              <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                <Calendar className="w-3.5 h-3.5" />
                <span>Created {new Date(selectedPrompt.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric', month: 'long', day: 'numeric'
                })}</span>
              </span>
              <button
                onClick={() => setSelectedPrompt(null)}
                className="px-4 py-2 text-xs font-bold bg-slate-900 border border-slate-850 hover:border-slate-700 text-slate-300 hover:text-white rounded-lg transition-all cursor-pointer"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Edit Prompt Form Overlay */}
      {editingPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          {/* Modal Backdrop Click Closes */}
          <div className="absolute inset-0" onClick={() => setEditingPrompt(null)} />

          {/* Modal Container */}
          <div className="relative w-full max-w-2xl bg-[#0e0e12]/95 border border-slate-850 rounded-2xl shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-900 bg-slate-950/40">
              <h3 className="text-lg font-bold text-slate-200">Edit Prompt Card</h3>
              <button
                onClick={() => setEditingPrompt(null)}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form ref={editFormRef} action={editAction} className="flex-1 flex flex-col overflow-hidden">
              {/* Hidden Inputs */}
              <input type="hidden" name="promptId" value={editingPrompt._id} />

              {/* Scrollable Body */}
              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Prompt Title</label>
                  <input
                    type="text"
                    name="title"
                    required
                    defaultValue={editingPrompt.title}
                    placeholder="Hyper-realistic Cyberpunk Street..."
                    className="w-full px-3.5 py-2 bg-slate-900/50 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all"
                  />
                </div>

                {/* Category Select */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</label>
                  <select
                    name="categoryId"
                    required
                    defaultValue={editingPrompt.category?._id || ""}
                    className="w-full px-3 py-2 bg-slate-900/50 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all cursor-pointer"
                  >
                    <option value="" className="bg-slate-950">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id} className="bg-slate-950">
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Prompt Text */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Prompt Commands/Text</label>
                  <textarea
                    name="promptText"
                    required
                    rows={5}
                    defaultValue={editingPrompt.promptText}
                    placeholder="Cyberpunk commands..."
                    className="w-full px-3.5 py-2 bg-slate-900/50 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all resize-none font-mono text-[13px]"
                  />
                </div>

                {/* Optional Image Replace */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Replace Image (Optional S3 Upload)</label>
                  
                  <input
                    type="file"
                    name="image"
                    id="edit-prompt-image-input"
                    accept="image/*"
                    onChange={handleNewImageChange}
                    className="hidden"
                  />

                  {newImagePreview ? (
                    <div className="relative rounded-lg overflow-hidden border border-slate-800 aspect-video w-full bg-slate-950 flex items-center justify-center">
                      <img
                        src={newImagePreview}
                        alt="New upload preview"
                        className="object-contain w-full h-full max-h-[140px]"
                      />
                      <button
                        type="button"
                        onClick={removeSelectedNewImage}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-950/80 border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : editingPrompt.imageUrl ? (
                    <div className="relative rounded-lg overflow-hidden border border-slate-800 aspect-video w-full bg-slate-950 flex flex-col items-center justify-center p-2">
                      <img
                        src={editingPrompt.imageUrl}
                        alt="Current prompt image"
                        className="object-contain w-full h-full max-h-[110px]"
                      />
                      <label
                        htmlFor="edit-prompt-image-input"
                        className="mt-2 text-[10px] font-semibold text-indigo-400 hover:underline cursor-pointer"
                      >
                        Upload a new image to replace S3 card
                      </label>
                    </div>
                  ) : (
                    <label 
                      htmlFor="edit-prompt-image-input"
                      className="flex flex-col items-center justify-center w-full h-24 border border-dashed border-slate-800 hover:border-indigo-500/50 bg-slate-900/20 hover:bg-slate-900/40 rounded-lg cursor-pointer transition-all"
                    >
                      <div className="flex flex-col items-center justify-center pt-2">
                        <ImagePlus className="w-6 h-6 text-slate-500 mb-1" />
                        <p className="text-xs text-slate-400 font-medium">Click to select new image</p>
                      </div>
                    </label>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-900 bg-slate-950/40">
                <button
                  type="button"
                  onClick={() => setEditingPrompt(null)}
                  className="px-4 py-2 text-xs font-bold bg-slate-900 border border-slate-850 hover:border-slate-700 text-slate-400 hover:text-slate-200 rounded-lg transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isEditPending}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-650/10 hover:shadow-indigo-500/20 transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                >
                  {isEditPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <span>Save Changes</span>
                      <Sparkles className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
