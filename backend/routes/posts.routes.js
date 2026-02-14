import { Router } from "express";
import { activeCheck, createComment, createPost, deleteComment, deletePost, getAllCommentsByPostId, getAllPost, increase_like } from "../controllers/posts.controller.js";
import multer from "multer";
const router = Router();

const storage=multer.diskStorage({
    destination:(req,file,cb)=>{
          cb(null,"uploads/");
    },
    filename:(req,file,cb)=>{
        cb(null,file.originalname);
    }
});
const upload=multer({storage:storage});
router.route("/increase_likes").post(increase_like);
router.route("/create_comment").post(createComment);
router.route("/get_ALLcomment_by_postid").post(getAllCommentsByPostId);
router.route("delete_comment").post(deleteComment);
router.route("/delete_post").post(deletePost)
router.route("/get_all_post").get(getAllPost);
router.route("/post").post(upload.single('media'),createPost);
router.route("/").get(activeCheck);
export default router;
