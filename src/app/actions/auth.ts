"use server";

import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";
import { hashPassword, comparePassword, setSessionCookie, clearSessionCookie } from "@/lib/auth";

export async function signUpAction(prevState: any, formData: FormData) {
  try {
    await connectToDatabase();
    
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!name || !email || !password) {
      return { success: false, error: "All fields are required." };
    }

    if (password.length < 6) {
      return { success: false, error: "Password must be at least 6 characters." };
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return { success: false, error: "A user with this email already exists." };
    }

    // Hash password & create user
    const passwordHash = await hashPassword(password);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: "admin", // Defaulting to admin since this is an admin dashboard
    });

    // Set cookie session
    await setSessionCookie({
      userId: (user._id as any).toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return { success: true, message: "Account created successfully." };
  } catch (error: any) {
    console.error("Signup error:", error);
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}

export async function loginAction(prevState: any, formData: FormData) {
  try {
    await connectToDatabase();

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password) {
      return { success: false, error: "Email and password are required." };
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return { success: false, error: "Invalid email or password." };
    }

    // Check password
    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return { success: false, error: "Invalid email or password." };
    }

    // Set cookie session
    await setSessionCookie({
      userId: (user._id as any).toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return { success: true, message: "Logged in successfully." };
  } catch (error: any) {
    console.error("Login error:", error);
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}

export async function logoutAction() {
  await clearSessionCookie();
  return { success: true };
}
