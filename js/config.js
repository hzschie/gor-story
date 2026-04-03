/**
 * Story Configuration
 * 
 * Define the anchor positions (X coordinates) and metadata for each story.
 * Adjust the anchorX values to position story anchors along the horizontal scroll.
 */

const STORY_CONFIG = [
    {
        id: 'story1',
        title: 'Story 1',
        anchorX: 800,        // Position in pixels from the left edge
        description: 'The Beginning',
        color: '#cf2c29'     // Accent color for this story
    },
    {
        id: 'story2',
        title: 'Story 2',
        anchorX: 2000,       // Position in pixels from the left edge
        description: 'The Middle',
        color: '#cf2c29'     // Accent color for this story
    },
    {
        id: 'story3',
        title: 'Story 3',
        anchorX: 3200,       // Position in pixels from the left edge
        description: 'The End',
        color: '#cf2c29'     // Accent color for this story
    }
];

/**
 * App Configuration
 */
const APP_CONFIG = {
    // Scroll behavior
    snapThreshold: 100,          // Pixels from anchor to trigger snap
    scrollLockDelay: 300,        // Delay before locking horizontal scroll (ms)
    blurTransitionDuration: 400, // Background blur transition duration (ms)
    
    // Animation settings
    headerAnimationDelay: 200,   // Delay before showing story header (ms)
    headerAnimationDuration: 600,// Story header animation duration (ms)
    
    // Scrollytelling settings
    scrollTriggerStart: 'top center',
    scrollTriggerEnd: 'bottom center',
    scrub: true,                 // Smooth scrubbing for GSAP ScrollTrigger
    
    // Touch/interaction
    swipeThreshold: 50,          // Minimum swipe distance (pixels)
    
    // Performance
    debounceDelay: 100,          // Debounce delay for scroll events (ms)
    
    // Accessibility
    enableKeyboardNav: true,     // Enable arrow keys for horizontal navigation
    enableEscKey: true          // Enable ESC key to exit stories
};

/**
 * Get story configuration by ID
 * @param {string} storyId - The story ID to retrieve
 * @returns {object|null} Story configuration object or null if not found
 */
function getStoryConfig(storyId) {
    return STORY_CONFIG.find(story => story.id === storyId) || null;
}

/**
 * Get all story IDs
 * @returns {array} Array of story IDs
 */
function getAllStoryIds() {
    return STORY_CONFIG.map(story => story.id);
}

/**
 * Get story configuration by anchor X position
 * @param {number} x - The X position to search near
 * @param {number} threshold - Maximum distance to consider (default: snapThreshold)
 * @returns {object|null} Story configuration object or null if not found
 */
function getStoryByPosition(x, threshold = APP_CONFIG.snapThreshold) {
    return STORY_CONFIG.find(story => {
        return Math.abs(story.anchorX - x) <= threshold;
    }) || null;
}

/**
 * Get the next story after the given story ID
 * @param {string} currentStoryId - Current story ID
 * @returns {object|null} Next story configuration or null if at the end
 */
function getNextStory(currentStoryId) {
    const currentIndex = STORY_CONFIG.findIndex(story => story.id === currentStoryId);
    if (currentIndex === -1 || currentIndex === STORY_CONFIG.length - 1) {
        return null;
    }
    return STORY_CONFIG[currentIndex + 1];
}

/**
 * Get the previous story before the given story ID
 * @param {string} currentStoryId - Current story ID
 * @returns {object|null} Previous story configuration or null if at the beginning
 */
function getPreviousStory(currentStoryId) {
    const currentIndex = STORY_CONFIG.findIndex(story => story.id === currentStoryId);
    if (currentIndex <= 0) {
        return null;
    }
    return STORY_CONFIG[currentIndex - 1];
}

/**
 * Calculate total width needed for horizontal scroll
 * @returns {number} Total width in pixels
 */
function calculateTotalWidth() {
    const maxAnchorX = Math.max(...STORY_CONFIG.map(story => story.anchorX));
    // Add extra space after the last anchor (viewport width + 500px buffer)
    return maxAnchorX + window.innerWidth + 500;
}
