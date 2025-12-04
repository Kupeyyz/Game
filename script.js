const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

// Variabel game
let score = 0;
let gameRunning = true;

// Karakter utama (segitiga biru di kiri)
const player = {
    x: 50,
    y: canvas.height - 100,
    width: 40,
    height: 40,
    speed: 5,
    color: '#0000ff'
};

// Musuh (lima lingkaran ungu di kanan)
const enemies = [];
const enemyCount = 5;
const enemyColor = '#800080';

// Inisialisasi musuh
for (let i = 0; i < enemyCount; i++) {
    enemies.push({
        x: canvas.width - 100,
        y: 100 + (i * 100),
        radius: 25,
        active: true,
        respawnTimer: 0,
        respawnTime: 3000 // 3 detik untuk respawn
    });
}

// Peluru (lingkaran merah)
const bullets = [];

// Kontrol keyboard
const keys = {};
let canShoot = true;
const shootCooldown = 300; // Cooldown 300ms antar tembakan

window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Fungsi menggambar segitiga (karakter utama)
function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.moveTo(player.x + player.width, player.y + player.height / 2); // Ujung kanan
    ctx.lineTo(player.x, player.y); // Ujung atas kiri
    ctx.lineTo(player.x, player.y + player.height); // Ujung bawah kiri
    ctx.closePath();
    ctx.fill();
}

// Fungsi menggambar musuh (lingkaran ungu)
function drawEnemies() {
    enemies.forEach(enemy => {
        if (enemy.active) {
            ctx.fillStyle = enemyColor;
            ctx.beginPath();
            ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Gambar musuh dengan opacity rendah saat respawn
            if (enemy.respawnTimer > 0) {
                ctx.fillStyle = 'rgba(128, 0, 128, 0.3)';
                ctx.beginPath();
                ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    });
}

// Fungsi menggambar peluru (lingkaran merah)
function drawBullets() {
    bullets.forEach(bullet => {
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Fungsi update posisi
function update() {
    // Gerak karakter utama (kiri dan kanan)
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x < canvas.width / 2) {
        player.x += player.speed;
    }

    // Gerak karakter utama (atas dan bawah)
    if (keys['ArrowUp'] && player.y > 0) {
        player.y -= player.speed;
    }
    if (keys['ArrowDown'] && player.y < canvas.height - player.height) {
        player.y += player.speed;
    }

    // Tembak peluru dengan spasi (banyak peluru dengan cooldown)
    if (keys[' '] && canShoot) {
        bullets.push({
            x: player.x + player.width,
            y: player.y + player.height / 2,
            radius: 8,
            speed: 7
        });
        canShoot = false;
        setTimeout(() => {
            canShoot = true;
        }, shootCooldown);
    }

    // Update posisi peluru
    bullets.forEach((bullet, index) => {
        bullet.x += bullet.speed;

        // Hapus peluru jika keluar layar
        if (bullet.x > canvas.width) {
            bullets.splice(index, 1);
        }

        // Deteksi tabrakan dengan musuh
        enemies.forEach(enemy => {
            if (enemy.active) {
                const dx = bullet.x - enemy.x;
                const dy = bullet.y - enemy.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < bullet.radius + enemy.radius) {
                    enemy.active = false;
                    enemy.respawnTimer = enemy.respawnTime;
                    bullets.splice(index, 1);
                    score++;
                    scoreElement.textContent = score;
                }
            }
        });
    });

    // Update respawn timer untuk musuh yang mati
    enemies.forEach(enemy => {
        if (!enemy.active && enemy.respawnTimer > 0) {
            enemy.respawnTimer -= 16; // Kurangi sekitar 16ms per frame
            if (enemy.respawnTimer <= 0) {
                enemy.active = true;
                enemy.respawnTimer = 0;
            }
        }
    });
}

// Fungsi render
function render() {
    // Bersihkan canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Gambar elemen
    drawPlayer();
    drawEnemies();
    drawBullets();
}

// Game loop
function gameLoop() {
    if (gameRunning) {
        update();
        render();
        requestAnimationFrame(gameLoop);
    }
}

// Mulai game
gameLoop();