const express = require('express');
const path = require('path');
const compression = require('compression');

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
    { url: '/blogs/Stock-Market-Strategies-for-Beginners-Your-2025-Guide-to-Smart-Investing', file: 'blogpost17.html'},
    { url: '/blogs/FROM-DATA-TO-DOLLARS-MASTERING-TREND-DETECTION-IN-THE-STOCK-MARKET', file: 'blogpost18.html'}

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

// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
