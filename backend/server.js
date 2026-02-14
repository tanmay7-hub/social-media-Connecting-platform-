import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import postsRoutes from "./routes/posts.routes.js";
import userRoutes from "./routes/user.routes.js";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("uploads"));
app.use(userRoutes);
app.use(postsRoutes);
const start = async () => {
  const connectDb = await mongoose.connect(
    process.env.MONGO_URL,
  );
  console.log("Connected to MongoDB");

  app.listen(9000, () => {
    console.log("Server is running on port 9000");
  });
};
start();
