// Game Settings
const GAME_SIZE = 400; // Matches the CSS width/height
const BUCKET_SIZE = 40; // Approximate size of the emoji
const FISH_SIZE = 30;   // Approximate size of the emoji
const SPEED = 3;        // How fast the bucket moves
const TOTAL_FISH = 10;

// Game Variables
let bucketX = GAME_SIZE / 2;
let bucketY = GAME_SIZE / 2;
let fishLeft = TOTAL_FISH;
let isMoving = false;
let moveInterval = null;

// Get HTML elements
const gameArea = document.getElementById('game-area');
const bucket = document.getElementById('bucket');
const scoreDisplay = document.getElementById('score');
const trophy = document.getElementById('trophy');

// Dictionary to track which buttons are currently being pressed
const directions = {
    'up': false,
    'down': false,
    'left': false,
    'right': false
};

// --- CREATE THE FISH ---
function createFish() {
    for (let i = 0; i < TOTAL_FISH; i++) {
        let fish = document.createElement('div');
        fish.classList.add('fish');
        fish.innerText = '🐟';
        
        // Random position (keeping it away from the very edges)
        let randomX = Math.floor(Math.random() * (GAME_SIZE - FISH_SIZE - 60)) + 30;
        let randomY = Math.floor(Math.random() * (GAME_SIZE - FISH_SIZE - 60)) + 30;
        
        fish.style.left = randomX + 'px';
        fish.style.top = randomY + 'px';
        gameArea.appendChild(fish);
    }
}

// --- MOVEMENT LOGIC ---
function startMoving() {
    if (moveInterval) return; // Already moving
    moveInterval = setInterval(updatePosition, 20); // Moves every 20 milliseconds
}

function stopMoving() {
    clearInterval(moveInterval);
    moveInterval = null;
}

function updatePosition() {
    // Calculate new position based on active buttons
    if (directions.up) bucketY -= SPEED;
    if (directions.down) bucketY += SPEED;
    if (directions.left) bucketX -= SPEED;
    if (directions.right) bucketX += SPEED;

    // Keep bucket inside the game area
    bucketX = Math.max(0, Math.min(GAME_SIZE - BUCKET_SIZE, bucketX));
    bucketY = Math.max(0, Math.min(GAME_SIZE - BUCKET_SIZE, bucketY));

    // Apply position to the bucket
    bucket.style.left = bucketX + 'px';
    bucket.style.top = bucketY + 'px';
    // We remove the CSS transform because we are calculating exact pixels now
    bucket.style.transform = 'none'; 

    // Check for collisions with fish
    checkCollisions();
}

// --- COLLISION LOGIC ---
function checkCollisions() {
    const allFish = document.querySelectorAll('.fish');
    
    // Bucket's current hitbox
    const bLeft = bucketX;
    const bRight = bucketX + BUCKET_SIZE;
    const bTop = bucketY;
    const bBottom = bucketY + BUCKET_SIZE;

    allFish.forEach(fish => {
        // Fish's current hitbox
        const fLeft = parseInt(fish.style.left);
        const fRight = fLeft + FISH_SIZE;
        const fTop = parseInt(fish.style.top);
        const fBottom = fTop + FISH_SIZE;

        // Check if bucket overlaps with fish
        if (bLeft < fRight && bRight > fLeft && bTop < fBottom && bBottom > fTop) {
            // Collision! Remove fish
            fish.remove();
            fishLeft--;
            scoreDisplay.innerText = fishLeft;

            // Check for win condition
            if (fishLeft === 0) {
                stopMoving();
                trophy.style.display = 'block'; // Show the trophy
            }
        }
    });
}

// --- BUTTON LISTENERS ---
// Map button IDs to our directions dictionary
const buttonMap = {
    'btn-up-left': ['up', 'left'],
    'btn-up': ['up'],
    'btn-up-right': ['up', 'right'],
    'btn-left': ['left'],
    'btn-right': ['right'],
    'btn-down-left': ['down', 'left'],
    'btn-down': ['down'],
    'btn-down-right': ['down', 'right']
};

// Attach event listeners to all direction buttons
Object.keys(buttonMap).forEach(id => {
    const btn = document.getElementById(id);
    const dirs = buttonMap[id];

    // When button is pressed (mouse or touch)
    const pressHandler = (e) => {
        e.preventDefault(); // Prevents scrolling on mobile
        dirs.forEach(d => directions[d] = true);
        startMoving();
    };

    // When button is released (mouse or touch)
    const releaseHandler = (e) => {
        e.preventDefault();
        dirs.forEach(d => directions[d] = false);
        // If no directions are pressed, stop moving
        if (!Object.values(directions).includes(true)) {
            stopMoving();
        }
    };

    // Mouse events (for PC)
    btn.addEventListener('mousedown', pressHandler);
    btn.addEventListener('mouseup', releaseHandler);
    btn.addEventListener('mouseleave', releaseHandler); // If mouse leaves button

    // Touch events (for Mobile)
    btn.addEventListener('touchstart', pressHandler);
    btn.addEventListener('touchend', releaseHandler);
    btn.addEventListener('touchcancel', releaseHandler);
});

// Start the game!
createFish();
