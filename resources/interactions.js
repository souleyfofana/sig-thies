/**
 * Advanced Map Interactions
 * ==========================
 */

(function() {
    'use strict';

    function waitForMap(callback) {
        if (typeof map !== 'undefined' && map !== null) {
            callback();
        } else {
            setTimeout(() => waitForMap(callback), 100);
        }
    }

    waitForMap(() => {
        // Improve feature click detection
        const originalClick = map.getEventPixel.bind(map);
        
        // Add tooltip on feature hover
        map.on('pointermove', (evt) => {
            const pixel = evt.pixel;
            const feature = map.forEachFeatureAtPixel(pixel, (f) => f);
            
            if (feature && feature.getProperties) {
                const props = feature.getProperties();
                let tooltipText = '';
                for (let key in props) {
                    if (key !== 'geometry' && props[key]) {
                        tooltipText = props[key].toString().substring(0, 50);
                        break;
                    }
                }
                if (tooltipText) {
                    const viewport = map.getViewport();
                    viewport.style.cursor = 'pointer';
                }
            } else {
                const viewport = map.getViewport();
                viewport.style.cursor = 'auto';
            }
        });

        // Handle click on features for spatial query
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                // Close any open popups/modals on Escape
                const modals = document.querySelectorAll('.modal');
                modals.forEach(m => {
                    if (m.style.display === 'block') {
                        m.style.display = 'none';
                    }
                });
            }
        });
    });
})();
