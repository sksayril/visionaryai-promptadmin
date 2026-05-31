import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Prompt from "@/models/Prompt";
import Category from "@/models/Category";
import mongoose from "mongoose";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid prompt ID format" },
        { status: 400 }
      );
    }

    await connectToDatabase();
    
    const prompt = await Prompt.findById(id).populate("category", "name slug description");

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(prompt, { status: 200 });
  } catch (error: any) {
    console.error("Public API get prompt detail error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to retrieve prompt details" },
      { status: 500 }
    );
  }
}
