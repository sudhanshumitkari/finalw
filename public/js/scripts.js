// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import { 
  getFirestore, 
  doc, getDoc 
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
const db = getFirestore(app);

// Admin credentials (replace with your actual admin credentials)
const ADMIN_EMAIL = "profit11.in@gmail.com";
const ADMIN_PASSWORD = "proFit11@2024";

// Reference to the marquee content container
const marqueeContent = document.getElementById("marquee-content");

// Set authentication persistence
setPersistence(auth, browserSessionPersistence)
  .then(() => {
    // Sign in with admin credentials
    return signInWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
  })
  .then((userCredential) => {
    console.log("Admin authentication successful");
    // Initialize your app after successful authentication
    fetchStockData();
  })
  .catch((error) => {
    console.error("Authentication error:", error);
    // Display error message to user
    marqueeContent.innerHTML = `<span style="color: red;">Authentication failed: ${error.message}</span>`;
  });

// Fetch and display stock data
function fetchStockData() {
  // Reference to the "stocks" document and "stocksList"
  const stockDocRef = doc(db, "stocks", "stocksdoc");
  
  getDoc(stockDocRef).then((docSnap) => {
    if (docSnap.exists()) {
      const stocksList = docSnap.data().stocksList;
      marqueeContent.innerHTML = ""; // Clear any previous content

      stocksList.forEach((stock) => {
        const stockSymbol = stock.stockSymbol; // Fetch stock symbol
        const ltp = stock.ltp; // Fetch LTP
        const changePercent = parseFloat(stock.changePercent).toFixed(2); // Fetch change percentage with 2 decimal places

        // Map each stock to its corresponding image URL
        const stockImages = {
          "ADANIENT": "/images/company logo/ADANIENT.png",
          "ADANIPORTS": "/images/company logo/ADANIPORTS.png",
          "APOLLOHOSP": "/images/company logo/APOLLOHOSP.png",
          "ASIANPAINT": "/images/company logo/ASIANPAINT.png",
          "AXISBANK": "/images/company logo/AXISBANK.png",
          "BAJAJ-AUTO": "/images/company logo/BAJAJ-AUTO.png",
          "BAJAJFINSV": "/images/company logo/BAJAJFINSV.png",
          "BAJFINANCE": "/images/company logo/BAJFINANCE.png",
          "BEL": "/images/company logo/BEL.png",
          "BHARTIARTL": "/images/company logo/BHARTIARTL.png",
          "BPCL": "/images/company logo/BPCL.png",
          "BRITANNIA": "/images/company logo/BRITANNIA.png",
          "CIPLA": "/images/company logo/CIPLA.png",
          "COALINDIA": "/images/company logo/COALINDIA.png",
          "DRREDDY": "/images/company logo/DRREDDY.png",
          "EICHERMOT": "/images/company logo/EICHERMOT.png",
          "GRASIM": "/images/company logo/GRASIM.jpeg",
          "HCLTECH": "/images/company logo/HCLTECH.png",
          "HDFCBANK": "/images/company logo/HDFCBANK.png",
          "HDFCLIFE": "/images/company logo/HDFCLIFE.png",
          "HEROMOTOCO": "/images/company logo/HEROMOTOCO.png",
          "HINDUNILVR": "/images/company logo/HINDUNILVR.png",
          "HINDALCO": "/images/company logo/HINDALCO.jpeg",
          "ICICIBANK": "/images/company logo/ICICIBANK.png",
          "INDUSINDBK": "/images/company logo/INDUSINDBK.png",
          "INFY": "/images/company logo/INFY.png",
          "ITC": "/images/company logo/ITC.png",
          "JSWSTEEL": "/images/company logo/JSWSTEEL.png",
          "KOTAKBANK": "/images/company logo/KOTAKBANK.png",
          "LT": "/images/company logo/LT.png",
          "M&M": "/images/company logo/M&M.png",
          "MARUTI": "/images/company logo/MARUTI.png",
          "NESTLEIND": "/images/company logo/NESTLEIND.png",
          "NTPC": "/images/company logo/NTPC.png",
          "ONGC": "/images/company logo/ONGC.jpg",
          "POWERGRID": "/images/company logo/POWERGRID.png",
          "RELIANCE": "/images/company logo/RELIANCE.png",
          "SBILIFE": "/images/company logo/SBILIFE.jpg",
          "SBIN": "/images/company logo/SBIN.png",
          "SHRIRAMFIN": "/images/company logo/SHRIRAMFIN.png",
          "SUNPHARMA": "/images/company logo/SUNPHARMA.png",
          "TATACONSUM": "/images/company logo/TATACONSUM.jpg",
          "TATAMOTORS": "/images/company logo/TATAMOTORS.jpg",
          "TATASTEEL": "/images/company logo/TATASTEEL.png",
          "TCS": "/images/company logo/TCS.png",
          "TECHM": "/images/company logo/TECHM.jpg",
          "TITAN": "/images/company logo/TITAN.png",
          "TRENT": "/images/company logo/TRENT.png",
          "ULTRACEMCO": "/images/company logo/ULTRACEMCO.png",
          "WIPRO": "/images/company logo/WIPRO.png",
          "IOC": "/images/company logo/IOC.png",
          "ADANIENSOL": "/images/company logo/adanieng.jpg",
          "ADANIGREEN": "/images/company logo/adaniGREEN.png",
          "DABUR": "/images/company logo/DABUR.png",
          "INDUSTOWER": "/images/company logo/INDUSTOWER.webp",
          "SHREECEM": "/images/company logo/SHREECEM.jpg",
          "HINDZINC": "/images/company logo/HINDZINC.png",
          "LUPIN": "/images/company logo/LUPIN.png",
          "JUBLFOOD": "/images/company logo/JUBLFOOD.jpg",
          "ASHOKLEY": "/images/company logo/ASHOKLEY.jpg",
          "GAIL": "/images/company logo/GAIL.png",
          "AUROPHARMA": "/images/company logo/AUROPHARMA.png"
          // Add more stock-image mappings as needed
        };

        const stockImage = stockImages[stockSymbol] || "images/default.png"; // Default image if not mapped

        // Determine the color and arrow based on the changePercent
        const changeClass = changePercent > 0 ? "positive" : changePercent < 0 ? "negative" : "";
        const arrow = changePercent > 0 ? "▲" : changePercent < 0 ? "▼" : "";

        // Create a span for the stock data
        const stockItem = `
          <span>
            <img src="${stockImage}" class="stock-image">
            ${stockSymbol} 
            <span class="price ${changeClass}">${ltp}</span> 
            ${arrow} <span class="change ${changeClass}">${changePercent}%</span>
          </span>
        `;

        // Append the stock item to the marquee content
        marqueeContent.innerHTML += stockItem;
      });
    } else {
      console.error("No such document!");
      marqueeContent.innerHTML = "<span>No stock data available</span>";
    }
  }).catch((error) => {
    console.error("Error fetching stock data: ", error);
    marqueeContent.innerHTML = `<span style="color: red;">Error loading stock data: ${error.message}</span>`;
  });
}


function generateBreadcrumbs(containerSelector) {
    const breadcrumbContainer = document.querySelector(containerSelector);

    if (!breadcrumbContainer) {
        console.warn("Breadcrumb container not found.");
        return;
    }

    const path = window.location.pathname.split('/').filter(part => part);
    const breadcrumbList = document.createElement('ol');
    breadcrumbList.classList.add('breadcrumbs');

    let schemaData = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": []
    };

    // Add 'Home' breadcrumb
    const homeCrumb = document.createElement('li');
    const homeLink = document.createElement('a');
    homeLink.href = '/';
    homeLink.textContent = 'Profit11';
    homeCrumb.appendChild(homeLink);
    breadcrumbList.appendChild(homeCrumb);

    schemaData.itemListElement.push({
        "@type": "ListItem",
        "position": 1,
        "name": "Profit11",
        "item": window.location.origin
    });

    // Generate breadcrumbs dynamically from path
    let currentPath = '';
    path.forEach((segment, index) => {
        currentPath += `/${segment}`;
        const crumb = document.createElement('li');
        const isLast = index === path.length - 1;
        const text = decodeURIComponent(segment).replace(/[-_]/g, ' ');

        if (isLast) {
            crumb.textContent = text;
            crumb.setAttribute('aria-current', 'page'); // Accessibility
        } else {
            const link = document.createElement('a');
            link.href = currentPath;
            link.textContent = text;
            crumb.appendChild(link);
        }

        breadcrumbList.appendChild(crumb);

        schemaData.itemListElement.push({
            "@type": "ListItem",
            "position": index + 2,
            "name": text,
            "item": window.location.origin + currentPath
        });
    });

    // Clear existing content and append new breadcrumbs
    breadcrumbContainer.innerHTML = '';
    breadcrumbContainer.appendChild(breadcrumbList);

    // Add JSON-LD schema to the page
    const existingSchema = document.querySelector('script[type="application/ld+json"]');
    if (existingSchema) {
        existingSchema.textContent = JSON.stringify(schemaData, null, 2);
    } else {
        const schemaScript = document.createElement('script');
        schemaScript.type = 'application/ld+json';
        schemaScript.textContent = JSON.stringify(schemaData, null, 2);
        document.head.appendChild(schemaScript);
    }
}

// Initialize breadcrumbs
document.addEventListener('DOMContentLoaded', () => {
    generateBreadcrumbs('.breadcrumb-container');
});



   // Enhanced Footer Animation
   document.addEventListener('DOMContentLoaded', function() {
    const footer = document.querySelector(".footer");
    const sections = document.querySelectorAll(".footer-section");
    
    if (footer) {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: "0px 0px -100px 0px"
        };
        
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    footer.classList.add("show");
                    
                    // Staggered animation for sections
                    sections.forEach((section, index) => {
                        setTimeout(() => {
                            section.classList.add("show");
                        }, index * 150);
                    });
                    
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        observer.observe(footer);
        
        // Add hover effects for social icons
        const socialIcons = document.querySelectorAll('.social-icon');
        socialIcons.forEach(icon => {
            icon.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-3px)';
            });
            icon.addEventListener('mouseleave', function() {
                this.style.transform = '';
            });
        });
    }
});

document.addEventListener("DOMContentLoaded", () => {
    const hamburger = document.querySelector(".hamburger");
    const navLinks = document.querySelector(".nav-links");

    if (hamburger && navLinks) {
        hamburger.addEventListener("click", () => {
            navLinks.classList.toggle("active");
            hamburger.classList.toggle("open");
        });
    }

    // Highlight active page
    const links = document.querySelectorAll(".nav-links a");
    const currentPath = window.location.pathname.replace(/\/$/, ""); // Remove trailing slash

    links.forEach(link => {
        const linkPath = new URL(link.href, window.location.origin).pathname.replace(/\/$/, ""); // Remove trailing slash from link path
        if (linkPath === currentPath) {
            link.classList.add("active");
            link.style.color = "#007bff"; // Set active link color to blue
            link.style.fontWeight = "bold"; // Set active link font weight to bold
        } else {
            link.classList.remove("active");
            link.style.color = ""; // Reset non-active link color
            link.style.fontWeight = ""; // Reset non-active link font weight
        }
    });


    // Coin Rain Animation
    const coinContainer = document.querySelector('.coin-container');

    if (coinContainer) {
        const createCoin = () => {
            const coin = document.createElement('div');
            coin.classList.add('coin');
            coin.style.left = `${Math.random() * 100}vw`;
            const fallDuration = Math.random() * 3 + 2;
            const fallDelay = Math.random() * 5;
            coin.style.animationDuration = `${fallDuration}s`;
            coin.style.animationDelay = `${fallDelay}s`;

            coinContainer.appendChild(coin);
            setTimeout(() => coin.remove(), (fallDuration + fallDelay) * 1000);
        };

        const coinInterval = setInterval(createCoin, 300);
        const observer = new MutationObserver(() => {
            if (!document.body.contains(coinContainer)) {
                clearInterval(coinInterval);
                observer.disconnect();
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

});


document.addEventListener("DOMContentLoaded", () => {
    const animatedSection = document.getElementById("animated-section");

    const observer = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting) {
                animatedSection.style.opacity = 1;
                animatedSection.style.transform = "translateY(0)";
            }
        },
        {
            threshold: 0.1,
        }
    );

    observer.observe(animatedSection);
});

const buttons = document.querySelectorAll('.download-btnplaystorei');
const downloadAnimation = document.querySelector('.download-animation');
const downloadIcon = document.querySelector('.download-iconplaystorei');
const downloadingText = document.querySelector('.downloading-text');

buttons.forEach(button => {
    button.addEventListener('click', () => {
        // Trigger the rocket animation on the button click
        button.classList.add('rocket-anim');

        // Show the full-page animation
        downloadAnimation.classList.add('active');

        // Set the appropriate download icon and text
        if (button.classList.contains('ios')) {
            downloadIcon.src = '/images/downloadicon.png';  // Replace with your actual iOS icon
            downloadingText.textContent = 'Downloading iOS...';
        } else if (button.classList.contains('android')) {
            downloadIcon.src = '/images/downloadicon.png';  // Replace with your actual Android icon
            downloadingText.textContent = 'Downloading Android...';
        }

        // Remove the animation class after the rocket animation finishes
        setTimeout(() => {
            button.classList.remove('rocket-anim');
        }, 600); // Duration of the rocket animation (600ms)

        // Hide the full-page download animation after a few seconds (e.g., 3 seconds)
        setTimeout(() => {
            downloadAnimation.classList.remove('active');
        }, 3000); // Duration of the full-page animation (3000ms or 3 seconds)
    });
});




// Animate Numbers in Stats Section
const statsSection = document.querySelector(".stats-section");
const counters = document.querySelectorAll(".stat-number");

if (statsSection && counters.length) {
    const animateNumbers = () => {
        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute("data-target");
                const count = +counter.innerText;
                const increment = Math.max(1, target / 100);

                if (count < target) {
                    counter.innerText = Math.ceil(count + increment);
                    setTimeout(updateCount, 30);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
        });
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateNumbers();
                observer.disconnect();
            }
        });
    }, { threshold: 0.5 });

    observer.observe(statsSection);
}

// Smooth Scroll Animation
document.querySelectorAll('a').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        if (this.hash !== '') {
            e.preventDefault();
            const hash = this.hash;
            document.querySelector(hash).scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});


// Get the floating download section
const floatingDownload = document.getElementById('floatingDownload');

// Listen for scroll events
window.addEventListener('scroll', () => {
    // Show when user scrolls down 200px or more
    if (window.scrollY > 200) {
        floatingDownload.classList.add('visible');
    } else {
        floatingDownload.classList.remove('visible');
    }
});



document.querySelectorAll('.faq-question1').forEach(button => {
    button.addEventListener('click', () => {
        const answer = button.nextElementSibling;

        // Toggle open/close
        answer.classList.toggle('open');

        // Update icon
        const icon = button.querySelector('.toggle-icon1');
        icon.textContent = answer.classList.contains('open') ? '−' : '+';
    });
});

const scrollContainer = document.getElementById('testimonials-scroll');
const dotsContainer = document.getElementById('testimonials-dots');
const testimonials = document.querySelectorAll('.testimonial-box');

testimonials.forEach((_, index) => {
    const dot = document.createElement('div');
    dot.classList.add('dot');
    if (index === 0) dot.classList.add('active');
    dot.addEventListener('click', () => {
        scrollContainer.scrollTo({
            left: index * 280,
            behavior: 'smooth',
        });
    });
    dotsContainer.appendChild(dot);
});

scrollContainer.addEventListener('scroll', () => {
    const scrollLeft = scrollContainer.scrollLeft;
    const boxWidth = 280;
    const activeIndex = Math.round(scrollLeft / boxWidth);

    document.querySelectorAll('.dot').forEach((dot, index) => {
        dot.classList.toggle('active', index === activeIndex);
    });
});






document.addEventListener('DOMContentLoaded', () => {
    // Create particles
    const particlesContainer = document.getElementById('particles');
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        particle.style.width = `${Math.random() * 3 + 1}px`;
        particle.style.height = particle.style.width;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100 + 100}%`;
        particle.style.opacity = Math.random() * 0.5;
        particle.style.animationDuration = `${Math.random() * 20 + 10}s`;
        particle.style.animationDelay = `${Math.random() * 5}s`;
        particlesContainer.appendChild(particle);
    }

    // Animate cards on scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 200); // Staggered delay
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    });

    document.querySelectorAll('.step_card').forEach(card => {
        observer.observe(card);
    });

    // Add hover effect for touch devices
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints;
    if (isTouchDevice) {
        document.querySelectorAll('.step_card').forEach(card => {
            let tapped = false;
            card.addEventListener('click', function() {
                if (!tapped) {
                    this.classList.add('hover-effect');
                    tapped = true;
                    setTimeout(() => {
                        this.classList.remove('hover-effect');
                        tapped = false;
                    }, 1000);
                }
            });
        });
    }
});