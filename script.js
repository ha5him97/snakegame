document.addEventListener('DOMContentLoaded', () => {
    // Canvas setup
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    
    // Game constants
    const GRID_SIZE = 20;
    const GRID_WIDTH = canvas.width / GRID_SIZE;
    const GRID_HEIGHT = canvas.height / GRID_SIZE;
    
    // Game variables
    let snake = [];
    let food = {};
    let direction = 'right';
    let nextDirection = 'right';
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    let gameInterval;
    let gameSpeed = 150; // milliseconds
    let gameRunning = false;
    
    // DOM elements
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('high-score');
    const startButton = document.getElementById('start-btn');
    const resetButton = document.getElementById('reset-btn');
    const upButton = document.getElementById('up-btn');
    const downButton = document.getElementById('down-btn');
    const leftButton = document.getElementById('left-btn');
    const rightButton = document.getElementById('right-btn');
    
    // Initialize high score display
    highScoreElement.textContent = highScore;
    
    // Event listeners
    startButton.addEventListener('click', startGame);
    resetButton.addEventListener('click', resetGame);
    document.addEventListener('keydown', handleKeyPress);
    
    // Mobile control event listeners
    upButton.addEventListener('click', () => handleDirectionChange('up'));
    downButton.addEventListener('click', () => handleDirectionChange('down'));
    leftButton.addEventListener('click', () => handleDirectionChange('left'));
    rightButton.addEventListener('click', () => handleDirectionChange('right'));
    
    // Touch event listeners to prevent scrolling when using mobile controls
    [upButton, downButton, leftButton, rightButton].forEach(button => {
        button.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const direction = e.target.id.split('-')[0];
            handleDirectionChange(direction);
        });
    });
    
    // Initialize game
    function initGame() {
        // Create initial snake (3 segments at the center)
        snake = [
            {x: 10, y: 10},
            {x: 9, y: 10},
            {x: 8, y: 10}
        ];
        
        // Set initial direction
        direction = 'right';
        nextDirection = 'right';
        
        // Reset score
        score = 0;
        scoreElement.textContent = score;
        
        // Generate first food
        generateFood();
        
        // Draw initial state
        draw();
    }
    
    // Start game
    function startGame() {
        if (!gameRunning) {
            gameRunning = true;
            startButton.textContent = 'Pause';
            gameInterval = setInterval(gameLoop, gameSpeed);
        } else {
            gameRunning = false;
            startButton.textContent = 'Resume';
            clearInterval(gameInterval);
        }
    }
    
    // Reset game
    function resetGame() {
        clearInterval(gameInterval);
        gameRunning = false;
        startButton.textContent = 'Start Game';
        initGame();
    }
    
    // Main game loop
    function gameLoop() {
        update();
        draw();
    }
    
    // Update game state
    function update() {
        // Update direction
        direction = nextDirection;
        
        // Calculate new head position
        const head = {...snake[0]};
        
        switch(direction) {
            case 'up':
                head.y -= 1;
                break;
            case 'down':
                head.y += 1;
                break;
            case 'left':
                head.x -= 1;
                break;
            case 'right':
                head.x += 1;
                break;
        }
        
        // Check for collisions
        if (checkCollision(head)) {
            gameOver();
            return;
        }
        
        // Add new head
        snake.unshift(head);
        
        // Check if food is eaten
        if (head.x === food.x && head.y === food.y) {
            // Increase score
            score += 10;
            scoreElement.textContent = score;
            
            // Update high score if needed
            if (score > highScore) {
                highScore = score;
                highScoreElement.textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
            }
            
            // Generate new food
            generateFood();
            
            // Increase speed slightly
            if (gameSpeed > 50) {
                clearInterval(gameInterval);
                gameSpeed -= 2;
                gameInterval = setInterval(gameLoop, gameSpeed);
            }
        } else {
            // Remove tail if no food eaten
            snake.pop();
        }
    }
    
    // Draw game elements
    function draw() {
        // Clear canvas
        ctx.fillStyle = '#222';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw snake
        snake.forEach((segment, index) => {
            // Head is a different color
            if (index === 0) {
                ctx.fillStyle = '#4CAF50'; // Green head
            } else {
                ctx.fillStyle = '#8BC34A'; // Lighter green body
            }
            
            ctx.fillRect(
                segment.x * GRID_SIZE,
                segment.y * GRID_SIZE,
                GRID_SIZE - 1,
                GRID_SIZE - 1
            );
        });
        
        // Draw food
        ctx.fillStyle = '#FF5722'; // Orange food
        ctx.fillRect(
            food.x * GRID_SIZE,
            food.y * GRID_SIZE,
            GRID_SIZE - 1,
            GRID_SIZE - 1
        );
    }
    
    // Generate food at random position
    function generateFood() {
        // Create a potential food position
        const newFood = {
            x: Math.floor(Math.random() * GRID_WIDTH),
            y: Math.floor(Math.random() * GRID_HEIGHT)
        };
        
        // Check if food is on snake
        const onSnake = snake.some(segment => 
            segment.x === newFood.x && segment.y === newFood.y
        );
        
        // If food is on snake, try again
        if (onSnake) {
            generateFood();
        } else {
            food = newFood;
        }
    }
    
    // Check for collisions
    function checkCollision(position) {
        // Check wall collisions
        if (
            position.x < 0 ||
            position.y < 0 ||
            position.x >= GRID_WIDTH ||
            position.y >= GRID_HEIGHT
        ) {
            return true;
        }
        
        // Check self collision (skip head)
        for (let i = 1; i < snake.length; i++) {
            if (position.x === snake[i].x && position.y === snake[i].y) {
                return true;
            }
        }
        
        return false;
    }
    
    // Handle direction change (used by both keyboard and mobile controls)
    function handleDirectionChange(newDirection) {
        // Only change direction if it's not opposite to current direction
        switch(newDirection) {
            case 'up':
                if (direction !== 'down') {
                    nextDirection = 'up';
                }
                break;
            case 'down':
                if (direction !== 'up') {
                    nextDirection = 'down';
                }
                break;
            case 'left':
                if (direction !== 'right') {
                    nextDirection = 'left';
                }
                break;
            case 'right':
                if (direction !== 'left') {
                    nextDirection = 'right';
                }
                break;
        }
    }
    
    // Handle keyboard input
    function handleKeyPress(event) {
        // Prevent default action for arrow keys
        if ([37, 38, 39, 40].includes(event.keyCode)) {
            event.preventDefault();
        }
        
        // Update direction based on key press
        switch(event.keyCode) {
            // Up arrow
            case 38:
                handleDirectionChange('up');
                break;
            // Down arrow
            case 40:
                handleDirectionChange('down');
                break;
            // Left arrow
            case 37:
                handleDirectionChange('left');
                break;
            // Right arrow
            case 39:
                handleDirectionChange('right');
                break;
            // Space bar - start/pause game
            case 32:
                startGame();
                break;
        }
    }
    
    // Game over
    function gameOver() {
        clearInterval(gameInterval);
        gameRunning = false;
        startButton.textContent = 'Start Game';
        
        // Display game over message
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = '30px Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over!', canvas.width / 2, canvas.height / 2 - 15);
        
        ctx.font = '20px Arial';
        ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    }
    
    // Initialize the game
    initGame();
});