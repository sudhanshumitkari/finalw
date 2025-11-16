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
  const stockDocRef = doc(db, "stocks", "stocksdoc");

  getDoc(stockDocRef).then((docSnap) => {
    if (docSnap.exists()) {
      const stocksList = docSnap.data().stocksList;
      marqueeContent.innerHTML = ""; // Clear previous content

      stocksList.forEach((stock) => {
        // CLEAN NAME FOR FRONTEND (remove NSE_EQ:)
        const stockSymbolClean = stock.stockSymbol.replace("NSE_EQ:", "");

        // ORIGINAL SYMBOL FOR IMAGE LOOKUP
        const stockSymbol = stock.stockSymbol;

        const ltp = stock.ltp;
        const changePercent = parseFloat(stock.changePercent).toFixed(2);

        // IMAGE MAP
        const stockImages = {
          "NSE_EQ:ADANIENT": "/images/companylogo/ADANIENT.png",
          "NSE_EQ:ADANIPORTS": "/images/companylogo/ADANIPORTS.png",
          "NSE_EQ:APOLLOHOSP": "/images/companylogo/APOLLOHOSP.png",
          "NSE_EQ:ASIANPAINT": "/images/companylogo/ASIANPAINT.png",
          "NSE_EQ:AXISBANK": "/images/companylogo/AXISBANK.png",
          "NSE_EQ:BAJAJ-AUTO": "/images/companylogo/BAJAJ-AUTO.png",
          "NSE_EQ:BAJAJFINSV": "/images/companylogo/BAJAJFINSV.png",
          "NSE_EQ:BAJFINANCE": "/images/companylogo/BAJFINANCE.png",
          "NSE_EQ:BEL": "/images/companylogo/BEL.png",
          "NSE_EQ:BHARTIARTL": "/images/companylogo/BHARTIARTL.png",
          "NSE_EQ:BPCL": "/images/companylogo/BPCL.png",
          "NSE_EQ:BRITANNIA": "/images/companylogo/BRITANNIA.png",
          "NSE_EQ:CIPLA": "/images/companylogo/CIPLA.png",
          "NSE_EQ:COALINDIA": "/images/companylogo/COALINDIA.png",
          "NSE_EQ:DRREDDY": "/images/companylogo/DRREDDY.png",
          "NSE_EQ:EICHERMOT": "/images/companylogo/EICHERMOT.png",
          "NSE_EQ:GRASIM": "/images/companylogo/GRASIM.jpeg",
          "NSE_EQ:HCLTECH": "/images/companylogo/HCLTECH.png",
          "NSE_EQ:HDFCBANK": "/images/companylogo/HDFCBANK.png",
          "NSE_EQ:HDFCLIFE": "/images/companylogo/HDFCLIFE.png",
          "NSE_EQ:HEROMOTOCO": "/images/companylogo/HEROMOTOCO.png",
          "NSE_EQ:HINDUNILVR": "/images/companylogo/HINDUNILVR.png",
          "NSE_EQ:HINDALCO": "/images/companylogo/HINDALCO.jpeg",
          "NSE_EQ:ICICIBANK": "/images/companylogo/ICICIBANK.png",
          "NSE_EQ:INDUSINDBK": "/images/companylogo/INDUSINDBK.png",
          "NSE_EQ:INFY": "/images/companylogo/INFY.png",
          "NSE_EQ:ITC": "/images/companylogo/ITC.png",
          "NSE_EQ:JSWSTEEL": "/images/companylogo/JSWSTEEL.png",
          "NSE_EQ:KOTAKBANK": "/images/companylogo/KOTAKBANK.png",
          "NSE_EQ:LT": "/images/companylogo/LT.png",
          "NSE_EQ:M&M": "/images/companylogo/M&M.png",
          "NSE_EQ:MARUTI": "/images/companylogo/MARUTI.png",
          "NSE_EQ:NESTLEIND": "/images/companylogo/NESTLEIND.png",
          "NSE_EQ:NTPC": "/images/companylogo/NTPC.png",
          "NSE_EQ:ONGC": "/images/companylogo/ONGC.jpg",
          "NSE_EQ:POWERGRID": "/images/companylogo/POWERGRID.png",
          "NSE_EQ:RELIANCE": "/images/companylogo/RELIANCE.png",
          "NSE_EQ:SBILIFE": "/images/companylogo/SBILIFE.jpg",
          "NSE_EQ:SBIN": "/images/companylogo/SBIN.png",
          "NSE_EQ:SHRIRAMFIN": "/images/companylogo/SHRIRAMFIN.png",
          "NSE_EQ:SUNPHARMA": "/images/companylogo/SUNPHARMA.png",
          "NSE_EQ:TATACONSUM": "/images/companylogo/TATACONSUM.jpg",
          "NSE_EQ:TATAMOTORS": "/images/companylogo/TATAMOTORS.jpg",
          "NSE_EQ:TATASTEEL": "/images/companylogo/TATASTEEL.png",
          "NSE_EQ:TCS": "/images/companylogo/TCS.png",
          "NSE_EQ:TECHM": "/images/companylogo/TECHM.jpg",
          "NSE_EQ:TITAN": "/images/companylogo/TITAN.png",
          "NSE_EQ:TRENT": "/images/companylogo/TRENT.png",
          "NSE_EQ:ULTRACEMCO": "/images/companylogo/ULTRACEMCO.png",
          "NSE_EQ:WIPRO": "/images/companylogo/WIPRO.png",
          "NSE_EQ:IOC": "/images/companylogo/IOC.png",
          "NSE_EQ:ADANIENSOL": "/images/companylogo/adanieng.jpg",
          "NSE_EQ:ADANIGREEN": "/images/companylogo/adaniGREEN.png",
          "NSE_EQ:DABUR": "/images/companylogo/DABUR.png",
          "NSE_EQ:INDUSTOWER": "/images/companylogo/INDUSTOWER.webp",
          "NSE_EQ:SHREECEM": "/images/companylogo/SHREECEM.jpg",
          "NSE_EQ:HINDZINC": "/images/companylogo/HINDZINC.png",
          "NSE_EQ:LUPIN": "/images/companylogo/LUPIN.png",
          "NSE_EQ:JUBLFOOD": "/images/companylogo/JUBLFOOD.jpg",
          "NSE_EQ:ASHOKLEY": "/images/companylogo/ASHOKLEY.jpg",
          "NSE_EQ:GAIL": "/images/companylogo/GAIL.png",
          "NSE_EQ:AUROPHARMA": "/images/companylogo/AUROPHARMA.png"
        };

        // DEFAULT IMAGE FIXED HERE
        const stockImage = stockImages[stockSymbol] || "/images/default.png";

        // Change color logic
        const changeClass =
          changePercent > 0 ? "positive" : changePercent < 0 ? "negative" : "";
        const arrow =
          changePercent > 0 ? "▲" : changePercent < 0 ? "▼" : "";

        // Final HTML
        const stockItem = `
          <span>
            <img src="${stockImage}" class="stock-image" onerror="this.src='/images/default.png'">
            ${stockSymbolClean}
            <span class="price ${changeClass}">${ltp}</span>
            ${arrow} <span class="change ${changeClass}">${changePercent}%</span>
          </span>
        `;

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