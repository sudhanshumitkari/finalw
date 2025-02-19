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

// ✅ Define Blog Schema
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
    },
    content: {
      type: String,
      required: [true, "Content is required"],
    },
    imageUrl: {
      type: String,
      required: [true, "Image URL is required"],
      validate: {
        validator: (v) => /^https?:\/\/.+\.(jpg|jpeg|png|webp|svg|gif)$/i.test(v),
        message: "Invalid image URL format",
      },
    },
    additionalContent: [AdditionalContentSchema], // ✅ Dynamic content (headings, paragraphs, images)
    newsItems: [NewsItemSchema], // ✅ Multiple news items for a blog
  },
  { timestamps: true }
);

// ✅ Pre-save Hook to Generate Slug
BlogSchema.pre("save", function (next) {
  if (!this.slug || this.isModified("title")) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

// ✅ Indexing for Performance
BlogSchema.index({ title: 1, slug: 1 });

/** 🔥 Ensure news items can be added dynamically */
BlogSchema.methods.addNewsItem = async function (newsItem) {
  this.newsItems.push(newsItem);
  await this.save();
  return this;
};

/** 🔥 Ensure old news items can be removed dynamically */
BlogSchema.methods.removeNewsItem = async function (newsId) {
  this.newsItems = this.newsItems.filter((item) => item._id.toString() !== newsId);
  await this.save();
  return this;
};

// ✅ Fix: Prevent multiple model declaration errors
const Blog = mongoose.models.Blog || mongoose.model("Blog", BlogSchema);

module.exports = Blog;
