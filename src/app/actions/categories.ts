"use server";

import { connectToDatabase } from "@/lib/db";
import Category from "@/models/Category";
import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// Helper to generate a slug from string
function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/[^\w\-]+/g, "") // Remove all non-word chars
    .replace(/\-\-+/g, "-"); // Replace multiple - with single -
}

export async function createCategoryAction(prevState: any, formData: FormData) {
  try {
    // Auth check
    await requireAdmin();
    await connectToDatabase();

    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    if (!name) {
      return { success: false, error: "Category name is required." };
    }

    const slug = slugify(name);

    // Check if category already exists
    const existingCategory = await Category.findOne({
      $or: [{ name: name.trim() }, { slug }],
    });

    if (existingCategory) {
      return { success: false, error: "A category with this name or slug already exists." };
    }

    await Category.create({
      name: name.trim(),
      slug,
      description: description?.trim() || "",
    });

    // Revalidate paths to refresh components
    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard/prompts");

    return { success: true, message: "Category created successfully." };
  } catch (error: any) {
    console.error("Create category error:", error);
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}

export async function getCategories() {
  try {
    await connectToDatabase();
    const categories = await Category.find({}).sort({ name: 1 });
    return JSON.parse(JSON.stringify(categories));
  } catch (error) {
    console.error("Get categories error:", error);
    return [];
  }
}

export async function deleteCategoryAction(id: string) {
  try {
    await requireAdmin();
    await connectToDatabase();
    await Category.findByIdAndDelete(id);

    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard/prompts");
    revalidatePath("/dashboard");

    return { success: true, message: "Category deleted successfully." };
  } catch (error: any) {
    console.error("Delete category error:", error);
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}

