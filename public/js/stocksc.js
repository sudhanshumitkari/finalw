 // Firebase configuration
 import { initializeApp } from "https://www.gstatic.com/firebasejs/9.17.1/firebase-app.js";
 import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/9.17.1/firebase-firestore.js";

 const firebaseConfig = {
   apiKey: "AIzaSyAj7KsQSJ5lETAEw5ztBFq4ZlxhUJUSbVg",
   authDomain: "profit11-app.firebaseapp.com",
   databaseURL: "https://profit11-app-default-rtdb.firebaseio.com",
   projectId: "profit11-app",
   storageBucket: "profit11-app.firebasestorage.app",
   messagingSenderId: "811521787553",
   appId: "1:811521787553:web:d88f90c2bb9fcc58b452e0",
   measurementId: "G-Z5T40Q7PV8"
 };

 const app = initializeApp(firebaseConfig);
 const db = getFirestore(app);
 const stockDocRef = doc(db, "stocks", "stocksdoc");

 const stockGrid = document.getElementById("stock-grid");
 const showMoreButton = document.getElementById("show-more");
 const showLessButton = document.getElementById("show-less");
 let itemsDisplayed = 8;

 let stocks = [];

 async function fetchStocksFromFirebase() {
   try {
     const docSnap = await getDoc(stockDocRef);
     if (docSnap.exists()) {
       stocks = docSnap.data().stocksList.map(stock => ({
         name: stock.stockSymbol,
         symbol: stock.stockSymbol,
         price: `${stock.ltp} INR`,
         change: `${parseFloat(stock.changePercent).toFixed(2)}%`,
         positive: parseFloat(stock.changePercent) >= 0
       }));
       renderStocks(itemsDisplayed);
     } else {
       console.error("No stock data found in Firebase.");
     }
   } catch (error) {
     console.error("Error fetching stock data: ", error);
   }
 }

 function renderStocks(limit) {
   stockGrid.innerHTML = "";
   for (let i = 0; i < limit; i++) {
     if (i >= stocks.length) break;
     const stock = stocks[i];
     const stockItem = document.createElement("div");
     stockItem.className = "stock-item-box";
     stockItem.innerHTML = `
       <div>
         <span class="stock-item-name">${stock.name}</span>
         <span class="stock-item-symbol">${stock.symbol}</span>
         <span class="stock-item-price">${stock.price}</span>
         <span class="stock-item-change ${stock.positive ? "positive" : "negative"}">${stock.change}</span>
       </div>
     `;
     stockGrid.appendChild(stockItem);
   }
 }

 fetchStocksFromFirebase();

 showMoreButton.addEventListener("click", () => {
   itemsDisplayed += 8;
   if (itemsDisplayed >= stocks.length) {
     itemsDisplayed = stocks.length;
     showMoreButton.style.display = "none";
   }
   showLessButton.style.display = "block";
   renderStocks(itemsDisplayed);
 });

 showLessButton.addEventListener("click", () => {
   itemsDisplayed = 8;
   showMoreButton.style.display = "block";
   showLessButton.style.display = "none";
   renderStocks(itemsDisplayed);
 });







 async function fetchNews() {
  try {
      const response = await fetch("http://localhost:4000/news");
      const newsData = await response.json();

      const newsContainer = document.getElementById("news-content-wrapper");
      newsContainer.innerHTML = ""; // Clear previous news

      if (newsData.length === 0) {
          newsContainer.innerHTML = "<p>No news available.</p>";
          return;
      }

      newsData.forEach(news => {
          const newsItem = document.createElement("div");
          newsItem.classList.add("news-card");

          // Get the date and day
          const newsDate = new Date(news.date || Date.now()); // Use provided date or current date
          const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
          const formattedDate = newsDate.toLocaleDateString(undefined, options);

          newsItem.innerHTML = `
          <div class="news-card-header">
              <img src="${news.logo || '/images/icon.png'}" alt="Logo" class="news-logo">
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

// Fetch news when the page loads
fetchNews();

// Refresh news every 3 hours 36 minutes
setInterval(fetchNews, 216 * 60 * 1000);
