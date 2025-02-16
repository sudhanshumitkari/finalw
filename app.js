const express = require('express');
const path = require('path');
const compression = require('compression');
const fs = require('fs');
const multer = require('multer');
const bodyParser = require('body-parser');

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



// Middleware for parsing JSON and form data
app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.urlencoded({ extended: true }));

// Middleware for serving static files
app.use(express.static(path.join(__dirname, 'public')));




let activeSessions = {}; // Store sessions with their expiration time
const SESSION_TIMEOUT = 60 * 60 * 1000; // 1 hour in milliseconds

// Login Endpoint
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    try {
        // Load admin credentials from JSON file
        const credentials = JSON.parse(fs.readFileSync('./admin-credentials.json', 'utf-8'));

        // Check if the provided email and password match any stored credentials
        const isValidUser = credentials.some(
            (user) => user.email === email && user.password === password
        );

        if (isValidUser) {
            // Create a session with expiration time
            const sessionId = Math.random().toString(36).substring(2); // Simple session ID
            const expiresAt = Date.now() + SESSION_TIMEOUT;
            activeSessions[sessionId] = { email, expiresAt };

            return res.status(200).json({
                message: 'Login successful',
                success: true,
                sessionId,
            });
        } else {
            return res.status(401).json({ message: 'Invalid credentials', success: false });
        }
    } catch (error) {
        console.error('Error reading credentials file:', error);
        return res.status(500).json({ message: 'Internal server error', success: false });
    }
});

// Middleware to check session validity
function authenticate(req, res, next) {
    const sessionId = req.headers['x-session-id'];

    if (!sessionId || !activeSessions[sessionId]) {
        return res.status(401).json({ message: 'Unauthorized. Please log in.' });
    }

    const session = activeSessions[sessionId];

    // Check if the session has expired
    if (Date.now() > session.expiresAt) {
        delete activeSessions[sessionId];
        return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }

    // Extend session expiration time
    session.expiresAt = Date.now() + SESSION_TIMEOUT;
    next();
}

// Logout Endpoint
app.post('/api/logout', (req, res) => {
    const sessionId = req.headers['x-session-id'];

    if (sessionId && activeSessions[sessionId]) {
        delete activeSessions[sessionId];
    }

    res.status(200).json({ message: 'Logged out successfully', success: true });
});

// Serve the admin portal only for authenticated users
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

</head>
<body>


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




</body>
</html>


`);
});





// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
