import { saveGameResult } from './dashboard.js';
import { analyzePosition } from './analysis.js';
import { recordMoveResult } from './learning.js';

export const PIECE_MAP = {
    'wk': 'https://upload.wikimedia.org/wikipedia/commons/4/42/Chess_klt45.svg',
    'wq': 'https://upload.wikimedia.org/wikipedia/commons/1/15/Chess_qlt45.svg',
    'wb': 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Chess_blt45.svg',
    'wn': 'https://upload.wikimedia.org/wikipedia/commons/7/70/Chess_nlt45.svg',
    'wr': 'https://upload.wikimedia.org/wikipedia/commons/7/72/Chess_rlt45.svg',
    'wp': 'https://upload.wikimedia.org/wikipedia/commons/4/45/Chess_plt45.svg',
    
    'bk': 'https://upload.wikimedia.org/wikipedia/commons/f/f0/Chess_kdt45.svg',
    'bq': 'https://upload.wikimedia.org/wikipedia/commons/4/47/Chess_qdt45.svg',
    'bb': 'https://upload.wikimedia.org/wikipedia/commons/9/98/Chess_bdt45.svg',
    'bn': 'https://upload.wikimedia.org/wikipedia/commons/e/ef/Chess_ndt45.svg',
    'br': 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Chess_rdt45.svg',
    'bp': 'https://upload.wikimedia.org/wikipedia/commons/c/c7/Chess_pdt45.svg'
};

class ChessIO {
    constructor() {
        this.game = new Chess();
        this.boardElement = document.getElementById('chess-board');
        this.statusElement = document.getElementById('current-turn');
        this.aiLevel = 5;
        this.init();
    }

    init() {
        this.renderBoard();
        this.updateStatus();
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.game.reset();
            this.renderBoard();
            this.updateStatus();
        });

        // Setup AI controls if present
        const levelSelect = document.getElementById('ai-level');
        if (levelSelect) {
            levelSelect.addEventListener('change', (e) => {
                this.aiLevel = parseInt(e.target.value);
            });
        }
    }

    renderBoard() {
        this.boardElement.innerHTML = '';
        const board = this.game.board();

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const square = document.createElement('div');
                square.className = `square ${(r + c) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.pos = `${String.fromCharCode(97 + c)}${8 - r}`;
                
                const piece = board[r][c];
                if (piece) {
                    const pieceElement = document.createElement('div');
                    pieceElement.className = 'piece';
                    const pieceKey = `${piece.color}${piece.type}`;
                    pieceElement.style.backgroundImage = `url(${PIECE_MAP[pieceKey] || ''})`;
                    pieceElement.dataset.piece = pieceKey;
                    square.appendChild(pieceElement);
                }
                
                this.boardElement.appendChild(square);
            }
        }
    }

    updateStatus() {
        const turn = this.game.turn() === 'w' ? 'White' : 'Black';
        this.statusElement.textContent = turn;
        this.statusElement.style.color = this.game.turn() === 'w' ? 'var(--primary-white)' : 'var(--primary-black)';
        
        if (this.game.in_checkmate()) {
            const winner = turn === 'White' ? 'Black' : 'White';
            this.showModal(`Checkmate! ${winner} Wins!`);
            saveGameResult(winner === 'White');
        } else if (this.game.in_draw()) {
            this.showModal('Draw Game!');
            saveGameResult(false);
        }
    }

    makeMove(from, to) {
        const move = this.game.move({ from, to, promotion: 'q' });
        if (move) {
            this.renderBoard();
            this.updateStatus();
            
            // Trigger analysis and tracking
            analyzePosition(this.game.fen());
            
            // AI Turn if it's black's turn
            if (this.game.turn() === 'b' && !this.game.game_over()) {
                setTimeout(() => this.makeAIMove(), 500);
            }
            return true;
        }
        return false;
    }

    makeAIMove() {
        if (this.game.game_over()) return;
        
        // Use Stockfish for AI move
        const fen = this.game.fen();
        const aiWorker = new Worker('https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js');
        
        aiWorker.postMessage('uci');
        aiWorker.postMessage(`position fen ${fen}`);
        aiWorker.postMessage(`go depth ${this.aiLevel}`);
        
        aiWorker.onmessage = (event) => {
            if (event.data.startsWith('bestmove')) {
                const moveStr = event.data.split(' ')[1];
                const from = moveStr.substring(0, 2);
                const to = moveStr.substring(2, 4);
                
                this.game.move({ from, to, promotion: 'q' });
                this.renderBoard();
                this.updateStatus();
                analyzePosition(this.game.fen());
                aiWorker.terminate();
            }
        };
    }

    getLegalMoves(square) {
        return this.game.moves({ square, verbose: true });
    }

    showModal(message) {
        document.getElementById('modal-message').textContent = message;
        document.getElementById('modal-overlay').classList.remove('hidden');
    }
}

export const gameInstance = new ChessIO();
