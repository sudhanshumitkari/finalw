// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import { 
  getFirestore, 
  doc, setDoc, deleteDoc, updateDoc, 
  addDoc, collection, getDoc 
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";
import { 
  getAuth, 
  signInWithEmailAndPassword,
  setPersistence,
  browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";

// Firebase configuration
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

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const firestore = getFirestore(app);

// Admin credentials (replace with your actual admin credentials)
const ADMIN_EMAIL = "profit11.in@gmail.com";
const ADMIN_PASSWORD = "proFit11@2024";

// Set authentication persistence
setPersistence(auth, browserSessionPersistence)
  .then(() => {
    // Sign in with admin credentials
    return signInWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
  })
  .then((userCredential) => {
    console.log("Admin authentication successful");
    // Initialize your app after successful authentication
    initApp();
  })
  .catch((error) => {
    console.error("Authentication error:", error);
  });

// DOM Elements
const indianStocksGrid = document.getElementById("Indian_stocks-grid");
const indianStocksSearch = document.getElementById("Indian_stocks-search");
const indianStocksShowMore = document.getElementById("Indian_stocks-show-more");
const indianStocksShowLess = document.getElementById("Indian_stocks-show-less");
const topGainerGrid = document.getElementById("top-gainer-grid");
const topGainerSearch = document.getElementById("top-gainer-search");
const topGainerShowMore = document.getElementById("top-gainer-show-more");
const topGainerShowLess = document.getElementById("top-gainer-show-less");
const topLoserGrid = document.getElementById("stock-grid-top-losers");
const topLoserSearch = document.getElementById("search-bar");
const topLoserShowMore = document.getElementById("show-more-losers");
const topLoserShowLess = document.getElementById("show-less-losers");

let indianStocksDisplayed = 8;
let topGainersDisplayed = 8;
let topLosersDisplayed = 8;
let allStocks = [];
let filteredIndianStocks = [];
let topGainers = [];
let filteredTopGainers = [];
let topLosers = [];
let filteredTopLosers = [];

// Initialize the app after authentication
function initApp() {
  const stockDocRef = doc(firestore, "stocks", "stocksdoc");
  fetchStocksFromFirebase(stockDocRef);
  
  // Set up event listeners
  setupEventListeners();
}

async function fetchStocksFromFirebase(stockDocRef) {
  try {
    const docSnap = await getDoc(stockDocRef);
    if (docSnap.exists()) {
      allStocks = docSnap.data().stocksList.map(stock => ({
        name: stock.stockName || stock.stockSymbol,
        symbol: stock.stockSymbol,
        price: `₹${parseFloat(stock.ltp).toFixed(2)}`,
        change: `${parseFloat(stock.changePercent).toFixed(2)}%`,
        positive: parseFloat(stock.changePercent) >= 0,
        changePercent: parseFloat(stock.changePercent)
      }));

      filteredIndianStocks = [...allStocks];
      
      // Sort by absolute change for Indian stocks section
      filteredIndianStocks.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));
      
      // Get top gainers (positive change, sorted high to low)
      topGainers = allStocks.filter(stock => stock.positive)
                           .sort((a, b) => b.changePercent - a.changePercent);
      filteredTopGainers = [...topGainers];
      
      // Get top losers (negative change, sorted low to high)
      topLosers = allStocks.filter(stock => !stock.positive)
                          .sort((a, b) => a.changePercent - b.changePercent);
      filteredTopLosers = [...topLosers];
      
      renderStocks(indianStocksGrid, filteredIndianStocks, indianStocksDisplayed, "indian");
      renderStocks(topGainerGrid, filteredTopGainers, topGainersDisplayed, "gainer");
      renderStocks(topLoserGrid, filteredTopLosers, topLosersDisplayed, "loser");
    } else {
      console.error("No stock data found in Firebase.");
    }
  } catch (error) {
    console.error("Error fetching stock data: ", error);
  }
}

function renderStocks(grid, stockList, limit, type) {
  grid.innerHTML = "";
  const stocksToShow = stockList.slice(0, limit);
  
  stocksToShow.forEach(stock => {
    const stockItem = document.createElement("div");
    
    if (type === "loser") {
      stockItem.className = "stock-item-box top_losers";
      stockItem.innerHTML = `
        <div>
          <span class="stock-item-name top_losers">${stock.name}</span>
          <span class="stock-item-symbol top_losers">${stock.symbol}</span>
          <span class="stock-item-price top_losers">${stock.price}</span>
          <span class="stock-item-change ${stock.positive ? "positive" : "negative"} top_losers">
            ${stock.positive ? '<i class="fas fa-arrow-up"></i>' : '<i class="fas fa-arrow-down"></i>'} 
            ${stock.change}
          </span>
        </div>
      `;
    } else if (type === "gainer") {
      stockItem.className = "top-gainer-box";
      stockItem.innerHTML = `
        <div>
          <span class="top-gainer-name">${stock.name}</span>
          <span class="top-gainer-symbol">${stock.symbol}</span>
          <span class="top-gainer-price">${stock.price}</span>
          <span class="top-gainer-change ${stock.positive ? "positive" : "negative"}">
            ${stock.positive ? '<i class="fas fa-arrow-up"></i>' : '<i class="fas fa-arrow-down"></i>'} 
            ${stock.change}
          </span>
        </div>
      `;
    } else {
      // Indian stocks
      stockItem.className = "Indian_stocks-item-box";
      stockItem.innerHTML = `
        <div>
          <span class="Indian_stocks-item-name">${stock.name}</span>
          <span class="Indian_stocks-item-symbol">${stock.symbol}</span>
          <span class="Indian_stocks-item-price">${stock.price}</span>
          <span class="Indian_stocks-item-change ${stock.positive ? "positive" : "negative"}">
            ${stock.positive ? '<i class="fas fa-arrow-up"></i>' : '<i class="fas fa-arrow-down"></i>'} 
            ${stock.change}
          </span>
        </div>
      `;
    }
    grid.appendChild(stockItem);
  });

  // Update show more/less buttons visibility
  if (type === "indian") {
    indianStocksShowMore.style.display = limit >= stockList.length ? "none" : "block";
    indianStocksShowLess.style.display = limit > 8 ? "block" : "none";
  } else if (type === "gainer") {
    topGainerShowMore.style.display = limit >= stockList.length ? "none" : "block";
    topGainerShowLess.style.display = limit > 8 ? "block" : "none";
  } else if (type === "loser") {
    topLoserShowMore.style.display = limit >= stockList.length ? "none" : "block";
    topLoserShowLess.style.display = limit > 8 ? "block" : "none";
  }
}

function setupEventListeners() {
  indianStocksShowMore.addEventListener("click", () => {
    indianStocksDisplayed += 8;
    renderStocks(indianStocksGrid, filteredIndianStocks, indianStocksDisplayed, "indian");
  });

  indianStocksShowLess.addEventListener("click", () => {
    indianStocksDisplayed = 8;
    renderStocks(indianStocksGrid, filteredIndianStocks, indianStocksDisplayed, "indian");
  });

  indianStocksSearch.addEventListener("input", (event) => {
    const query = event.target.value.toLowerCase();
    filteredIndianStocks = allStocks.filter(stock => 
      stock.name.toLowerCase().includes(query) || 
      stock.symbol.toLowerCase().includes(query)
    );
    indianStocksDisplayed = 8;
    renderStocks(indianStocksGrid, filteredIndianStocks, indianStocksDisplayed, "indian");
  });

  topGainerSearch.addEventListener("input", (event) => {
    const query = event.target.value.toLowerCase();
    filteredTopGainers = topGainers.filter(stock => 
      stock.name.toLowerCase().includes(query) || 
      stock.symbol.toLowerCase().includes(query)
    );
    topGainersDisplayed = 8;
    renderStocks(topGainerGrid, filteredTopGainers, topGainersDisplayed, "gainer");
  });

  topGainerShowMore.addEventListener("click", () => {
    topGainersDisplayed += 8;
    renderStocks(topGainerGrid, filteredTopGainers, topGainersDisplayed, "gainer");
  });

  topGainerShowLess.addEventListener("click", () => {
    topGainersDisplayed = 8;
    renderStocks(topGainerGrid, filteredTopGainers, topGainersDisplayed, "gainer");
  });

  topLoserSearch.addEventListener("input", (event) => {
    const query = event.target.value.toLowerCase();
    filteredTopLosers = topLosers.filter(stock => 
      stock.name.toLowerCase().includes(query) || 
      stock.symbol.toLowerCase().includes(query)
    );
    topLosersDisplayed = 8;
    renderStocks(topLoserGrid, filteredTopLosers, topLosersDisplayed, "loser");
  });

  topLoserShowMore.addEventListener("click", () => {
    topLosersDisplayed += 8;
    renderStocks(topLoserGrid, filteredTopLosers, topLosersDisplayed, "loser");
  });

  topLoserShowLess.addEventListener("click", () => {
    topLosersDisplayed = 8;
    renderStocks(topLoserGrid, filteredTopLosers, topLosersDisplayed, "loser");
  });
}