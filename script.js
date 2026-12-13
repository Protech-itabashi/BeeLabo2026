const canvas = document.getElementById("mainCanvas");
const ctx = canvas.getContext("2d");
const input = document.getElementById("BPM");
const offsettag = document.getElementById("offset");

function getRandomArbitrary(min, max) {
    return Math.random() * (max - min) + min;
}

const background = new Image();
const ground = new Image();
background.src = "./images/Background.png";
ground.src = "./images/Ground.png";
const MIN_INTERVAL = 200;
const MAX_INTERVAL = 500;
const SPEED = 4.0;
const LIFE_SPEED = 0.1;
// const SCROLL_SPEED = 10.0;
const THEGROUND = 400 - 51 + 8;
const PLAYER_WIDTH = 75;
const PLAYER_HEIGHT = 51;
const GROUND_HEIGHT = 405; //キャラクターや障害物のGROUND
const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 500;
const CANVASGROUND_HEIGHT = CANVAS_HEIGHT - 400; //見た目のGROUND
const MIN_OBSTACLE_WIDTH = 20;
const MAX_OBSTACLE_WIDTH = 40;

let BPM = 0;
let offset = 0;
let SCROLL_SPEED = ((CANVAS_WIDTH / 4) / BPM);
let timer;
timer = 0;
tickSound = new Audio("./sounds/se_tick.mp3");
songSound = new Audio("./sounds/se_marunouchi110.mp3");
songSound.loop = true;
// songSound = new Audio("C:\\Users\\protech\\Documents\\GitHub\\BeeLabo2026\\sounds\\se_ditto.mp3")

class Obstacle {
    x;
    y;
    width;
    height;

    hitSound = new Audio("./sounds/se_collide.mp3");

    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.width = w;
        this.height = h;
    }

    hit() {
        this.hitSound.pause();
        this.hitSound.currentTime = 0;
        this.hitSound.play();
    }

    draw(ctx) {
        ctx.fillStyle = "#bd2828";
        ctx.fillRect(
            this.x,
            GROUND_HEIGHT - this.height - this.y,
            this.width,
            this.height,
        );
    }
}

class EnergyDrink {
    x;
    y;
    width;
    height;

    hitSound = new Audio("./sounds/se_opencan.mp3");
    EnergyImage = new Image();

    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.width = w;
        this.height = h;

        this.EnergyImage.src = "./images/EnergyDrink.png";
    }

    hit() {
        this.hitSound.pause();
        this.hitSound.currentTime = 0;
        // this.hitSound.play();
    }

    draw(ctx) {
        ctx.drawImage(this.EnergyImage, this.x, GROUND_HEIGHT - this.height - this.y, this.width, this.height,);
        // ctx.fillStyle = "#f039c8";
        // ctx.fillRect(
        //     this.x,
        //     GROUND_HEIGHT - this.height - this.y,
        //     this.width,
        //     30,
        // );
    }
}

class Player {
    x;
    y;
    width;
    height;
    vy;
    ay;
    isGround;
    isAlive;

    jumpSound = new Audio("./sounds/se_jump01.mp3");

    baseImage = new Image();
    diedImage = new Image();

    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.width = w;
        this.height = h;
        this.vy = 0;
        this.ay = -3;
        this.isGround = true;
        this.isAlive = true;

        this.baseImage.src = "./images/BlobStand.png";
        this.diedImage.src = "./images/BlobCollide.png";
    }

    draw(ctx) {
        ctx.drawImage(
            this.isAlive ? this.baseImage : this.diedImage,
            this.x,
            GROUND_HEIGHT - this.height - this.y,
            this.width,
            this.height,
        );
    }
    //　条件 ? True時の命令 : False時の命令

    //jump定義
    jump() {
        if (this.isGround) {
            this.isGround = false;
            this.vy = 35;
            this.jumpSound.play();
        }
    }

    die() {
        this.isAlive = false;
    }

    //player情報更新定義
    update() {
        if (this.isGround) return; //地面ついてたらすることないので帰ってください
        this.vy += this.ay;
        this.y += this.vy;

        if (this.y < 0) {
            this.vy = 0;
            this.y = 0;
            this.isGround = true;
            this.jumpSound.pause();
            this.jumpSound.currentTime = 0;
        }
    }

    //当たり判定
    checkCollision(obstacle) {
        return !(
            this.x + this.width < obstacle.x ||
            this.x > obstacle.x + obstacle.width ||
            this.y - this.height > obstacle.y ||
            this.y < obstacle.y - obstacle.height
        );
    }

    //  || = 又は, && = かつ
}

// let x = 5;
// let y = 400 - 51 + 8;
// let vy = 0; //y方向の速度
// let ay = 2; //y方向の加速度
const GAME_STATE_TITLE = 0;
const GAME_STATE_INGAME = 1;
const GAME_STATE_GAMEOVER = 2;
const GAME_STATE_CLEAR = 3;

const player = new Player(0, 0, PLAYER_WIDTH, PLAYER_HEIGHT);

let frame = 0;
let gameState = GAME_STATE_TITLE;
let distance = 0;
let life = 100;
let obstaclerate = 0.8;
let energydrinksrate = 0.3;

const obstacles = [];
const energydrinks = [];

class Screen {
    startImage = new Image();
    endImage = new Image();
    constructor() {
        this.startImage.src = "./images/title.png";
        this.endImage.src = "./images/GameEnd.png";
    }
    draw(ctx) {
        if (gameState === GAME_STATE_TITLE) {
            ctx.drawImage(this.startImage, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        } else if (gameState === GAME_STATE_GAMEOVER) {
            ctx.drawImage(this.endImage, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            console.log("gameoba");
        } else if (gameState === GAME_STATE_CLEAR) {
            ctx.drawImage(this.endImage, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            console.log("gameoba");
        }
    }
}

const screen = new Screen();

//無限ループたち
function tick() {
    if (gameState === GAME_STATE_TITLE) {
        ctx.fillStyle = "#1a5585";
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        ctx.fillStyle = "#256d17";
        ctx.fillRect(0, 400, CANVAS_WIDTH, CANVASGROUND_HEIGHT);

        screen.draw(ctx);

        // draw(ctx)
        // ctx.drawImge(title);
    } else if (gameState === GAME_STATE_INGAME) {
        // if (obstacles.length == 0) {
        //     obstacles.push(new Obstacle(
        //         getRandomArbitrary(CANVAS_WIDTH + MIN_INTERVAL, CANVAS_WIDTH + MAX_INTERVAL),
        //         0,
        //         getRandomArbitrary(MIN_OBSTACLE_WIDTH, MAX_OBSTACLE_WIDTH),
        //         60,
        //     ));
        //     obstacles.push(new Obstacle(
        //         getRandomArbitrary(obstacles[obstacles.length - 1].x + MIN_INTERVAL, obstacles[obstacles.length - 1].x + MAX_INTERVAL),
        //         0,
        //         getRandomArbitrary(MIN_OBSTACLE_WIDTH, MAX_OBSTACLE_WIDTH),
        //         60,
        //     ));
        // }
        // console.log("O")
        // console.log(BPM)
        frame++;
        distance += SCROLL_SPEED;
        life -= LIFE_SPEED;
        // x = (x + frame / 50) % 500;

        player.update();

        ctx.drawImage(background, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        ctx.drawImage(ground, 0, 400, CANVAS_WIDTH, CANVASGROUND_HEIGHT);

        ctx.fillStyle = "#2d362d";
        ctx.fillRect(0, 0, CANVAS_WIDTH, 30);

        ctx.fillStyle = "#00FF00";
        ctx.fillRect(0, 0, (CANVAS_WIDTH * life) / 100, 30);

        player.draw(ctx);
        //ctx.drawImage(character, x, y, 75, 51);
        if (player.isAlive && songSound.currentTime >= songSound.duration) {
            ctx.fillStyle = "#ff0000";
            ctx.fillRect(0, 400, CANVAS_WIDTH, CANVASGROUND_HEIGHT);
            gameState = GAME_STATE_CLEAR;


        }

        timer++;

        if (timer >= BPM) {
            tickSound.pause();
            tickSound.currentTime = 0;
            console.log("beat");
            tickSound.play();

            if (Math.random() <= obstaclerate) {
                obstacles.push(new Obstacle((1000 + offset), 10, 20, 50));
            }
            if (Math.random() <= energydrinksrate) {
                energydrinks.push(new EnergyDrink((1005 + offset), 100, 35, 50));
            }
            timer -= BPM;
        }

        for (const obstacle of obstacles) {
            obstacle.x -= SCROLL_SPEED;
            obstacle.draw(ctx);

            if (player.checkCollision(obstacle)) {
                console.log("atateruyo!");
                obstacle.hit();
                ctx.font = "normal 15px SANS-SERIF";
                ctx.fillStyle = "#ffffff";
                ctx.fillText(`${distance}cm`, 15, 15);
                player.die();
                player.draw(ctx); //ここで描画することで更新されるっぽい
                gameState = GAME_STATE_GAMEOVER;
                songSound.pause();
                songSound.currentTime = 0;
            }
            //あとでもどす
        }

        for (const energydrink of energydrinks) {
            energydrink.x -= SCROLL_SPEED;
            energydrink.draw(ctx);

            if (player.checkCollision(energydrink)) {
                console.log("atateruyo!");
                energydrink.hit();
                player.draw(ctx); //ここで描画することで更新されるっぽい
                life = Math.min(life + 10, 100);
            }
        }

        if (life <= 0) {
            console.log("atateruyo!");
            player.hit();
            player.draw(ctx); //ここで描画することで更新されるっぽい
            gameState = GAME_STATE_GAMEOVER;
            songSound.pause();
            songSound.currentTime = 0;

        }

        ctx.font = "normal 15px SANS-SERIF";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(`${distance / 100}m`, 15, 15);

        for (let i = 0; i < obstacles.length; i++) {
            if (obstacles[i].x + obstacles[i].width < 0) {
                obstacles.splice(i, 1);

                // obstacles.push(new Obstacle(
                //     getRandomArbitrary(obstacles[obstacles.length - 1].x + MIN_INTERVAL, obstacles[obstacles.length - 1].x + MAX_INTERVAL),
                //     0,
                //     getRandomArbitrary(MIN_OBSTACLE_WIDTH, MAX_OBSTACLE_WIDTH),
                //     60,
                // ));
            }
        }
    } else if (gameState === GAME_STATE_GAMEOVER) {
        screen.draw(ctx);
        ctx.fillText(`${distance / 100}m`, 15, 15);
    } else if (gameState === GAME_STATE_CLEAR) {
        screen.draw(ctx);
        ctx.fillText(`${distance / 100}m`, 15, 15);

    }
    requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

//キー押されてるかな？てやつ
window.addEventListener("keydown", (e) => {
    if (gameState === GAME_STATE_TITLE) {
        if (e.key == " ") {
            gameState = GAME_STATE_INGAME;

            // BGM を最初から再生
            songSound.currentTime = 0;
            console.log(
                "INFO",
                songSound.canPlayType("audio/mpeg"),
                songSound.error,
                songSound.networkState,
                songSound.readyState,
                songSound.src,
            )
            console.log("長さ=", songSound.duration)
            songSound.play().catch((error) => {
                console.error("BGMの再生に失敗しました:", error);
            });
        }
    } else if (gameState === GAME_STATE_INGAME) {
        // if (e.key == "ArrowRight") {
        //     //character.src = "./images/BlobStand.png";
        //     player.x += SPEED
        // }

        // if (e.key == "ArrowLeft") {
        //     //character.src = "./images/BlobStandBack.png";
        //     player.x -= SPEED
        // }
        if (e.key == "ArrowUp") {
            player.jump();
        }
    } else if (gameState === GAME_STATE_GAMEOVER) {
        console.log(e.key);
        if (e.key == "Enter") {
            gameState = GAME_STATE_TITLE;
            reset();
        }
    }
});
//押されたらこうしてねーっていう範囲の中に動きを指定しないと動いてくれない
//jsはfunctionなら呼び出した後に定義書いても大丈夫

input.addEventListener("change", (e) => {
    BPM = 3600 / Number(Number(e.target.value));
    SCROLL_SPEED = ((CANVAS_WIDTH / 4) / BPM);
    console.log(BPM);
});
//bpmをtick何個分か計算

offsettag.addEventListener("change", (e) => {
    offset = Number(Number(e.target.value));
});

//クラスの頭文字は大文字、コンストラクター（const）の頭文字は小文字にすることが多い
//よく出てくる数とか色は名前がついてたほうがわかりやすい
//character width and height とおくとわかりやすい
//src とは：　source

function reset() {
    player.isAlive = true;
    player.isGround = true;
    player.x = 0;
    player.y = 0;
    obstacles.splice(0);
    energydrinks.splice(0);
    distance = 0;
    life = 100;
}

//youtube iframe player api で youtube musicのIDでいける (こっちのほうが再生開始とか空白が少ないから正確)←NO
