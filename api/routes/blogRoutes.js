const express = require("express");
const multer = require("multer");
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const auth = require("../middleware/auth");
const Blog = require("../models/blogs"); // ✅ Correct import
const mongoose = require("mongoose");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// ✅ AWS S3 Configuration
const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY,
    secretAccessKey: process.env.AWS_SECRET_KEY,
  },
});

// ✅ Upload Blog with Additional Content & News Items
router.post("/add", auth, upload.fields([{ name: "image" }, { name: "additionalImages" }]), async (req, res) => {
  try {
    const { title, content, additionalContent, newsItems } = req.body;
    if (!req.files || !req.files.image) return res.status(400).json({ message: "Main image is required" });

    // ✅ Upload Main Image
    const mainImageKey = `blog-images/${Date.now()}_${req.files.image[0].originalname}`;
    await s3.send(new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: mainImageKey,
      Body: req.files.image[0].buffer,
      ContentType: req.files.image[0].mimetype,
      ACL: "public-read",
    }));
    const mainImageUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${mainImageKey}`;

    // ✅ Process Additional Content
    let additionalContentArray = additionalContent ? JSON.parse(additionalContent) : [];

    // ✅ Upload Additional Images
    if (req.files.additionalImages) {
      for (const file of req.files.additionalImages) {
        const fileKey = `additional-images/${Date.now()}_${file.originalname}`;
        await s3.send(new PutObjectCommand({
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: fileKey,
          Body: file.buffer,
          ContentType: file.mimetype,
          ACL: "public-read",
        }));
        additionalContentArray.push({ type: "image", value: `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileKey}` });
      }
    }

    // ✅ Process News Items
    let newsItemsArray = newsItems ? JSON.parse(newsItems) : [];

    // ✅ Save Blog to Database (Now Includes News Items)
    const newBlog = new Blog({ title, content, imageUrl: mainImageUrl, additionalContent: additionalContentArray, newsItems: newsItemsArray });
    await newBlog.save();

    // ✅ Clear Variables to Prevent Data Carryover
    newBlog.clearFieldsAfterSave();

    res.status(201).json({ message: "✅ Blog added successfully", blog: newBlog });
  } catch (error) {
    console.error("❌ Error Uploading Blog:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

// ✅ Update Blog (Now Supports Editing News Items)
router.put("/:id", auth, upload.fields([{ name: "image" }, { name: "additionalImages" }]), async (req, res) => {
  try {
    const { title, content, additionalContent, newsItems } = req.body;
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    // ✅ Process Additional Content
    let additionalContentArray = additionalContent ? JSON.parse(additionalContent) : blog.additionalContent;

    // ✅ Upload New Main Image (If Provided)
    if (req.files.image) {
      // 🔥 Delete Old Image from S3
      if (blog.imageUrl) {
        const oldImageKey = blog.imageUrl.split(".com/")[1];
        await s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: oldImageKey }));
      }

      // ✅ Upload New Image
      const newImageKey = `blog-images/${Date.now()}_${req.files.image[0].originalname}`;
      await s3.send(new PutObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: newImageKey,
        Body: req.files.image[0].buffer,
        ContentType: req.files.image[0].mimetype,
        ACL: "public-read",
      }));
      blog.imageUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${newImageKey}`;
    }

    // ✅ Upload New Additional Images
    if (req.files.additionalImages) {
      for (const file of req.files.additionalImages) {
        const fileKey = `additional-images/${Date.now()}_${file.originalname}`;
        await s3.send(new PutObjectCommand({
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: fileKey,
          Body: file.buffer,
          ContentType: file.mimetype,
          ACL: "public-read",
        }));
        additionalContentArray.push({ type: "image", value: `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileKey}` });
      }
    }

    // ✅ Process News Items
    let newsItemsArray = newsItems ? JSON.parse(newsItems) : blog.newsItems;

    blog.title = title;
    blog.content = content;
    blog.additionalContent = additionalContentArray;
    blog.newsItems = newsItemsArray;
    await blog.save();

    res.json({ message: "✅ Blog updated successfully", blog });
  } catch (error) {
    console.error("❌ Error Updating Blog:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

// ✅ Get All Blogs (Now Includes News Items)
router.get("/all", async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.json(blogs);
  } catch (error) {
    console.error("❌ Error Fetching Blogs:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

// ✅ Get Single Blog by ID (Now Includes News Items)
router.get("/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    res.json(blog);
  } catch (error) {
    console.error("❌ Error Fetching Blog:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

// ✅ Delete Blog (Now Deletes News Items)
router.delete("/:id", auth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    // 🔥 Delete Main Blog Image from S3
    if (blog.imageUrl) {
      const mainImageKey = blog.imageUrl.split(".com/")[1];
      await s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: mainImageKey }));
    }

    // 🔥 Delete Additional Images from S3
    for (const content of blog.additionalContent) {
      if (content.type === "image") {
        const imageKey = content.value.split(".com/")[1];
        await s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: imageKey }));
      }
    }

    await Blog.findByIdAndDelete(req.params.id);
    res.json({ message: "✅ Blog deleted successfully" });
  } catch (error) {
    console.error("❌ Error Deleting Blog:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});
// ✅ ADD NEWS ITEM TO BLOG
router.post("/:id/news", auth, async (req, res) => {
  try {
    const { title, description } = req.body;
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "❌ Blog not found" });

    // ✅ Add news item
    blog.newsItems.push({ title, description });
    await blog.save();

    res.status(201).json({ message: "✅ News item added", blog });
  } catch (error) {
    console.error("❌ Error adding news:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

// ✅ UPDATE A SPECIFIC NEWS ITEM
router.put("/:blogId/news/:newsId", auth, async (req, res) => {
  try {
    const { title, description } = req.body;
    const blog = await Blog.findById(req.params.blogId);
    if (!blog) return res.status(404).json({ message: "❌ Blog not found" });

    // ✅ Find news item & update
    const newsItem = blog.newsItems.id(req.params.newsId);
    if (!newsItem) return res.status(404).json({ message: "❌ News item not found" });

    newsItem.title = title;
    newsItem.description = description;
    await blog.save();

    res.json({ message: "✅ News item updated", blog });
  } catch (error) {
    console.error("❌ Error updating news:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

// ✅ DELETE A NEWS ITEM
router.delete("/:blogId/news/:newsId", auth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.blogId);
    if (!blog) return res.status(404).json({ message: "❌ Blog not found" });

    // ✅ Remove news item
    blog.newsItems = blog.newsItems.filter(item => item._id.toString() !== req.params.newsId);
    await blog.save();

    res.json({ message: "✅ News item deleted", blog });
  } catch (error) {
    console.error("❌ Error deleting news:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

// ✅ GET ALL NEWS ITEMS FOR A BLOG
router.get("/:id/news", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "❌ Blog not found" });

    res.json(blog.newsItems);
  } catch (error) {
    console.error("❌ Error fetching news:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

router.get("/blog/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid blog ID format" });
    }

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({ error: "Blog not found" });
    }

    res.json(blog);
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
