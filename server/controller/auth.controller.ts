import { Request, Response } from "express";
import User from "../models/User.js";
import bcrypt from "bcrypt";

//* controller for authentication (login, signup, logout)
export const registerUser = async (req: Request, res: Response) => {
  try {
    // Logic for registering a user
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "missing body parms" });
    }

    // find user in db if exists with email
    const user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Encrypt password

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // create new user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    // Setting user data in session
    req.session.isLoggedIn = true;
    req.session.userId = newUser._id.toString();

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error: any) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: error.message });
  }
};

export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "missing body params" });
    }

    // find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    // Setting user data in session
    req.session.isLoggedIn = true;
    req.session.userId = user._id.toString();

    res.status(200).json({
      message: "User logged in successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error: any) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: error.message });
  }
};

export const logoutUser = (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Error logging out:", err);
      return res.status(500).json({ message: err.message });
    }
    res.clearCookie("connect.sid");
    res.status(200).json({ message: "User logged out successfully" });
  });
};

//* controllers for user verify
export const verifyUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.session;
    if (!userId) {
      return res.status(401).json({ message: "User not authenticated" });
    }
    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ user });
  } catch (error: any) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: error.message });
  }
};
