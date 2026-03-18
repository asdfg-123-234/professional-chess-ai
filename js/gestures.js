import { gameInstance } from './game.js';

const videoElement = document.getElementById('webcam');
const canvasElement = document.getElementById('gesture-canvas');
const canvasCtx = canvasElement.getContext('2d');
const gestureStatus = document.getElementById('gesture-status');
const indicatorOverlay = document.getElementById('indicator-overlay');

let handLandmarker;
let runningMode = "IMAGE";
let lastVideoTime = -1;
let results = undefined;

// State for gesture control
let isGrabbing = false;
let grabbedPiece = null;
let startSquare = null;
const cursor = document.createElement('div');
cursor.className = 'hand-cursor';
indicatorOverlay.appendChild(cursor);

async function initMediaPipe() {
    const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );
    handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 1
    });
    gestureStatus.textContent = "Camera Active - Move hand to control";
    startCamera();
}

async function startCamera() {
    const constraints = { video: { width: 640, height: 480 } };
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    videoElement.srcObject = stream;
    videoElement.addEventListener("loadeddata", predictWebcam);
}

async function predictWebcam() {
    // Check if gestures are enabled
    if (localStorage.getItem('mcu_gesture_enabled') === 'false') {
        canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
        gestureStatus.textContent = "Gestures Disabled in Settings";
        window.requestAnimationFrame(predictWebcam);
        return;
    }

    canvasElement.width = videoElement.videoWidth;
    canvasElement.height = videoElement.videoHeight;

    let nowInMs = Date.now();
    if (lastVideoTime !== videoElement.currentTime) {
        lastVideoTime = videoElement.currentTime;
        results = handLandmarker.detectForVideo(videoElement, nowInMs);
    }

    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

    if (results.landmarks && results.landmarks.length > 0) {
        const landmarks = results.landmarks[0];
        updateCursor(landmarks);
        detectGesture(landmarks);
    }

    window.requestAnimationFrame(predictWebcam);
}

function updateCursor(landmarks) {
    // Index finger tip is landmark 8
    const tip = landmarks[8];
    const x = (1 - tip.x) * window.innerWidth; // Mirrored
    const y = tip.y * window.innerHeight;

    // Map webcam coordinates to board coordinates (relative to board rect)
    const boardRect = document.getElementById('chess-board').getBoundingClientRect();
    const cursorX = (1 - tip.x) * boardRect.width;
    const cursorY = tip.y * boardRect.height;

    // Use transform for smoother cursor movement
    cursor.style.left = `${cursorX + (boardRect.left - indicatorOverlay.getBoundingClientRect().left)}px`;
    cursor.style.top = `${cursorY + (boardRect.top - indicatorOverlay.getBoundingClientRect().top)}px`;

    // Highlighting the square under the cursor
    const element = document.elementFromPoint(cursorX, cursorY);
    const square = element?.closest('.square');

    document.querySelectorAll('.square').forEach(s => s.classList.remove('highlight-move'));
    if (square) {
        square.classList.add('highlight-move');
    }
}

function detectGesture(landmarks) {
    // Distance between thumb tip (4) and index tip (8)
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const distance = Math.sqrt(
        Math.pow(thumbTip.x - indexTip.x, 2) +
        Math.pow(thumbTip.y - indexTip.y, 2)
    );

    const pinchThreshold = 0.05;

    if (distance < pinchThreshold) {
        if (!isGrabbing) {
            isGrabbing = true;
            cursor.classList.add('grabbing');
            handleGrabStart();
        }
    } else {
        if (isGrabbing) {
            isGrabbing = false;
            cursor.classList.add('grabbing'); // actually remove it
            cursor.classList.remove('grabbing');
            handleGrabEnd();
        }
    }
}

function handleGrabStart() {
    const rect = cursor.getBoundingClientRect();
    const element = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    const square = element?.closest('.square');

    if (square && square.dataset.pos) {
        startSquare = square.dataset.pos;
        console.log("Grabbed at:", startSquare);
    }
}

function handleGrabEnd() {
    const rect = cursor.getBoundingClientRect();
    const element = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    const square = element?.closest('.square');

    if (square && square.dataset.pos && startSquare) {
        const endSquare = square.dataset.pos;
        console.log("Released at:", endSquare);
        if (startSquare !== endSquare) {
            gameInstance.makeMove(startSquare, endSquare);
        }
    }
    startSquare = null;
}

initMediaPipe();
