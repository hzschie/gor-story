# Horizontal Scrollytelling Navigation

A modern, interactive website featuring horizontal scrolling navigation with vertical scrollytelling story overlays. Built with vanilla HTML/CSS/JavaScript and powered by GSAP ScrollTrigger for smooth animations.

## ✨ Features

- **Horizontal Scrolling Navigation**: Scroll horizontally through a long background image (patches.svg) to discover story anchors
- **Story Anchors**: Visual markers at configurable X positions along the horizontal axis
- **Vertical Scrollytelling**: Click an anchor to enter a vertical story with smooth scrollytelling animations
- **Multiple Navigation Methods**:
  - Horizontal scroll with mouse wheel/trackpad
  - Header menu buttons
  - Bottom pagination dots
  - Arrow keys (left/right) for horizontal navigation
  - ESC key to exit stories
- **Scroll Locking**: When entering a story, horizontal scroll is locked and background is blurred
- **Snap Behavior**: Automatically snaps to story anchors when scrolling horizontally
- **GSAP Animations**: Smooth fade-in, parallax, and transform effects as you scroll through stories
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Accessibility**: Keyboard navigation, ARIA labels, and screen reader support

## 🚀 Quick Start

1. **Open the website**:
   ```bash
   open index.html
   ```
   Or use a local development server:
   ```bash
   python -m http.server 8000
   # Then visit http://localhost:8000
   ```

2. **Explore the stories**:
   - Scroll horizontally to navigate along the background image
   - Click on story anchor markers (red circles) to enter a story
   - Scroll down within a story to see scrollytelling animations
   - Press ESC or click the × button to exit a story

## 📁 Project Structure

```
gor-story/
├── index.html              # Main HTML structure
├── css/
│   ├── styles.css          # Base styles and typography
│   ├── horizontal-nav.css  # Horizontal scroll container styles
│   ├── stories.css         # Story overlay and animations
│   └── responsive.css      # Mobile/tablet responsive styles
├── js/
│   ├── config.js           # Story configuration (EDIT THIS TO ADJUST ANCHORS)
│   ├── scroll-manager.js   # Horizontal scroll coordination
│   ├── story-manager.js    # Story activation and animations
│   ├── navigation.js       # Header menu and dot navigation
│   └── main.js             # Application initialization
├── assets/
│   ├── patches.svg         # Main horizontal background image
│   ├── story1-placeholder.jpg
│   ├── story2-placeholder.jpg
│   └── story3-placeholder.jpg
└── README.md              # This file
```

## 🎯 Configuring Story Anchors

**To change the X position of story anchors**, edit `js/config.js`:

```javascript
const STORY_CONFIG = [
    {
        id: 'story1',
        title: 'Story 1',
        anchorX: 800,        // ← Change this value (pixels from left edge)
        description: 'The Beginning',
        color: '#e74c3c'
    },
    {
        id: 'story2',
        title: 'Story 2',
        anchorX: 2000,       // ← Change this value
        description: 'The Middle',
        color: '#3498db'
    },
    {
        id: 'story3',
        title: 'Story 3',
        anchorX: 3200,       // ← Change this value
        description: 'The End',
        color: '#2ecc71'
    }
];
```

### Adding More Stories

1. **Add story configuration** to `STORY_CONFIG` in `js/config.js`:
   ```javascript
   {
       id: 'story4',
       title: 'Story 4',
       anchorX: 4500,
       description: 'New Story',
       color: '#9b59b6'
   }
   ```

2. **Add anchor marker** to `index.html`:
   ```html
   <div class="story-anchor" id="anchor-story4" data-story="story4">
       <div class="anchor-marker">
           <span class="anchor-label">Story 4</span>
       </div>
   </div>
   ```

3. **Add story overlay** to `index.html`:
   ```html
   <div class="story-overlay" id="story4-overlay" data-story="story4">
       <!-- Copy structure from existing story overlays -->
   </div>
   ```

4. **Add navigation items** to header menu and pagination dots in `index.html`

## 🎨 Customization

### Colors

Edit CSS variables in `css/styles.css`:

```css
:root {
    --primary-color: #2c3e50;
    --secondary-color: #3498db;
    --accent-color: #e74c3c;
    /* ... more colors */
}
```

### Animation Speed

Edit `APP_CONFIG` in `js/config.js`:

```javascript
const APP_CONFIG = {
    snapThreshold: 100,              // Pixels from anchor to trigger snap
    scrollLockDelay: 300,            // Delay before locking scroll (ms)
    blurTransitionDuration: 400,     // Background blur transition (ms)
    headerAnimationDelay: 200,       // Story header animation delay (ms)
    // ... more settings
};
```

### Scrollytelling Effects

The scrollytelling animations are in `js/story-manager.js`, using GSAP ScrollTrigger. Customize the `initializeStoryAnimations()` method to add different effects:

```javascript
// Example: Add custom parallax effect
gsap.to(element, {
    scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scroller: overlay,
        scrub: true
    },
    y: -100,
    opacity: 0.5
});
```

## 🔧 Advanced Usage

### JavaScript API

The app exposes a public API via `window.ScrollytellingApp`:

```javascript
// Navigate to a story
ScrollytellingApp.goToStory('story2');

// Activate/open a story overlay
ScrollytellingApp.activateStory('story1');

// Exit current story
ScrollytellingApp.exitStory();

// Get current story ID
ScrollytellingApp.getCurrentStory();

// Get all story configurations
ScrollytellingApp.getAllStories();
```

### Events

You can add custom event listeners in `js/main.js`:

```javascript
// Example: Track when stories are activated
const originalActivate = App.storyManager.activateStory;
App.storyManager.activateStory = function(storyId) {
    console.log('Story activated:', storyId);
    // Your custom code here
    originalActivate.call(this, storyId);
};
```

## 📱 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

Requires CSS Scroll Snap support and modern JavaScript (ES6+).

## 🎓 Libraries Used

- **GSAP 3.12.5** - Animation library
- **ScrollTrigger** - GSAP plugin for scroll-based animations

Both loaded via CDN in `index.html`.

## 🐛 Troubleshooting

### Stories aren't appearing at the correct positions

- Check `anchorX` values in `js/config.js`
- Ensure your background image (patches.svg) is wide enough
- Open browser console and check for errors

### Horizontal scroll not working

- Ensure `.horizontal-scroll-container` has `overflow-x: auto`
- Check that scroll isn't locked (refresh the page)
- Verify scroll content width is calculated correctly

### Animations not working

- Check browser console for GSAP loading errors
- Verify GSAP CDN links in `index.html` are accessible
- Try the fallback animations (Intersection Observer)

### Mobile experience issues

- Test responsive breakpoints in `css/responsive.css`
- Consider adjusting story anchor positions for smaller screens
- Touch targets should be minimum 44x44px

## 📄 License

This project is open source and available for personal and commercial use.

## 🤝 Contributing

Feel free to modify and extend this project for your needs!

## 📞 Support

For questions or issues, check the browser console for debug information. In development mode (localhost), helpful logs are printed automatically.

---

**Happy Scrollytelling! 🎉**
