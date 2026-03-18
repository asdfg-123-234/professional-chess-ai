/**
 * Adaptive Learning System for Professional Chess AI
 * Detects weaknesses and manages training recommendations.
 */

const BLUNDER_KEY = 'mcu_blunder_data';

export function recordMoveResult(square, isBlunder) {
    if (!isBlunder) return;
    
    const data = JSON.parse(localStorage.getItem(BLUNDER_KEY) || '{}');
    data[square] = (data[square] || 0) + 1;
    localStorage.setItem(BLUNDER_KEY, JSON.stringify(data));
    
    detectWeaknesses(data);
}

function detectWeaknesses(blunderData) {
    // Basic pattern recognition: if a specific corner has many blunders, suggest endgame lab
    // This is a placeholder for a more complex analysis of move sequences
    const totalBlunders = Object.values(blunderData).reduce((a, b) => a + b, 0);
    
    if (totalBlunders > 10) {
        console.log("System detected weakness: Tactical Blunders. Recommending Puzzle Arena.");
        // We could update the UI to highlight "Recommended" training cards
        highlightRecommendedTraining('puzzle');
    }
}

function highlightRecommendedTraining(type) {
    const cards = document.querySelectorAll('.training-card');
    cards.forEach(card => {
        if (card.dataset.lab === type) {
            card.style.border = '2px solid var(--primary-avengers)';
            card.style.boxShadow = '0 0 20px rgba(0, 210, 255, 0.4)';
            const tag = document.createElement('div');
            tag.className = 'recommend-tag';
            tag.textContent = 'RECOMMENDED';
            tag.style.cssText = 'position:absolute; top:10px; right:10px; font-size:10px; background:var(--primary-avengers); padding:2px 5px; border-radius:4px;';
            card.appendChild(tag);
        }
    });
}

export function getRecommendedPuzzles() {
    // Return mock puzzles based on weakness
    return [
        { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', solution: 'Nxe5' }
    ];
}
