function updateClock(){
    const now = new Date(); 
    const time = now.toLocaleTimeString("ja-JP");

    document.getElementById("clock").textContent = time;

    const date = now.toLocaleDateString("ja-JP",{
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "long"
    });

    document.getElementById("date").textContent = date;
}

updateClock();

setInterval(updateClock, 1000)

const fullscreenBtn = document.getElementById("fullscreen-btn");

fullscreenBtn.addEventListener("click",()=>{
    if(document.fullscreenElement){
        document.exitFullscreen();
    }else{
        document.documentElement.requestFullscreen();
    }
});

document.addEventListener("fullscreenchange",() =>{
    if(document.fullscreenElement){
        fullscreenBtn.textContent = "⛶";
        fullscreenBtn.title = "全画面表示を終了";
        fullscreenBtn.setAttribute("aria-label","全画面表示を終了");
    }else{
        fullscreenBtn.textContent = "⛶";
        fullscreenBtn.title = "全画面表示";
        fullscreenBtn.setAttribute("aria-label","全画面表示");
    }
});

const modeButtons = document.querySelectorAll("#mode-menu button");

const screens = {
    clock: document.getElementById("clock-screen"),
    timer: document.getElementById("timer-screen"),
    stopwatch: document.getElementById("stopwatch-screen")
};

modeButtons.forEach((button) => {
    button.addEventListener("click", ()=> {
        const mode = button.dataset.mode;

        for (const name in screens){
            screens[name].hidden = (name !== mode);
        }
    });
});

const stopwatchDisplay = document.getElementById("stopwatch");

const stopwatchStart = document.getElementById("stopwatch-start");
const stopwatchStop = document.getElementById("stopwatch-stop");
const stopwatchReset = document.getElementById("stopwatch-reset");


let startTime = 0;
let elapsedTime = 0;
let stopwatchInterval = null;

function updateStopwatch(){
    let elapsed = elapsedTime;

    if (stopwatchInterval !== null) {
        elapsed += performance.now() - startTime;
    }

    const minutes = Math.floor(elapsed / 60000);
    const second = Math.floor((elapsed % 60000) / 1000);
    const centiseconds = Math.floor((elapsed % 1000) / 10);

    stopwatchDisplay.textContent = 
        String(minutes).padStart(2, "0") + ":" +
        String(second).padStart(2, "0") + "." +
        String(centiseconds).padStart(2, "0");
}

stopwatchStart.addEventListener("click", () => {
    if (stopwatchInterval !== null) return;

    startTime = performance.now();
    stopwatchInterval = setInterval(updateStopwatch, 10);
});

stopwatchStop.addEventListener("click", () => {
    if (stopwatchInterval === null) return;

    elapsedTime += performance.now() - startTime;

    clearInterval(stopwatchInterval);
    stopwatchInterval = null;

    updateStopwatch();
})

stopwatchReset.addEventListener("click", () => {
    clearInterval(stopwatchInterval);
    stopwatchInterval = null;

    startTime = 0;
    elapsedTime = 0;

    updateStopwatch();
});

const timerDisplay = document.getElementById("timer");

const timerMinutes = document.getElementById("timer-minutes");
const timerSeconds = document.getElementById("timer-seconds");

const timerStart = document.getElementById("timer-start");
const timerStop = document.getElementById("timer-stop");
const timerReset = document.getElementById("timer-reset");

let timerInterval = null;
let timerEndTime = 0;
let remainingTime = 0;
let timerStarted = false;

function displayTimer(){
    const totalSeconds = Math.ceil(remainingTime / 1000);

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    timerDisplay.textContent = 
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function updateTimer(){
    remainingTime = Math.max(0, timerEndTime - performance.now());

    displayTimer();

    if (remainingTime <= 0){
        clearInterval(timerInterval);
        timerInterval = null;
        timerStarted = false;

        playAlarm();
    }
}

timerStart.addEventListener("click", () => {
    if (timerInterval !== null) return;

    if (!timerStarted){
        const minutes = Number(timerMinutes.value);
        const seconds = Number(timerSeconds.value);

        if (
            timerMinutes.value.trim() === "" ||
            timerSeconds.value.trim() === "" ||
            !Number.isInteger(minutes) ||
            !Number.isInteger(seconds) ||
            minutes < 0 || minutes > 99 ||
            seconds < 0 || seconds > 59 ||
            (minutes === 0 && seconds === 0)
        ){
            alert("分は0~99、秒は0~59で入力してください。");
            return;
        }

        remainingTime = (minutes * 60 + seconds) * 1000;
        timerStarted = true;

    }
    
    if (audioContext === null){
        audioContext = new AudioContext();
    }

    audioContext.resume();

    timerEndTime = performance.now() + remainingTime;

    timerInterval = setInterval(updateTimer, 100);
    updateTimer();
});

timerStop.addEventListener("click", () => {
    if (timerInterval === null) return;

    remainingTime = Math.max(0,timerEndTime -performance.now());

    clearInterval(timerInterval);
    timerInterval = null;

    displayTimer();
});

timerReset.addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timerStarted = false;

    const minutes = Number(timerMinutes.value) || 0;
    const seconds = Number(timerSeconds.value) || 0;

    remainingTime =
        (Math.max(0,minutes)*60 + Math.max(0,seconds)) *1000;

    displayTimer();
});

let audioContext = null;

function playAlarm() {
    if (audioContext === null) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 880;

    gain.gain.value = 0.2;

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.3);
}