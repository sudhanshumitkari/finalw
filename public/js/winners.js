// Dummy data for winners
const dailyWinners = [
  { srNo: 1, userName: "Rohit Bade", rank: 1, priceAmount: 400000 },
  { srNo: 2, userName: "Jayesh Patil", rank: 2, priceAmount: 300000},
  { srNo: 3, userName: "Sudhanshu Mitkari", rank: 3, priceAmount: 200000 },
];


const monthlyWinnersData = {
  "2024-11-01": [

  ],
  "2024-11-15": [
  
  ],
  "2024-11-30": [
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