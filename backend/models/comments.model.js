import mongoose from "mongoose";
import { ref } from "pdfkit";

const commentSchema=new mongoose.Schema({
    postId:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"Post",
    },
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
    },
    body:{
        type:String,
        required:true,
    }
});
const Comment=mongoose.model("Comment",commentSchema);
export default Comment;