/**
 * Story Manager
 * 
 * Handles story activation, deactivation, and scrollytelling animations.
 */

class StoryManager {
    constructor(scrollManager) {
        this.scrollManager = scrollManager;
        this.activeStoryId = null;
        this.scrollTriggers = [];
        this.storyScrollPositions = {};
        
        this.init();
    }
    
    init() {
        // Setup story anchor click handlers
        this.setupAnchorClickHandlers();
        
        // Setup close button handlers
        this.setupCloseButtonHandlers();
        
        // Setup ESC key handler
        if (APP_CONFIG.enableEscKey) {
            this.setupEscKeyHandler();
        }
        
        // Setup vertical scroll detection for each story
        this.setupStoryScrollDetection();
        
        // Initialize GSAP ScrollTrigger
        this.initializeScrollTrigger();
    }
    
    /**
     * Setup click handlers for story anchors
     */
    setupAnchorClickHandlers() {
        document.querySelectorAll('.story-anchor').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const storyId = anchor.getAttribute('data-story');
                this.activateStory(storyId);
            });
        });
    }
    
    /**
     * Setup close button handlers
     */
    setupCloseButtonHandlers() {
        document.querySelectorAll('.close-story').forEach(button => {
            button.addEventListener('click', () => {
                this.deactivateStory();
            });
        });
    }
    
    /**
     * Setup ESC key handler to exit stories
     */
    setupEscKeyHandler() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.activeStoryId) {
                e.preventDefault();
                this.deactivateStory();
            }
        });
    }
    
    /**
     * Setup vertical scroll detection for story overlays
     */
    setupStoryScrollDetection() {
        document.querySelectorAll('.story-overlay').forEach(overlay => {
            overlay.addEventListener('scroll', (e) => {
                const storyId = overlay.getAttribute('data-story');
                
                // Store scroll position
                this.storyScrollPositions[storyId] = overlay.scrollTop;
                
                // If user scrolls down, ensure horizontal scroll is locked
                if (overlay.scrollTop > 50 && this.activeStoryId === storyId) {
                    this.scrollManager.lock();
                    this.scrollManager.blur();
                }
                
                // Update scroll progress indicator
                this.updateScrollProgress(overlay);
            });
        });
    }
    
    /**
     * Update scroll progress indicator
     */
    updateScrollProgress(overlay) {
        const scrollPercentage = (overlay.scrollTop / (overlay.scrollHeight - overlay.clientHeight)) * 100;
        overlay.style.setProperty('--scroll-progress', `${scrollPercentage}%`);
        
        // Update the progress bar
        const progressBar = overlay.querySelector('::before');
        if (progressBar) {
            overlay.style.setProperty('--progress-width', `${scrollPercentage}%`);
        }
    }
    
    /**
     * Activate a story
     * @param {string} storyId - The story ID to activate
     */
    activateStory(storyId) {
        const story = getStoryConfig(storyId);
        if (!story) return;
        
        // Scroll to the story anchor first
        this.scrollManager.scrollToStory(storyId, true);
        
        // Wait for scroll to complete, then show story
        setTimeout(() => {
            this.showStory(storyId);
        }, 600);
    }
    
    /**
     * Show story overlay
     * @param {string} storyId - The story ID to show
     */
    showStory(storyId) {
        const overlay = document.getElementById(`${storyId}-overlay`);
        if (!overlay) return;
        
        // Hide any active story
        if (this.activeStoryId && this.activeStoryId !== storyId) {
            this.hideStory(this.activeStoryId);
        }
        
        // Lock horizontal scroll and blur background
        this.scrollManager.lock();
        this.scrollManager.blur();
        
        // Show overlay
        overlay.classList.add('active');
        this.activeStoryId = storyId;
        
        // Restore scroll position if returning to story
        if (this.storyScrollPositions[storyId]) {
            overlay.scrollTop = this.storyScrollPositions[storyId];
        } else {
            overlay.scrollTop = 0;
        }
        
        // Animate header
        setTimeout(() => {
            const header = overlay.querySelector('.story-header');
            if (header) {
                header.style.opacity = '1';
                header.style.transform = 'translateY(0)';
            }
        }, APP_CONFIG.headerAnimationDelay);
        
        // Initialize GSAP animations for this story
        this.initializeStoryAnimations(storyId);
    }
    
    /**
     * Hide story overlay
     * @param {string} storyId - The story ID to hide
     */
    hideStory(storyId) {
        const overlay = document.getElementById(`${storyId}-overlay`);
        if (!overlay) return;
        
        overlay.classList.remove('active');
        
        // Reset header animation
        const header = overlay.querySelector('.story-header');
        if (header) {
            header.style.opacity = '0';
            header.style.transform = 'translateY(-50px)';
        }
    }
    
    /**
     * Deactivate current story and return to horizontal navigation
     */
    deactivateStory() {
        if (!this.activeStoryId) return;
        
        // Hide story
        this.hideStory(this.activeStoryId);
        
        // Unlock horizontal scroll and remove blur
        setTimeout(() => {
            this.scrollManager.unlock();
            this.scrollManager.unblur();
        }, APP_CONFIG.blurTransitionDuration);
        
        this.activeStoryId = null;
    }
    
    /**
     * Initialize GSAP ScrollTrigger
     */
    initializeScrollTrigger() {
        // Check if GSAP and ScrollTrigger are loaded
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
            console.warn('GSAP or ScrollTrigger not loaded. Scrollytelling animations disabled.');
            return;
        }
        
        gsap.registerPlugin(ScrollTrigger);
    }
    
    /**
     * Initialize GSAP animations for a specific story
     * @param {string} storyId - The story ID to animate
     */
    initializeStoryAnimations(storyId) {
        // Check if GSAP is available
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
            this.fallbackAnimations(storyId);
            return;
        }
        
        const overlay = document.getElementById(`${storyId}-overlay`);
        if (!overlay) return;
        
        // Clear existing ScrollTriggers for this story
        this.clearStoryScrollTriggers(storyId);
        
        // Get all story sections
        const sections = overlay.querySelectorAll('.story-section');
        
        sections.forEach((section, index) => {
            // Fade in section
            const trigger = ScrollTrigger.create({
                trigger: section,
                start: 'top 80%',
                end: 'bottom 20%',
                scroller: overlay,
                onEnter: () => section.classList.add('in-view', 'gsap-active'),
                onLeave: () => section.classList.remove('in-view'),
                onEnterBack: () => section.classList.add('in-view', 'gsap-active'),
                onLeaveBack: () => section.classList.remove('in-view')
            });
            
            this.scrollTriggers.push({ storyId, trigger });
            
            // Animate images
            const images = section.querySelectorAll('.story-image');
            images.forEach((img, imgIndex) => {
                gsap.from(img, {
                    scrollTrigger: {
                        trigger: section,
                        start: 'top 70%',
                        end: 'bottom 30%',
                        scroller: overlay,
                        scrub: APP_CONFIG.scrub
                    },
                    scale: 0.8,
                    opacity: 0,
                    duration: 1,
                    ease: 'power2.out'
                });
            });
            
            // Animate text
            const textElements = section.querySelectorAll('.section-text h3, .section-text p, .section-text blockquote');
            textElements.forEach((element, textIndex) => {
                gsap.from(element, {
                    scrollTrigger: {
                        trigger: section,
                        start: 'top 75%',
                        end: 'bottom 25%',
                        scroller: overlay,
                        scrub: APP_CONFIG.scrub
                    },
                    y: 30,
                    opacity: 0,
                    duration: 0.8,
                    delay: textIndex * 0.1,
                    ease: 'power2.out'
                });
            });
        });
        
        // Refresh ScrollTrigger after initialization
        ScrollTrigger.refresh();
    }
    
    /**
     * Fallback animations for when GSAP is not available
     * @param {string} storyId - The story ID to animate
     */
    fallbackAnimations(storyId) {
        const overlay = document.getElementById(`${storyId}-overlay`);
        if (!overlay) return;
        
        // Use Intersection Observer for basic scroll animations
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view', 'gsap-active');
                } else {
                    entry.target.classList.remove('in-view');
                }
            });
        }, {
            root: overlay,
            threshold: 0.3
        });
        
        overlay.querySelectorAll('.story-section').forEach(section => {
            observer.observe(section);
        });
    }
    
    /**
     * Clear ScrollTrigger instances for a specific story
     * @param {string} storyId - The story ID to clear triggers for
     */
    clearStoryScrollTriggers(storyId) {
        this.scrollTriggers = this.scrollTriggers.filter(item => {
            if (item.storyId === storyId) {
                item.trigger.kill();
                return false;
            }
            return true;
        });
    }
    
    /**
     * Check if a story is currently active
     * @returns {boolean}
     */
    isStoryActive() {
        return this.activeStoryId !== null;
    }
    
    /**
     * Get the active story ID
     * @returns {string|null}
     */
    getActiveStoryId() {
        return this.activeStoryId;
    }
}
