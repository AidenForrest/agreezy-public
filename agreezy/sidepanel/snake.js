/**
 * Snake Game
 * Classic snake game to play while waiting for AI processing
 */

class Snake {
  constructor() {
    this.gridSize = 15;
    this.cellSize = 13;
    this.snake = [];
    this.food = null;
    this.direction = 'right';
    this.nextDirection = 'right';
    this.gameOver = false;
    this.score = 0;
    this.speed = 150;
    this.gameLoop = null;
    this.boardElement = null;
    this.statusElement = null;
    this.canvas = null;
    this.ctx = null;
  }

  init(boardId, statusId) {
    this.boardElement = document.getElementById(boardId);
    this.statusElement = document.getElementById(statusId);
    this.setupCanvas();
    this.setupControls();
    this.reset();
  }

  setupCanvas() {
    if (!this.boardElement) return;

    this.boardElement.innerHTML = '';

    this.canvas = document.createElement('canvas');
    this.canvas.width = this.gridSize * this.cellSize;
    this.canvas.height = this.gridSize * this.cellSize;
    this.canvas.className = 'snake-canvas';
    this.boardElement.appendChild(this.canvas);

    this.ctx = this.canvas.getContext('2d');
  }

  setupControls() {
    // Keyboard controls
    document.addEventListener('keydown', (e) => this.handleKeydown(e));
  }

  handleKeydown(e) {
    if (this.gameOver) return;

    const keyMap = {
      'ArrowUp': 'up',
      'ArrowDown': 'down',
      'ArrowLeft': 'left',
      'ArrowRight': 'right',
      'w': 'up',
      's': 'down',
      'a': 'left',
      'd': 'right'
    };

    const newDirection = keyMap[e.key];
    if (!newDirection) return;

    // Prevent reversing direction
    const opposites = {
      'up': 'down',
      'down': 'up',
      'left': 'right',
      'right': 'left'
    };

    if (this.direction !== opposites[newDirection]) {
      this.nextDirection = newDirection;
      e.preventDefault();
    }
  }

  reset() {
    // Stop existing game loop
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }

    // Initialize snake in the middle
    const startX = Math.floor(this.gridSize / 2);
    const startY = Math.floor(this.gridSize / 2);
    this.snake = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY }
    ];

    this.direction = 'right';
    this.nextDirection = 'right';
    this.gameOver = false;
    this.score = 0;
    this.speed = 150;

    this.spawnFood();
    this.render();
    this.updateStatus();
    this.startGameLoop();
  }

  startGameLoop() {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
    }
    this.gameLoop = setInterval(() => this.update(), this.speed);
  }

  spawnFood() {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * this.gridSize),
        y: Math.floor(Math.random() * this.gridSize)
      };
    } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));

    this.food = newFood;
  }

  update() {
    if (this.gameOver) return;

    this.direction = this.nextDirection;

    // Calculate new head position
    const head = { ...this.snake[0] };

    switch (this.direction) {
      case 'up':
        head.y--;
        break;
      case 'down':
        head.y++;
        break;
      case 'left':
        head.x--;
        break;
      case 'right':
        head.x++;
        break;
    }

    // Check wall collision
    if (head.x < 0 || head.x >= this.gridSize || head.y < 0 || head.y >= this.gridSize) {
      this.endGame();
      return;
    }

    // Check self collision
    if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
      this.endGame();
      return;
    }

    // Move snake
    this.snake.unshift(head);

    // Check food collision
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10;
      this.spawnFood();

      // Speed up slightly
      if (this.speed > 80) {
        this.speed -= 3;
        this.startGameLoop();
      }
    } else {
      this.snake.pop();
    }

    this.render();
    this.updateStatus();
  }

  endGame() {
    this.gameOver = true;
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
    this.render();
    this.updateStatus('gameover');
  }

  render() {
    if (!this.ctx) return;

    const ctx = this.ctx;
    const cellSize = this.cellSize;

    // Get theme colors
    const computedStyle = getComputedStyle(document.body);
    const bgColor = computedStyle.getPropertyValue('--surface-1').trim() || '#f5f5f5';
    const snakeColor = computedStyle.getPropertyValue('--primary-color').trim() || '#4f46e5';
    const foodColor = computedStyle.getPropertyValue('--red-6').trim() || '#dc2626';
    const gridColor = computedStyle.getPropertyValue('--surface-3').trim() || '#e5e5e5';

    // Clear canvas
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw grid
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= this.gridSize; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, this.canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(this.canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw food
    if (this.food) {
      ctx.fillStyle = foodColor;
      ctx.beginPath();
      ctx.arc(
        this.food.x * cellSize + cellSize / 2,
        this.food.y * cellSize + cellSize / 2,
        cellSize / 2 - 1,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Draw snake
    this.snake.forEach((segment, index) => {
      const isHead = index === 0;
      ctx.fillStyle = isHead ? snakeColor : this.adjustColor(snakeColor, index * 5);

      const padding = 1;
      const radius = 3;

      // Draw rounded rectangle for snake segment
      this.roundRect(
        ctx,
        segment.x * cellSize + padding,
        segment.y * cellSize + padding,
        cellSize - padding * 2,
        cellSize - padding * 2,
        radius
      );
      ctx.fill();
    });

    // Draw game over overlay
    if (this.gameOver) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('Game Over!', this.canvas.width / 2, this.canvas.height / 2 - 10);
      ctx.font = '12px system-ui';
      ctx.fillText(`Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 10);
    }
  }

  roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  adjustColor(color, amount) {
    // Lighten/darken color for snake body gradient
    const hex = color.replace('#', '');
    const num = parseInt(hex, 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
    const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
    return `rgb(${r}, ${g}, ${b})`;
  }

  updateStatus(result) {
    if (!this.statusElement) return;

    if (result === 'gameover') {
      this.statusElement.textContent = `Game Over! Score: ${this.score}`;
      this.statusElement.className = 'game-status lose';
    } else {
      this.statusElement.textContent = `Score: ${this.score}`;
      this.statusElement.className = 'game-status';
    }
  }

  // Clean up when switching games
  destroy() {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
  }
}

// Export for use in index.js
export default Snake;
