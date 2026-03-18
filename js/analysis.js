/**
 * Analysis Controller for Professional Chess AI
 * Integrates Stockfish.js and provides 3-layer explanations.
 */

let stockfish = null;
let currentDepth = 0;
let analysisActive = false;

export function initAnalysis() {
    if (!stockfish) {
        stockfish = new Worker('https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js');
        setupStockfish();
    }
    
    // Setup Analysis Board (reusing game logic)
    renderAnalysisBoard();
}

function setupStockfish() {
    stockfish.postMessage('uci');
    stockfish.postMessage('isready');

    stockfish.onmessage = (event) => {
        const msg = event.data;
        if (msg.startsWith('info depth')) {
            parseStockfishInfo(msg);
        } else if (msg.startsWith('bestmove')) {
            const move = msg.split(' ')[1];
            displayBestMove(move);
        }
    };
}

export function analyzePosition(fen) {
    if (!stockfish) return;
    stockfish.postMessage(`position fen ${fen}`);
    stockfish.postMessage('go depth 15');
}

function parseStockfishInfo(msg) {
    // Extract evaluation and depth
    const scoreMatch = msg.match(/score cp (-?\d+)/);
    const depthMatch = msg.match(/depth (\d+)/);
    
    if (scoreMatch && depthMatch) {
        const score = parseInt(scoreMatch[1]) / 100;
        const depth = depthMatch[1];
        updateEngineLayer(score, depth);
        generateHumanExplanations(score, msg);
    }
}

function updateEngineLayer(score, depth) {
    const el = document.getElementById('layer-engine');
    const content = el.querySelector('.content');
    content.textContent = `Depth: ${depth} | Eval: ${score > 0 ? '+' : ''}${score}`;
}

function generateHumanExplanations(score, info) {
    const simple = document.getElementById('layer-simple').querySelector('.content');
    const strategic = document.getElementById('layer-strategic').querySelector('.content');

    // Rule-based explanations based on score and piece activity (simplified)
    if (Math.abs(score) < 0.5) {
        simple.textContent = "The position is roughly equal. Both sides have solid control.";
        strategic.textContent = "Focus on improving piece coordination and preparing a central break.";
    } else if (score > 1.5) {
        simple.textContent = "White has a significant advantage.";
        strategic.textContent = "Look for attacking opportunities against the Black king. Your pieces are very active.";
    } else if (score < -1.5) {
        simple.textContent = "Black is winning. The position is critical.";
        strategic.textContent = "Try to simplify and trade down to consolidate the advantage.";
    }
}

function renderAnalysisBoard() {
    const container = document.getElementById('analysis-board-container');
    if (!container) return;
    
    // In a full implementation, we would create a separate Chess instance here
    // For this prototype, we'll show a message or a static board
    container.innerHTML = '<div class="placeholder-msg">Analysis Board Active</div>';
}

function displayBestMove(move) {
    console.log("Best move found:", move);
}

// Listen for tab switch
window.addEventListener('init-analysis', () => {
    initAnalysis();
});
