/**
 * Navigation Manager
 * 
 * Handles header menu and pagination dot navigation.
 */

class NavigationManager {
    constructor(scrollManager, storyManager) {
        this.scrollManager = scrollManager;
        this.storyManager = storyManager;
        
        this.init();
    }
    
    init() {
        this.setupHeaderNavigation();
        this.setupPaginationDots();
        this.updateActiveStates();
    }
    
    /**
     * Setup header navigation menu
     */
    setupHeaderNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                const storyId = link.getAttribute('data-story');
                
                // If story is already active, just scroll to it
                if (this.storyManager.isStoryActive()) {
                    this.storyManager.deactivateStory();
                    
                    // Wait for deactivation, then scroll
                    setTimeout(() => {
                        this.scrollManager.scrollToStory(storyId, true);
                    }, 500);
                } else {
                    // Scroll to story
                    this.scrollManager.scrollToStory(storyId, true);
                }
                
                // Update active states
                this.updateHeaderActiveState(storyId);
            });
        });
    }
    
    /**
     * Setup pagination dots
     */
    setupPaginationDots() {
        const dots = document.querySelectorAll('.pagination-dots .dot');
        
        dots.forEach(dot => {
            dot.addEventListener('click', (e) => {
                e.preventDefault();
                
                const storyId = dot.getAttribute('data-story');
                
                // If story is active, deactivate first
                if (this.storyManager.isStoryActive()) {
                    this.storyManager.deactivateStory();
                    
                    // Wait for deactivation, then scroll
                    setTimeout(() => {
                        this.scrollManager.scrollToStory(storyId, true);
                    }, 500);
                } else {
                    // Scroll to story
                    this.scrollManager.scrollToStory(storyId, true);
                }
                
                // Update active states
                this.updateDotActiveState(storyId);
            });
        });
    }
    
    /**
     * Update header navigation active state
     * @param {string} storyId - The story ID to mark as active
     */
    updateHeaderActiveState(storyId) {
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            const linkStoryId = link.getAttribute('data-story');
            if (linkStoryId === storyId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }
    
    /**
     * Update pagination dot active state
     * @param {string} storyId - The story ID to mark as active
     */
    updateDotActiveState(storyId) {
        const dots = document.querySelectorAll('.pagination-dots .dot');
        
        dots.forEach(dot => {
            const dotStoryId = dot.getAttribute('data-story');
            if (dotStoryId === storyId) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }
    
    /**
     * Update all navigation active states based on current scroll position
     */
    updateActiveStates() {
        // This is called periodically by the scroll manager
        const currentStoryId = this.scrollManager.currentStoryId;
        
        if (currentStoryId) {
            this.updateHeaderActiveState(currentStoryId);
            this.updateDotActiveState(currentStoryId);
        } else {
            // Clear all active states if no story is near
            this.clearActiveStates();
        }
    }
    
    /**
     * Clear all active states
     */
    clearActiveStates() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        document.querySelectorAll('.pagination-dots .dot').forEach(dot => {
            dot.classList.remove('active');
        });
    }
    
    /**
     * Highlight story in navigation
     * @param {string} storyId - The story ID to highlight
     */
    highlightStory(storyId) {
        this.updateHeaderActiveState(storyId);
        this.updateDotActiveState(storyId);
    }
    
    /**
     * Setup continuous scroll monitoring for navigation updates
     */
    startScrollMonitoring() {
        // Update navigation states on scroll
        const container = document.getElementById('horizontalContainer');
        
        container.addEventListener('scroll', () => {
            if (!this.storyManager.isStoryActive()) {
                this.updateActiveStates();
            }
        });
    }
    
    /**
     * Get all navigation elements for a story
     * @param {string} storyId - The story ID
     * @returns {object} Object containing nav link and dot elements
     */
    getNavigationElements(storyId) {
        const navLink = document.querySelector(`.nav-link[data-story="${storyId}"]`);
        const dot = document.querySelector(`.dot[data-story="${storyId}"]`);
        
        return { navLink, dot };
    }
    
    /**
     * Enable/disable navigation while story is active
     * @param {boolean} enabled - Whether navigation should be enabled
     */
    setNavigationEnabled(enabled) {
        const navLinks = document.querySelectorAll('.nav-link');
        const dots = document.querySelectorAll('.pagination-dots .dot');
        
        const elements = [...navLinks, ...dots];
        
        elements.forEach(element => {
            if (enabled) {
                element.style.pointerEvents = 'auto';
                element.style.opacity = '1';
            } else {
                element.style.pointerEvents = 'none';
                element.style.opacity = '0.5';
            }
        });
    }
    
    /**
     * Show navigation hint (e.g., pulsing dot)
     * @param {string} storyId - The story ID to hint at
     */
    showNavigationHint(storyId) {
        const { navLink, dot } = this.getNavigationElements(storyId);
        
        if (dot) {
            dot.style.animation = 'pulse 1s ease-in-out 3';
            setTimeout(() => {
                dot.style.animation = '';
            }, 3000);
        }
    }
}
