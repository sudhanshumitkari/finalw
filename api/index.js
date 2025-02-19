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
const Blog = require("./models/blogs");
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Import routes after defining app

dotenv.config();

const app = express();
app.use("/api/blog", blogRoutes); // ✅ Now this works
app.use(express.json());
// ✅ Enable CORS (Allow S3 Access)
app.use(cors({
  origin: "*", // Or specify your frontend URL instead of "*"
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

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
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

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



// ✅ MongoDB Schema for Blog
const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    imageUrl: { type: String, required: true }, // Main Blog Image URL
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
const blogs = mongoose.models.blogs || mongoose.model("blogs", blogSchema);


// ✅ Upload Blog API (Supports Additional Content)
// ✅ Upload Blog API (Supports News Items)
app.post("/api/blogs", upload.fields([{ name: "image" }, { name: "additionalImages" }]), async (req, res) => {
  try {
    console.log("Request Body:", req.body);
    console.log("Uploaded Files:", req.files);

    const { title, content, additionalContent, newsItems } = req.body;

    // ✅ Ensure Required Fields Exist
    if (!title || !content) {
      return res.status(400).json({ error: "❌ Title and content are required" });
    }

    // ✅ Ensure Main Image Exists
    if (!req.files || !req.files.image || req.files.image.length === 0) {
      return res.status(400).json({ error: "❌ Main image upload failed" });
    }

    // ✅ Upload Main Image to S3
    const mainImageKey = `blogs/${Date.now()}-${req.files.image[0].originalname}`;
    await s3.send(new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: mainImageKey,
      Body: req.files.image[0].buffer,
      ContentType: req.files.image[0].mimetype,
    }));

    const imageUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.amazonaws.com/${mainImageKey}`;

    // ✅ Parse Additional Content
    let additionalContentArray = [];
    if (additionalContent) {
      try {
        additionalContentArray = typeof additionalContent === "string" ? JSON.parse(additionalContent) : additionalContent;
      } catch (error) {
        console.error("❌ JSON Parsing Error:", error.message);
        return res.status(400).json({ error: "Invalid additionalContent format" });
      }
    }

    // ✅ Handle Additional Images (if provided)
    if (req.files.additionalImages) {
      for (const file of req.files.additionalImages) {
        const imageKey = `blogs/additional/${Date.now()}-${file.originalname}`;
        await s3.send(new PutObjectCommand({
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: imageKey,
          Body: file.buffer,
          ContentType: file.mimetype,
        }));

        additionalContentArray.push({
          type: "image",
          value: `https://${process.env.AWS_BUCKET_NAME}.s3.amazonaws.com/${imageKey}`,
        });
      }
    }

    // ✅ Parse News Items
    let parsedNewsItems = [];
    if (newsItems) {
      try {
        parsedNewsItems = typeof newsItems === "string" ? JSON.parse(newsItems) : newsItems;
      } catch (error) {
        console.error("❌ JSON Parsing Error (newsItems):", error.message);
        return res.status(400).json({ error: "Invalid newsItems format" });
      }
    }

    // ✅ Create and Save the Blog Post
    const newBlog = new Blog({
      title,
      content,
      imageUrl, // ✅ AWS S3 Main Image URL
      additionalContent: additionalContentArray,
      newsItems: parsedNewsItems,
    });

    await newBlog.save();
    res.status(201).json({ message: "✅ Blog uploaded successfully", blog: newBlog });

  } catch (error) {
    console.error("❌ Error saving blog:", error);
    res.status(500).json({ error: "❌ Server error while saving blog" });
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



// ✅ Edit Blog API (Supports News Items & Multiple Images)
router.put("/api/blogs/:id", upload.fields([{ name: "image" }, { name: "additionalImages" }]), async (req, res) => {
  try {
    const { title, content, additionalContent, newsItems } = req.body;
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ error: "❌ Blog not found" });

    // ✅ Validate Inputs
    if (!title || !content) {
      return res.status(400).json({ error: "❌ Title and content cannot be empty" });
    }

    // ✅ Parse Additional Content
    let additionalContentArray = blog.additionalContent || [];
    if (additionalContent) {
      try {
        additionalContentArray = typeof additionalContent === "string" ? JSON.parse(additionalContent) : additionalContent;
      } catch (error) {
        return res.status(400).json({ error: "❌ Invalid additionalContent format" });
      }
    }

    // ✅ Delete Old Additional Images Before Replacing
    if (req.files?.additionalImages?.length) {
      for (const item of blog.additionalContent) {
        if (item.type === "image") {
          const oldImageKey = item.value.split(".com/")[1];
          await s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: oldImageKey }));
        }
      }

      // ✅ Upload New Additional Images
      const newAdditionalImages = [];
      for (const file of req.files.additionalImages) {
        const imageKey = `blogs/additional/${Date.now()}-${file.originalname}`;
        await s3.send(new PutObjectCommand({
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: imageKey,
          Body: file.buffer,
          ContentType: file.mimetype,
        }));
        newAdditionalImages.push({ type: "image", value: `https://${process.env.AWS_BUCKET_NAME}.s3.amazonaws.com/${imageKey}` });
      }

      // ✅ Replace Old Images with New Ones
      additionalContentArray = additionalContentArray.filter(item => item.type !== "image").concat(newAdditionalImages);
    }

    // ✅ Parse and Update News Items
    let parsedNewsItems = blog.newsItems || [];
    if (newsItems) {
      try {
        parsedNewsItems = typeof newsItems === "string" ? JSON.parse(newsItems) : newsItems;
      } catch (error) {
        return res.status(400).json({ error: "❌ Invalid newsItems format" });
      }
    }

    // ✅ Delete Old Main Image If a New One Is Uploaded
    if (req.files?.image?.length) {
      if (blog.imageUrl) {
        const oldImageKey = blog.imageUrl.split(".com/")[1];
        await s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: oldImageKey }));
      }

      // ✅ Upload New Main Image
      const mainImageKey = `blogs/${Date.now()}-${req.files.image[0].originalname}`;
      await s3.send(new PutObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: mainImageKey,
        Body: req.files.image[0].buffer,
        ContentType: req.files.image[0].mimetype,
      }));

      blog.imageUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.amazonaws.com/${mainImageKey}`;
    }

    // ✅ Update Blog Fields
    blog.title = title;
    blog.content = content;
    blog.additionalContent = additionalContentArray;
    blog.newsItems = parsedNewsItems;

    await blog.save();
    res.status(200).json({ message: "✅ Blog updated successfully", blog });

  } catch (error) {
    console.error("❌ Error updating blog:", error);
    res.status(500).json({ error: "❌ Server error while updating blog" });
  }
});



// ✅ Delete Blog API (Including S3 Image & Additional Images)
app.delete("/api/blogs/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ error: "Blog not found" });

    // 🔥 Remove Main Blog Image from S3
    const mainImageKey = blog.imageUrl.split(".com/")[1];
    await s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: mainImageKey }));

    // 🔥 Remove Additional Images from S3
    for (const content of blog.additionalContent) {
      if (content.type === "image") {
        const imageKey = content.value.split(".com/")[1];
        await s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: imageKey }));
      }
    }

    await Blog.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "✅ Blog deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "❌ Error deleting blog" });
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
       <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css" rel="stylesheet">
    <title>${blog.title}</title>
    <style>
    
        /* Header */
        .header1 {
        position: relative;
        top: 117px;
            background-color: #000;
            color: #fff;
            text-align: center;
            padding: 20px 0;
            font-size: 2rem;
            font-weight: bold;
            letter-spacing: 1px;
        }

        /* Container */
        .container1 {
        position: relative;
        top: 127px;
            display: flex;
            flex-wrap: wrap;
            max-width: 1200px;
            margin: 0 auto; /* Center content */
            padding: 0 20px; /* Maintain horizontal padding */
            align-items: stretch;
            box-sizing: border-box; /* Ensure padding doesn't overflow */
            justify-content: space-between; /* Space between sections */
        }

        /* Left Section */
        .left-section1 {
            flex: 2;
            padding: 20px;
            background-color: #fff;
            margin-right: 20px;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
            border-radius: 8px;
            display: flex;
            flex-direction: column;
        }

        /* Right Section */
        .right-section1 {
            flex: 1;
            padding: 20px;
            background-color: #fff;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
            border-radius: 8px;
            display: flex;
            flex-direction: column;
        }

        /* Top Story */
        .top-story1 img {
            width: 100%;
            height: auto;
            border-radius: 8px;
            margin-bottom: 15px;
        }

        .top-story1 h1 {
            font-size: 1.8rem;
            color: #222;
            margin-bottom: 15px;
            font-weight: bold;
        }

        .top-story1 p {
            font-size: 1rem;
            color: #555;
            line-height: 1.8;
        }

        /* Section Styles */
        .section1 {
            margin-bottom: 30px;
        }

        .section1 img {
            width: 100%;
            height: auto;
            border-radius: 8px;
            margin-bottom: 15px;
        }

        .section1 h3 {
            font-size: 1.5rem;
            color: #222;
            margin-bottom: 10px;
            font-weight: bold;
        }

        .section1 p {
            font-size: 1rem;
            color: #666;
            line-height: 1.6;
        }

        /* Latest News Section */
        .latest-news1 h2 {
            font-size: 1.8rem;
            color: #000;
            font-weight: bold;
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
            margin-bottom: 20px;
        }

        .news-item {
            margin: 15px 0;
            padding-bottom: 15px;
            border-bottom: 1px solid #ddd;
        }

        .news-item1 span {
            font-size: 0.85rem;
            color: #999;
            display: block;
            margin-bottom: 5px;
        }

        .news-item1 a {
            text-decoration: none;
            color: #333;
            font-size: 1rem;
            font-weight: bold;
            transition: color 0.3s ease;
        }

        .news-item1 a:hover {
            color: #007BFF;
            text-decoration: underline;
        }

        .news-item1 p {
            font-size: 0.9rem;
            color: #555;
            line-height: 1.5;
        }

        /* Responsive Design */
        @media (max-width: 992px) {
            .container1 {
                flex-direction: column;
                padding: 0 15px; /* Increase padding for better spacing */
                justify-content: center; /* Center the layout */
            }

            .left-section1, .right-section1 {
                margin: 0 0 20px;
                width: 100%;
                box-sizing: border-box;
            }
        }

        @media (max-width: 576px) {
            .container1 {
                padding: 0 15px; /* Slightly less padding for smaller screens */
            }

            .left-section1, .right-section1 {
                padding: 15px;
            }

            .header1 {
                font-size: 1.5rem;
                padding: 15px;
            }

            .latest-news1 h2 {
                font-size: 1.4rem;
            }

            .news-item1 a {
                font-size: 0.85rem;
            }

            .top-story1 h1 {
                font-size: 1.4rem;
            }

            .section1 h3 {
                font-size: 1.2rem;
            }

            .top-story1 p, .section1 p, .news-item1 span, .news-item1 p {
                font-size: 0.8rem;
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


      <div class="header1">${blog.title}</div>
      <div class="container1">
        <div class="left-section1">
          <div class="top-story1">
            <img src="${blog.imageUrl}" alt="${blog.title}">
            <h1>${blog.title}</h1>
            <p>${blog.content}</p>
            ${additionalContentHtml}  <!-- Insert additional content dynamically -->
          </div>
        </div>
        <div class="right-section1">
          <div class="latest-news1">
            <h2>Latest News</h2>
            ${newsItemsHtml || "<p>No latest news available.</p>"}
          </div>
        </div>
      </div>

     <!-- Footer Section -->
    <footer class="footer">
        <div class="container2">
            <div class="footer-section">
                <div class="logo-container">
                    <img src="/images/profitlogo.png" alt="Company Logo" class="logo">
                </div>
                <p>EUREKA INNOVATION AND INCUBATION CENTRE,<br> GHRCEM, Wagholi, Pune,<br>Pune, Maharashtra, 412207
                </p>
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
                <h3>Profit11</h3>
                <ul>
                    <li><a href="aboutus.html" class="lre"><i class="fas fa-info-circle"></i>About Us</a></li>
                    <li><a href="privacypolicy.html" class="lre"><i class="fas fa-file-contract"></i>Privacy Policy</a>
                    </li>
                    <li><a href="termsandcondition.html" class="lre"><i class="fas fa-shield-alt"></i>Terms and
                            conditions</a></li>
                    <li><a href="blogs.html" class="lre"><i class="fas fa-blog"></i>Blogs</a></li>
                    <li><a href="contact.html" class="lre"><i class="fas fa-headset"></i>Help & Support</a></li>
                </ul>
            </div>

            <div class="footer-section">
                <h3>Follow Us</h3>
                <div class="social-icons">
                    <a href="https://www.instagram.com/profit11.in?igsh=MW9xNTJqOXhlenN1dQ==" aria-label="Instagram"
                        class="social-icon l"><i class="fab fa-instagram"></i></a>
                    <a href="#" aria-label="Facebook" class="social-icon l"><i class="fab fa-facebook-f"></i></a>
                    <a href="https://x.com/profit11_ind?t=0J3JzgjtQPnr5zn_CmKM_w&s=08" aria-label="Twitter"
                        class="social-icon l"><i class="fab fa-twitter"></i></a>
                    <a href="#" aria-label="LinkedIn" class="social-icon l"><i class="fab fa-linkedin-in"></i></a>
                </div>
            </div>

            <div class="footer-section">
                <h3>Contact</h3>
                <p class="pre"><i class="fas fa-envelope"></i> Email: <br>profit11.in@gmail.com</p>
                <p class="pre"><i class="fas fa-phone-alt"></i> Phone: <br>+91 9022052814</p>
            </div>
        </div>
        <div class="footer-bottom">
            <p class="pre">&copy; 2025 CANDLESTROKE TECHNOLOGIES Pvt ltd. All rights reserved.</p>
        </div>
    </footer>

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

// ✅ Start the Server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

