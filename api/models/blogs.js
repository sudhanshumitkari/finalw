const mongoose = require("mongoose");
const slugify = require("slugify");

// ✅ Prevent Model Overwrite
const blogs = mongoose.models.blogs || mongoose.model("blogs", new mongoose.Schema(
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
    additionalContent: [{
      type: {
        type: String,
        enum: ["heading", "paragraph", "image"],
        required: true,
      },
      value: {
        type: String,
        required: true,
      },
    }],
    newsItems: [{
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
    }],
  },
  { timestamps: true }
));

// ✅ Pre-save Hook to Generate Slug
blogs.schema.pre("save", function (next) {
  if (!this.slug || this.isModified("title")) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

// ✅ Prevent Overwriting Blog Model
module.exports = blogs;
