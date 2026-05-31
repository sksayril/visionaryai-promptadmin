import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Prompt from "@/models/Prompt";
import Category from "@/models/Category";
import mongoose from "mongoose";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get("limit") || "10", 10)));
    const search = searchParams.get("search") || "";
    const categoryParam = searchParams.get("category") || "";

    const query: any = {};

    // Apply title search
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    // Apply category filtering
    if (categoryParam) {
      let targetCategoryId = null;

      // Check if parameter is a valid Mongoose ObjectId
      if (mongoose.Types.ObjectId.isValid(categoryParam)) {
        const cat = await Category.findById(categoryParam);
        if (cat) targetCategoryId = cat._id;
      } else {
        // Fallback to slug search
        const cat = await Category.findOne({ slug: categoryParam.toLowerCase() });
        if (cat) targetCategoryId = cat._id;
      }

      if (targetCategoryId) {
        query.category = targetCategoryId;
      } else {
        // Return empty paginated set if category filter was specified but not found
        return NextResponse.json(
          {
            prompts: [],
            pagination: {
              total: 0,
              page,
              limit,
              pages: 0,
            },
          },
          { status: 200 }
        );
      }
    }

    const skip = (page - 1) * limit;
    const total = await Prompt.countDocuments(query);
    const prompts = await Prompt.find(query)
      .populate("category", "name slug description")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const pages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        prompts,
        pagination: {
          total,
          page,
          limit,
          pages: Math.max(1, pages),
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Public API get prompts error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to retrieve prompts" },
      { status: 500 }
    );
  }
}
