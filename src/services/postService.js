const Post = require("../models/Post");
const { paginate, getPaginationMeta } = require("../utils/pagination");

class PostService {
  async createPost(postData, authorId) {
    const post = await Post.create({
      ...postData,
      author: authorId,
    });

    return await post.populate("author", "name email");
  }

  async getPosts(filters, user) {
    const { page = 1, limit = 10, search, tag, author, status } = filters;

    // Build query
    const query = { deletedAt: null };

    // Search filter (title or content)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    // Tag filter
    if (tag) {
      query.tags = tag.toLowerCase();
    }

    // Author filter
    if (author) {
      query.author = author;
    }

    // Status filter - only for authenticated users
    if (status && user) {
      query.status = status;
      // If filtering for drafts, only show user's own drafts
      if (status === "draft") {
        query.author = user._id;
      }
    } else {
      // For unauthenticated users or no status filter
      if (user) {
        // Authenticated: show published posts + their own drafts
        query.$or = [
          { status: "published" },
          { status: "draft", author: user._id },
        ];
      } else {
        // Unauthenticated: only published posts
        query.status = "published";
      }
    }

    // Get total count for pagination
    const total = await Post.countDocuments(query);

    // Apply pagination
    const {
      query: paginatedQuery,
      page: validPage,
      limit: validLimit,
    } = paginate(
      Post.find(query).populate("author", "name email").sort({ createdAt: -1 }),
      page,
      limit,
    );

    const posts = await paginatedQuery;

    const pagination = await getPaginationMeta(
      Post,
      query,
      validPage,
      validLimit,
      total,
    );

    return {
      posts,
      pagination,
    };
  }

  async getPostBySlug(slug, user) {
    const post = await Post.findOne({ slug, deletedAt: null }).populate(
      "author",
      "name email",
    );

    if (!post) {
      const error = new Error("Post not found");
      error.statusCode = 404;
      throw error;
    }

    // Check if user can view this post
    if (post.status === "draft") {
      if (!user || post.author._id.toString() !== user._id.toString()) {
        const error = new Error("Post not found");
        error.statusCode = 404;
        throw error;
      }
    }

    return post;
  }

  async updatePost(postId, updateData, userId) {
    const post = await Post.findOne({ _id: postId, deletedAt: null });

    if (!post) {
      const error = new Error("Post not found");
      error.statusCode = 404;
      throw error;
    }

    // Check ownership
    if (post.author.toString() !== userId.toString()) {
      const error = new Error("Not authorized to update this post");
      error.statusCode = 403;
      throw error;
    }

    // Update fields
    Object.keys(updateData).forEach((key) => {
      if (key !== "author") {
        // Prevent changing author
        post[key] = updateData[key];
      }
    });

    await post.save();

    return await post.populate("author", "name email");
  }

  async deletePost(postId, userId) {
    const post = await Post.findOne({ _id: postId, deletedAt: null });

    if (!post) {
      const error = new Error("Post not found");
      error.statusCode = 404;
      throw error;
    }

    // Check ownership
    if (post.author.toString() !== userId.toString()) {
      const error = new Error("Not authorized to delete this post");
      error.statusCode = 403;
      throw error;
    }

    // Soft delete
    post.deletedAt = new Date();
    await post.save();

    return { message: "Post deleted successfully" };
  }
}

module.exports = new PostService();
