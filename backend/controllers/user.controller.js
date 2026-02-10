import User from "../models/User.model.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import Profile from "../models/Profile.model.js";

export const register = async (req, res) => {
  try {
    const { name, username, email, password } = req.body;
    if (!name || !username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await User.findOne({ $or: [{ email }, { username }] });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }
    const hashedpass = await bcrypt.hash(password, 10);
    const newUser = new User({ name, username, email, password: hashedpass });

    await newUser.save();
    const newProfile = new Profile({ userId: newUser._id });
    await newProfile.save();
    return res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User does not exist" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    const token = crypto.randomBytes(32).toString("hex");
    await user.updateOne({ email }, { $set: { token } });
    return res.status(200).json({ message: "Login successful", token });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
export const updateUserProfile = async (req, res) => {
  try {
    const { token, ...userdata } = req.body;
    if (!token) {
      return res.status(400).json({ message: "Token is required" });
    }
    const user = await User.findOne({ token });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const {email ,username}= userdata;
     
    const existingUser=await User.findOnde({$or:[{email},{username}]});
    if(existingUser && existingUser._id.toString()==!user._id.toString()){
        return res.status(400).json({message:"Email or username already in use"});
    }
    Object.assign(user,userdata);
    await user.save();
    return res.status(200).json({ message: "Profile updated successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
