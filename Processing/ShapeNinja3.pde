// Shape Ninja

int gameScreen = 0;      // 0 = layar awal, 1 = main, 2 = game over sama kek codenya pak tommy
float gravity = 0.25;
int score = 0;
int maxHp = 1;
int hp = maxHp;

int shapeInterval = 600; // jeda tiap bentuk muncul (ms)
float lastAddTime = 0;
ArrayList<Shape> shapes = new ArrayList<Shape>();


void setup() {
  size(800, 600);
  noStroke();
}

void draw() {
  if (gameScreen == 0) {
    initScreen();
  } else if (gameScreen == 1) {
    gameScreen();
  } else if (gameScreen == 2) {
    gameOverScreen();
  }
}

// ===== layar =====

void initScreen() {
  background(0);
  textAlign(CENTER);
  fill(255);
  textSize(40);
  text("Shape Ninja", width/2, height/2 - 20);
  textSize(15);
  text("Klik Untuk memulai", width/2, height/2 + 20);
}

void gameScreen() {
  background(255);
  shapeAdder();
  shapeHandler();
  printScore();

}

void gameOverScreen() {
  background(0);
  textAlign(CENTER);
  fill(230, 30, 30);
  textSize(50);
  text("BOOM!", width/2, height/2 - 60);
  fill(255);
  textSize(30);
  text("Game Over", width/2, height/2 - 20);
  textSize(15);
  text("Click to Restart", width/2, height/2 + 10);
  text("Skor: " + score, width/2, height/2 + 40);
}

// ===== bentuk =====

// data 1 bentuk
class Shape {
  float x, y;
  float speedHorizon, speedVert;
  int type;   // 0 = lingkaran, 1 = kotak, 2 = segitiga, 3 = pentagon (bom)
}

void shapeAdder() {
  if (millis() - lastAddTime > shapeInterval) {
    Shape s = new Shape();
    s.x = random(200, 600);
    s.y = height + 30;                // mulai dari bawah layar
    s.speedHorizon = random(-2, 2);
    s.speedVert = random(-16, -12);   // dilempar ke atas
    s.type = int(random(4));         
    shapes.add(s);
    lastAddTime = millis();
  }
}

void shapeHandler() {
  for (int i = shapes.size() - 1; i >= 0; i--) {
    Shape s = shapes.get(i);
    shapeMover(s);
    shapeDrawer(s);

    if (dist(mouseX, mouseY, s.x, s.y) < 30) {
      // mouse kena bentuk = terpotong
      shapes.remove(i);
      if (s.type == 3) {
        decreaseHp();
      } else {
        score++;
      }
    } else if (s.y > height + 30 && s.speedVert > 0) {
      // jatuh keluar layar = hapus
      shapes.remove(i);
    }
  }
}

// sama seperti applyGravity() di pak tommy
void shapeMover(Shape s) {
  s.speedVert += gravity;
  s.y += s.speedVert;
  s.x += s.speedHorizon;
}

void shapeDrawer(Shape s) {
  if (s.type == 0) {
    fill(52, 152, 219);    // lingkaran biru
    ellipse(s.x, s.y, 60, 60);
  } else if (s.type == 1) {
    fill(241, 196, 15);    // kotak kuning
    rectMode(CENTER);
    rect(s.x, s.y, 55, 55);
  } else if (s.type == 2) {
    fill(46, 204, 113);    // segitiga hijau
    triangle(s.x, s.y - 30, s.x + 30, s.y + 25, s.x - 30, s.y + 25);
  } else {
    fill(230, 30, 30);     // bom: pentagon merah
    beginShape();
    vertex(s.x, s.y - 30);
    vertex(s.x + 29, s.y - 9);
    vertex(s.x + 18, s.y + 24);
    vertex(s.x - 18, s.y + 24);
    vertex(s.x - 29, s.y - 9);
    endShape(CLOSE);
  }
}

void decreaseHp() {
  hp--;
  if (hp <= 0) {
    gameScreen = 2;
  }
}



void printScore() {
  textAlign(CENTER);
  fill(0);
  textSize(30);
  text(score, width/2, 50);
}


void mousePressed() {
  if (gameScreen == 0) {
    startGame();
  } else if (gameScreen == 2) {
    restart();
  }
}

void startGame() {
  lastAddTime = millis();
  gameScreen = 1;
}

void restart() {
  score = 0;
  hp = maxHp;
  shapes.clear();
  startGame();
}
