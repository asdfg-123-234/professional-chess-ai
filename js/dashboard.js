/**
 * Dashboard Controller for Professional Chess AI
 * Handles ELO tracking, Chart.js, and Heatmap rendering.
 */

const ELO_STORAGE_KEY = 'mcu_chess_elo_history';
const DEFAULT_ELO = 1200;

export function initDashboard() {
    renderImprovementChart();
    updateDashboardStats();
    renderBlunderHeatmap();
}

function getEloHistory() {
    const data = localStorage.getItem(ELO_STORAGE_KEY);
    return data ? JSON.parse(data) : [{ date: new Date().toLocaleDateString(), elo: DEFAULT_ELO }];
}

export function saveGameResult(won) {
    const history = getEloHistory();
    const currentElo = history[history.length - 1].elo;
    const change = won ? 25 : -15;
    const newElo = Math.max(100, currentElo + change);

    history.push({
        date: new Date().toLocaleDateString(),
        elo: newElo
    });

    localStorage.setItem(ELO_STORAGE_KEY, JSON.stringify(history));
    updateDashboardStats();
}

function updateDashboardStats() {
    const history = getEloHistory();
    const currentElo = history[history.length - 1].elo;
    const deviceName = localStorage.getItem('mcu_device_name') || 'This Device';
    
    const sidebarRating = document.getElementById('sidebar-rating');
    const puzzleRating = document.getElementById('puzzle-rating');
    const sidebarRatingLabel = document.querySelector('.brief-rating');

    if (sidebarRating) sidebarRating.textContent = currentElo;
    if (sidebarRatingLabel) sidebarRatingLabel.innerHTML = `${deviceName}: <span id="sidebar-rating">${currentElo}</span>`;
    if (puzzleRating) puzzleRating.textContent = currentElo - 50; 
}

function renderImprovementChart() {
    const ctx = document.getElementById('improvement-chart');
    if (!ctx) return;

    const history = getEloHistory();
    const labels = history.map(h => h.date);
    const data = history.map(h => h.elo);

    // Destroy existing chart if any
    const existingChart = Chart.getChart(ctx);
    if (existingChart) existingChart.destroy();

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Rating Over Time',
                data: data,
                borderColor: '#00d2ff',
                backgroundColor: 'rgba(0, 210, 255, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                    ticks: { color: '#fff' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#fff' }
                }
            }
        }
    });
}

function renderBlunderHeatmap() {
    const heatmapContainer = document.getElementById('heatmap-board');
    if (!heatmapContainer) return;

    heatmapContainer.innerHTML = '';
    heatmapContainer.style.display = 'grid';
    heatmapContainer.style.gridTemplateColumns = 'repeat(8, 1fr)';
    heatmapContainer.style.gridTemplateRows = 'repeat(8, 1fr)';
    heatmapContainer.style.border = '2px solid rgba(255, 255, 255, 0.2)';

    // Get mock heatmap data (square: intensity)
    const blunderData = JSON.parse(localStorage.getItem('mcu_blunder_data') || '{}');

    for (let i = 0; i < 64; i++) {
        const square = document.createElement('div');
        const r = Math.floor(i / 8);
        const c = i % 8;
        const squareName = `${String.fromCharCode(97 + c)}${8 - r}`;
        const intensity = blunderData[squareName] || 0;

        square.className = 'heatmap-square';
        square.style.width = '100%';
        square.style.height = '100%';
        square.style.background = `rgba(233, 69, 96, ${Math.min(intensity / 5, 0.8)})`;
        square.style.border = '0.1px solid rgba(255, 255, 255, 0.05)';
        heatmapContainer.appendChild(square);
    }
}

// Listen for tab switch
window.addEventListener('init-dashboard', () => {
    initDashboard();
});
