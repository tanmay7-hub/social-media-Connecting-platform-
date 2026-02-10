import mongoose, { connect } from "mongoose";

const connectionSchema=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
    },
    connectionId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
    },
    status:{
        type:Boolean,
        default:null,
    }
});
const ConnectionRequest=mongoose.model("ConnectionRequest",connectionSchema);
export default ConnectionRequest;