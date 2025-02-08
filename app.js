const express = require('express');
const path = require('path');
const compression = require('compression');
const fs = require('fs');
const multer = require('multer');
const bodyParser = require('body-parser');
require('dotenv').config();
const cors = require('cors');


const app = express();

// Enable compression for better performance
app.use(compression());

// Define permanent (301) redirects from old URLs to new ones
const redirects = {
    '/index.html': '/home',
    '/howtoplay.html': '/how-to-play',
    '/blogs.html': '/blogs',
    '/aboutus.html': '/about',
    '/contact.html': '/contact',
    '/winners.html': '/winners',
    '/SIP.html': '/SIP-Calculator',
    '/privacypolicy.html': '/privacy-policy',
    '/termsandcondition.html': '/Terms-And-Condition',
    // Blogpost redirects
    '/blogs/blogpost.html': '/blogs/revolutionizing-investment-strategies-for-smarter-returns',
    '/blogs/blogpost2.html': '/blogs/why-profit11-is-your-ultimate-partner-for-financial-growth',
    '/blogs/blogpost3.html': '/blogs/how-profit11-simplifies-stock-market-investing-for-everyone',
    '/blogs/blogpost4.html': '/blogs/leveraging-technology-to-transform-stock-market-trading-with-profit11',
    '/blogs/blogpost5.html': '/blogs/the-profit11-advantage-expert-insights-for-confident-investing',
    '/blogs/blogpost6.html': '/blogs/from-data-to-decisions-how-profit11-helps-investors-stay-ahead',
    '/blogs/blogpost13.html': '/blogs/profit11-blueprint-for-building-wealth-through-smart-investments',
    '/blogs/blogpost8.html': '/blogs/how-profit11-bridges-the-gap-between-beginners-and-stock-market-experts',
    '/blogs/blogpost12.html': '/blogs/profit11s-tools-and-features-taking-the-guesswork-out-of-trading',
    '/blogs/blogpost14.html': '/blogs/The-journey-to-financial-independence-with-profit11-solutions',
    '/blogs/blogpost15.html': '/blogs/Impact-of-AI-Artificial-Intelligence-on-stock-market-dynamics',
    '/blogs/blogpost16.html': '/blogs/Top-stock-market-trends-to-watch-in-2025',
    '/blogs/blogpost17.html': '/blogs/Stock-Market-Strategies-for-Beginners-Your-2025-Guide-to-Smart-Investing',
    '/blogs/blogpost18.html': '/blogs/FROM-DATA-TO-DOLLARS-MASTERING-TREND-DETECTION-IN-THE-STOCK-MARKET'
};

// Middleware to handle redirects
app.use((req, res, next) => {
    const redirectPath = redirects[req.path];
    if (redirectPath) {
        console.log(`Redirecting: ${req.path} → ${redirectPath}`);
        return res.redirect(301, redirectPath);
    }
    next();
});

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Routes for new URLs
const routes = [
    { url: '/home', file: 'index.html' },
    { url: '/how-to-play', file: 'howtoplay.html' },
    { url: '/blogs', file: 'blogs.html' },
    { url: '/about', file: 'aboutus.html' },
    { url: '/contact', file: 'contact.html' },
    { url: '/winners', file: 'winners.html' },
    { url: '/SIP-Calculator', file: 'SIP.html' },
    { url: '/privacy-policy', file: 'privacypolicy.html' },
    { url: '/Terms-And-Condition', file: 'termsandcondition.html' }
];

routes.forEach(route => {
    app.get(route.url, (req, res) => {
        res.sendFile(path.join(__dirname, 'public', route.file), err => {
            if (err) {
                console.error(`Error serving file ${route.file}:`, err);
                res.status(500).send('Internal Server Error');
            }
        });
    });
});

// Blog post routes
const blogPosts = [
    { url: '/blogs/revolutionizing-investment-strategies-for-smarter-returns', file: 'blogpost.html' },
    { url: '/blogs/why-profit11-is-your-ultimate-partner-for-financial-growth', file: 'blogpost2.html' },
    { url: '/blogs/how-profit11-simplifies-stock-market-investing-for-everyone', file: 'blogpost3.html' },
    { url: '/blogs/leveraging-technology-to-transform-stock-market-trading-with-profit11', file: 'blogpost4.html' },
    { url: '/blogs/the-profit11-advantage-expert-insights-for-confident-investing', file: 'blogpost5.html' },
    { url: '/blogs/from-data-to-decisions-how-profit11-helps-investors-stay-ahead', file: 'blogpost6.html' },
    { url: '/blogs/profit11-blueprint-for-building-wealth-through-smart-investments', file: 'blogpost13.html' },
    { url: '/blogs/how-profit11-bridges-the-gap-between-beginners-and-stock-market-experts', file: 'blogpost8.html' },
    { url: '/blogs/profit11s-tools-and-features-taking-the-guesswork-out-of-trading', file: 'blogpost12.html' },
    { url: '/blogs/The-journey-to-financial-independence-with-profit11-solutions', file: 'blogpost14.html' },
    { url: '/blogs/Impact-of-AI-Artificial-Intelligence-on-stock-market-dynamics', file: 'blogpost15.html' },
    { url: '/blogs/Top-stock-market-trends-to-watch-in-2025', file: 'blogpost16.html' },
    { url: '/blogs/Stock-Market-Strategies-for-Beginners-Your-2025-Guide-to-Smart-Investing', file: 'blogpost17.html' },
    { url: '/blogs/FROM-DATA-TO-DOLLARS-MASTERING-TREND-DETECTION-IN-THE-STOCK-MARKET', file: 'blogpost18.html' }

];

blogPosts.forEach(post => {
    app.get(post.url, (req, res) => {
        const filePath = path.join(__dirname, 'public', 'blogs', post.file);
        res.sendFile(filePath, err => {
            if (err) {
                console.error(`Error serving file ${filePath}:`, err);
                res.status(500).send('Internal Server Error');
            }
        });
    });
});

// Serve robots.txt to guide search engine crawlers
app.get('/robots.txt', (req, res) => {
    res.type('text/plain').send('User-agent: *\nAllow: /');
});

// Generate and serve a dynamic sitemap.xml
app.get('/sitemap.xml', (req, res) => {
    const links = [
        { url: '/home', changefreq: 'daily', priority: 1.0 },
        { url: '/how-to-play', changefreq: 'weekly', priority: 0.8 },
        { url: '/blogs', changefreq: 'weekly', priority: 0.8 },
        { url: '/about', changefreq: 'monthly', priority: 0.7 },
        { url: '/contact', changefreq: 'monthly', priority: 0.7 },
        { url: '/winners', changefreq: 'monthly', priority: 0.6 },
        { url: '/SIP-Calculator', changefreq: 'monthly', priority: 0.6 },
        { url: '/privacy-policy', changefreq: 'monthly', priority: 0.8 },
        { url: '/Terms-And-Condition', changefreq: 'monthly', priority: 0.8 }
    ];

    const blogLinks = blogPosts.map(post => ({ url: post.url, changefreq: 'monthly', priority: 0.6 }));
    const allLinks = [...links, ...blogLinks];

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        ${allLinks.map(link => `
        <url>
            <loc>https://${req.headers.host}${link.url}</loc>
            <changefreq>${link.changefreq}</changefreq>
            <priority>${link.priority}</priority>
        </url>`).join('')}
    </urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(sitemap);
});

const allowedOrigins = ['http://localhost:4000', 'https://profit11.in'];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('CORS policy violation'));
        }
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Session-Id'],
    credentials: true
}));

app.options('*', cors()); // ✅ Handle CORS preflight requests

// Middleware for parsing JSON and form data
app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Middleware for serving static files
app.use(express.static(path.join(__dirname, 'public')));

let activeSessions = {}; // Store sessions with expiration time
const SESSION_TIMEOUT = 60 * 60 * 1000; // 1 hour

// Load admin credentials from environment variables
let credentials = [];

try {
    if (process.env.ADMIN_CREDENTIALS) {
        credentials = JSON.parse(process.env.ADMIN_CREDENTIALS);
    } else {
        console.error('ADMIN_CREDENTIALS environment variable is not set.');
    }
} catch (error) {
    console.error('Error parsing admin credentials:', error);
}

// ✅ Login Endpoint
app.post('/api/login', (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Session-Id');

    const { email, password } = req.body;

    try {
        const isValidUser = credentials.some(user => user.email === email && user.password === password);

        if (isValidUser) {
            const sessionId = Math.random().toString(36).substring(2);
            const expiresAt = Date.now() + SESSION_TIMEOUT;
            activeSessions[sessionId] = { email, expiresAt };

            return res.status(200).json({ message: 'Login successful', success: true, sessionId });
        } else {
            return res.status(401).json({ message: 'Invalid credentials', success: false });
        }
    } catch (error) {
        console.error('Error during login:', error);
        return res.status(500).json({ message: 'Internal server error', success: false });
    }
});

// ✅ Middleware to Check Session Validity
function authenticate(req, res, next) {
    const sessionId = req.headers['x-session-id'];

    if (!sessionId || !activeSessions[sessionId]) {
        return res.status(401).json({ message: 'Unauthorized. Please log in.' });
    }

    const session = activeSessions[sessionId];

    if (Date.now() > session.expiresAt) {
        delete activeSessions[sessionId];
        return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }

    session.expiresAt = Date.now() + SESSION_TIMEOUT;
    next();
}

// ✅ Logout Endpoint
app.post('/api/logout', (req, res) => {
    const sessionId = req.headers['x-session-id'];

    if (sessionId && activeSessions[sessionId]) {
        delete activeSessions[sessionId];
    }

    res.status(200).json({ message: 'Logged out successfully', success: true });
});

// ✅ Serve Admin Portal Only for Authenticated Users
app.get('/adminportal.html', authenticate, (req, res) => {
    res.sendFile(path.join(__dirname, 'public/adminportal.html'));
});



// Multer setup for file uploads
const upload = multer({ dest: path.join(__dirname, 'uploads/') });

// Load existing blogs from blogs.json
const blogsFilePath = path.join(__dirname, 'blogs.json');
let blogs = [];

if (fs.existsSync(blogsFilePath)) {
    blogs = JSON.parse(fs.readFileSync(blogsFilePath, 'utf8'));
}

// Helper function to save blogs to JSON file
function saveBlogsToFile() {
    fs.writeFileSync(blogsFilePath, JSON.stringify(blogs, null, 2));
}

// Route to get all blogs
app.get('/api/blogs/', (req, res) => {
    // Sort blogs by generated ID (latest first)
    blogs.sort((a, b) => b.id - a.id); // Latest blogs first (based on timestamp)

    res.json(blogs);
});


// Route to get a single blog by ID
app.get('/api/blogs/:id', (req, res) => {
    const { id } = req.params;
    const blog = blogs.find(b => b.id === id);

    if (!blog) {
        return res.status(404).json({ error: 'Blog not found' });
    }

    res.json(blog);
});

// Route to add a new blog
app.post('/api/blogs', upload.any(), (req, res) => {
    try {
        const { title, content, rightSectionContent } = req.body;

        // Handle main image
        const mainImageFile = req.files.find(file => file.fieldname === 'image');
        if (!title || !content || !mainImageFile) {
            return res.status(400).json({ error: 'Title, content, and main image are required.' });
        }

        // Process additional content
        const additionalContent = [];
        if (req.body.additionalContent) {
            Object.keys(req.body.additionalContent).forEach(key => {
                const section = req.body.additionalContent[key];
                if (section.type === 'image') {
                    const file = req.files.find(f => f.fieldname === `additionalContent[${key}][file]`);
                    if (file) {
                        additionalContent.push({
                            type: 'image',
                            content: `/uploads/${file.filename}`,
                        });
                    }
                } else {
                    additionalContent.push({
                        type: section.type,
                        content: section.content || '',
                    });
                }
            });
        }

        // Process right section content (news items)
        const rightSection = [];
        if (rightSectionContent) {
            Object.keys(rightSectionContent).forEach(key => {
                const newsItem = rightSectionContent[key];
                rightSection.push({
                    title: newsItem.title || '',
                    href: newsItem.href || '',
                    description: newsItem.description || '',
                    timestamp: new Date().toLocaleString(),
                });
            });
        }

        // Create new blog object
        const newBlog = {
            id: Date.now().toString(),
            title,
            content,
            image: `/uploads/${mainImageFile.filename}`,
            additionalContent,
            rightSectionContent: rightSection, // Add right section content
            date: new Date().toLocaleString(),
        };

        blogs.push(newBlog);
        saveBlogsToFile();

        res.status(201).json({ message: 'Blog added successfully!', blog: newBlog });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'An error occurred while adding the blog.' });
    }
});

// Route to edit a blog
app.put('/api/blogs/:id', upload.any(), (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, additionalContent, rightSectionContent } = req.body;

        const blogIndex = blogs.findIndex(blog => blog.id === id);
        if (blogIndex === -1) {
            return res.status(404).json({ error: 'Blog not found.' });
        }

        const blog = blogs[blogIndex];
        const mainImageFile = req.files.find(file => file.fieldname === 'image');

        // Update title and content
        if (title) blog.title = title;
        if (content) blog.content = content;

        // Update main image if a new one is uploaded
        if (mainImageFile) {
            const oldImagePath = path.join(__dirname, blog.image);
            if (fs.existsSync(oldImagePath)) {
                fs.unlinkSync(oldImagePath); // Delete old image
            }
            blog.image = `/uploads/${mainImageFile.filename}`; // Assign the new image
        }

        // Update additional content
        if (additionalContent) {
            blog.additionalContent = additionalContent.map((item, index) => {
                if (item.type === 'image') {
                    const imageFile = req.files.find(file => file.fieldname === `additionalContent[${index}][image]`);
                    if (imageFile) {
                        return { type: 'image', content: `/uploads/${imageFile.filename}` };
                    } else {
                        return { type: 'image', content: item.content }; // Keep the old image
                    }
                } else {
                    return { type: item.type, content: item.content };
                }
            });
        }

        // Update right section content
        if (rightSectionContent) {
            blog.rightSectionContent = rightSectionContent.map(item => ({
                title: item.title || '',
                href: item.href || '',
                description: item.description || '',
                timestamp: item.timestamp || new Date().toLocaleString(),
            }));
        }

        // Save updates to the blogs.json file
        saveBlogsToFile();

        res.status(200).json({ message: 'Blog updated successfully!', blog });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'An error occurred while updating the blog.' });
    }
});


// Route to delete a blog
app.delete('/api/blogs/:id', (req, res) => {
    const { id } = req.params;

    // Find the blog by ID
    const blogIndex = blogs.findIndex(blog => blog.id === id);
    if (blogIndex === -1) {
        return res.status(404).json({ error: 'Blog not found.' });
    }

    const blog = blogs[blogIndex];

    // Delete main image
    const mainImagePath = path.join(__dirname, blog.image);
    if (fs.existsSync(mainImagePath)) {
        fs.unlinkSync(mainImagePath); // Delete the main image file
    }

    // Delete additional images
    blog.additionalContent.forEach(section => {
        if (section.type === 'image' && section.content) {
            const imagePath = path.join(__dirname, section.content);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath); // Delete additional image file
            }
        }
    });

    // Remove the blog from the blogs array
    blogs.splice(blogIndex, 1);

    // Save the updated blogs to the file
    saveBlogsToFile();

    res.status(200).json({ message: 'Blog deleted successfully!' });
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve blogs.html
app.get('/blogs', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'blogs.html'));
});

// Serve individual blog pages
app.get('/blog/:id', (req, res) => {
    const { id } = req.params;
    const blog = blogs.find(b => b.id === id);

    if (!blog) {
        return res.status(404).send('Blog not found');
    }

    // Generate HTML for additional content
    const additionalContentHtml = blog.additionalContent.map(item => {
        if (item.type === 'heading') {
            return `<h3>${item.content}</h3>`;
        } else if (item.type === 'paragraph') {
            return `<p>${item.content}</p>`;
        } else if (item.type === 'image') {
            return `<img src="${item.content}" alt="Additional Image" style="max-width: 100%; height: auto;">`;
        }
    }).join('');

    // Generate HTML for right section (news-item content)
    const rightSectionContentHtml = (blog.rightSectionContent || []).map(item => `
        <div class="news-item">
            <span>${item.timestamp || "Just now"}</span>
            <a href="${item.href}" target="_blank">${item.title}</a>
            ${item.description ? `<p>${item.description}</p>` : ""}
        </div>
    `).join('');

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
        .left-section {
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
        .right-section {
            flex: 1;
            padding: 20px;
            background-color: #fff;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
            border-radius: 8px;
            display: flex;
            flex-direction: column;
        }

        /* Top Story */
        .top-story img {
            width: 100%;
            height: auto;
            border-radius: 8px;
            margin-bottom: 15px;
        }

        .top-story h1 {
            font-size: 1.8rem;
            color: #222;
            margin-bottom: 15px;
            font-weight: bold;
        }

        .top-story p {
            font-size: 1rem;
            color: #555;
            line-height: 1.8;
        }

        /* Section Styles */
        .section {
            margin-bottom: 30px;
        }

        .section img {
            width: 100%;
            height: auto;
            border-radius: 8px;
            margin-bottom: 15px;
        }

        .section h3 {
            font-size: 1.5rem;
            color: #222;
            margin-bottom: 10px;
            font-weight: bold;
        }

        .section p {
            font-size: 1rem;
            color: #666;
            line-height: 1.6;
        }

        /* Latest News Section */
        .latest-news h2 {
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

        .news-item span {
            font-size: 0.85rem;
            color: #999;
            display: block;
            margin-bottom: 5px;
        }

        .news-item a {
            text-decoration: none;
            color: #333;
            font-size: 1rem;
            font-weight: bold;
            transition: color 0.3s ease;
        }

        .news-item a:hover {
            color: #007BFF;
            text-decoration: underline;
        }

        .news-item p {
            font-size: 0.9rem;
            color: #555;
            line-height: 1.5;
        }

        /* Responsive Design */
        @media (max-width: 992px) {
            .container {
                flex-direction: column;
                padding: 0 15px; /* Increase padding for better spacing */
                justify-content: center; /* Center the layout */
            }

            .left-section, .right-section {
                margin: 0 0 20px;
                width: 100%;
                box-sizing: border-box;
            }
        }

        @media (max-width: 576px) {
            .container {
                padding: 0 15px; /* Slightly less padding for smaller screens */
            }

            .left-section, .right-section {
                padding: 15px;
            }

            .header {
                font-size: 1.5rem;
                padding: 15px;
            }

            .latest-news h2 {
                font-size: 1.4rem;
            }

            .news-item a {
                font-size: 0.85rem;
            }

            .top-story h1 {
                font-size: 1.4rem;
            }

            .section h3 {
                font-size: 1.2rem;
            }

            .top-story p, .section p, .news-item span, .news-item p {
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



    <div class="header1">
        ${blog.title}
    </div>

    <div class="container1">
        <!-- Left Section -->
        <div class="left-section">
            <!-- Blog Section -->
            <div class="top-story">
                <img src="${blog.imageUrl}" alt="${blog.title}">
                <h1>${blog.title}</h1>
                <p>${blog.content}</p>
            </div>

            <!-- Additional Content Section -->
            <div class="section">
                <div class="additional-content">
                    ${additionalContentHtml}
                </div>
            </div>
        </div>

        <!-- Right Section -->
        <div class="right-section">
            <div class="latest-news">
                <h2>Latest News</h2>
                 <div class="news-item">
        ${rightSectionContentHtml}
    </div>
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
});

























// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

module.exports = app; // Export for Vercel deployment