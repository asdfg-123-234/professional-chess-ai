/**
 * Settings Controller for Professional Chess AI
 * Handles device identity and offline data management.
 */

const DEVICE_NAME_KEY = 'mcu_device_name';
const DEVICE_TYPE_KEY = 'mcu_device_type';
const GESTURE_ENABLED_KEY = 'mcu_gesture_enabled';
const DATA_KEYS = ['mcu_chess_elo_history', 'mcu_blunder_data', DEVICE_NAME_KEY, DEVICE_TYPE_KEY, GESTURE_ENABLED_KEY];

export function initSettings() {
    const deviceInput = document.getElementById('device-name');
    const typeSelect = document.getElementById('device-type');
    const gestureToggle = document.getElementById('gesture-toggle');
    const saveBtn = document.getElementById('save-device-btn');
    const exportBtn = document.getElementById('export-data');
    const importInput = document.getElementById('import-data-file');

    // Load existing settings
    deviceInput.value = localStorage.getItem(DEVICE_NAME_KEY) || '';
    typeSelect.value = localStorage.getItem(DEVICE_TYPE_KEY) || 'pc';
    gestureToggle.checked = localStorage.getItem(GESTURE_ENABLED_KEY) !== 'false';
    applyDeviceStyles(typeSelect.value);

    saveBtn.addEventListener('click', () => {
        const newName = deviceInput.value.trim();
        const newType = typeSelect.value;
        const gestureEnabled = gestureToggle.checked;
        
        if (newName) {
            localStorage.setItem(DEVICE_NAME_KEY, newName);
            localStorage.setItem(DEVICE_TYPE_KEY, newType);
            localStorage.setItem(GESTURE_ENABLED_KEY, gestureEnabled);
            applyDeviceStyles(newType);
            alert(`Settings saved for ${newName}!`);
        }
    });

    exportBtn.addEventListener('click', exportData);
    importInput.addEventListener('change', importData);
}

function exportData() {
    const data = {};
    DATA_KEYS.forEach(key => {
        data[key] = localStorage.getItem(key);
    });

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mcu_chess_data_${localStorage.getItem(DEVICE_NAME_KEY) || 'device'}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            Object.keys(data).forEach(key => {
                if (DATA_KEYS.includes(key) && data[key] !== null) {
                    localStorage.setItem(key, data[key]);
                }
            });
            alert('Data imported successfully! Reloading to apply changes.');
            location.reload();
        } catch (err) {
            alert('Error importing data. Please ensure the file is a valid JSON export.');
            console.error(err);
        }
    };
    reader.readAsText(file);
}

function applyDeviceStyles(type) {
    const app = document.getElementById('app');
    // Remove old device classes
    app.classList.remove('device-pc', 'device-laptop', 'device-android', 'device-ios');
    // Add new one
    app.classList.add(`device-${type}`);
    
    // Proactive UX choices
    if (type === 'android' || type === 'ios') {
        console.log("Touch optimization active.");
    }
}

// Initial call
initSettings();
