// Dummy data for winners
const dailyWinners = [
  { srNo: 1, userName: "Alice", rank: 1, priceAmount: 500 },
  { srNo: 2, userName: "Bob", rank: 2, priceAmount: 450 },
  { srNo: 3, userName: "Charlie", rank: 3, priceAmount: 400 },
  { srNo: 4, userName: "Diana", rank: 4, priceAmount: 350 },
  { srNo: 5, userName: "Eva", rank: 5, priceAmount: 300 },
  { srNo: 6, userName: "David", rank: 1, priceAmount: 2000 },
  { srNo: 7, userName: "Eve", rank: 2, priceAmount: 1800 },
  { srNo: 8, userName: "David", rank: 1, priceAmount: 2000 },
  { srNo: 9, userName: "Eve", rank: 2, priceAmount: 1800 },
];

const monthlyWinnersData = {
  "2024-11-01": [
    { srNo: 1, userName: "David", rank: 1, priceAmount: 2000 },
    { srNo: 2, userName: "Eve", rank: 2, priceAmount: 1800 },
    { srNo: 3, userName: "David", rank: 1, priceAmount: 2000 },
    { srNo: 4, userName: "Eve", rank: 2, priceAmount: 1800 },
    { srNo: 5, userName: "David", rank: 1, priceAmount: 2000 },
    { srNo: 6, userName: "Eve", rank: 2, priceAmount: 1800 },
  ],
  "2024-11-15": [
    { srNo: 1, userName: "Frank", rank: 1, priceAmount: 1600 },
    { srNo: 2, userName: "Grace", rank: 2, priceAmount: 1400 },
    { srNo: 3, userName: "David", rank: 1, priceAmount: 2000 },
    { srNo: 4, userName: "Eve", rank: 2, priceAmount: 1800 },
  ],
  "2024-11-30": [
    { srNo: 1, userName: "Hank", rank: 1, priceAmount: 1200 },
    { srNo: 2, userName: "Ivy", rank: 2, priceAmount: 1000 },
  ],
};

// Populate daily winners table
function populateTable(data, tableBodyId) {
  const tableBody = document.getElementById(tableBodyId);
  tableBody.innerHTML = ""; // Clear existing rows
  data.forEach((winner) => {
    const row = document.createElement("tr");
    row.innerHTML = `
        <td>${winner.srNo}</td>
        <td>${winner.userName}</td>
        <td>${winner.rank}</td>
        <td>${winner.priceAmount}</td>
      `;
    tableBody.appendChild(row);
  });
}

// Populate date selection dropdown
function populateDateSelect(dates, selectId) {
  const select = document.getElementById(selectId);
  dates.forEach((date) => {
    const option = document.createElement("option");
    option.value = date;
    option.textContent = date;
    select.appendChild(option);
  });
}

// Event listener for date selection
document.getElementById("date-select").addEventListener("change", function () {
  const selectedDate = this.value;
  const winners = monthlyWinnersData[selectedDate] || [];
  populateTable(winners, "monthly-winners-body");
});

// Initialize
populateTable(dailyWinners, "daily-winners-body");
populateDateSelect(Object.keys(monthlyWinnersData), "date-select");

// Tab functionality
const tabs = document.querySelectorAll(".tab");
const containers = document.querySelectorAll(".table-container");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.remove("active"));
    containers.forEach((c) => c.classList.remove("active"));

    tab.classList.add("active");
    document.getElementById(tab.dataset.target).classList.add("active");
  });
});