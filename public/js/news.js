// news section


async function fetchNews() {
    try {
        const response = await fetch("/news");
        const newsData = await response.json();
  
        console.log("Fetched News Data:", newsData);  // Debugging
  
        const newsContainer = document.getElementById("news-content-wrapper");
        newsContainer.innerHTML = "";
  
        if (!newsData.results || newsData.results.length === 0) {
            console.log("No news available");  // Debugging
            newsContainer.innerHTML = "<p>No news available.</p>";
            return;
        }
  
        newsData.results.forEach(news => {
            const newsItem = document.createElement("div");
            newsItem.classList.add("news-card");
  
            const newsDate = new Date(news.pubDate || Date.now());
            const formattedDate = newsDate.toLocaleDateString(undefined, { 
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
            });
  
            newsItem.innerHTML = `
                <div class="news-card-header">
                    <img src="${news.image_url || '/images/icon.png'}" alt="Logo" class="news-logo">
                    <span class="news-date-text">${formattedDate}</span>
                </div>
                <div class="news-card-content">
                    <h2 class="news-card-title">${news.title}</h2>
                    <p class="news-card-description">${news.description || "No description available."}</p>
                    <a href="${news.link}" target="_blank" class="news-read-more">Read more</a>
                </div>
            `;
  
            newsContainer.appendChild(newsItem);
        });
    } catch (error) {
        console.error("Error fetching news:", error);
        document.getElementById("news-content-wrapper").innerHTML = "<p>Failed to load news. Please try again later.</p>";
    }
  }
  
  // Fetch news on page load
  fetchNews();
  

//   us news 
document.addEventListener("DOMContentLoaded", () => {
    const usNewsContainer = document.getElementById('us-news-section');

    // Simulate API call with timeout for demo purposes
    setTimeout(() => {
        fetch('/us-news')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(data => {
                if (!data || data.error) {
                    throw new Error(data.error || "Failed to load US news");
                }

                usNewsContainer.innerHTML = '';

                data.data.feed.forEach(article => {
                    const usNewsItem = document.createElement("div");
                    usNewsItem.classList.add("us-news-item");

                    const date = new Date(article.time_published);
                    const formattedDate = date.toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                    });

                    usNewsItem.innerHTML = `
                        <div class="us-news-image-container">
                            <img src="${article.banner_image || 'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80'}" 
                                 alt="${article.title}" 
                                 class="us-news-image"
                                 onerror="this.src='https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80'">
                        </div>
                        <div class="us-news-content">
                            <h3>${article.title}</h3>
                            <p>${article.summary}</p>
                            <div class="us-news-source">
                                <span class="us-news-date">${formattedDate}</span>
                                <a href="${article.url}" class="us-read-more" target="_blank" rel="noopener noreferrer">
                                    Read more
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                        <path d="M5 12h14M12 5l7 7-7 7"/>
                                    </svg>
                                </a>
                            </div>
                        </div>
                    `;

                    usNewsContainer.appendChild(usNewsItem);
                });
            })
            .catch(error => {
                console.error("Error fetching US news:", error);
                usNewsContainer.innerHTML = `
                    <div class="us-error-message">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                        <p>Failed to load US news. ${error.message}</p>
                        <button class="us-retry-button" onclick="window.location.reload()">
                            Try Again
                        </button>
                    </div>
                `;
            });
    }, 1000); // Simulate network delay for demo
});