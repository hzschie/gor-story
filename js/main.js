/**
 * Main Application Initialization
 * 
 * Initialize all managers and start the application.
 */

// Global application state
const App = {
    scrollManager: null,
    storyManager: null,
    navigationManager: null,
    initialized: false
};

/**
 * Initialize the application
 */
function initializeApp() {
    console.log('🚀 Initializing Horizontal Scrollytelling App...');
    
    // Check if DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
}

/**
 * Main initialization function
 */
function init() {
    try {
        // Initialize managers in order
        console.log('📊 Initializing Scroll Manager...');
        App.scrollManager = new ScrollManager();
        
        console.log('📖 Initializing Story Manager...');
        App.storyManager = new StoryManager(App.scrollManager);
        
        console.log('🧭 Initializing Navigation Manager...');
        App.navigationManager = new NavigationManager(App.scrollManager, App.storyManager);
        
        // Start scroll monitoring for navigation updates
        App.navigationManager.startScrollMonitoring();
        
        // Setup global event listeners
        setupGlobalEventListeners();
        
        // Check for URL hash and navigate to story if present
        checkURLHash();
        
        // Mark as initialized
        App.initialized = true;
        
        console.log('✅ Application initialized successfully!');
        
        // Show welcome hint after a short delay
        setTimeout(showWelcomeHint, 1000);
        
    } catch (error) {
        console.error('❌ Error initializing application:', error);
        showErrorMessage('Failed to initialize application. Please refresh the page.');
    }
}

/**
 * Setup global event listeners
 */
function setupGlobalEventListeners() {
    // Handle window resize
    window.addEventListener('resize', handleResize);
    
    // Handle visibility change (pause animations when tab is hidden)
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Prevent vertical scroll on horizontal container
    const container = document.getElementById('horizontalContainer');
    container.addEventListener('wheel', handleWheelEvent, { passive: false });
    
    // Handle browser back/forward buttons
    window.addEventListener('popstate', handlePopState);
}

/**
 * Handle window resize
 */
function handleResize() {
    if (App.scrollManager) {
        App.scrollManager.updateScrollWidth();
        App.scrollManager.positionAnchors();
    }
    
    // Refresh GSAP ScrollTrigger on resize
    if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.refresh();
    }
}

/**
 * Handle visibility change (tab switching)
 */
function handleVisibilityChange() {
    if (document.hidden) {
        // Pause animations when tab is hidden
        if (typeof gsap !== 'undefined') {
            gsap.globalTimeline.pause();
        }
    } else {
        // Resume animations when tab is visible
        if (typeof gsap !== 'undefined') {
            gsap.globalTimeline.resume();
        }
    }
}

/**
 * Handle wheel event to prevent vertical scroll on horizontal container
 */
function handleWheelEvent(e) {
    // If horizontal scroll is locked (story is active), allow normal vertical scroll
    if (App.scrollManager && App.scrollManager.isScrollLocked()) {
        return;
    }
    
    // Convert vertical scroll to horizontal scroll
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        const container = document.getElementById('horizontalContainer');
        container.scrollLeft += e.deltaY;
    }
}

/**
 * Handle browser back/forward buttons
 */
function handlePopState(e) {
    if (e.state && e.state.storyId) {
        // Navigate to story from history
        App.scrollManager.scrollToStory(e.state.storyId, true);
    } else if (App.storyManager.isStoryActive()) {
        // Exit story if going back
        App.storyManager.deactivateStory();
    }
}

/**
 * Check URL hash and navigate to story if present
 */
function checkURLHash() {
    const hash = window.location.hash.slice(1); // Remove #
    
    if (hash) {
        const story = getStoryConfig(hash);
        if (story) {
            // Navigate to story after a short delay
            setTimeout(() => {
                App.scrollManager.scrollToStory(hash, true);
            }, 500);
        }
    }
}

/**
 * Show welcome hint to guide users
 */
function showWelcomeHint() {
    // Pulse the first pagination dot as a hint
    if (App.navigationManager) {
        App.navigationManager.showNavigationHint(STORY_CONFIG[0].id);
    }
    
    console.log('💡 Tip: Scroll horizontally or use the navigation menu to explore stories!');
}

/**
 * Show error message to user
 */
function showErrorMessage(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #e74c3c;
        color: white;
        padding: 20px 40px;
        border-radius: 8px;
        font-size: 1.125rem;
        z-index: 10000;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    `;
    
    document.body.appendChild(errorDiv);
    
    // Remove after 5 seconds
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

/**
 * Public API for external access
 */
window.ScrollytellingApp = {
    /**
     * Navigate to a specific story
     * @param {string} storyId - The story ID to navigate to
     */
    goToStory(storyId) {
        if (!App.initialized) {
            console.warn('App not initialized yet');
            return;
        }
        
        if (App.storyManager.isStoryActive()) {
            App.storyManager.deactivateStory();
            setTimeout(() => {
                App.scrollManager.scrollToStory(storyId, true);
            }, 500);
        } else {
            App.scrollManager.scrollToStory(storyId, true);
        }
    },
    
    /**
     * Activate a story (show story overlay)
     * @param {string} storyId - The story ID to activate
     */
    activateStory(storyId) {
        if (!App.initialized) {
            console.warn('App not initialized yet');
            return;
        }
        
        App.storyManager.activateStory(storyId);
    },
    
    /**
     * Deactivate current story
     */
    exitStory() {
        if (!App.initialized) {
            console.warn('App not initialized yet');
            return;
        }
        
        App.storyManager.deactivateStory();
    },
    
    /**
     * Get current story ID
     * @returns {string|null}
     */
    getCurrentStory() {
        if (!App.initialized) return null;
        return App.scrollManager.currentStoryId;
    },
    
    /**
     * Get active story ID
     * @returns {string|null}
     */
    getActiveStory() {
        if (!App.initialized) return null;
        return App.storyManager.getActiveStoryId();
    },
    
    /**
     * Get all story configurations
     * @returns {array}
     */
    getAllStories() {
        return STORY_CONFIG;
    },
    
    /**
     * Check if app is initialized
     * @returns {boolean}
     */
    isInitialized() {
        return App.initialized;
    }
};

// Start the application
initializeApp();

// Log helpful debug info in development
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.log('%c📱 Scrollytelling App Debug Info', 'font-size: 16px; font-weight: bold; color: #3498db;');
    console.log('Available stories:', STORY_CONFIG);
    console.log('App configuration:', APP_CONFIG);
    console.log('Public API: window.ScrollytellingApp');
    console.log('Example: ScrollytellingApp.goToStory("story2")');
}
