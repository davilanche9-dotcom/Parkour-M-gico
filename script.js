const player = document.getElementById('player');
const portal = document.getElementById('portal');
const platformsContainer = document.getElementById('platforms');
const currentLevelSign = document.getElementById('current-level');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayText = document.getElementById('overlay-text');
const restartBtn = document.getElementById('restart-btn');

// Configurações de Física
const gravity = 0.5;
let playerX = 50;
let playerY = 500;
let velocityX = 0;
let velocityY = 0;
let isGrounded = false;
const playerSpeed = 5;
const jumpForce = 11;

let currentLevel = 1;
let gameActive = false;
let animationFrameId = null;

// Fases do Jogo
const levels = {
    1: {
        playerStart: { x: 50, y: 500 },
        portal: { x: 720, y: 150 },
        platforms: [
            { x: 0, y: 560, width: 200 },     
            { x: 250, y: 460, width: 150 },   
            { x: 450, y: 340, width: 150 },   
            { x: 680, y: 220, width: 120 }    
        ]
    },
    2: {
        playerStart: { x: 30, y: 500 },
        portal: { x: 50, y: 120 },
        platforms: [
            { x: 0, y: 560, width: 100 },     
            { x: 180, y: 450, width: 100 },   
            { x: 360, y: 360, width: 100 },   
            { x: 550, y: 280, width: 120 },   
            { x: 320, y: 200, width: 100 },   
            { x: 20, y: 200, width: 120 }     
        ]
    },
    3: {
        playerStart: { x: 40, y: 500 },
        portal: { x: 720, y: 450 },
        platforms: [
            { x: 0, y: 560, width: 80 },
            { x: 150, y: 460, width: 60 },    
            { x: 300, y: 360, width: 60 },
            { x: 480, y: 260, width: 60 },
            { x: 650, y: 180, width: 100 },   
            { x: 450, y: 120, width: 60 },
            { x: 250, y: 150, width: 60 },
            { x: 120, y: 280, width: 60 },
            { x: 300, y: 400, width: 80 },
            { x: 680, y: 520, width: 100 }    
        ]
    }
};

// Monitor de Teclado
const keys = {};
window.addEventListener('keydown', e => {
    keys[e.code] = true;
    // Evita que a barra de espaço ou as setas mexam a barra de rolagem do navegador
    if(["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
    }
});
window.addEventListener('keyup', e => keys[e.code] = false);

function initLevel(lvl) {
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }

    currentLevelSign.innerText = lvl;
    const levelData = levels[lvl];
    
    playerX = levelData.playerStart.x;
    playerY = levelData.playerStart.y;
    velocityX = 0;
    velocityY = 0;
    isGrounded = false;
    
    portal.style.left = levelData.portal.x + 'px';
    portal.style.top = levelData.portal.y + 'px';
    
    // Criar plataformas dinamicamente
    platformsContainer.innerHTML = '';
    levelData.platforms.forEach(plat => {
        const div = document.createElement('div');
        div.className = 'platform';
        div.style.left = plat.x + 'px';
        div.style.top = plat.y + 'px';
        div.style.width = plat.width + 'px';
        platformsContainer.appendChild(div);
    });
    
    overlay.classList.add('hidden');
    gameActive = true;
    
    // Atualiza a posição inicial na tela antes do loop começar
    player.style.left = playerX + 'px';
    player.style.top = playerY + 'px';

    gameLoop();
}

function gameLoop() {
    if (!gameActive) return;

    // Movimento
    if (keys['ArrowRight'] || keys['KeyD']) velocityX = playerSpeed;
    else if (keys['ArrowLeft'] || keys['KeyA']) velocityX = -playerSpeed;
    else velocityX = 0;

    // Pulo
    if ((keys['Space'] || keys['ArrowUp'] || keys['KeyW']) && isGrounded) {
        velocityY = -jumpForce;
        isGrounded = false;
    }

    velocityY += gravity;
    playerX += velocityX;
    playerY += velocityY;

    // Barreiras do mapa
    if (playerX < 0) playerX = 0;
    if (playerX > 800 - 30) playerX = 800 - 30;

    // Colisões
    isGrounded = false;
    const currentPlatforms = levels[currentLevel].platforms;

    currentPlatforms.forEach(plat => {
        if (playerX + 30 > plat.x && playerX < plat.x + plat.width) {
            if (playerY + 45 >= plat.y && playerY + 45 - velocityY <= plat.y + 12 && velocityY >= 0) {
                playerY = plat.y - 45;
                velocityY = 0;
                isGrounded = true;
            }
        }
    });

    // Queda livre (Derrota)
    if (playerY > 600) {
        gameOver();
        return;
    }

    // Portal (Vitória)
    const lvlData = levels[currentLevel];
    if (playerX + 30 > lvlData.portal.x && playerX < lvlData.portal.x + 40 &&
        playerY + 45 > lvlData.portal.y && playerY < lvlData.portal.y + 60) {
        nextLevel();
        return;
    }

    player.style.left = playerX + 'px';
    player.style.top = playerY + 'px';

    animationFrameId = requestAnimationFrame(gameLoop);
}

function nextLevel() {
    gameActive = false;
    if (currentLevel < 3) {
        currentLevel++;
        initLevel(currentLevel);
    } else {
        overlayTitle.innerText = "Vitória Suprema!";
        overlayText.innerText = "Você dominou a magia do parkour mágico!";
        restartBtn.innerText = "Jogar Novamente";
        overlay.classList.remove('hidden');
    }
}

function gameOver() {
    gameActive = false;
    overlayTitle.innerText = "Você Caiu no Abismo!";
    overlayText.innerText = "A gravidade mágica superou suas habilidades.";
    restartBtn.innerText = "Tentar Novamente";
    overlay.classList.remove('hidden');
}

function restartGame() {
    currentLevel = 1;
    initLevel(currentLevel);
}