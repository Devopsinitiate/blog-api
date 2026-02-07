const express = require("express");
const { body } = require("express-validator");
const postController = require("../controllers/postController");
const { protect, optionalAuth } = require("../middlewares/auth");
const validate = require("../middlewares/validate");

const router = express.Router();

// Validation rules
const createPostValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ max: 200 })
    .withMessage("Title cannot exceed 200 characters"),
  body("content").trim().notEmpty().withMessage("Content is required"),
  body("status")
    .optional()
    .isIn(["draft", "published"])
    .withMessage("Status must be either draft or published"),
  body("tags").optional().isArray().withMessage("Tags must be an array"),
  body("tags.*")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Tag cannot be empty"),
];

const updatePostValidation = [
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty")
    .isLength({ max: 200 })
    .withMessage("Title cannot exceed 200 characters"),
  body("content")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Content cannot be empty"),
  body("status")
    .optional()
    .isIn(["draft", "published"])
    .withMessage("Status must be either draft or published"),
  body("tags").optional().isArray().withMessage("Tags must be an array"),
  body("tags.*")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Tag cannot be empty"),
];

// Routes
router.post(
  "/",
  protect,
  createPostValidation,
  validate,
  postController.createPost,
);
router.get("/", optionalAuth, postController.getPosts);
router.get("/:slug", optionalAuth, postController.getPostBySlug);
router.put(
  "/:id",
  protect,
  updatePostValidation,
  validate,
  postController.updatePost,
);
router.delete("/:id", protect, postController.deletePost);

module.exports = router;
