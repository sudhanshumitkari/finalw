require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const cors = require("cors");
const compression = require("compression");
const path = require("path");
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3"); // ✅ Updated AWS SDK v3
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const multerS3 = require("multer-s3");
const blogRoutes = require("./routes/blogRoutes");
const axios = require("axios");


// Import routes after defining app


dotenv.config();

const app = express();
app.use("/api/blog", blogRoutes);
app.use(express.json());
app.use(cors());
app.use(compression());
app.use(bodyParser.json());





// ✅ Ensure JWT Secret is Set
if (!process.env.JWT_SECRET) {
  console.error("❌ ERROR: JWT_SECRET is missing from .env file!");
  process.exit(1);
} else {
  console.log("🔑 JWT_SECRET Loaded Successfully");
}

// ✅ Connect to MongoDB (admincredential DB)
mongoose
  .connect(process.env.MONGO_URI, {
    dbName: "admincredential",
  })
  .then(() => console.log("✅ MongoDB Connected to 'admincredential'"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// ✅ Define Admin Schema (Using 'login' Collection)
const adminSchema = new mongoose.Schema(
  {
    username: String,
    password: String, // Stored as plain text
  },
  { collection: "login" }
);

const Admin = mongoose.model("Admin", adminSchema);

// 🔐 **Admin Login Route**
app.post("/api/admin/login", async (req, res) => {
  const { username, password } = req.body;
  console.log("📥 Login Request Received:", { username, password });

  if (!username || !password) {
    console.log("❌ Missing Credentials");
    return res.status(400).json({ message: "Username and password are required" });
  }

  try {
    console.log("🔍 Checking MongoDB Database:", mongoose.connection.name);
    console.log("🔍 Expected Collection: login");

    const admin = await Admin.findOne({ username }).lean();

    console.log("🧐 Query Result:", admin);

    if (!admin) {
      console.log("❌ Admin Not Found in DB:", username);
      return res.status(400).json({ message: "Invalid Credentials" });
    }

    // 🔐 Directly Compare Passwords (Plain Text)
    if (admin.password !== password) {  // 🔥 FIX: No bcrypt, just a direct comparison
      console.log("❌ Incorrect Password for:", username);
      return res.status(400).json({ message: "Invalid Credentials" });
    }

    // ✅ Generate JWT Token
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    console.log("✅ Login Successful - Token Generated");
    res.json({ token, message: "✅ Login Successful", redirect: "/adminportal.html" });

  } catch (error) {
    console.error("❌ Login Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// 🔐 **Middleware to Protect Admin Routes**
const authenticateToken = (req, res, next) => {
  const token = req.headers["authorization"];

  if (!token) {
    return res.status(403).json({ message: "Access Denied! No Token Provided." });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid Token" });
    req.user = user;
    next();
  });
};

// ✅ **Protected Route Example**
app.get("/api/admin/dashboard", authenticateToken, (req, res) => {
  res.json({ message: "✅ Welcome to Admin Dashboard!" });
});

// ✅ AWS S3 Configuration
const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// ✅ Multer Storage for S3
const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.AWS_BUCKET_NAME,
    key: (req, file, cb) => {
      cb(null, Date.now().toString() + "_" + file.originalname);
    },
  }),
});

// ✅ Define allowed fields
const uploadFields = upload.fields([
  { name: "image", maxCount: 1 }, // Main image
  { name: "updatedImages", maxCount: 10 }, // Updated images during edit
  { name: "additionalImages", maxCount: 10 }, // Additional images during blog creation
]);

// ✅ MongoDB Schema for Blog
// ✅ MongoDB Schema for Blog (Added Author Field)
const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    imageUrl: { type: String, required: true }, // Main Blog Image URL
    author: { type: String, required: false }, // ✅ New Author Placeholder
    additionalContent: [
      {
        type: { type: String, enum: ["title", "heading", "paragraph", "image"] },
        value: { type: String, required: true }, // Text or Image URL
      },
    ],
    newsItems: [
      {
        title: { type: String, required: true },
        link: { type: String, required: true },
        date: { type: Date, default: Date.now },
      },
    ],
    createdAt: { type: Date, default: Date.now },
  },
  { collection: "blogs" }
);
const Blog = mongoose.model("Blog", blogSchema);

// ✅ Upload Blog API
// ✅ Upload Blog API
// ✅ Upload Blog API (Fixed Carryover Issue)
// ✅ Upload Blog API (Added Author Placeholder)
app.post("/api/blogs", upload.fields([{ name: "image" }, { name: "additionalImages" }]), async (req, res) => {
  try {
    const { title, content, additionalContent, newsItems, author } = req.body;

    if (!req.files || !req.files.image || req.files.image.length === 0) {
      return res.status(400).json({ error: "❌ Main image upload failed" });
    }

    let additionalContentArray = [];
    let parsedNewsItems = [];

    // ✅ Parse additionalContent and newsItems safely
    if (additionalContent) {
      try {
        additionalContentArray = typeof additionalContent === "string" ? JSON.parse(additionalContent) : additionalContent;
      } catch (err) {
        return res.status(400).json({ error: "Invalid additionalContent format. Ensure it is valid JSON." });
      }
    }

    if (newsItems) {
      try {
        parsedNewsItems = typeof newsItems === "string" ? JSON.parse(newsItems) : newsItems;
      } catch (err) {
        return res.status(400).json({ error: "Invalid newsItems format" });
      }
    }

    // ✅ Handle Additional Images
    if (req.files.additionalImages) {
      req.files.additionalImages.forEach((file, index) => {
        const placeholderIndex = additionalContentArray.findIndex(item => item.type === "image" && item.value === `image_${index}`);
        if (placeholderIndex !== -1) {
          additionalContentArray[placeholderIndex].value = file.location;
        } else {
          additionalContentArray.push({ type: "image", value: file.location });
        }
      });
    }

    // ✅ Create a fresh blog entry
    const newBlog = new Blog({
      title,
      content,
      imageUrl: req.files.image[0].location,
      author: author || "Unknown Author", // ✅ Default value if not provided
      additionalContent: additionalContentArray,
      newsItems: parsedNewsItems,
    });

    await newBlog.save();
    res.status(201).json({ message: "✅ Blog uploaded successfully", blog: newBlog });

  } catch (error) {
    res.status(500).json({ error: "❌ Server error while saving blog: " + error.message });
  }
});

// ✅ Get All Blogs API
app.get("/api/blogs", async (_, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.status(200).json(blogs);
  } catch (error) {
    res.status(500).json({ error: "❌ Error fetching blogs" });
  }
});

// ✅ Edit Blog API (Supports Replacing Existing Images in Additional Content)
// ✅ Edit Blog API (Added Author Placeholder)
app.put("/api/blogs/:id", upload.fields([{ name: "image" }, { name: "additionalImages" }]), async (req, res) => {
  try {
    const { title, content, additionalContent, newsItems, author } = req.body;
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ error: "❌ Blog not found" });

    if (!title || !content) {
      return res.status(400).json({ error: "❌ Title and content cannot be empty" });
    }

    let additionalContentArray = [];
    let parsedNewsItems = [];

    // ✅ Ensure fresh parsing of additionalContent and newsItems
    if (additionalContent) {
      try {
        additionalContentArray = typeof additionalContent === "string" ? JSON.parse(additionalContent) : additionalContent;
      } catch (error) {
        return res.status(400).json({ error: "Invalid additionalContent format" });
      }
    }

    if (newsItems) {
      try {
        parsedNewsItems = typeof newsItems === "string" ? JSON.parse(newsItems) : newsItems;
      } catch (error) {
        return res.status(400).json({ error: "Invalid newsItems format" });
      }
    }

    // ✅ Handle additionalImages
    if (req.files.additionalImages) {
      req.files.additionalImages.forEach((file, index) => {
        const existingIndex = additionalContentArray.findIndex(item => item.type === "image" && item.value.includes(".com/"));
        if (existingIndex !== -1) {
          const oldImageKey = additionalContentArray[existingIndex].value.split(".com/")[1];
          s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: oldImageKey }));
          additionalContentArray[existingIndex].value = file.location;
        } else {
          additionalContentArray.push({ type: "image", value: file.location });
        }
      });
    }

    // ✅ Handle Main Image Replacement
    if (req.files.image) {
      const oldImageKey = blog.imageUrl.split(".com/")[1];
      await s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: oldImageKey }));
      blog.imageUrl = req.files.image[0].location;
    }


    // ✅ Update Blog
    blog.title = title;
    blog.content = content;
    blog.author = author || blog.author; // ✅ Keep existing author if not provided
    blog.additionalContent = additionalContentArray;
    blog.newsItems = parsedNewsItems;

    await blog.save();
    res.status(200).json({ message: "✅ Blog updated successfully", blog });

  } catch (error) {
    res.status(500).json({ error: "❌ Server error while updating blog" });
  }
});

// ✅ Delete Blog API (Including S3 Image & Additional Images)
// ✅ Delete Blog API (Including S3 Image & Additional Images)
// ✅ Delete Blog API (Including S3 Image & Additional Images)
app.delete("/api/blogs/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ error: "❌ Blog not found" });

    const deleteOperations = [];

    if (blog.imageUrl && blog.imageUrl.includes(".com/")) {
      const mainImageKey = blog.imageUrl.split(".com/")[1];
      deleteOperations.push(
        s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: mainImageKey }))
          .catch(err => console.error("❌ S3 Deletion Error (Main Image):", err))
      );
    }

    if (Array.isArray(blog.additionalContent)) {
      blog.additionalContent.forEach((content) => {
        if (content.type === "image" && typeof content.value === "string" && content.value.includes(".com/")) {
          const imageKey = content.value.split(".com/")[1];
          if (imageKey) {
            deleteOperations.push(
              s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: imageKey }))
                .catch(err => console.error("❌ S3 Deletion Error (Additional Image):", err))
            );
          }
        }
      });
    }

    await Promise.all(deleteOperations);
    await Blog.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "✅ Blog deleted successfully" });

  } catch (error) {
    console.error("❌ Error deleting blog:", error);
    res.status(500).json({ error: "❌ Server error while deleting blog: " + error.message });
  }
});


// ✅ Serve individual blog pages



// ✅ Serve Individual Blog Pages (Including News Items)
// ✅ Serve Individual Blog Pages (Including Additional Content)
app.get("/blog/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "❌ Invalid blog ID format" });
    }

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({ error: "❌ Blog not found" });
    }

    // ✅ Generate Additional Content Section
    const additionalContentHtml = blog.additionalContent
      .map((content) => {
        switch (content.type) {
          case "title":
            return `<h1 class="additional-title">${content.value}</h1>`;
          case "heading":
            return `<h2 class="additional-heading">${content.value}</h2>`;
          case "paragraph":
            return `<p class="additional-paragraph">${content.value}</p>`;
          case "image":
            return `<img class="additional-image" src="${content.value}" alt="Blog Image">`;
          default:
            return "";
        }
      })
      .join("");

    // ✅ Generate News Items Section
    const newsItemsHtml = blog.newsItems
      .map(
        (news) => `
          <div class="news-item">
          <a href="${news.link}" target="_blank">${news.title}</a>
          <span>${new Date(news.date).toLocaleString()}</span>
          </div>
      `
      )
      .join("");

    // ✅ Send HTML Response
    res.send(`
    <!DOCTYPE html>
      <html lang="en">
      <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="/css/style.css" />
      <script src="https://kit.fontawesome.com/a076d05399.js" crossorigin="anonymous"></script>
       <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css" rel="stylesheet">
  <script type='text/javascript' src='//popslowergrocer.com/d7/a5/37/d7a537c36191a8e6e2e1c15c1c65383e.js'></script>

    <title>${blog.title}</title>
 <style>
    :root {
        --bg-color: white;
        --text-color: black;
    }

    [data-theme="dark"] {
        --bg-color: black;
        --text-color: white;
    }

    body {
        margin: 0;
        font-family: "Poppins", sans-serif;
        background-color: var(--bg-color);
        color: var(--text-color);
        transition: background-color 0.3s, color 0.3s;
    }

    .container_blog {
        max-width: 900px;
        margin: auto;
        padding: 20px;
        position: relative;
        top: 104px;
    }

    .title_blog {
        font-size: 36px;
        font-weight: bold;
        margin: 10px 0;
        padding-bottom: 10px;
        border-bottom: 2px solid var(--text-color);
    }

    .blog-info {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .date_blog {
        font-size: 16px;
        color: gray;
    }

    .social-icons {
        display: flex;
        gap: 10px;
    }

    .social-icons a {
        color: #555;
        font-size: 18px;
        transition: color 0.3s;
    }

    .social-icons a:hover {
        color: var(--text-color);
    }

    .author_blog {
        display: flex;
        align-items: center;
        margin-top: 20px;
    }

    .author_blog img {
        border-radius: 50%;
        width: 50px;
        height: 50px;
        margin-right: 10px;
    }

    .author_blog span {
        font-size: 18px;
        font-weight: 600;
    }

    .section-blog h2 {
        font-size: 28px;
        margin-top: 20px;
    }

    .section-blog p {
        font-size: 18px;
        line-height: 1.8;
        margin: 10px 0;
    }

    .section-blog img {
        max-width: 100%;
        height: auto;
        border-radius: 10px;
        margin: 20px 0;
        box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
    }

    .container1 {
        display: flex;
        flex-wrap: wrap;
        max-width: 900px;
        margin: 20px auto;
        padding: 20px;
        gap: 20px;
        position: relative;
        top: 70px;
    }

    .right-section1 {
        flex: 1;
        background: #f9f9f9;
        padding: 15px;
        border-radius: 8px;
        box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
    }

    .latest-news1 h2 {
        font-size: 24px;
        margin-bottom: 10px;
    }

    .latest-news1 p {
        font-size: 16px;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
        .container_blog {
            padding: 15px;
        }

        .title_blog {
            font-size: 28px;
        }

        .section-blog h2 {
            font-size: 24px;
        }

        .section-blog p {
            font-size: 16px;
        }

        .container1 {
            flex-direction: column;
            padding: 15px;
        }

        .blog-info {
            flex-direction: column;
            align-items: flex-start;
        }
    }
</style>


</head>
      <body>

          <!-- Top Bar Marquee -->
    <div class="top-bar">
        <div class="marquee">
            <div class="marquee-content" id="marquee-content">
                <!-- Stock data will be dynamically inserted here -->
            </div>
        </div>
    </div>

<header>
        <div class="container">
            <div class="logo">
                <img src="/images/profitlogo.png" alt="Logo">
            </div>
            <nav>
                <ul class="nav-links">
                    <!-- Responsive logo -->
                    <li class="responsive-logo">
                        <img src="/images/profitlogo.png" alt="Logo">
                    </li>
                    <!-- Navigation links -->
                    <li>
                        <a href="/home" class="nav-link">
                            <i class="fas fa-home"></i> Home
                        </a>
                        <hr class="nav-divider">
                    </li>
                    <li>
                        <a href="/how-to-play" class="nav-link">
                            <i class="fas fa-gamepad"></i> How to Join
                        </a>
                        <hr class="nav-divider">
                    </li>
                    <li>
                        <a href="/winners" class="nav-link">
                            <i class="fas fa-trophy"></i> Winners
                        </a>
                        <hr class="nav-divider">
                    </li>
                    <li>
                        <a href="/about" class="nav-link">
                            <i class="fas fa-users"></i> About Us
                        </a>
                        <hr class="nav-divider">
                    </li>
                    <li>
                        <a href="/blogs" class="nav-link">
                            <i class="fas fa-pencil-alt"></i> Blogs
                        </a>
                        <hr class="nav-divider">
                    </li>
                    <li>
                        <a href="/contact" class="nav-link">
                            <i class="fas fa-envelope"></i> Contact
                        </a>
                    </li>
                    <!-- Social media icons -->
                    <li class="social-icons-nav">
                        <a href="https://www.instagram.com/profit11.in?igsh=MW9xNTJqOXhlenN1dQ==" target="_blank"><i
                                class="fab fa-instagram"></i></a>
                        <a href="https://x.com/profit11_ind?t=0J3JzgjtQPnr5zn_CmKM_w&s=08" target="_blank"><i
                                class="fab fa-twitter"></i></a>
                        <a href="https://facebook.com" target="_blank"><i class="fab fa-facebook-f"></i></a>
                    </li>
                </ul>
            </nav>
            <!-- Hamburger menu -->
            <div class="hamburger">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    </header>

<div class="container_blog">
    <article>
        <h1 class="title_blog">${blog.title}</h1>
        <div class="blog-info">
            <p class="date_blog">${blog.date}</p>
            <div class="social-icons">
                <a href="#" title="Share on Facebook"><i class="fab fa-facebook-f"></i></a>
                <a href="#" title="Share on Twitter"><i class="fab fa-twitter"></i></a>
                <a href="#" title="Share on LinkedIn"><i class="fab fa-linkedin-in"></i></a>
                <a href="#" title="Share on Instagram"><i class="fab fa-instagram"></i></a>
            </div>
        </div>
        <div class="section-blog">
            ${additionalContentHtml}
        </div>
        <div class="author_blog">
            <img src="/images/icon.png" alt="Author Image">
            <span>Written by ${blog.author}</span>
        </div>
    </article>
</div>
<div class="container1">
    <div class="right-section1">
        <div class="latest-news1">
            <h2>Visit On</h2>
            ${newsItemsHtml || "<p>No latest news available.</p>"}
        </div>
    </div>
</div>

     <!-- Footer Section -->
         <footer class="footer">
        <div class="bg-circle-1 footer-bg-element"></div>
        <div class="bg-circle-2 footer-bg-element"></div>
    
        <div class="container2">
            <div class="footer-section">
                <div class="footer_logo-container">
                    <img src="/images/profitlogo.png" alt="Profit11 Logo" class="footer_logo" loading="lazy">
                </div>
                <p class="footer-description">Learn, practice, and master trading strategies risk-free with our comprehensive platform.</p>
                <div class="contact-info">
                    <div class="contact-item">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>EUREKA INNOVATION AND INCUBATION CENTRE,<br>GHRCEM, Wagholi, Pune,<br>Maharashtra, 412207</span>
                    </div>
                </div>
            </div>
    
            <div class="footer-section">
                <h3>Quick Links</h3>
                <ul>
                    <li><a href="SIP.html" class="lre"><i class="fas fa-calculator"></i>SIP Calculator</a></li>
                    <li><a href="#" class="lre"><i class="fas fa-book-open"></i>Webstories</a></li>
                    <li><a href="sitemap.html" class="lre"><i class="fas fa-sitemap"></i>Sitemap</a></li>
                </ul>
            </div>
    
            <div class="footer-section">
                <h3>Company</h3>
                <ul>
                    <li><a href="aboutus.html" class="lre"><i class="fas fa-info-circle"></i>About Us</a></li>
                    <li><a href="blogs.html" class="lre"><i class="fas fa-blog"></i>Blogs & Insights</a></li>
                    <li><a href="contact.html" class="lre"><i class="fas fa-headset"></i>Contact Support</a></li>
                    <li><a href="privacypolicy.html" class="lre"><i class="fas fa-file-contract"></i>Privacy Policy</a></li>
                    <li><a href="termsandcondition.html" class="lre"><i class="fas fa-shield-alt"></i>Terms & Conditions</a></li>
                    <li><a href="Refundpolicy.html" class="lre"><i class="fas fa-receipt"></i>Refund Policy</a></li>
                </ul>
            </div>
    
            <div class="footer-section">
                <h3>Connect With Us</h3>
                <div class="social-icons">
                    <a href="https://www.instagram.com/profit11.in?igsh=MW9xNTJqOXhlenN1dQ==" aria-label="Instagram" class="social-icon" target="_blank" rel="noopener noreferrer"><i class="fab fa-instagram"></i></a>
                    <a href="#" aria-label="Facebook" class="social-icon" target="_blank" rel="noopener noreferrer"><i class="fab fa-facebook-f"></i></a>
                    <a href="https://x.com/profit11_ind?t=0J3JzgjtQPnr5zn_CmKM_w&s=08" aria-label="Twitter" class="social-icon" target="_blank" rel="noopener noreferrer"><i class="fab fa-twitter"></i></a>
                    <a href="#" aria-label="LinkedIn" class="social-icon" target="_blank" rel="noopener noreferrer"><i class="fab fa-linkedin-in"></i></a>
                    <a href="#" aria-label="YouTube" class="social-icon" target="_blank" rel="noopener noreferrer"><i class="fab fa-youtube"></i></a>
                </div>
    
                <div class="contact-info">
                    <h3>Direct Contact</h3>
                    <div class="contact-item">
                        <i class="fas fa-envelope"></i>
                        <a href="mailto:profit11.in@gmail.com">profit11.in@gmail.com</a>
                    </div>
                    <div class="contact-item">
                        <i class="fas fa-phone-alt"></i>
                        <a href="tel:+919022052814">+91 9022052814</a>
                    </div>
                </div>
            </div>
        </div>
    
        <div class="footer-bottom">
            <p>&copy; 2025 CANDLESTROKE TECHNOLOGIES Pvt Ltd. All rights reserved.</p>
            <p class="disclaimer">Disclaimer: Trading involves risk. Only trade with money you can afford to lose.</p>
        </div>
    </footer>
    
    <script type='text/javascript' src='//popslowergrocer.com/a1/2f/60/a12f6084ee59feb9243d01582ac0215a.js'></script>
    <script src="https://cdn.botpress.cloud/webchat/v2.2/inject.js"></script>
    <script src="https://files.bpcontent.cloud/2024/12/08/15/20241208151658-4G2WXZ9N.js"></script>
    <!-- Firebase SDK as modules -->
    <script type="module" src="https://www.gstatic.com/firebasejs/9.17.1/firebase-app.js"></script>
    <script type="module" src="https://www.gstatic.com/firebasejs/9.17.1/firebase-firestore.js"></script>
    <script type="module" src="/js/scripts.js"></script>
</body>
</html>

    `);
  } catch (error) {
    res.status(500).json({ error: "❌ Internal Server Error" });
  }
});




// ✅ Static File Serving & Redirects
app.use(express.static(path.join(__dirname, "../public")));

// ✅ Redirect Routes
const redirects = {
  "/index.html": "/home",
  "/howtoplay.html": "/how-to-play",
  "/blogs.html": "/blogs",
  "/aboutus.html": "/about",
  "/contact.html": "/contact",
  "/winners.html": "/winners",
  "/SIP.html": "/SIP-Calculator",
  "/privacypolicy.html": "/privacy-policy",
  "/termsandcondition.html": "/Terms-And-Condition",
};

app.use((req, res, next) => {
  const redirectPath = redirects[req.path];
  if (redirectPath) {
    console.log(`🔄 Redirecting: ${req.path} → ${redirectPath}`);
    return res.redirect(301, redirectPath);
  }
  next();
});

// ✅ Serve Static Files for Pages
const routes = [
  { url: "/home", file: "index.html" },
  { url: "/how-to-play", file: "howtoplay.html" },
  { url: "/blogs", file: "blogs.html" },
  { url: "/about", file: "aboutus.html" },
  { url: "/contact", file: "contact.html" },
  { url: "/winners", file: "winners.html" },
  { url: "/SIP-Calculator", file: "SIP.html" },
  { url: "/privacy-policy", file: "privacypolicy.html" },
  { url: "/Terms-And-Condition", file: "termsandcondition.html" },
];


routes.forEach((route) => {
  app.get(route.url, (req, res) => {
    res.sendFile(path.join(__dirname, "../public", route.file), (err) => {
      if (err) {
        console.error(`❌ Error serving file ${route.file}:`, err);
        res.status(500).send("Internal Server Error");
      }
    });
  });
});


// ✅ Serve robots.txt
app.get("/robots.txt", (req, res) => {
  res.type("text/plain").send("User-agent: *\nAllow: /");
});

// ✅ Generate and Serve sitemap.xml
app.get("/sitemap.xml", async (req, res) => {
  try {
    const blogPosts = await Blog.find({}, "title");
    const blogLinks = blogPosts.map((post) => ({ url: `/blogs/${post._id}`, changefreq: "monthly", priority: 0.6 }));

    const links = [
      { url: "/home", changefreq: "daily", priority: 1.0 },
      { url: "/how-to-play", changefreq: "weekly", priority: 0.8 },
      { url: "/blogs", changefreq: "weekly", priority: 0.8 },
      { url: "/about", changefreq: "monthly", priority: 0.7 },
      { url: "/contact", changefreq: "monthly", priority: 0.7 },
      { url: "/winners", changefreq: "monthly", priority: 0.6 },
      { url: "/SIP-Calculator", changefreq: "monthly", priority: 0.6 },
      { url: "/privacy-policy", changefreq: "monthly", priority: 0.8 },
      { url: "/Terms-And-Condition", changefreq: "monthly", priority: 0.8 },
    ];

    const allLinks = [...links, ...blogLinks];
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        ${allLinks.map((link) => `
        <url>
            <loc>https://${req.headers.host}${link.url}</loc>
            <changefreq>${link.changefreq}</changefreq>
            <priority>${link.priority}</priority>
        </url>`).join("")}
    </urlset>`;

    res.header("Content-Type", "application/xml");
    res.send(sitemap);
  } catch (err) {
    res.status(500).send("Error generating sitemap");
  }
});


app.use(express.static(path.join(__dirname, "../public")));

// Store latest and previous news data
let latestNews = [];
let previousNews = [];

// Replace with your valid API key
const API_KEY = process.env.NEWS_API_KEY;
const API_URL = `https://newsdata.io/api/1/latest?apikey=${API_KEY}&q=India%20stock%20market`;

// Function to fetch news
const fetchNews = async () => {
    try {
        const response = await axios.get(API_URL, {
            headers: {
                "User-Agent": "Mozilla/5.0",
                "Accept": "application/json"
            }
        });

        if (response.data && response.data.results) {
            previousNews = [...latestNews]; // Save current news to previousNews before updating
            latestNews = response.data.results;
            console.log("News updated at:", new Date().toLocaleTimeString());
        } else {
            console.log("No news data received.");
        }
    } catch (error) {
        console.error("Error fetching news:", error.response ? error.response.data : error.message);
    }
};

// Fetch news initially on server start
fetchNews();

// Set an interval to refresh news every 1 hour
setInterval(fetchNews, 60 * 60 * 1000);

// API route to serve news data
app.get("/news", (req, res) => {
    res.json({
        results: latestNews // ✅ Fix: Ensuring frontend receives expected "results" key
    });
});

// Serve index.html for the root route /
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../public", "index.html"));
});



// US news 
const US_API_KEY = process.env.US_API_KEY;

if (!US_API_KEY) {
    console.error("❌ ERROR: Missing API_KEY in .env file.");
    process.exit(1);
}

let cachedNews = null;
let lastFetchedTime = null;

// Fetch News Function
const fetchUSNews = async () => {
    try {
        console.log("⏳ Fetching latest news...");
        const url = `https://www.alphavantage.co/query?function=NEWS_SENTIMENT&tickers=AAPL&apikey=${US_API_KEY}`;

        const response = await axios.get(url, { headers: { 'User-Agent': 'request' } });

        if (response.status !== 200) {
            console.error("⚠️ Invalid response from API:", response.status);
            return;
        }

        cachedNews = response.data;
        lastFetchedTime = new Date();
        console.log("✅ News updated successfully at", lastFetchedTime);
    } catch (error) {
        console.error("❌ Error fetching news:", error.message);
    }
};

// Fetch news every 1 hour
setInterval(fetchUSNews, 3600000);
fetchUSNews();

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public", "blogs.html"));
});


// News Route - Serve Cached News
app.get('/us-news', (req, res) => { 
    if (!cachedNews) {
        return res.status(503).json({ error: 'News not available yet. Please try again later.' });
    }
    res.json({ lastFetched: lastFetchedTime, data: cachedNews });
});



// ✅ Start the Server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
