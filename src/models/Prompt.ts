import mongoose, { Schema, Document, Model } from "mongoose";
import "./Category"; // Ensure the Category model is registered

export interface IPrompt extends Document {
  title: string;
  promptText: string;
  category: mongoose.Types.ObjectId;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PromptSchema = new Schema<IPrompt>(
  {
    title: { type: String, required: true },
    promptText: { type: String, required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    imageUrl: { type: String },
  },
  { timestamps: true }
);

const Prompt: Model<IPrompt> =
  mongoose.models.Prompt || mongoose.model<IPrompt>("Prompt", PromptSchema);

export default Prompt;
