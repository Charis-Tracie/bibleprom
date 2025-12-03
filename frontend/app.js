// Mood data with dark theme colors
const moods = [
    { name: 'Sad', emoji: '😢', color: 'bg-blue-900 hover:bg-blue-800 border-blue-700 text-white' },
    { name: 'Happy', emoji: '😊', color: 'bg-yellow-900 hover:bg-yellow-800 border-yellow-700 text-white' },
    { name: 'Anxious', emoji: '😰', color: 'bg-purple-900 hover:bg-purple-800 border-purple-700 text-white' },
    { name: 'Grateful', emoji: '🙏', color: 'bg-green-900 hover:bg-green-800 border-green-700 text-white' },
    { name: 'Lonely', emoji: '😔', color: 'bg-indigo-900 hover:bg-indigo-800 border-indigo-700 text-white' },
    { name: 'Stressed', emoji: '😫', color: 'bg-red-900 hover:bg-red-800 border-red-700 text-white' },
    { name: 'Hopeful', emoji: '🌟', color: 'bg-pink-900 hover:bg-pink-800 border-pink-700 text-white' },
    { name: 'Tired', emoji: '😴', color: 'bg-gray-700 hover:bg-gray-600 border-gray-600 text-white' },
];

// API Configuration
const API_URL = 'http://localhost:3000/api/verse'; // Change this to your backend URL

let currentMood = '';
let userName = '';

// Welcome Screen Logic
document.getElementById('userName').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        enterApp();
    }
});

document.getElementById('enterApp').addEventListener('click', enterApp);

function enterApp() {
    const nameInput = document.getElementById('userName').value.trim();
    
    if (nameInput) {
        userName = nameInput;
        
        // Store name in localStorage for future visits
        localStorage.setItem('userName', userName);
        
        // Update display name
        document.getElementById('displayName').textContent = userName;
        
        // Fade out welcome screen
        const welcomeScreen = document.getElementById('welcomeScreen');
        welcomeScreen.classList.add('fade-out');
        
        // Show main app after animation
        setTimeout(() => {
            welcomeScreen.classList.add('hidden');
            document.getElementById('mainApp').classList.remove('hidden');
            document.getElementById('mainApp').classList.add('fade-in');
        }, 500);
    } else {
        // Shake the input if empty
        const input = document.getElementById('userName');
        input.classList.add('border-red-500');
        input.placeholder = 'Please enter your name';
        setTimeout(() => {
            input.classList.remove('border-red-500');
        }, 1000);
    }
}

// Check if user has visited before
window.addEventListener('load', () => {
    const savedName = localStorage.getItem('userName');
    if (savedName) {
        userName = savedName;
        document.getElementById('displayName').textContent = userName;
        document.getElementById('welcomeScreen').classList.add('hidden');
        document.getElementById('mainApp').classList.remove('hidden');
    }
});

// Initialize mood buttons
function initMoodButtons() {
    const container = document.getElementById('moodButtons');
    moods.forEach(mood => {
        const button = document.createElement('button');
        button.className = `${mood.color} border-2 rounded-xl p-3 sm:p-4 transition-all duration-200 transform hover:scale-105 active:scale-95`;
        button.innerHTML = `
            <div class="text-2xl sm:text-3xl mb-1">${mood.emoji}</div>
            <div class="font-medium text-xs sm:text-base">${mood.name}</div>
        `;
        button.addEventListener('click', () => handleMoodSelect(mood.name, button));
        container.appendChild(button);
    });
}

// Handle mood selection
function handleMoodSelect(mood, button) {
    currentMood = mood;
    
    // Update active state
    document.querySelectorAll('#moodButtons button').forEach(btn => {
        btn.classList.remove('ring-4', 'ring-purple-400');
    });
    button.classList.add('ring-4', 'ring-purple-400');
    
    // Get verse
    getVerse(mood);
}

// Get verse from API
async function getVerse(mood) {
    // Show loading state
    document.getElementById('emptyState').classList.add('hidden');
    document.getElementById('verseDisplay').classList.add('hidden');
    document.getElementById('loadingState').classList.remove('hidden');

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ mood: mood })
        });

        const data = await response.json();
        
        if (data.success) {
            displayVerse(data.verse);
        } else {
            throw new Error('Failed to get verse');
        }
    } catch (error) {
        console.error('Error:', error);
        // Display fallback verse with user's name
        displayVerse({
            verse: "The Lord is close to the brokenhearted and saves those who are crushed in spirit.",
            reference: "Psalm 34:18",
            message: `Remember ${userName}, you are deeply loved and never alone. God is with you in every moment.`
        });
    }
}

// Display verse
function displayVerse(verseData) {
    document.getElementById('loadingState').classList.add('hidden');
    document.getElementById('emptyState').classList.add('hidden');
    
    const verseDisplay = document.getElementById('verseDisplay');
    document.getElementById('verseReference').textContent = verseData.reference;
    document.getElementById('verseText').textContent = `"${verseData.verse}"`;
    
    // Personalize message with user's name if not already included
    let message = verseData.message;
    if (userName && !message.includes(userName)) {
        message = `${userName}, ${message}`;
    }
    document.getElementById('verseMessage').textContent = message;
    
    verseDisplay.classList.remove('hidden');
    verseDisplay.classList.add('fade-in');
    
    // Smooth scroll to verse on mobile
    if (window.innerWidth < 640) {
        setTimeout(() => {
            verseDisplay.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    }
}

// Handle custom mood submission
function handleCustomMood() {
    const input = document.getElementById('customMood');
    const mood = input.value.trim();
    
    if (mood) {
        currentMood = mood;
        getVerse(mood);
        input.value = '';
        
        // Remove active state from mood buttons
        document.querySelectorAll('#moodButtons button').forEach(btn => {
            btn.classList.remove('ring-4', 'ring-purple-400');
        });
    }
}

// Event listeners
document.getElementById('submitCustom').addEventListener('click', handleCustomMood);
document.getElementById('customMood').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleCustomMood();
    }
});

// Prevent zoom on double tap for iOS (optional, improves mobile UX)
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, { passive: false });

// Initialize
initMoodButtons();