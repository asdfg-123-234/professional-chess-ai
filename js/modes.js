/**
 * Mode Controller for Professional Chess AI
 * Handles switching between Play, Analysis, Dashboard, etc.
 */

const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.mode-content');
const appElement = document.getElementById('app');
const pageTitle = document.getElementById('page-title');

export function initModes() {
    const allNavItems = document.querySelectorAll('.nav-item');
    allNavItems.forEach(item => {
        item.addEventListener('click', () => {
            const mode = item.dataset.mode;
            switchMode(mode);
        });
    });
}

export function switchMode(mode) {
    const allNavItems = document.querySelectorAll('.nav-item');
    // Update Nav (Sidebar and Bottom)
    allNavItems.forEach(item => {
        item.classList.toggle('active', item.dataset.mode === mode);
    });

    // Update Content
    sections.forEach(section => {
        section.classList.toggle('active', section.id === `${mode}-section`);
    });

    // Update App State Class
    appElement.className = `mode-${mode}`;

    // Update Header Text
    const titles = {
        play: 'CHESS <span class="highlight">AI</span>',
        analysis: 'STRATEGIC <span class="highlight">ANALYSIS</span>',
        dashboard: 'PROGRESS <span class="highlight">DASHBOARD</span>',
        training: 'TRAINING <span class="highlight">HUB</span>',
        library: 'GAME <span class="highlight">LIBRARY</span>',
        settings: 'DEVICE <span class="highlight">SETTINGS</span>'
    };
    pageTitle.innerHTML = titles[mode] || titles.play;

    // Trigger mode-specific initializations
    if (mode === 'dashboard') {
        window.dispatchEvent(new CustomEvent('init-dashboard'));
    } else if (mode === 'analysis') {
        window.dispatchEvent(new CustomEvent('init-analysis'));
    }
}

// Initial call
initModes();
