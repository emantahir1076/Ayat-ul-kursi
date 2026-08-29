/* =========================================
   AYAT-UL-KURSI
   SLIDER + AUDIO + DAY/NIGHT MODE
========================================= */

const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const moon = document.querySelector(".moon");

let currentSlide = 0;
let isDayMode = false;

/* =========================================
   AUDIO
   1.mp3 → Slide 1
   2.mp3 → Slide 2
   ...
   9.mp3 → Slide 9
========================================= */

const audios = [];

for (let i = 1; i <= slides.length; i++) {
    const audio = new Audio(`audio/${i}.mp3`);
    audio.preload = "metadata";
    audios.push(audio);
}

/* =========================================
   CREATE AUDIO BUTTONS
========================================= */

slides.forEach((slide, index) => {

    slide.querySelectorAll(".audio-btn").forEach((button) => {
        button.remove();
    });

    const audioButton = document.createElement("button");

    audioButton.className = "audio-btn";
    audioButton.type = "button";
    audioButton.innerHTML = "▶";
    audioButton.setAttribute(
        "aria-label",
        `Play Quran recitation for slide ${index + 1}`
    );

    audioButton.addEventListener("click", (event) => {
        event.stopPropagation();
        toggleAudio(index);
    });

    slide.appendChild(audioButton);
});


function updateAudioButton(index, isPlaying) {

    const button = slides[index].querySelector(".audio-btn");

    if (!button) {
        return;
    }

    button.innerHTML = isPlaying ? "⏸" : "▶";
    button.classList.toggle("playing", isPlaying);
    button.setAttribute(
        "aria-label",
        isPlaying
            ? `Pause Quran recitation for slide ${index + 1}`
            : `Play Quran recitation for slide ${index + 1}`
    );
}


/* =========================================
   AUDIO PLAY / PAUSE
========================================= */

function toggleAudio(index) {

    const audio = audios[index];

    if (!audio) {
        return;
    }

    if (!audio.paused) {
        pauseAudio(index);
        return;
    }

    playAudioForSlide(index);
}


function pauseAudio(index) {

    const audio = audios[index];

    if (!audio) {
        return;
    }

    audio.pause();
    audio.currentTime = 0;
    updateAudioButton(index, false);
}


function playAudioForSlide(index) {

    const audio = audios[index];

    if (!audio) {
        return;
    }

    audios.forEach((otherAudio, otherIndex) => {

        if (otherIndex !== index) {
            otherAudio.pause();
            otherAudio.currentTime = 0;
            updateAudioButton(otherIndex, false);
        }
    });

    audio.currentTime = 0;

    audio.play()
        .then(() => {
            updateAudioButton(index, true);
        })
        .catch((error) => {
            console.log("Audio could not be played:", error);
        });

    audio.onended = () => {
        updateAudioButton(index, false);
        audio.currentTime = 0;
    };
}


/* =========================================
   STOP ALL AUDIO
========================================= */

function stopAllAudio() {

    audios.forEach((audio, index) => {

        audio.pause();
        audio.currentTime = 0;
        updateAudioButton(index, false);
    });
}


/* =========================================
   SHOW SLIDE
========================================= */

function showSlide(index) {

    if (index < 0) {
        index = 0;
    }

    if (index >= slides.length) {
        index = slides.length - 1;
    }

    currentSlide = index;

    slides.forEach((slide, i) => {

        slide.classList.toggle(
            "active",
            i === currentSlide
        );

    });

    dots.forEach((dot, i) => {

        dot.classList.toggle(
            "active",
            i === currentSlide
        );

    });

    stopAllAudio();
    playAudioForSlide(currentSlide);
    updateNavigation();
}


/* =========================================
   NEXT SLIDE
========================================= */

function nextSlide() {

    if (currentSlide < slides.length - 1) {

        showSlide(currentSlide + 1);

    }
}


/* =========================================
   PREVIOUS SLIDE
========================================= */

function previousSlide() {

    if (currentSlide > 0) {

        showSlide(currentSlide - 1);

    }
}


/* =========================================
   GO TO SPECIFIC SLIDE
========================================= */

function goToSlide(index) {

    showSlide(index);

}


/* =========================================
   NAVIGATION BUTTON STATE
========================================= */

function updateNavigation() {

    if (prevBtn) {
        prevBtn.disabled = currentSlide === 0;
    }

    if (nextBtn) {
        nextBtn.disabled =
            currentSlide === slides.length - 1;
    }
}


/* =========================================
   DAY / NIGHT MODE
   Moon par click karne se toggle hoga
========================================= */

if (moon) {

    moon.addEventListener("click", () => {

        isDayMode = !isDayMode;

        document.body.classList.toggle(
            "day-mode",
            isDayMode
        );

        moon.classList.toggle(
            "day",
            isDayMode
        );

        moon.setAttribute(
            "aria-label",
            isDayMode
                ? "Switch to night mode"
                : "Switch to day mode"
        );

    });

}


/* =========================================
   KEYBOARD NAVIGATION
========================================= */

document.addEventListener("keydown", (event) => {

    if (event.key === "ArrowRight") {
        nextSlide();
    }

    if (event.key === "ArrowLeft") {
        previousSlide();
    }

});


/* =========================================
   SWIPE SUPPORT FOR MOBILE
========================================= */

let touchStartX = 0;
let touchEndX = 0;

document.addEventListener("touchstart", (event) => {

    touchStartX = event.changedTouches[0].screenX;

});


document.addEventListener("touchend", (event) => {

    touchEndX = event.changedTouches[0].screenX;

    handleSwipe();

});


function handleSwipe() {

    const difference =
        touchStartX - touchEndX;

    const minimumSwipeDistance = 50;

    if (Math.abs(difference) < minimumSwipeDistance) {
        return;
    }

    if (difference > 0) {

        // Swipe left → next
        nextSlide();

    } else {

        // Swipe right → previous
        previousSlide();

    }
}


/* =========================================
   INITIALIZE
========================================= */

showSlide(0);