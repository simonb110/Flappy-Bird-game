// Renderi
const canvas = document.getElementById('igrica');
const context = canvas.getContext('2d');
// Postavljanje veliičine canvasa(platna) da bude u veličini prozora
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

//Slike
const pticaImg = new Image();
pticaImg.src = './assets/ptica-removebg-preview.png'; 

const topPipeImg = new Image();
topPipeImg.src = './assets/toppipe.png';

const bottomPipeImg = new Image();
bottomPipeImg.src = './assets/bottompipe.png';

// Promjenljive u igrici
let score = 0; // trenutni rezultat, tj. brojac poena
let frames = 0; // brojac frejmova
let gameStarted = false; //da li je korisnik pritisnuo spcace da igrica pocne?
let gameOver = false; //da li je ptica udarila u nešto?

//objekat ptica
const ptica = {
    x : 60, // x i y su pozicije ptice na ekranu
    y : 150, 
    height : 80, 
    width : 80,
    brzina : 0,
    gravitacija : 0.33,
    skok : -6, // sila koja vuce pticu na dole jer je vrijednost y ose na vrhu ekrana 0

    //OVO NIJE KLASIČNA FUNKCIJA, već metoda u okviru objekta ptica
    crtanje: function() {
        context.drawImage(pticaImg, this.x, this.y, this.width, this.height); // crtamo pticu
    },

    azuriranje : function() {
        if (!gameStarted || gameOver) return;

        this.brzina += this.gravitacija; // Dodajemo gravitaciju na brzinu,to jest kada ptica pada njena brzina se povećava što simulira gravitaciju u stvarnom životu 
        this.y += this.brzina; // Dodajemo brzinu na trenutni Y i mijenjamo poziciju ptice za tu brzinu

        // Provjera poda(da ptica ne padne ispod ekrana)
        if (this.y + this.height > canvas.height) {
            this.y = canvas.height - this.height;
            gameOver = true;
        }
        
        // Provjera plafona
        if (this.y < 0) {
            this.y = 0;
            this.brzina = 0;
        }
    },
//ritiskom na space brzina postaje negativna(ide ka gore)
    pomjeranje: function() {
        this.brzina = this.skok;
    },

    resetovanje: function() {
        this.y = 150;
        this.brzina = 0;
    }
};

//Objekat cijevi
const cijevi = {
    listaCijevi : [],
    sirina : 70,
    visina : 600,
    razmak : 180, 
    dx : 7, //brzina kretanja cijevi sa lijeva na desno(po x osi)

    crtanje: function() {
        for(let i = 0; i < this.listaCijevi.length; i++) {
            let p = this.listaCijevi[i];
            let goreY = p.y;                                         
            let doleY = p.y + this.visina + this.razmak;
            //crtanje  
            context.drawImage(topPipeImg, p.x, goreY, this.sirina, this.visina);
            context.drawImage(bottomPipeImg, p.x, doleY, this.sirina, this.visina);
        }
    },

    azuriranje: function() {
        if(!gameStarted || gameOver) return;

        // Svakih 120 frejmova dodaj novu cijev
        if(frames % 120 == 0) {
            this.listaCijevi.push({
                x : canvas.width,
                y: Math.floor(Math.random() * (canvas.height - 250)) - (this.visina - 100),//fomula kojom generišemo nasumičnu visinu cijevi,math floor zaokružuje broj  na cijeli broj
                passed: false
            });
        }

        for(let i = 0; i < this.listaCijevi.length; i++) {
            let p = this.listaCijevi[i];
            p.x -= this.dx;

            // Provjera sudara pomoću spoljne funkcije
            if (provjeriSudar(ptica, p, this)) {
                gameOver = true;
            }

            // Brojanje poena
            if (!p.passed && ptica.x > p.x + this.sirina) {
                score++;
                p.passed = true;
            }
        }

        // Brisanje cijevi koje su izasle sa ekrana
        if(this.listaCijevi.length > 0 && this.listaCijevi[0].x + this.sirina < 0) {
            this.listaCijevi.shift();
        }
    },

    restart: function() {
        this.listaCijevi = [];
    }
};

// FUNKCIJA ZA SUDAR
function provjeriSudar(ptica, cijev, cijeviPostavke) {
    let gornjaCevBottom = cijev.y + cijeviPostavke.visina;
    let donjaCevTop = cijev.y + cijeviPostavke.visina + cijeviPostavke.razmak;

    // Horizontalna provjera
    let udarHorizontalni = ptica.x + ptica.width - 5 > cijev.x && 
                           ptica.x + 5 < cijev.x + cijeviPostavke.sirina;

    if (udarHorizontalni) {
        // Sudar sa gornjom cijevi
        if (ptica.y + 5 < gornjaCevBottom) return true;
        // Sudar sa donjom cijevi
        if (ptica.y + ptica.height - 5 > donjaCevTop) return true;
    }
    return false;
}

// GLAVNA PETLJA 
function loop() {
    context.clearRect(0, 0, canvas.width, canvas.height);

    cijevi.crtanje();
    ptica.crtanje();

    ptica.azuriranje();
    cijevi.azuriranje();

    // Ispis rezultata i tekstova
    context.fillStyle = "#FFF";
    context.strokeStyle = "#000";
    context.lineWidth = 2;

    if(!gameStarted) {
        context.font = "30px 'Press Start 2P' ";
        context.strokeText("PRESS SPACE TO START", canvas.width/2 - 170, canvas.height/2);
        context.fillText("PRESS SPACE TO START", canvas.width/2 - 170, canvas.height/2);
    } else {
        context.font = "40px 'Press Start 2P'";
        context.strokeText(score, 20, 60);
        context.fillText(score, 20, 60);
        frames++; // jako bitna za animacije,svaki put kada je broj frejmova djeljiv sa 120 stvori novu cijev
    }

    if(gameOver) {
        context.fillStyle = "red";
        context.font = "60px Press Start 2P";
        context.strokeText("GAME OVER", canvas.width/2 - 150, canvas.height/2);
        context.fillText("GAME OVER", canvas.width/2 - 150, canvas.height/2);
        
        context.fillStyle = "white";
        context.font = "20px Press Start 2P";
        context.fillText("Press space to restart", canvas.width/2 - 350, canvas.height/2 + 50);
    }
    
    requestAnimationFrame(loop);
}

// KONTROLE
document.addEventListener('keydown', function(e) {
    if(e.code === 'Space') {
        if(!gameStarted) {
            gameStarted = true;
        } else if(gameOver) {
            // Reset svega
            ptica.resetovanje();
            cijevi.restart();
            score = 0;
            frames = 0;
            gameOver = false;
        } else {
            ptica.pomjeranje();
        }
    }
});

// Pokretanje
loop();