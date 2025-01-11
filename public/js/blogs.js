// Simulated blog data for each page
const blogData = [
    [
    { title: 'FROM DATA TO DOLLARS: MASTERING TREND DETECTION IN THE STOCK MARKET', img: '/blogs/images/blogimg11.webp', description: ' Even though the stock market may sound complicate...', link: '/blogs/blogpost18.html' },
    { title: 'Stock Market Strategies for Beginners: Your 2025 Guide to Smart Investing', img: '/blogs/images/blogimg1.jpg', description: 'The stock market is a platform where buyers and sellers...', link: '/blogs/blogpost17.html' },
    { title: 'Top stock market trends to watch in 2025', img: '/images/topinvestment.webp', description: 'Stock market is the dynamic landscape ,continuously evolving with new trend...', link: '/blogs/blogpost16.html' },
    { title: 'Impact of AI (Artificial Intelligence) on stock market dynamics in 2025', img: '/images/topinvestment2.jpg', description: ' Artificial intelligence (AI) has become game changer for financi...', link: '/blogs/blogpost15.html' },
    { title: 'Why Profit11 is Your Ultimate Partner for Financial Growth', img: '/images/blog2.jpeg', description: 'In a crowded marketplace of financial solutions, Profit11 stands...', link: '/blogs/blogpost2.html' },
    { title: 'Leveraging Technology to Transform Stock Market Trading with Profit11', img: '/images/blog4.webp', description: 'Technology is reshaping industries, and the stock market is no exception...', link: '/blogs/blogpost4.html' },
    { title: 'How Profit11 Simplifies Stock Market Investing for Everyone', img: '/images/blog3.jpg', description: 'Investing in the stock market can be intimidating, especially for beginners...', link: '/blogs/blogpost3.html' },
    { title: 'Revolutionizing Investment Strategies for Smarter Returns', img: '/images/blog1.jpeg', description: 'The world of investments has witnessed rapid evolution over the years...', link: '/blogs/blogpost.html' },
    { title: 'The Profit11 Advantage: Expert Insights for Confident Investing', img: '/images/blog5.png', description: 'Navigating the stock market can feel overwhelming, especially when you’re unsure ...', link: '/blogs/blogpost5.html' },
    { title: 'From Data to Decisions: How Profit11 Helps Investors Stay Ahead', img: '/images/blog6.jpeg', description: 'In the age of information, data is king. But data without actionable insights is just ...', link: '/blogs/blogpost6.html' },
    { title: 'Profit11s Blueprint for Building Wealth Through Smart Investments', img: '/images/blog1.jpeg', description: 'Wealth-building is more than just saving money; it’s about growing your assets strategically...', link: '/blogs/blogpost13.html' },
    { title: 'How Profit11 Bridges the Gap Between Beginners and Stock Market Experts', img: '/images/blog2.jpeg', description: 'For beginners, the stock market can feel like an impenetrable fortress...', link: '/blogs/blogpost8.html' },
    { title: 'Profit11s Tools and Features: Taking the Guesswork Out of Trading', img: '/images/blog3.jpg', description: 'Trading requires precision, timing, and clarity. Profit11...', link: '/blogs/blogpost12.html' },
    { title: 'The Journey to Financial Independence with Profit11s Solutions', img: '/images/blog4.webp', description: 'Financial independence is about more than wealth; it’s about...', link: '/blogs/blogpost14.html' },
    ],
    [
        { title: 'Blog 4: Advanced Trading Techniques', img: 'blog4.jpg', description: 'Master advanced trading strategies to succeed in volatile markets...' },
        { title: 'Blog 5: Financial Market Trends', img: 'blog5.jpg', description: 'Explore current trends in global financial markets...' },
        { title: 'Blog 6: Portfolio Diversification', img: 'blog6.jpg', description: 'Learn why diversification is crucial for long-term investment success...' },
    ]
];

// Function to dynamically load blogs
function loadBlogs(page) {
    const blogsContainer = document.querySelector('.blogs-container');
    blogsContainer.innerHTML = ''; // Clear existing blogs

    const blogs = blogData[page - 1]; // Get blogs for the selected page
    blogs.forEach(blog => {
        const blogCard = document.createElement('a');
        blogCard.className = 'blog-card';
        blogCard.href = blog.link; // Set the link
        blogCard.innerHTML = `
            <img src="${blog.img}" alt="${blog.title}">
            <h2>${blog.title}</h2>
            <p>${blog.description}</p>
        `;
        blogsContainer.appendChild(blogCard);
    });
}

// Event listener for pagination buttons
document.querySelectorAll('.page-link').forEach((button, index) => {
    button.addEventListener('click', () => {
        document.querySelector('.page-link.active').classList.remove('active');
        button.classList.add('active');
        loadBlogs(index + 1);
    });
});

// Load the first page on initial load
loadBlogs(1);
