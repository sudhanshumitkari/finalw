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
        const stockSymbol = stock.stockSymbol;  // Already clean name
        const ltp = stock.ltp;
        const changePercent = parseFloat(stock.changePercent).toFixed(2);

        // IMAGE MAP — CLEAN NAMES ONLY
        const stockImages = {
          "ADANIENT": "/images/companylogo/ADANIENT.png",
          "ADANIPORTS": "/images/companylogo/ADANIPORTS.png",
          "APOLLOHOSP": "/images/companylogo/APOLLOHOSP.png",
          "ASIANPAINT": "/images/companylogo/ASIANPAINT.png",
          "AXISBANK": "/images/companylogo/AXISBANK.png",
          "BAJAJ-AUTO": "/images/companylogo/BAJAJ-AUTO.png",
          "BAJAJFINSV": "/images/companylogo/BAJAJFINSV.png",
          "BAJFINANCE": "/images/companylogo/BAJFINANCE.png",
          "BEL": "/images/companylogo/BEL.png",
          "BHARTIARTL": "/images/companylogo/BHARTIARTL.png",
          "BPCL": "/images/companylogo/BPCL.png",
          "BRITANNIA": "/images/companylogo/BRITANNIA.png",
          "CIPLA": "/images/companylogo/CIPLA.png",
          "COALINDIA": "/images/companylogo/COALINDIA.png",
          "DRREDDY": "/images/companylogo/DRREDDY.png",
          "EICHERMOT": "/images/companylogo/EICHERMOT.png",
          "GRASIM": "/images/companylogo/GRASIM.jpeg",
          "HCLTECH": "/images/companylogo/HCLTECH.png",
          "HDFCBANK": "/images/companylogo/HDFCBANK.png",
          "HDFCLIFE": "/images/companylogo/HDFCLIFE.png",
          "HEROMOTOCO": "/images/companylogo/HEROMOTOCO.png",
          "HINDUNILVR": "/images/companylogo/HINDUNILVR.png",
          "HINDALCO": "/images/companylogo/HINDALCO.jpeg",
          "ICICIBANK": "/images/companylogo/ICICIBANK.png",
          "INDUSINDBK": "/images/companylogo/INDUSINDBK.png",
          "INFY": "/images/companylogo/INFY.png",
          "ITC": "/images/companylogo/ITC.png",
          "JSWSTEEL": "/images/companylogo/JSWSTEEL.png",
          "KOTAKBANK": "/images/companylogo/KOTAKBANK.png",
          "LT": "/images/companylogo/LT.png",
          "M&M": "/images/companylogo/M&M.png",
          "MARUTI": "/images/companylogo/MARUTI.png",
          "NESTLEIND": "/images/companylogo/NESTLEIND.png",
          "NTPC": "/images/companylogo/NTPC.png",
          "ONGC": "/images/companylogo/ONGC.jpg",
          "POWERGRID": "/images/companylogo/POWERGRID.png",
          "RELIANCE": "/images/companylogo/RELIANCE.png",
          "SBILIFE": "/images/companylogo/SBILIFE.jpg",
          "SBIN": "/images/companylogo/SBIN.png",
          "SHRIRAMFIN": "/images/companylogo/SHRIRAMFIN.png",
          "SUNPHARMA": "/images/companylogo/SUNPHARMA.png",
          "TATACONSUM": "/images/companylogo/TATACONSUM.jpg",
          "TATAMOTORS": "/images/companylogo/TATAMOTORS.jpg",
          "TATASTEEL": "/images/companylogo/TATASTEEL.png",
          "TCS": "/images/companylogo/TCS.png",
          "TECHM": "/images/companylogo/TECHM.jpg",
          "TITAN": "/images/companylogo/TITAN.png",
          "TRENT": "/images/companylogo/TRENT.png",
          "ULTRACEMCO": "/images/companylogo/ULTRACEMCO.png",
          "WIPRO": "/images/companylogo/WIPRO.png",
          "IOC": "/images/companylogo/IOC.png",
          "ADANIENSOL": "/images/companylogo/adanieng.jpg",
          "ADANIGREEN": "/images/companylogo/adaniGREEN.png",
          "DABUR": "/images/companylogo/DABUR.png",
          "INDUSTOWER": "/images/companylogo/INDUSTOWER.webp",
          "SHREECEM": "/images/companylogo/SHREECEM.jpg",
          "HINDZINC": "/images/companylogo/HINDZINC.png",
          "LUPIN": "/images/companylogo/LUPIN.png",
          "JUBLFOOD": "/images/companylogo/JUBLFOOD.jpg",
          "ASHOKLEY": "/images/companylogo/ASHOKLEY.jpg",
          "GAIL": "/images/companylogo/GAIL.png",
          "AUROPHARMA": "/images/companylogo/AUROPHARMA.png"
        };

        const stockImage = stockImages[stockSymbol] || "/images/default.png";

        // Price color logic
        const changeClass =
          changePercent > 0 ? "positive" : changePercent < 0 ? "negative" : "";
        const arrow =
          changePercent > 0 ? "▲" : changePercent < 0 ? "▼" : "";

        const stockItem = `
          <span>
            <img src="${stockImage}" class="stock-image" 
                 onerror="this.src='/images/default.png'">
            ${stockSymbol}
            <span class="price ${changeClass}">${ltp}</span>
            ${arrow} <span class="change ${changeClass}">${changePercent}%</span>
          </span>
        `;

        marqueeContent.innerHTML += stockItem;
      });

    } else {
      marqueeContent.innerHTML = "<span>No stock data available</span>";
    }
  }).catch((error) => {
    marqueeContent.innerHTML =
      `<span style="color: red;">Error loading stock data: ${error.message}</span>`;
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