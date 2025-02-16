const mongoose = require("mongoose");
const slugify = require("slugify");

// ✅ Define Schema for Additional Content (Headings, Paragraphs, Images)
const AdditionalContentSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["heading", "paragraph", "image"],
    required: true,
  },
  value: {
    type: String,
    required: true,
  },
});

// ✅ Define Schema for News Items
const NewsItemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "News title is required"],
    trim: true,
  },
  description: {
    type: String,
    required: [true, "News description is required"],
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const BlogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [5, "Title must be at least 5 characters long"],
    },
    slug: {
      type: String,
      unique: true,
      sparse: true, // ✅ Allows multiple null values in unique index
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      minlength: [20, "Content must be at least 20 characters long"],
    },
    imageUrl: {
      type: String,
      required: [true, "Image URL is required"],
      validate: {
        validator: function (v) {
          return /^https?:\/\/.+\.(jpg|jpeg|png|webp|svg|gif)$/i.test(v);
        },
        message: "Invalid image URL format",
      },
    },
    additionalContent: [AdditionalContentSchema],
    newsItems: [NewsItemSchema],
  },
  { timestamps: true }
);

// ✅ Pre-save Hook to Generate Slug
BlogSchema.pre("save", function (next) {
  if (!this.slug || this.isModified("title")) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  if (!this.slug) {
    return next(new Error("❌ Slug generation failed. Cannot save blog."));
  }
  next();
});

// ✅ Prevent OverwriteModelError
const Blog = mongoose.models.Blog || mongoose.model("blog", BlogSchema);
module.exports = Blog;
