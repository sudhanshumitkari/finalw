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
  order: {
    type: Number, // ✅ Added order field to maintain sequence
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
    additionalContent: [AdditionalContentSchema], // ✅ Stores dynamic content (headings, paragraphs, images)
    newsItems: [NewsItemSchema], // ✅ Stores multiple news items for a blog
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

// ✅ Indexing for Better Performance
BlogSchema.index({ title: 1, slug: 1 });

/** 🔥 FIX: Ensure news items can be added dynamically */
BlogSchema.methods.addNewsItem = async function (newsItem) {
  this.newsItems.push(newsItem);
  await this.save();
  return this;
};

/** 🔥 FIX: Ensure old news can be removed dynamically */
BlogSchema.methods.removeNewsItem = async function (newsId) {
  this.newsItems = this.newsItems.filter(item => item._id.toString() !== newsId);
  await this.save();
  return this;
};

/** 🔥 FIX: Ensure additional content follows order */
BlogSchema.methods.sortAdditionalContent = async function () {
  this.additionalContent = this.additionalContent.sort((a, b) => a.order - b.order);
  await this.save();
  return this;
};

/** 🔥 FIX: Clear variables after saving */
BlogSchema.methods.clearFieldsAfterSave = function () {
  this.title = "";
  this.content = "";
  this.imageUrl = "";
  this.additionalContent = [];
  this.newsItems = [];
};

module.exports = mongoose.model("Blog", BlogSchema);
