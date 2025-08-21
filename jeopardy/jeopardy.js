let categories = [];
const NUM_CATEGORIES = 6;
const NUM_QUESTIONS_PER_CAT = 5;

// Elements
const overlay = document.querySelector("#title-overlay");
const startOverlayBtn = document.querySelector("#start-overlay");
const restartTopBtn = document.querySelector("#restart-top");
const gameBoard = document.querySelector("#jeopardy");
const spinner = document.querySelector("#spinner");

// Overlay Start button
startOverlayBtn.addEventListener("click", () => {
  overlay.style.display = "none";
  setupAndStart();
});

// Top persistent Restart button
restartTopBtn.addEventListener("click", () => {
  overlay.style.display = "none"; // hide overlay if visible
  setupAndStart();
});

/** Get NUM_CATEGORIES random category IDs */
async function getCategoryIds() {
  const res = await axios.get("https://rithm-jeopardy.herokuapp.com/api/categories?count=100");
  const allIds = res.data.map(cat => cat.id);
  return _.sampleSize(allIds, NUM_CATEGORIES);
}

/** Get category data by ID */
async function getCategory(catId) {
  const res = await axios.get(`https://rithm-jeopardy.herokuapp.com/api/category?id=${catId}`);
  const cat = res.data;
  const clues = _.sampleSize(cat.clues.map(c => ({
    question: c.question,
    answer: c.answer,
    showing: null
  })), NUM_QUESTIONS_PER_CAT);
  return { title: cat.title, clues };
}

/** Show loading spinner */
function showLoadingView() {
  spinner.classList.remove("hidden");
  gameBoard.innerHTML = "";
}

/** Hide loading spinner */
function hideLoadingView() {
  spinner.classList.add("hidden");
}

/** Build game table */
function buildTable() {
  gameBoard.innerHTML = "";
  const table = document.createElement("table");

  // Header row
  const headRow = document.createElement("tr");
  categories.forEach(cat => {
    const th = document.createElement("th");
    th.innerText = cat.title.toUpperCase();
    headRow.appendChild(th);
  });
  table.appendChild(headRow);

  // Clues rows
  for (let i = 0; i < NUM_QUESTIONS_PER_CAT; i++) {
    const row = document.createElement("tr");
    categories.forEach((cat, catIdx) => {
      const cell = document.createElement("td");
      cell.innerText = "?";
      cell.dataset.cat = catIdx;
      cell.dataset.clue = i;
      cell.addEventListener("click", handleClick);
      row.appendChild(cell);
    });
    table.appendChild(row);
  }

  gameBoard.appendChild(table);
}

/** Handle clue click */
function handleClick(evt) {
  const cell = evt.target;
  const catIdx = cell.dataset.cat;
  const clueIdx = cell.dataset.clue;
  const clue = categories[catIdx].clues[clueIdx];

  if (clue.showing === null) {
    cell.innerText = clue.question;
    clue.showing = "question";
    cell.classList.add("revealed");
  } else if (clue.showing === "question") {
    cell.innerText = clue.answer;
    clue.showing = "answer";
  }
}

/** Setup and start game */
async function setupAndStart() {
  showLoadingView();
  const catIds = await getCategoryIds();
  categories = [];
  for (let id of catIds) {
    categories.push(await getCategory(id));
  }
  buildTable();
  hideLoadingView();
}