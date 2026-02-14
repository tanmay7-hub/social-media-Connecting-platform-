import Comment from "../models/comments.model.js";
import Post from "../models/posts.model.js";
import User from "../models/User.model.js";


export const increase_like=async(req,res)=>{
    try{
       const {token,postId}=req.body;
       const user=await User.findOne({token});
       if(!user){
        res.status(400).json({message:"please login/register first to do this action."});
       }
       const post =await Post.findById(postId);
       if(!post){
        return res.status(400).json({message:"post not found "});
       }
       post.likes=post.likes+1;
       await post.save();
       return res.status(200).json({message:"likes incremented"});
    }catch(err){
        return res.status(500).json({message:err.message});
    }
}
export const createComment=async(req,res)=>{
   try{
        const {token,postId,commentBody}=req.body;
        const user=await User.findOne({token});
        if(!user){
            return res.status(400).json({message:"user not found"});
        }      
        const post=await Post.findById(postId);
        if(!post){
            return res.status(400).json({message:"post not found"});
        }
        const comment=new Comment({
            postId:postId,
            userId:user._id,
            body:commentBody
        });
        await comment.save();
        return res.json({message:"comment added"});
   }catch(err){
    res.status(500).status({message:err.message});
   }
}
export const getAllCommentsByPostId=async(req,res)=>{
   try{
        const {postId}=req.body;
        const post=await Post.findById(postId);
        if(!post){
             return res.status(400).json({message:"post not found"});
        }
        const AllComments=await Comment.find({postId});
        return res.json(AllComments);
   }catch(err){
    res.status(500).status({message:err.message});
   }
}
export const deleteComment=async(req,res)=>{
    try{
          const {commentId,token}=req.body;
          const user=await User.findOne({token});
          if(!user){
             return res.status(400).json({message:"Please login or check your token to delete this comment"});
          }
          const comment=await Comment.findById(commentId);
          if(!comment){
            res.status(400).json({message:"comment not find"});
          }
          if(comment.userId.toString()!==user._id.toString()){
            return res.status(400).json({message:"unauthorized"});
          }
          await Comment.findByIdAndDelete(comment._id);
          return res.status(200).json({message:"comment deleted"});
   }catch(err){
    res.status(500).status({message:err.message});
   }
}
export const deletePost=async(req,res)=>{
    try{
       const {token,postId}=req.body;
       const user= await User.findOne({token:token});
        if(!user){
        return res.status(400).json({message:"user not found"});
       } 
       const post=await Post.findOne({_id:postId});  
       if(!post){
        return res.status(400).json({message:"post not found"});
       }
       if(user._id.toString()!==post.userId.toString()){
        return res.status(400).json({message:"unauthorized"});
       }
       await Post.deleteOne({_id:postId});
       return res.json({message:"post deleted"});
    }catch(err){
        return res.status(500).json({message:err.message});
    }
}
export const getAllPost=async(req,res)=>{
    try{        
        const allPost=await Post.find().populate('userId','name username profilePicture email');
        res.json(allPost);
    }catch(err){
        return res.status(500).json({message:err.message});
    }
}
export const createPost=async(req,res)=>{
    try{
         const {token}=req.body;
         
         const user=await User.findOne({token});
         if(!user){
            return res.status(400).json({message:"user not found"}); 
         }
         const post=new Post({
             userId:user._id,
             body:req.body.body,
             media:req.file!=undefined?req.file.filename:"",
             fileType:req.file!=undefined?req.file.mimeType:""
         });
         await post.save();
         return res.json({message:"post created"});
    }catch(err){
        return res.status(500).json({message:err.message});
    }
}
export const activeCheck=async(req,res,next)=>{
         return res.status(200).json({message:"active"});
}
