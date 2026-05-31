"use server";

import { connectToDatabase } from "@/lib/db";
import Prompt from "@/models/Prompt";
import Category from "@/models/Category";
import { requireAdmin } from "@/lib/auth";
import { uploadToS3 } from "@/lib/s3";
import { revalidatePath } from "next/cache";

export async function createPromptAction(prevState: any, formData: FormData) {
  try {
    // Auth check
    await requireAdmin();
    await connectToDatabase();

    const title = formData.get("title") as string;
    const promptText = formData.get("promptText") as string;
    const categoryId = formData.get("categoryId") as string;
    const imageFile = formData.get("image") as File | null;

    if (!title || !promptText || !categoryId) {
      return { success: false, error: "Title, prompt text, and category are required." };
    }

    // Verify category exists
    const categoryExists = await Category.findById(categoryId);
    if (!categoryExists) {
      return { success: false, error: "Selected category does not exist." };
    }

    let imageUrl = "";

    // Upload to S3 if file is provided and not empty
    if (imageFile && imageFile.size > 0) {
      try {
        const arrayBuffer = await imageFile.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        
        // Upload
        imageUrl = await uploadToS3(buffer, imageFile.name, imageFile.type);
      } catch (s3Error: any) {
        console.error("S3 upload error:", s3Error);
        return { success: false, error: `Failed to upload image to S3: ${s3Error.message || s3Error}` };
      }
    }

    await Prompt.create({
      title: title.trim(),
      promptText: promptText.trim(),
      category: categoryId,
      imageUrl: imageUrl || undefined,
    });

    revalidatePath("/dashboard/prompts");
    revalidatePath("/dashboard");

    return { success: true, message: "Prompt created successfully." };
  } catch (error: any) {
    console.error("Create prompt error:", error);
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}

export async function getPrompts() {
  try {
    await connectToDatabase();
    const prompts = await Prompt.find({})
      .populate("category", "name slug")
      .sort({ createdAt: -1 });
    return JSON.parse(JSON.stringify(prompts));
  } catch (error) {
    console.error("Get prompts error:", error);
    return [];
  }
}

export async function getDashboardStats() {
  try {
    await connectToDatabase();
    const totalPrompts = await Prompt.countDocuments();
    const totalCategories = await Category.countDocuments();
    
    // Get recent prompts
    const recentPrompts = await Prompt.find({})
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    return {
      totalPrompts,
      totalCategories,
      recentPrompts: JSON.parse(JSON.stringify(recentPrompts)),
    };
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    return {
      totalPrompts: 0,
      totalCategories: 0,
      recentPrompts: [],
    };
  }
}

export async function deletePromptAction(id: string) {
  try {
    await requireAdmin();
    await connectToDatabase();
    await Prompt.findByIdAndDelete(id);
    revalidatePath("/dashboard/prompts");
    revalidatePath("/dashboard");
    return { success: true, message: "Prompt deleted successfully." };
  } catch (error: any) {
    console.error("Delete prompt error:", error);
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}

export async function editPromptAction(prevState: any, formData: FormData) {
  try {
    await requireAdmin();
    await connectToDatabase();

    const promptId = formData.get("promptId") as string;
    const title = formData.get("title") as string;
    const promptText = formData.get("promptText") as string;
    const categoryId = formData.get("categoryId") as string;
    const imageFile = formData.get("image") as File | null;

    if (!promptId || !title || !promptText || !categoryId) {
      return { success: false, error: "Prompt ID, Title, prompt text, and category are required." };
    }

    // Verify category exists
    const categoryExists = await Category.findById(categoryId);
    if (!categoryExists) {
      return { success: false, error: "Selected category does not exist." };
    }

    // Get current prompt
    const prompt = await Prompt.findById(promptId);
    if (!prompt) {
      return { success: false, error: "Prompt not found." };
    }

    let imageUrl = prompt.imageUrl;

    // Upload new image to S3 if provided
    if (imageFile && imageFile.size > 0) {
      try {
        const arrayBuffer = await imageFile.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        imageUrl = await uploadToS3(buffer, imageFile.name, imageFile.type);
      } catch (s3Error: any) {
        console.error("S3 upload error:", s3Error);
        return { success: false, error: `Failed to upload new image to S3: ${s3Error.message || s3Error}` };
      }
    }

    prompt.title = title.trim();
    prompt.promptText = promptText.trim();
    prompt.category = categoryId as any;
    prompt.imageUrl = imageUrl;
    await prompt.save();

    revalidatePath("/dashboard/prompts");
    revalidatePath("/dashboard");

    return { success: true, message: "Prompt updated successfully." };
  } catch (error: any) {
    console.error("Edit prompt error:", error);
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}

