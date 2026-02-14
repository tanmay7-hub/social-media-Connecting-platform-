import User from "../models/User.model.js";
import ConnectionRequest from "../models/connection.model.js"
import bcrypt from "bcrypt";
import crypto from "crypto";
import Profile from "../models/Profile.model.js";
import PDFDocument from 'pdfkit';
import fs from'fs';

const convertUserDataToPdf=(userData)=>{
      const doc=new PDFDocument();
      const outputPath=crypto.randomBytes(32).toString('hex')+".pdf";
      const stream=fs.WriteStream("uploads/"+outputPath);
      doc.pipe(stream);
      doc.image(`uploads/${userData.userId.profilePicture}`,{align:"center",width:100});
      doc.fontSize(14).text(`name:${userData.userId.name}`);
      doc.fontSize(14).text(`username:${userData.userId.username}`);
      doc.fontSize(14).text(`email:${userData.userId.email}`);
      doc.fontSize(14).text(`bio:${userData.bio}`);
      doc.fontSize(14).text(`Current Post:${userData.currentPost}`);
  
      doc.fontSize(14).text("Past work:")
      userData.pastWork.forEach((work,index)=>{
              doc.fontSize(14).text(`Company:${work.company}`);
              doc.fontSize(14).text(`position:${work.position}`); 
              doc.fontSize(14).text(`years:${work.years}`);  
      });
      doc.end();
      return outputPath;      

}
export const downloadResume = async (req, res) => {
  try {
    const userid = req.query.id;
    const userProfile = await Profile.findOne({ userId: userid }).populate(
      "userId",
      "name email username profilePicture",
    );
    if (!userProfile) {
      return res.status(404).json({ message: "user not found" });
    }
    let a=convertUserDataToPdf(userProfile);
    res.status(200).json({message:a});
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
export const acceptConnection=async(req,res)=>{
     try{
         const {token,requestid,action}=req.body;
         const user=await User.findOne({token});
         if(!user){
          return res.status(400).json({message:"user not found"});
        }
        const connection=await ConnectionRequest.findOne({_id:requestid});
        if(!connection){
          return res.status(400).json({message:"connection not found"});
        }
        if(action==="accept"){
            connection.status="true";
        }else{
            connection.status="false";
        }
        await connection.save();
        return res.status(200).json({message:"connection updated"});
     }catch(err){
      return res.status(500).json({message:err.message});
     }
};
export const connectionReq=async(req,res)=>{
  try{
       const {token,connectionid}=req.body;
       const user=await User.findOne({token});
       if(!user){
        return res.status(400).json({message:"user not found"});
       }
       const existingReq=await ConnectionRequest.findOne({
            userId:user._id,
            connectionId:connectionid
       });
       if(existingReq){
        return res.status(400).json({message:"request already sent"});
       }
       const newReq= new ConnectionRequest({
            userId:user._id,
            connectionId:connectionid
       });
       await newReq.save();
       res.status(200).json({message:"request sent"});
  }catch(err){
    return res.status(500).json({message:err.message});
  }
}
export const getMyConnection=async(req,res)=>{
  try{
      const {token}=req.body;
      const user=await User.findOne({token});
      if(!user){
        res.status(400).json({message:"user not found"});
      }
      const allReq=await ConnectionRequest.find({connectionId:user._id}).populate('userId','name username email profilePicture');
      res.status(200).json(allReq);
  }catch(err){
    return res.status(500).json({message:err.message});
  }
}
export const updateProfileData = async (req, res) => {
  try {
    const { token, ...newuserdata } = req.body;
    const userProfile = await User.findOne({ token });
    if (!userProfile) {
      return res
        .status(400)
        .json({ message: "user not found or check your token " });
    }
    const Profile_to_update = await Profile.findOne({
      userId: userProfile._id,
    });

    Object.assign(Profile_to_update, newuserdata);
    await Profile_to_update.save();
    return res.status(200).json(Profile_to_update);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
export const getAllUsers = async (req, res) => {
  try {
    const Profiles = await Profile.find().populate(
      "userId",
      "name username email profilePicture",
    );
    return res.status(200).json(Profiles);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
export const getUserAndProfile = async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findOne({ token });
    if (!user) {
      return res.status(400).json({ message: "invalid token" });
    }
    const userProfile = await Profile.findOne({ userId: user._id }).populate(
      "userId",
      "name username email profilePicture",
    );
    return res.status(200).json(userProfile);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
export const uploadProfilePicture = async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findOne({ token });
    if (!user) {
      return res.status(400).json("User not found or token is invalid");
    }
    user.profilePicture = req.file.filename;
    await user.save();
    return res.status(200).json({ message: "profile uploaded successfulle" });
  } catch (err) {
    return res.status(500).json({ mesaage: err.message });
  }
};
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
    await User.updateOne({ email }, { $set: { token } });
    return res.status(200).json({ message: "Login successful", token:token });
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
    const { email, username } = userdata;

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });
    if (existingUser && existingUser._id.toString() == !user._id.toString()) {
      return res
        .status(400)
        .json({ message: "Email or username already in use" });
    }
    Object.assign(user, userdata);
    await user.save();
    return res.status(200).json({ message: "Profile updated successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
