const trafficLane = document.getElementById('traffic-lane');
const moveCountEl = document.getElementById('move-count');
const resetBtn = document.getElementById('reset-btn');
const winModal = document.getElementById('win-modal');
const nextLevelBtn = document.getElementById('next-level-btn');

let cars = []; // Array of numbers
let moves = 0;
let draggedItem = null;
let draggedIndex = null;

// Config
const CAR_COUNT = 5;

// Init
function initGame() {
    generateLevel();
    renderCars();
    moves = 0;
    updateStats();
    winModal.classList.add('hidden');
}

function generateLevel() {
    // Generate random unique numbers 1-99
    const nums = new Set();
    while (nums.size < CAR_COUNT) {
        nums.add(Math.floor(Math.random() * 99) + 1);
    }
    cars = Array.from(nums);

    // Ensure it's not accidentally sorted already
    if (isSorted()) {
        generateLevel(); // Retry
    }
}

function isSorted() {
    for (let i = 0; i < cars.length - 1; i++) {
        if (cars[i] > cars[i + 1]) return false;
    }
    return true;
}

function renderCars() {
    trafficLane.innerHTML = '';

    // Find min and max to determine color gradient or just random colors?
    // Let's stick to the CSS defined colors (1-6) for now, maybe cycle them?

    cars.forEach((val, index) => {
        const carEl = document.createElement('div');
        carEl.classList.add('car');

        // Map random number to one of the 6 color themes randomly or deterministically
        // using val % 6 + 1 ensures the same number always has the same color
        const colorId = (val % 6) + 1;
        carEl.dataset.val = colorId;

        carEl.dataset.index = index;
        carEl.dataset.realValue = val; // Store actual sort value
        carEl.draggable = true;
        carEl.textContent = val;

        // Add visual details
        const headlights = document.createElement('div');
        headlights.classList.add('headlights');
        headlights.innerHTML = '<div class="light"></div><div class="light"></div>';
        carEl.appendChild(headlights);

        const taillights = document.createElement('div');
        taillights.classList.add('taillights');
        taillights.innerHTML = '<div class="tail"></div><div class="tail"></div>';
        carEl.appendChild(taillights);

        // Events
        carEl.addEventListener('dragstart', handleDragStart);
        carEl.addEventListener('dragover', handleDragOver);
        carEl.addEventListener('drop', handleDrop);
        carEl.addEventListener('dragend', handleDragEnd);

        trafficLane.appendChild(carEl);
    });
}

function handleDragStart(e) {
    draggedItem = this;
    draggedIndex = parseInt(this.dataset.index);
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDrop(e) {
    e.preventDefault();
    const target = this.closest('.car');
    if (!target || target === draggedItem) return;

    const targetIndex = parseInt(target.dataset.index);

    // Rule: Can only swap if adjacent
    // Bubble sort mechanic check
    if (Math.abs(targetIndex - draggedIndex) === 1) {
        swapCars(draggedIndex, targetIndex);
    } else {
        // Optional: Shake animation for invalid move
        target.animate([
            { transform: 'translateX(0)' },
            { transform: 'translateX(-5px)' },
            { transform: 'translateX(5px)' },
            { transform: 'translateX(0)' }
        ], { duration: 200 });
    }
}

function handleDragEnd() {
    this.classList.remove('dragging');
    draggedItem = null;
    draggedIndex = null;
}

function swapCars(idx1, idx2) {
    // Swap data
    const temp = cars[idx1];
    cars[idx1] = cars[idx2];
    cars[idx2] = temp;

    moves++;
    updateStats();

    // Animate swap (basic re-render for now)
    renderCars();

    if (isSorted()) {
        setTimeout(() => {
            winModal.classList.remove('hidden');
        }, 300);
    }
}

function updateStats() {
    moveCountEl.textContent = `Moves: ${moves}`;
}

resetBtn.addEventListener('click', initGame);
nextLevelBtn.addEventListener('click', initGame);

// Start
initGame();
