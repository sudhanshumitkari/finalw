// Function to handle scroll animations
const officeSection = document.getElementById('office-section');
const elements = officeSection.querySelectorAll('h1, p');

const handleScroll = () => {
    const sectionTop = officeSection.getBoundingClientRect().top;
    const viewportHeight = window.innerHeight;

    if (sectionTop < viewportHeight - 100) {
        officeSection.classList.add('visible');
        elements.forEach(el => el.style.animationPlayState = 'running');
    }
};

// Set animation to paused initially
elements.forEach(el => el.style.animationPlayState = 'paused');

// Listen for scroll events
window.addEventListener('scroll', handleScroll);

// Trigger once on load in case already in view
handleScroll();