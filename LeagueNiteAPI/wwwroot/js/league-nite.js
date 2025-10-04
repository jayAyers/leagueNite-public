/**
 * League Nite - Main JavaScript functionality
 * Handles theme toggling, panel management, and UI interactions
 */

// Theme Management
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Update theme toggle icon if needed
    console.log(`Theme switched to: ${newTheme}`);
}

// Initialize theme from localStorage
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

// Panel Management
function toggleLeftPanel() {
    console.log('Left panel toggle clicked');
    // TODO: Implement left panel functionality
    // This would show quick actions, shortcuts, etc.
}

function toggleRightPanel() {
    console.log('Right panel toggle clicked');
    // TODO: Implement right panel functionality  
    // This would show notifications, user profile, etc.
}

// Login Modal Management
function openLoginModal() {
    console.log('Login modal opened');
    // TODO: Implement login modal
    // For now, redirect to a login page or show a placeholder
    alert('Login functionality coming soon!');
}

function closeLoginModal() {
    console.log('Login modal closed');
    // TODO: Implement modal close
}

// Mobile Menu
function toggleMobileMenu() {
    console.log('Mobile menu toggled');
    // TODO: Implement mobile menu
}

// Notification Management
function toggleNotifications() {
    if ('Notification' in window) {
        if (Notification.permission === 'granted') {
            new Notification('League Nite', {
                body: 'Notifications are enabled!',
                icon: '/images/logo.png'
            });
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    new Notification('League Nite', {
                        body: 'Notifications enabled successfully!',
                        icon: '/images/logo.png'
                    });
                }
            });
        }
    }
}

// PWA Installation
let deferredPrompt;

function installPWA() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted the install prompt');
            }
            deferredPrompt = null;
        });
    }
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', function() {
    initializeTheme();
    
    // PWA install prompt handling
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        const installBtn = document.getElementById('installBtn');
        if (installBtn) {
            installBtn.style.display = 'block';
        }
    });
    
    // Service Worker registration for PWA
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    }
});

// Form handling utilities
function showRegisterForm() {
    console.log('Switching to register form');
    // TODO: Implement form switching
}

function showLoginForm() {
    console.log('Switching to login form');
    // TODO: Implement form switching
}

function showForgotForm() {
    console.log('Switching to forgot password form');
    // TODO: Implement form switching
}

// Table and search functionality
function handleTableSearch(searchTerm) {
    console.log('Searching for:', searchTerm);
    // TODO: Implement table search
}

function handleTableFilter(filter) {
    console.log('Applying filter:', filter);
    // TODO: Implement table filtering
}

// SignalR connection setup
let scoringConnection = null;
let sessionConnection = null;

function initializeSignalR() {
    if (typeof signalR !== 'undefined') {
        initializeScoringHub();
        initializeSessionHub();
    } else {
        console.warn('SignalR library not loaded');
    }
}

function initializeScoringHub() {
    scoringConnection = new signalR.HubConnectionBuilder()
        .withUrl("/hubs/scoring")
        .withAutomaticReconnect()
        .build();

    // Start scoring connection
    scoringConnection.start()
        .then(function () {
            console.log('SignalR Scoring Hub Connected');
        })
        .catch(function (err) {
            console.error('SignalR Scoring Connection Error: ', err.toString());
        });

    // Listen for scoring updates
    scoringConnection.on("ScoreUpdate", function (data) {
        console.log('Score update received:', data);
        updateScoreDisplay(data);
    });

    scoringConnection.on("GameCompleted", function (data) {
        console.log('Game completed:', data);
        handleGameCompletion(data);
    });

    scoringConnection.on("FrameUpdate", function (data) {
        console.log('Frame update:', data);
        updateFrameDisplay(data);
    });
}

function initializeSessionHub() {
    sessionConnection = new signalR.HubConnectionBuilder()
        .withUrl("/hubs/session")
        .withAutomaticReconnect()
        .build();

    // Start session connection
    sessionConnection.start()
        .then(function () {
            console.log('SignalR Session Hub Connected');
        })
        .catch(function (err) {
            console.error('SignalR Session Connection Error: ', err.toString());
        });

    // Listen for session updates
    sessionConnection.on("SessionStatusUpdated", function (data) {
        console.log('Session status updated:', data);
        updateSessionStatus(data);
    });

    sessionConnection.on("UserJoinedSession", function (data) {
        console.log('User joined session:', data);
        handleUserJoinedSession(data);
    });

    sessionConnection.on("UserLeftSession", function (data) {
        console.log('User left session:', data);
        handleUserLeftSession(data);
    });

    sessionConnection.on("MessageReceived", function (data) {
        console.log('Message received:', data);
        displayChatMessage(data);
    });

    sessionConnection.on("UserTypingScore", function (data) {
        console.log('User typing score:', data);
        showTypingIndicator(data);
    });

    sessionConnection.on("GameScoreUpdated", function (data) {
        console.log('Game score updated in session:', data);
        updateSessionGameScore(data);
    });
}

// SignalR helper functions
function updateScoreDisplay(data) {
    // Update score displays in the UI
    const scoreElement = document.querySelector(`[data-game-id="${data.gameId}"] .score`);
    if (scoreElement) {
        scoreElement.textContent = data.currentScore || data.totalScore;
    }
}

function handleGameCompletion(data) {
    // Handle game completion UI updates
    const gameElement = document.querySelector(`[data-game-id="${data.gameId}"]`);
    if (gameElement) {
        gameElement.classList.add('completed');
        const finalScoreElement = gameElement.querySelector('.final-score');
        if (finalScoreElement) {
            finalScoreElement.textContent = data.finalScore;
        }
    }
}

function updateFrameDisplay(data) {
    // Update individual frame displays
    const frameElement = document.querySelector(`[data-game-id="${data.gameId}"] .frame-${data.frameNumber}`);
    if (frameElement) {
        const ball1 = frameElement.querySelector('.ball1');
        const ball2 = frameElement.querySelector('.ball2');
        const total = frameElement.querySelector('.total');
        
        if (ball1) ball1.textContent = data.ball1 === 10 ? 'X' : data.ball1 || '';
        if (ball2) ball2.textContent = data.ball1 + data.ball2 === 10 ? '/' : data.ball2 || '';
        if (total) total.textContent = data.runningTotal || '';
    }
}

function updateSessionStatus(data) {
    // Update session status display
    const statusElement = document.querySelector('.session-status');
    if (statusElement) {
        statusElement.textContent = data.status;
        statusElement.className = `session-status ${data.status.toLowerCase().replace(' ', '-')}`;
    }
}

function handleUserJoinedSession(data) {
    // Add user to participants list
    const participantsList = document.querySelector('.session-participants');
    if (participantsList) {
        const userElement = document.createElement('div');
        userElement.className = 'participant';
        userElement.setAttribute('data-user-id', data.userId);
        userElement.textContent = data.userName || `User ${data.userId}`;
        participantsList.appendChild(userElement);
    }
}

function handleUserLeftSession(data) {
    // Remove user from participants list
    const userElement = document.querySelector(`[data-user-id="${data.userId}"]`);
    if (userElement) {
        userElement.remove();
    }
}

function displayChatMessage(data) {
    // Display chat message in session
    const chatContainer = document.querySelector('.session-chat');
    if (chatContainer) {
        const messageElement = document.createElement('div');
        messageElement.className = 'chat-message';
        messageElement.innerHTML = `
            <span class="user-name">${data.userName}:</span>
            <span class="message">${data.message}</span>
            <span class="timestamp">${new Date(data.timestamp).toLocaleTimeString()}</span>
        `;
        chatContainer.appendChild(messageElement);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }
}

function showTypingIndicator(data) {
    // Show typing indicator for score entry
    const gameElement = document.querySelector(`[data-game-id="${data.gameId}"]`);
    if (gameElement) {
        const indicator = gameElement.querySelector('.typing-indicator') || document.createElement('div');
        indicator.className = 'typing-indicator';
        indicator.textContent = `${data.userId} is entering score for frame ${data.frameNumber}...`;
        
        if (!gameElement.querySelector('.typing-indicator')) {
            gameElement.appendChild(indicator);
        }
        
        // Remove indicator after 3 seconds
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.remove();
            }
        }, 3000);
    }
}

function updateSessionGameScore(data) {
    // Update game score in session view
    updateScoreDisplay(data);
}

// Session interaction functions
function joinSession(sessionId) {
    if (sessionConnection && sessionConnection.state === signalR.HubConnectionState.Connected) {
        sessionConnection.invoke("JoinSession", sessionId)
            .catch(err => console.error('Error joining session:', err));
    }
}

function leaveSession(sessionId) {
    if (sessionConnection && sessionConnection.state === signalR.HubConnectionState.Connected) {
        sessionConnection.invoke("LeaveSession", sessionId)
            .catch(err => console.error('Error leaving session:', err));
    }
}

function sendChatMessage(sessionId, message) {
    if (sessionConnection && sessionConnection.state === signalR.HubConnectionState.Connected) {
        sessionConnection.invoke("SendMessage", sessionId, message)
            .catch(err => console.error('Error sending message:', err));
    }
}

function updateSessionGameScore(sessionId, gameId, frameNumber, ball1, ball2, ball3) {
    if (sessionConnection && sessionConnection.state === signalR.HubConnectionState.Connected) {
        sessionConnection.invoke("UpdateGameScore", gameId, frameNumber, ball1, ball2, ball3)
            .catch(err => console.error('Error updating game score:', err));
    }
}

// Call SignalR initialization when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeSignalR();
});

// Utility functions
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatTime(date) {
    return new Date(date).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit'
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Export for module use if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        toggleTheme,
        toggleLeftPanel,
        toggleRightPanel,
        openLoginModal,
        closeLoginModal,
        installPWA,
        toggleNotifications
    };
}