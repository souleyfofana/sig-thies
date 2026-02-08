// Cleanup QGIS2Web Elements
(function() {
    'use strict';

    function waitForMapCleanup(callback) {
        if (typeof map !== 'undefined' && map !== null) {
            callback();
        } else {
            setTimeout(() => waitForMapCleanup(callback), 200);
        }
    }

    waitForMapCleanup(() => {
        // Remove Google Maps attribution links
        setTimeout(() => {
            const attributions = document.querySelectorAll('.ol-attribution a');
            attributions.forEach(a => {
                if (a.href && (a.href.includes('google') || a.href.includes('Google'))) {
                    a.style.display = 'none';
                }
            });

            // Remove "layer switcher" text from attribution if exists
            const attElement = document.querySelector('.ol-attribution');
            if (attElement) {
                const textNodes = Array.from(attElement.childNodes).filter(
                    node => node.nodeType === Node.TEXT_NODE && node.textContent.includes('Layer Switcher')
                );
                textNodes.forEach(node => node.remove());
            }

            // Ensure title is not visible
            const titleElements = document.querySelectorAll('.top-right-title, .project-title');
            titleElements.forEach(el => {
                if (el) el.style.display = 'none';
            });

            // Position zoom control properly (top right)
            const zoomControl = document.querySelector('.ol-zoom');
            if (zoomControl) {
                zoomControl.style.position = 'fixed';
                zoomControl.style.top = '80px';
                zoomControl.style.right = '20px';
                zoomControl.style.left = 'auto';
            }

            // Reposition scale line if needed
            const scaleControl = document.querySelector('.ol-scale-line');
            if (scaleControl) {
                scaleControl.style.position = 'fixed';
                scaleControl.style.bottom = '50px';
                scaleControl.style.left = '280px';
                scaleControl.style.right = 'auto';
            }

        }, 500);
    });
})();
