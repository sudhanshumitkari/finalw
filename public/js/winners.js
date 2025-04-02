  // Sample data for winners
  const winnersData = [
    // {
    //     id: 1,
    //     name: "Rahul Sharma",
    //     username: "@stockwizard",
    //     rank: 1,
    //     contest: "Weekly Stock Challenge",
    //     date: "May 15-22, 2023",
    //     return: "+24.7%",
    //     portfolioValue: "₹2,47,800",
    //     stocksHeld: 8,
    //     prize: "₹25,000",
    //     avatar: "RS",
    //     contestType: "weekly",
    //     featured: true
    // },
    // {
    //     id: 2,
    //     name: "Priya Patel",
    //     username: "@marketmaven",
    //     rank: 2,
    //     contest: "Weekly Stock Challenge",
    //     date: "May 15-22, 2023",
    //     return: "+21.3%",
    //     portfolioValue: "₹2,13,500",
    //     stocksHeld: 6,
    //     prize: "₹15,000",
    //     avatar: "PP",
    //     contestType: "weekly"
    // },
    // {
    //     id: 3,
    //     name: "Amit Singh",
    //     username: "@bullrunner",
    //     rank: 3,
    //     contest: "Weekly Stock Challenge",
    //     date: "May 15-22, 2023",
    //     return: "+19.8%",
    //     portfolioValue: "₹1,98,200",
    //     stocksHeld: 5,
    //     prize: "₹10,000",
    //     avatar: "AS",
    //     contestType: "weekly"
    // },
    // {
    //     id: 4,
    //     name: "Neha Gupta",
    //     username: "@chartqueen",
    //     rank: 1,
    //     contest: "Monthly Trader Showdown",
    //     date: "May 2023",
    //     return: "+37.2%",
    //     portfolioValue: "₹3,72,400",
    //     stocksHeld: 12,
    //     prize: "₹50,000",
    //     avatar: "NG",
    //     contestType: "monthly",
    //     featured: true
    // },
    // {
    //     id: 5,
    //     name: "Vikram Joshi",
    //     username: "@optionoracle",
    //     rank: 2,
    //     contest: "Monthly Trader Showdown",
    //     date: "May 2023",
    //     return: "+32.5%",
    //     portfolioValue: "₹3,25,700",
    //     stocksHeld: 10,
    //     prize: "₹30,000",
    //     avatar: "VJ",
    //     contestType: "monthly"
    // },
    // {
    //     id: 6,
    //     name: "Ananya Reddy",
    //     username: "@techtrader",
    //     rank: 1,
    //     contest: "Beginner's Luck Contest",
    //     date: "May 2023",
    //     return: "+28.9%",
    //     portfolioValue: "₹2,89,100",
    //     stocksHeld: 7,
    //     prize: "₹20,000",
    //     avatar: "AR",
    //     contestType: "beginner",
    //     featured: true
    // },
    // {
    //     id: 7,
    //     name: "Karan Malhotra",
    //     username: "@swingking",
    //     rank: 1,
    //     contest: "Pro Traders Championship",
    //     date: "Q2 2023",
    //     return: "+42.6%",
    //     portfolioValue: "₹4,26,800",
    //     stocksHeld: 15,
    //     prize: "₹1,00,000",
    //     avatar: "KM",
    //     contestType: "pro",
    //     featured: true
    // },
    // {
    //     id: 8,
    //     name: "Divya Nair",
    //     username: "@dividenddiva",
    //     rank: 3,
    //     contest: "Monthly Trader Showdown",
    //     date: "May 2023",
    //     return: "+29.1%",
    //     portfolioValue: "₹2,91,500",
    //     stocksHeld: 9,
    //     prize: "₹15,000",
    //     avatar: "DN",
    //     contestType: "monthly"
    // }
];

// DOM elements
const winnersGrid = document.getElementById('WI_winners-grid');
const tabButtons = document.querySelectorAll('.WI_tab-btn');
const searchInput = document.querySelector('.WI_search-box input');
const contestFilter = document.getElementById('WI_contest-filter');
const timeFilter = document.getElementById('WI_time-filter');
const loadMoreBtn = document.getElementById('WI_load-more');

// Current state
let currentTab = 'all';
let currentSearch = '';
let currentContestFilter = 'all';
let currentTimeFilter = 'all';
let displayedWinners = 6;

// Initialize the page
function init() {
    renderWinners();
    setupEventListeners();
}

// Set up event listeners
function setupEventListeners() {
    // Tab buttons
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(btn => btn.classList.remove('WI_active'));
            button.classList.add('WI_active');
            currentTab = button.dataset.tab;
            displayedWinners = 6;
            renderWinners();
        });
    });

    // Search input
    searchInput.addEventListener('input', (e) => {
        currentSearch = e.target.value.toLowerCase();
        displayedWinners = 6;
        renderWinners();
    });

    // Filter selects
    contestFilter.addEventListener('change', (e) => {
        currentContestFilter = e.target.value;
        displayedWinners = 6;
        renderWinners();
    });

    timeFilter.addEventListener('change', (e) => {
        currentTimeFilter = e.target.value;
        displayedWinners = 6;
        renderWinners();
    });

    // Load more button
    loadMoreBtn.addEventListener('click', () => {
        displayedWinners += 6;
        renderWinners();
    });
}

// Filter winners based on current filters
function filterWinners() {
    return winnersData.filter(winner => {
        // Tab filter
        if (currentTab === 'weekly' && winner.contestType !== 'weekly') return false;
        if (currentTab === 'monthly' && winner.contestType !== 'monthly') return false;
        if (currentTab === 'featured' && !winner.featured) return false;

        // Search filter
        if (currentSearch &&
            !winner.name.toLowerCase().includes(currentSearch) &&
            !winner.username.toLowerCase().includes(currentSearch) &&
            !winner.contest.toLowerCase().includes(currentSearch)) {
            return false;
        }

        // Contest filter
        if (currentContestFilter !== 'all' &&
            !winner.contest.toLowerCase().includes(currentContestFilter)) {
            return false;
        }

        // Time filter (simplified for demo)
        if (currentTimeFilter !== 'all') {
            // In a real app, you would compare dates
            // This is just a placeholder for the demo
            return true;
        }

        return true;
    });
}

// Render winners to the grid
function renderWinners() {
    const filteredWinners = filterWinners();
    const winnersToShow = filteredWinners.slice(0, displayedWinners);

    if (winnersToShow.length === 0) {
        winnersGrid.innerHTML = `
            <div class="WI_empty-state">
                <i class="fas fa-trophy"></i>
                <h3>No Winners Found</h3>
                <p>We couldn't find any winners matching your criteria. Try adjusting your filters.</p>
            </div>
        `;
        loadMoreBtn.style.display = 'none';
        return;
    }

    winnersGrid.innerHTML = winnersToShow.map(winner => `
        <div class="WI_winner-card">
            <div class="WI_winner-header">
                <div class="WI_winner-rank">${winner.rank}</div>
                <div class="WI_winner-avatar">${winner.avatar}</div>
                <h3 class="WI_winner-name">${winner.name}</h3>
                <p class="WI_winner-username">${winner.username}</p>
            </div>
            <div class="WI_winner-details">
                <div class="WI_contest-info">
                    <div class="WI_contest-name">${winner.contest}</div>
                    <div class="WI_contest-date">${winner.date}</div>
                </div>
                <div class="WI_performance-stats">
                    <div class="WI_stat">
                        <div class="WI_stat-value">${winner.return}</div>
                        <div class="WI_stat-label">Return</div>
                    </div>
                    <div class="WI_stat">
                        <div class="WI_stat-value">${winner.portfolioValue}</div>
                        <div class="WI_stat-label">Portfolio Value</div>
                    </div>
                    <div class="WI_stat">
                        <div class="WI_stat-value">${winner.stocksHeld}</div>
                        <div class="WI_stat-label">Stocks Held</div>
                    </div>
                </div>
                <div class="WI_prize-info">
                    <div class="WI_prize-amount">${winner.prize}</div>
                    <div class="WI_prize-label">Prize Won</div>
                </div>
            </div>
        </div>
    `).join('');

    // Show/hide load more button
    loadMoreBtn.style.display = filteredWinners.length > displayedWinners ? 'block' : 'none';
}

// Initialize the page
init();