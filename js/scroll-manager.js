/**
 * Scroll Manager
 * 
 * Handles horizontal scroll coordination, locking, and snap behavior.
 */

class ScrollManager {
    constructor() {
        this.container = document.getElementById('horizontalContainer');
        this.scrollContent = document.getElementById('scrollContent');
        this.isLocked = false;
        this.currentStoryId = null;
        this.isScrolling = false;
        this.scrollTimeout = null;
        this.lastScrollPosition = 0;
        
        this.init();
    }
    
    init() {
        // Set up horizontal scroll container width
        this.updateScrollWidth();
        
        // Position story anchors
        this.positionAnchors();
        
        // Add scroll event listener with debouncing
        this.container.addEventListener('scroll', this.handleScroll.bind(this));
        
        // Update on window resize
        window.addEventListener('resize', this.debounce(() => {
            this.updateScrollWidth();
            this.positionAnchors();
        }, APP_CONFIG.debounceDelay));
        
        // Keyboard navigation
        if (APP_CONFIG.enableKeyboardNav) {
            this.setupKeyboardNavigation();
        }
    }
    
    /**
     * Update scroll content width
     */
    updateScrollWidth() {
        // Get the background image element
        const bgImage = document.querySelector('.background-image img');
        
        if (bgImage) {
            // Wait for image to load to get actual dimensions
            if (bgImage.complete) {
                this.setScrollWidth(bgImage);
            } else {
                bgImage.addEventListener('load', () => {
                    this.setScrollWidth(bgImage);
                });
            }
        }
    }
    
    /**
     * Set scroll width based on image dimensions
     */
    setScrollWidth(bgImage) {
        const imageHeight = this.container.clientHeight;
        const imageAspectRatio = bgImage.naturalWidth / bgImage.naturalHeight;
        const scaledImageWidth = imageHeight * imageAspectRatio;
        
        // Get padding (10vw on each side = 20vw total)
        const paddingPercent = 20; // 10vw left + 10vw right
        const totalPadding = (window.innerWidth * paddingPercent) / 100;
        
        // Set minimum width to accommodate image + padding
        const minWidth = scaledImageWidth + totalPadding;
        this.scrollContent.style.minWidth = `${minWidth}px`;
    }
    
    /**
     * Position story anchor markers
     */
    positionAnchors() {
        // Calculate left padding (10vw)
        const leftPadding = (window.innerWidth * 10) / 100;
        
        STORY_CONFIG.forEach(story => {
            const anchor = document.getElementById(`anchor-${story.id}`);
            if (anchor) {
                // Add left padding to anchor position
                anchor.style.left = `${story.anchorX + leftPadding}px`;
            }
        });
    }
    
    /**
     * Handle scroll events
     */
    handleScroll(e) {
        if (this.isLocked) {
            return;
        }
        
        this.isScrolling = true;
        
        // Clear previous timeout
        if (this.scrollTimeout) {
            clearTimeout(this.scrollTimeout);
        }
        
        // Detect current position and nearest story
        this.updateActiveAnchor();
        
        // Set timeout to execute after scrolling stops
        this.scrollTimeout = setTimeout(() => {
            this.isScrolling = false;
            // this.snapToNearestAnchor();
        }, 150);
        
        this.lastScrollPosition = this.container.scrollLeft;
    }
    
    /**
     * Update visual state of active anchor
     */
    updateActiveAnchor() {
        const currentX = this.container.scrollLeft + (window.innerWidth / 2);
        
        // Calculate left padding (10vw)
        const leftPadding = (window.innerWidth * 10) / 100;
        
        // Find nearest story
        let nearestStory = null;
        let minDistance = Infinity;
        
        STORY_CONFIG.forEach(story => {
            // Add padding to story position for comparison
            const storyPosition = story.anchorX + leftPadding;
            const distance = Math.abs(storyPosition - currentX);
            if (distance < minDistance) {
                minDistance = distance;
                nearestStory = story;
            }
        });
        
        // Update anchor active states
        document.querySelectorAll('.story-anchor').forEach(anchor => {
            anchor.classList.remove('active');
        });
        
        if (nearestStory && minDistance < APP_CONFIG.snapThreshold * 2) {
            const anchor = document.getElementById(`anchor-${nearestStory.id}`);
            if (anchor) {
                anchor.classList.add('active');
            }
            this.currentStoryId = nearestStory.id;
        } else {
            this.currentStoryId = null;
        }
        
        // Update pagination dots
        this.updatePaginationDots();
    }
    
    /**
     * Snap to nearest anchor if close enough
     */
    snapToNearestAnchor() {
        const currentX = this.container.scrollLeft + (window.innerWidth / 2);
        
        // Calculate left padding (10vw)
        const leftPadding = (window.innerWidth * 10) / 100;
        
        // Adjust current position to account for padding
        const adjustedX = currentX - leftPadding;
        
        const nearestStory = getStoryByPosition(adjustedX, APP_CONFIG.snapThreshold);
        
        if (nearestStory) {
            this.scrollToStory(nearestStory.id, true);
        }
    }
    
    /**
     * Scroll to a specific story anchor
     * @param {string} storyId - The story ID to scroll to
     * @param {boolean} smooth - Whether to use smooth scrolling
     */
    scrollToStory(storyId, smooth = true) {
        const story = getStoryConfig(storyId);
        if (!story) return;
        
        // Calculate left padding (10vw)
        const leftPadding = (window.innerWidth * 10) / 100;
        
        // Add padding to the target position
        const targetX = story.anchorX + leftPadding - (window.innerWidth / 2);
        
        this.container.scrollTo({
            left: targetX,
            behavior: smooth ? 'smooth' : 'auto'
        });
        
        this.currentStoryId = storyId;
        this.updatePaginationDots();
    }
    
    /**
     * Lock horizontal scrolling (when story is active)
     */
    lock() {
        this.isLocked = true;
        this.container.classList.add('locked');
        document.body.classList.add('story-active');
    }
    
    /**
     * Unlock horizontal scrolling
     */
    unlock() {
        this.isLocked = false;
        this.container.classList.remove('locked');
        document.body.classList.remove('story-active');
    }
    
    /**
     * Apply blur effect to background
     */
    blur() {
        this.container.classList.add('blurred');
    }
    
    /**
     * Remove blur effect from background
     */
    unblur() {
        this.container.classList.remove('blurred');
    }
    
    /**
     * Update pagination dot active states
     */
    updatePaginationDots() {
        const dots = document.querySelectorAll('.pagination-dots .dot');
        dots.forEach(dot => {
            const dotStoryId = dot.getAttribute('data-story');
            if (dotStoryId === this.currentStoryId) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }
    
    /**
     * Setup keyboard navigation
     */
    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            // Don't handle if story is active
            if (this.isLocked) return;
            
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                this.navigateToNextStory();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                this.navigateToPreviousStory();
            }
        });
    }
    
    /**
     * Navigate to next story
     */
    navigateToNextStory() {
        if (!this.currentStoryId) {
            // If no current story, go to first
            this.scrollToStory(STORY_CONFIG[0].id);
            return;
        }
        
        const nextStory = getNextStory(this.currentStoryId);
        if (nextStory) {
            this.scrollToStory(nextStory.id);
        }
    }
    
    /**
     * Navigate to previous story
     */
    navigateToPreviousStory() {
        if (!this.currentStoryId) {
            // If no current story, go to last
            this.scrollToStory(STORY_CONFIG[STORY_CONFIG.length - 1].id);
            return;
        }
        
        const prevStory = getPreviousStory(this.currentStoryId);
        if (prevStory) {
            this.scrollToStory(prevStory.id);
        }
    }
    
    /**
     * Utility: Debounce function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    /**
     * Get current scroll position
     */
    getScrollPosition() {
        return this.container.scrollLeft;
    }
    
    /**
     * Check if scrolling is locked
     */
    isScrollLocked() {
        return this.isLocked;
    }
}
