/* ========================================================
   BIRTHDAYBOY - JAVASCRIPT LOGIC (FIXED GHOST-CLICK & TIMING)
   ======================================================== */

let currentSlide = 1;
let isGameboyOn = false;
let slideLocked = false;     // Kunci gembok biar gak ganti slide cepet2
let globalCooldown = 0;      // Cooldown timer buat HP
let cakeBlown = false;       // Cek lilin kue

const audioMap = {
    1: 'audio-pthtmbh', 2: 'audio-pthtmbh', 3: 'audio-abouty', 4: 'audio-you', 
    5: 'audio-love', 6: 'audio-love', 7: 'audio-garbera', 8: 'audio-alex', 
    9: 'audio-fyoung', 10: 'audio-swell', 11: 'audio-2112'
};

// Background Hearts
function createFloatingHearts() {
    const container = document.getElementById('bg-hearts-container');
    if(!container) return;
    setInterval(() => {
        const heart = document.createElement('div');
        heart.className = 'floating-heart';
        heart.style.left = Math.random() * 100 + 'vw';
        heart.style.animation = `floatUp ${Math.random() * 3 + 4}s linear forwards`;
        container.appendChild(heart);
        setTimeout(() => { if(heart.parentElement) heart.remove(); }, 6000);
    }, 600);
}
createFloatingHearts();

// Animasi Klik
document.addEventListener('click', (e) => {
    if(e.target.tagName === 'BUTTON' || e.target.id.includes('btn-')) return;
    const heart = document.createElement('div');
    heart.className = 'pixel-heart';
    heart.style.position = 'absolute'; heart.style.left = e.clientX + 'px'; heart.style.top = e.clientY + 'px';
    heart.style.zIndex = '9999'; document.body.appendChild(heart);
    setTimeout(() => { heart.style.transform = 'rotate(-45deg) scale(2)'; heart.style.opacity = '0'; heart.style.transition = '0.4s'; }, 10);
    setTimeout(() => { if(heart.parentElement) heart.remove(); }, 400);
});

function powerOn() {
    document.getElementById('boot-overlay').style.display = 'none';
    document.getElementById('power-led').style.background = '#ff4757';
    isGameboyOn = true;
    goToSlide(1);
}

function playAudioForSlide(slideIndex) {
    document.querySelectorAll('audio').forEach(aud => { aud.pause(); aud.currentTime = 0; });
    const audioId = audioMap[slideIndex];
    if (audioId) {
        const audio = document.getElementById(audioId);
        if (audio) audio.play().catch(e => console.log("Autoplay blocked."));
    }
}

// FUNGSI GANTI SLIDE YANG DIKUNCI JEDA WAKTU
function goToSlide(index) {
    if(!isGameboyOn) return;
    document.querySelectorAll('.gb-slide').forEach(s => s.classList.remove('active'));
    document.getElementById(`slide-${index}`).classList.add('active');
    currentSlide = index;
    playAudioForSlide(index);
    
    // SISTEM GEMBOK: Mencegah tombol D-Pad/A/B diklik saat animasi masih jalan
    slideLocked = true;
    let delay = 1000; // Standar nunggu 1 detik baru bisa Next
    if(index === 1) delay = 2000; // Opening harus nunggu agak lama
    if(index === 5 || index === 6 || index === 8 || index === 11) delay = 300; // Slide dengan mini-game / interaktif boleh dipencet cepat
    
    setTimeout(() => { slideLocked = false; }, delay);

    // Init Logic tiap slide
    if (index === 2) updateMenuUI();
    if (index === 4) initLanyLyrics();
    if (index === 5) initCake();
    if (index === 6) initGacha();
    if (index === 7) initGarden();
    if (index === 8) initMiniGame();
    if (index === 11) initPasscode();
}

// BINDING TOMBOL HP YANG SOLID (Pointer Event)
const bindBtn = (id, keyName) => {
    const btn = document.getElementById(id);
    if(!btn) return;
    
    const pressDown = (e) => {
        e.preventDefault(); 
        if(!isGameboyOn) return;
        btn.classList.add('pressed');
        
        // Khusus slide Kue (Harus Tahan Tombol)
        if(keyName === 'a' && currentSlide === 5 && !cakeBlown && !slideLocked) {
            startHoldCake();
        }
    };
    
    const pressUp = (e) => {
        e.preventDefault();
        if(!btn.classList.contains('pressed')) return; // Abaikan kalo jari cuma kegeser
        btn.classList.remove('pressed');
        
        // Khusus lepas tombol slide kue
        if(keyName === 'a' && currentSlide === 5) {
            stopHoldCake();
            if(!cakeBlown) return; // Kalau lilin belum mati, jangan lanjutin logic
        }
        
        if(!isGameboyOn || slideLocked) return; // JANGAN BISA KLIK JIKA DILOCK

        // Anti Ghost-Click Universal (Jeda 400ms antar pencetan kecuali mini game lompat)
        const now = Date.now();
        if (now - globalCooldown < 400 && currentSlide !== 8 && currentSlide !== 11) return; 
        globalCooldown = now;
        
        handleLogic(keyName);
    };

    const pressCancel = (e) => {
        e.preventDefault(); btn.classList.remove('pressed');
        if(keyName === 'a' && currentSlide === 5) stopHoldCake();
    };

    btn.addEventListener('pointerdown', pressDown);
    btn.addEventListener('pointerup', pressUp);
    btn.addEventListener('pointerleave', pressCancel);
    btn.addEventListener('pointercancel', pressCancel);
    btn.addEventListener('contextmenu', e => e.preventDefault()); 
};

['up', 'down', 'left', 'right', 'a', 'b', 'start', 'select'].forEach(k => bindBtn(`btn-${k}`, k));

function handleLogic(key) {
    if (key === 'b' && currentSlide > 2 && currentSlide !== 11) { goToSlide(2); return; }

    switch(currentSlide) {
        case 1:
            if (key === 'start' || key === 'a') {
                slideLocked = true; // Kunci biar ga nge-spam klik Start
                document.querySelector('.opening-animation').classList.add('combine');
                setTimeout(() => { document.getElementById('sprite-love').style.opacity = 1; }, 800);
                setTimeout(() => goToSlide(2), 1500);
            }
            break;
        case 2: handleMenu(key); break;
        case 3: case 4: if (key === 'a') goToSlide(2); break;
        case 5: if (key === 'a' && cakeBlown) goToSlide(2); break;
        case 6: if (key === 'a') crankGacha(); break;
        case 7: if (key === 'a') { if(gardenLevel < 8) growFlower(); else goToSlide(2); } break;
        case 8: 
            if (key === 'a' && !isGameRunning && mgScore >= 5) goToSlide(2);
            else if (key === 'start' || (key === 'a' && !isGameRunning)) startMiniGame();
            else if (key === 'a' && isGameRunning) jumpMario();
            break;
        case 9: 
            if (key === 'up' || key === 'down') scrollPhotobooth(key);
            else if (key === 'a') goToSlide(2); 
            break;
        case 10: if (key === 'a') triggerHouse(); break;
        case 11: 
            if(isLocked) handlePasscode(key);
            else if (key === 'a') advanceLetter();
            break;
    }
}

let menuIdx = 1;
function handleMenu(key) {
    if (key === 'down' && menuIdx < 9) menuIdx++;
    if (key === 'up' && menuIdx > 1) menuIdx--;
    updateMenuUI();
    if (key === 'a') {
        const activeItem = document.querySelector(`.menu-item:nth-child(${menuIdx})`);
        goToSlide(parseInt(activeItem.getAttribute('data-id')));
    }
}
function updateMenuUI() {
    document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
    const activeItem = document.querySelector(`.menu-item:nth-child(${menuIdx})`);
    if(activeItem) {
        activeItem.classList.add('active');
        document.querySelector('.menu-container').scrollTop = activeItem.offsetTop - 30;
    }
}

// SLIDE 4: LANY
const lyricsData = [
    { time: 2.8, img: "4.jpg", text: "You're the sun (the sun)" },
    { time: 5.0, img: "14.jpg", text: "to the moon (to the moon)" },
    { time: 8.0, img: "5.jpg", text: "You're my ocean, painted blue" },
    { time: 13.5, img: "13.jpg", text: "You, I'm nothing without you" },
    { time: 18.5, img: "10.jpg", text: "(oh, without you, without you)" },
    { time: 22.5, img: "11.jpg", text: "You're the light in the dark" },
    { time: 28.0, img: "12.jpg", text: "You're the arrow through my heart" },
    { time: 32.5, img: "6.jpg", text: "You, I'm nothing without you (oh-oh)" },
    { time: 39.0, img: "9.jpg", text: "I'm nothing without you (oh-oh)" },
    { time: 44.0, img: "8.jpg", text: "I'm nothing without you (oh-oh)" },
    { time: 48.5, img: "7.jpg", text: "I'm nothing without you" }
];
function initLanyLyrics() {
    const audioYou = document.getElementById('audio-you');
    const display = document.getElementById('lyric-display');
    const photo = document.getElementById('slide4-media');
    let currIdx = -1; display.innerText = "Waiting...";
    
    audioYou.ontimeupdate = () => {
        if (currentSlide !== 4) return;
        const time = audioYou.currentTime;
        let activeIdx = -1;
        for(let i=0; i<lyricsData.length; i++) { if(time >= lyricsData[i].time) activeIdx = i; }
        
        if(activeIdx !== -1 && activeIdx !== currIdx) {
            display.style.opacity = 0; photo.style.opacity = 0;
            setTimeout(() => {
                display.innerText = lyricsData[activeIdx].text;
                photo.src = lyricsData[activeIdx].img;
                display.style.opacity = 1; photo.style.opacity = 1;
            }, 200);
            currIdx = activeIdx;
        }
    };
}

// SLIDE 5: Cake
let blowTimer; let blowProgress = 0;
function initCake() {
    cakeBlown = false; blowProgress = 0;
    document.getElementById('matcha-flame').style.opacity = 1;
    document.getElementById('blow-meter').style.width = '0%';
    document.getElementById('cake-wish-msg').classList.add('hidden');
    document.getElementById('cake-next-btn').classList.add('hidden');
    document.getElementById('blow-hint').classList.remove('hidden');
}
function startHoldCake() {
    blowTimer = setInterval(() => {
        blowProgress += 5; document.getElementById('blow-meter').style.width = blowProgress + '%';
        if(blowProgress >= 100) {
            clearInterval(blowTimer); cakeBlown = true;
            document.getElementById('matcha-flame').style.opacity = 0;
            document.getElementById('blow-hint').classList.add('hidden');
            document.getElementById('cake-wish-msg').classList.remove('hidden');
            document.getElementById('cake-next-btn').classList.remove('hidden');
        }
    }, 100); 
}
function stopHoldCake() { clearInterval(blowTimer); if(!cakeBlown) { blowProgress = 0; document.getElementById('blow-meter').style.width = '0%'; } }

// SLIDE 6: Gacha Realistis
let gachaSpins = 0; let gotTicket = false;
function initGacha() {
    gachaSpins = 0; gotTicket = false;
    document.getElementById('gacha-res').classList.add('hidden');
    document.getElementById('gacha-hint').innerText = "Press (A) untuk Spin";
    document.getElementById('g-knob').style.transform = "rotate(0deg)";
}
function crankGacha() {
    if(gotTicket) { goToSlide(2); return; }
    
    slideLocked = true; // Kunci layar saat animasi muter jalan
    gachaSpins++;
    document.getElementById('gacha-res').classList.add('hidden');
    document.getElementById('g-knob').style.transform = `rotate(${gachaSpins * 180}deg)`; // Putar Tuas
    
    setTimeout(() => {
        const resBox = document.getElementById('gacha-res'); resBox.classList.remove('hidden');
        if(Math.random() > 0.5 || gachaSpins >= 3) { 
            gotTicket = true;
            resBox.innerHTML = `<div class="pixel-ticket bounce">TIKET KADO</div><p class="sweet-text text-black mt-1">Kado asli menyusul yaa!</p>`;
            document.getElementById('gacha-hint').innerText = "Press (A) Next";
        } else {
            resBox.innerHTML = `<p class="sweet-text text-red mt-1" style="font-weight:bold;">ZONK! COBA LAGI.</p>`;
        }
        slideLocked = false; // Buka kunci layar lagi
    }, 600);
}

// SLIDE 7: Gerbera (3 TANGKAI)
let gardenLevel = 1;
function initGarden() {
    gardenLevel = 1; updateGardenUI();
    document.getElementById('gerbera-msg').classList.add('hidden');
    document.getElementById('garden-hint').innerText = "GROWTH PROGRESS - Press (A)";
    for(let i=1; i<=3; i++) {
        const f = document.getElementById(`flower-${i}`);
        f.className = f.className.replace(/stage-\d/, 'stage-1');
    }
}
function growFlower() {
    if(gardenLevel >= 8) return;
    slideLocked = true; // Jeda animasi numbuh
    gardenLevel++; updateGardenUI();
    for(let i=1; i<=3; i++) {
        const f = document.getElementById(`flower-${i}`);
        f.className = f.className.replace(/stage-\d/, `stage-${gardenLevel}`);
    }
    if(gardenLevel === 8) {
        document.getElementById('gerbera-msg').classList.remove('hidden');
        document.getElementById('garden-hint').innerText = "FULL BLOOM! - Press (A) Next";
    }
    setTimeout(() => { slideLocked = false; }, 800);
}
function updateGardenUI() {
    document.getElementById('g-lvl').innerText = gardenLevel;
    document.getElementById('g-score').innerText = Math.floor((gardenLevel/8)*100);
    document.getElementById('g-health').style.width = `${(gardenLevel/8)*100}%`;
}

// SLIDE 8: Mario Mini Game
let mgScore = 0; let isGameRunning = false; let isJumping = false; let obsPos = -20; let gameLoop;
function initMiniGame() {
    mgScore = 0; isGameRunning = false; isJumping = false; obsPos = -20;
    document.getElementById('mg-score').innerText = mgScore;
    document.getElementById('btn-start-mg').classList.remove('hidden');
    document.getElementById('mg-jump-hint').classList.add('hidden');
    document.getElementById('mg-hint').classList.add('hidden');
    document.getElementById('game-end-msg').classList.add('hidden');
    document.getElementById('mario-obstacle').classList.add('hidden');
}
function startMiniGame() {
    initMiniGame(); isGameRunning = true;
    document.getElementById('btn-start-mg').classList.add('hidden');
    document.getElementById('mg-jump-hint').innerText = "Press (A) to Jump";
    document.getElementById('mg-jump-hint').classList.remove('hidden');
    document.getElementById('mario-obstacle').classList.remove('hidden');
    obsPos = 120; 
    
    gameLoop = setInterval(() => {
        if(!isGameRunning) { clearInterval(gameLoop); return; }
        obsPos -= 3;
        document.getElementById('mario-obstacle').style.right = (100 - obsPos) + '%';
        
        if (obsPos > 15 && obsPos < 25 && !isJumping) { 
            clearInterval(gameLoop);
            isGameRunning = false;
            document.getElementById('mg-jump-hint').innerText = "GAME OVER. Press Start to Retry";
            document.getElementById('btn-start-mg').classList.remove('hidden');
        }
        
        if (obsPos < 0) {
            mgScore++; document.getElementById('mg-score').innerText = mgScore;
            obsPos = 120 + Math.random() * 20;
            if (mgScore >= 5) winMiniGame();
        }
    }, 30);
}
function jumpMario() {
    if(!isGameRunning || isJumping) return;
    isJumping = true;
    const mario = document.getElementById('mario-player');
    mario.style.bottom = '50px'; 
    setTimeout(() => { mario.style.bottom = '10px'; }, 300); 
    setTimeout(() => { isJumping = false; }, 600); 
}
function winMiniGame() {
    isGameRunning = false; clearInterval(gameLoop);
    document.getElementById('mario-obstacle').classList.add('hidden');
    document.getElementById('mg-jump-hint').classList.add('hidden');
    document.getElementById('game-end-msg').classList.remove('hidden');
    document.getElementById('mg-hint').classList.remove('hidden');
}

// SLIDE 9: Photobooth
function scrollPhotobooth(dir) {
    const container = document.getElementById('pb-container');
    if(dir === 'down') container.scrollBy({ top: 40, behavior: 'smooth' });
    if(dir === 'up') container.scrollBy({ top: -40, behavior: 'smooth' });
}

// SLIDE 10: Safe House
function triggerHouse() {
    document.getElementById('chibi-char').classList.remove('hidden');
    document.getElementById('house-dialog').classList.remove('hidden');
    document.getElementById('house-hint').innerText = "Press (A) Next";
}

// SLIDE 11: PIN & Surat
let passcodeArr = [0, 0, 0, 0, 0, 0];
// passcode derived from date: 20 juli 2024
const targetPasscode = [2, 0, 0, 7, 2, 4]; 
let cursorIdx = 0; let isLocked = true;

function initPasscode() {
    isLocked = true; cursorIdx = 0; passcodeArr = [0, 0, 0, 0, 0, 0];
    document.getElementById('lock-screen').classList.remove('hidden');
    document.getElementById('letter-screen').classList.add('hidden');
    renderPasscode();
}
function handlePasscode(key) {
    if(key === 'left' && cursorIdx > 0) cursorIdx--;
    if(key === 'right' && cursorIdx < 5) cursorIdx++;
    if(key === 'up') passcodeArr[cursorIdx] = passcodeArr[cursorIdx] === 9 ? 0 : passcodeArr[cursorIdx] + 1;
    if(key === 'down') passcodeArr[cursorIdx] = passcodeArr[cursorIdx] === 0 ? 9 : passcodeArr[cursorIdx] - 1;
    renderPasscode();
    if(key === 'a') verifyPasscode();
}
function renderPasscode() {
    let display = "";
    for(let i=0; i<6; i++) {
        let num = i === cursorIdx ? `<span style="background:var(--p-red); color:#fff;">${passcodeArr[i]}</span>` : `${passcodeArr[i]}`;
        display += `[${num}]`; if(i === 1 || i === 3) display += " . ";
    }
    document.getElementById('passcode-input').innerHTML = display;
}
function verifyPasscode() {
    if(passcodeArr.every((val, i) => val === targetPasscode[i])) {
        isLocked = false;
        document.getElementById('lock-screen').classList.add('hidden');
        document.getElementById('letter-screen').classList.remove('hidden');
        initLetter();
    } else {
        const inputUI = document.getElementById('passcode-input');
        inputUI.style.color = "red"; setTimeout(() => inputUI.style.color = "var(--p-dark)", 400);
    }
}

const letterLines = [
    "Happy birthday.",
    "Aku nulis ini sambil sadar, aku tidak tahu tahun depan aku masih bisa nulis untuk kamu atau tidak.",
    "Sejak awal, kita selalu punya jarak. Hampir dua tahun kita mencoba, dan aku belajar bahwa tidak semua hal bisa dipaksakan.",
    "Satu hal yang ingin aku bilang hari ini:",
    "kamu tidak perlu berubah jadi apa pun buat aku.",
    "Kalau ada yang perlu diubah, biar aku yang berubah — caraku berharap, caraku mencintai.",
    "Di hari ulang tahunmu, doaku buat kamu banyak dan sungguh-sungguh.",
    "Semoga kamu selalu diberi kesehatan, badan yang kuat, dan hati yang tenang.",
    "Semoga rezekimu dilapangkan, dimudahkan jalannya, dan cukup untuk hidup yang kamu jalani.",
    "Semoga setiap langkahmu ke depan dipenuhi kemudahan, orang-orang baik, dan kesempatan yang tepat.",
    "Semoga kamu selalu merasa cukup, merasa berharga, dan tidak perlu membuktikan apa pun ke siapa pun.",
    "Dan semoga, di hari-hari yang berat, kamu selalu menemukan alasan untuk bertahan.",
    "Dan kalau ini ternyata jadi ucapanku yang terakhir,",
    "biarlah kamu tahu satu hal ini saja:",
    "aku sayang kamu, sungguh.",
    "Kamu berarti besar buat aku — more than I can explain.",
    "Happy birthday.",
    "Jaga dirimu baik-baik."
];

let lineIdx = 0; let charIdx = 0; let isTyping = false; let typTmr;
function initLetter() {
    lineIdx = 0; charIdx = 0;
    document.getElementById('type-area').innerHTML = '';
    typeLetterLine();
}
function typeLetterLine() {
    if(lineIdx >= letterLines.length) { document.getElementById('type-cursor').style.display = 'none'; return; }
    isTyping = true; document.getElementById('type-cursor').style.display = 'none';
    if(charIdx === 0) {
        const p = document.createElement('p'); p.id = `line-${lineIdx}`; p.style.marginBottom = "8px";
        document.getElementById('type-area').appendChild(p);
    }
    if (charIdx < letterLines[lineIdx].length) {
        document.getElementById(`line-${lineIdx}`).innerHTML += letterLines[lineIdx].charAt(charIdx); charIdx++;
        document.getElementById('letter-scroll-area').scrollTop = document.getElementById('letter-scroll-area').scrollHeight;
        typTmr = setTimeout(typeLetterLine, 40); 
    } else {
        isTyping = false; document.getElementById('type-cursor').style.display = 'inline-block';
    }
}
function advanceLetter() {
    if (isTyping) {
        clearTimeout(typTmr); document.getElementById(`line-${lineIdx}`).innerHTML = letterLines[lineIdx];
        isTyping = false; charIdx = letterLines[lineIdx].length;
        document.getElementById('type-cursor').style.display = 'inline-block';
        document.getElementById('letter-scroll-area').scrollTop = document.getElementById('letter-scroll-area').scrollHeight;
    } else {
        if (lineIdx < letterLines.length - 1) { lineIdx++; charIdx = 0; typeLetterLine(); } 
        else { document.getElementById('type-cursor').innerText = "<END>"; }
    }
}