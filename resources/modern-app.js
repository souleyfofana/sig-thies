// Modern Map App - Advanced Features with Full Functionality
(function() {
    'use strict';

    // Wait for map to be fully initialized
    function waitForMap(callback) {
        if (typeof map !== 'undefined' && map !== null) {
            callback();
        } else {
            setTimeout(() => waitForMap(callback), 100);
        }
    }

    // Configuration
    const config = {
        panelAnimation: 300,
        minScaleWidth: 50,
        maxScaleWidth: 150
    };

    // =====================
    // OPENL AYERS CONTROLS POSITIONING
    // =====================

    waitForMap(() => {
        // Add custom CSS for OpenLayers controls positioning
        const style = document.createElement('style');
        style.textContent = `
            /* Reposition OpenLayers controls to top right */
            .ol-zoom {
                top: 80px !important;
                left: auto !important;
                right: 20px !important;
            }
            
            .ol-scale-line {
                bottom: 50px !important;
                left: 280px !important;
            }
            
            .geolocate {
                top: 120px !important; /* Espacement réduit */
                left: 20px !important;
            }
            
            .measure-control {
                top: 160px !important; /* Espacement réduit */
                left: 20px !important;
            }
            
            .photon-geocoder-autocomplete,
            .search-layer {
                top: 200px !important; /* Espacement réduit */
                left: 20px !important;
            }
            
            .ol-attribution {
                bottom: 50px !important;
                right: 30px !important;
                background-color: rgba(255, 255, 255, 0.85) !important;
            }
            
            .top-right-title {
                top: 20px !important;
                right: 20px !important;
            }
        `;
        document.head.appendChild(style);
    });

    // =====================
    // NAVIGATION & UI SETUP
    // =====================

    // Navbar Toggle
    const navbarToggle = document.getElementById('navbarToggle');
    const navbarMenu = document.getElementById('navbarMenu');

    if (navbarToggle) {
        navbarToggle.addEventListener('click', () => {
            navbarMenu.classList.toggle('active');
        });
    }

    // Close menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            if (link.classList.contains('search-btn')) {
                e.preventDefault();
                return; // Don't close menu for search button
            }
            
            e.preventDefault();
            const action = link.getAttribute('data-action');
            
            navbarMenu.classList.remove('active');
            
            // Handle different actions
            switch(action) {
                case 'home':
                    fitMapToInitialView();
                    break;
                case 'about':
                    openAboutModal();
                    break;
                case 'spatial-query':
                    activateSpatialQuery();
                    break;
                case 'attribute-query':
                    openAttributeQueryModal();
                    break;
                case 'download':
                    openDownloadModal();
                    break;
                case 'measure':
                    activateMeasureTool();
                    break;
            }
        });
    });

    // =====================
    // MODAL MANAGEMENT
    // =====================

    const modals = {
        about: document.getElementById('aboutModal'),
        download: document.getElementById('downloadModal'),
        attributeQuery: document.getElementById('attributeQueryModal')
    };

    // Setup modal close buttons
    Object.values(modals).forEach(modal => {
        if (modal) {
            const closeBtn = modal.querySelector('.close');
            closeBtn.onclick = () => {
                modal.style.display = 'none';
            };
        }
    });

    window.onclick = function(event) {
        Object.values(modals).forEach(modal => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    };

    function openAboutModal() {
        modals.about.style.display = 'block';
    }

    function openDownloadModal() {
        modals.download.style.display = 'block';
    }

    function openAttributeQueryModal() {
        modals.attributeQuery.style.display = 'block';
    }

    // =====================
    // PANEL MANAGEMENT
    // =====================

    const leftPanel = document.getElementById('leftPanel');
    const closeLeftPanelBtn = document.getElementById('closeLeftPanel');

    if (closeLeftPanelBtn) {
        closeLeftPanelBtn.addEventListener('click', () => {
            togglePanel(leftPanel);
        });
    }


    function togglePanel(panel) {
        panel.classList.toggle('open');
    }

    // =====================
    // MAP UTILITIES
    // =====================

    function fitMapToInitialView() {
        waitForMap(() => {
            // Initial extent from qgis2web.js
            map.getView().fit([-1920534.015564, 1618509.531695, -1802901.829867, 1704706.607705], map.getSize());
        });
    }

    function showNotification(message, duration = 3000) {
        // Create a simple notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 70px;
            left: 50%;
            transform: translateX(-50%);
            background-color: #3b82f6;
            color: white;
            padding: 12px 20px;
            border-radius: 4px;
            z-index: 2000;
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            animation: slideDown 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, duration);
    }

    // =====================
    // COORDINATES DISPLAY
    // =====================

    const coordinatesDisplay = document.getElementById('coordinates');

    waitForMap(() => {
        map.on('pointermove', (evt) => {
            if (evt.dragging) return;
            
            const coordinate = evt.coordinate;
            const ol = window.ol;
            
            if (ol && ol.proj) {
                try {
                    const wgs84 = ol.proj.transform(coordinate, 'EPSG:3857', 'EPSG:4326');
                    coordinatesDisplay.textContent = `Lat: ${wgs84[1].toFixed(4)}°, Lon: ${wgs84[0].toFixed(4)}°`;
                } catch(e) {
                    coordinatesDisplay.textContent = `X: ${coordinate[0].toFixed(0)}, Y: ${coordinate[1].toFixed(0)}`;
                }
            }
        });
    });

    // =====================
    // DYNAMIC SCALE DISPLAY
    // =====================

    const scaleText = document.getElementById('scale-text');
    const scaleBar = document.getElementById('scale-bar');

    function updateScale() {
        waitForMap(() => {
            const view = map.getView();
            const metersPerUnit = view.getProjection().getMetersPerUnit();
            const resolution = view.getResolution();
            const dpi = 96; // Standard screen DPI
            const meterPerInch = 0.0254;
            const pixelsPerMeter = dpi / meterPerInch;
            
            // Calculate scale
            const scaleNumber = Math.round((resolution * metersPerUnit * pixelsPerMeter) / 1);
            
            // Update scale bar
            const meterPerPixel = resolution * metersPerUnit;
            const distances = [100, 500, 1000, 5000, 10000, 50000, 100000, 500000];
            let barLength = 0;
            let barDistance = 0;

            for (let distance of distances) {
                barLength = distance / meterPerPixel;
                if (barLength >= config.minScaleWidth && barLength <= config.maxScaleWidth) {
                    barDistance = distance;
                    break;
                }
            }

            if (barDistance > 0) {
                scaleBar.style.width = barLength + 'px';
                
                if (barDistance >= 1000) {
                    scaleText.textContent = `${(barDistance / 1000).toFixed(1)} km`;
                } else {
                    scaleText.textContent = `${barDistance} m`;
                }
            } else {
                // Fallback
                if (scaleNumber > 1000000) {
                    scaleText.textContent = `1 : ${(scaleNumber / 1000000).toFixed(1)}M`;
                } else if (scaleNumber > 1000) {
                    scaleText.textContent = `1 : ${(scaleNumber / 1000).toFixed(1)}k`;
                } else {
                    scaleText.textContent = `1 : ${scaleNumber}`;
                }
            }
        });
    }

    waitForMap(() => {
        map.on('change:resolution', updateScale);
        updateScale();
    });

    // =====================
    // LAYERS PANEL
    // =====================

    function populateLaysPanel() {
        const layersList = document.getElementById('layers-list');
        layersList.innerHTML = '';

        // Get all vector layers (exclude basemaps)
        const layers = map.getLayers().getArray();
        
        layers.forEach((layer, index) => {
            if (layer.get('type') !== 'base' && layer.get('type') !== 'group') {
                const layerItem = createLayerCheckbox(layer);
                layersList.appendChild(layerItem);
            }
        });
    }

    function createLayerCheckbox(layer) {
        const layerItem = document.createElement('div');
        layerItem.className = 'layer-item';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = layer.getVisible();
        checkbox.id = 'layer-' + (layer.get('name') || Math.random());

        checkbox.addEventListener('change', (e) => {
            layer.setVisible(e.target.checked);
        });

        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = layer.get('title') || layer.get('name') || 'Unnamed Layer';

        layerItem.appendChild(checkbox);
        layerItem.appendChild(label);

        return layerItem;
    }

    // =====================
    // BASEMAPS PANEL
    // =====================

    function populateBasemapsPanel() {
        const basemapsList = document.getElementById('basemaps-list');
        basemapsList.innerHTML = '';

        // Get all basemaps
        const layers = map.getLayers().getArray();
        let basemapsFound = false;

        layers.forEach((layer, index) => {
            if (layer.get('type') === 'base') {
                basemapsFound = true;
                const basemapItem = createBasemapRadio(layer, index);
                basemapsList.appendChild(basemapItem);

                // Mark first visible basemap as active by default
                if (layer.getVisible()) {
                    basemapItem.classList.add('active');
                    basemapItem.querySelector('input').checked = true;
                }
            }
        });

        if (!basemapsFound) {
            basemapsList.innerHTML = '<p style="color: #999; padding: 10px;">Aucun fond de carte disponible</p>';
        }
    }

    function createBasemapRadio(layer, index) {
        const basemapItem = document.createElement('div');
        basemapItem.className = 'basemap-item';

        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'basemap';
        radio.id = 'basemap-' + index;
        radio.value = layer.get('title') || 'Basemap ' + index;

        radio.addEventListener('change', (e) => {
            if (e.target.checked) {
                // Hide all basemaps
                map.getLayers().forEach(lyr => {
                    if (lyr.get('type') === 'base') {
                        lyr.setVisible(false);
                    }
                });
                // Show selected basemap
                layer.setVisible(true);

                // Update visual feedback
                document.querySelectorAll('.basemap-item').forEach(item => {
                    item.classList.remove('active');
                });
                basemapItem.classList.add('active');
            }
        });

        const label = document.createElement('label');
        label.htmlFor = radio.id;
        label.textContent = layer.get('title') || 'Basemap ' + index;

        basemapItem.appendChild(radio);
        basemapItem.appendChild(label);

        return basemapItem;
    }

    // =====================
    // LEGEND PANEL
    // =====================

    function populateLegend() {
        const legendContent = document.getElementById('legend-content');
        legendContent.innerHTML = '';

        const layers = map.getLayers().getArray();

        layers.forEach((layer) => {
            if (layer.get('type') !== 'base') {
                const title = layer.get('title');
                
                if (title) {
                    // Create legend item with HTML content from layer title
                    const legendItem = document.createElement('div');
                    legendItem.className = 'legend-item';
                    legendItem.innerHTML = title;
                    legendContent.appendChild(legendItem);
                }
            }
        });

        if (legendContent.innerHTML === '') {
            legendContent.innerHTML = '<p style="color: #999; font-size: 12px;">Aucune légende disponible</p>';
        }
    }

    // Populate panels when map is ready
    waitForMap(() => {
        populateLaysPanel();
        populateBasemapsPanel();
        populateLegend();
    });

    // =====================
    // MEASURE TOOL
    // =====================

    let measureActive = false;
    let measureMode = null;
    let measureLayer = null;

    function activateMeasureTool() {
        waitForMap(() => {
            showNotification('Outil de mesure - Cliquez sur la carte pour mesurer');
            
            if (!measureLayer) {
                const ol = window.ol;
                measureLayer = new ol.layer.Vector({
                    source: new ol.source.Vector(),
                    style: new ol.style.Style({
                        fill: new ol.style.Fill({
                            color: 'rgba(255, 0, 0, 0.2)'
                        }),
                        stroke: new ol.style.Stroke({
                            color: '#ff0000',
                            width: 2
                        }),
                        image: new ol.style.Circle({
                            radius: 5,
                            fill: new ol.style.Fill({
                                color: '#ff0000'
                            })
                        })
                    })
                });
                map.addLayer(measureLayer);
            }

            measureActive = !measureActive;
        });
    }

    // =====================
    // SPATIAL QUERY
    // =====================

    let spatialQueryActive = false;
    let selectedFeatures = [];

    function activateSpatialQuery() {
        spatialQueryActive = !spatialQueryActive;
        
        if (spatialQueryActive) {
            showNotification('Mode Requête Spatiale activé - Cliquez sur la carte pour sélectionner des entités');
        } else {
            showNotification('Mode Requête Spatiale désactivé');
            selectedFeatures = [];
        }
    }

    // =====================
    // DOWNLOAD FUNCTIONALITY
    // =====================

    waitForMap(() => {
        const downloadLayerSelect = document.getElementById('download-layer');
        const downloadGeoJsonBtn = document.getElementById('download-geojson');
        const downloadCsvBtn = document.getElementById('download-csv');
        const downloadStatus = document.getElementById('download-status');

        downloadGeoJsonBtn.addEventListener('click', () => {
            const layerName = downloadLayerSelect.value;
            if (!layerName) {
                downloadStatus.textContent = '⚠️ Veuillez sélectionner une couche';
                return;
            }

            const layer = findLayerByName(layerName);
            if (layer) {
                downloadAsGeoJSON(layer, layerName);
                downloadStatus.textContent = '✅ Téléchargement en cours...';
                setTimeout(() => {
                    downloadStatus.textContent = '';
                }, 2000);
            }
        });

        downloadCsvBtn.addEventListener('click', () => {
            const layerName = downloadLayerSelect.value;
            if (!layerName) {
                downloadStatus.textContent = '⚠️ Veuillez sélectionner une couche';
                return;
            }

            const layer = findLayerByName(layerName);
            if (layer) {
                downloadAsCSV(layer, layerName);
                downloadStatus.textContent = '✅ Téléchargement en cours...';
                setTimeout(() => {
                    downloadStatus.textContent = '';
                }, 2000);
            }
        });
    });

    function findLayerByName(name) {
        const layers = map.getLayers().getArray();
        for (let layer of layers) {
            if ((layer.get('popuplayertitle') || layer.get('title') || '').includes(name)) {
                return layer;
            }
        }
        return null;
    }

    function downloadAsGeoJSON(layer, layerName) {
        if (!layer.getSource) return;

        const source = layer.getSource();
        const features = source.getFeatures();
        const ol = window.ol;
        
        if (features.length === 0) {
            showNotification('Aucune entité à télécharger');
            return;
        }

        const geojson = {
            type: 'FeatureCollection',
            features: features.map(f => {
                const geometry = f.getGeometry();
                let coordinates = geometry.getCoordinates();
                
                // Transform geometry based on type
                if (geometry.getType() === 'Point') {
                    coordinates = ol.proj.transform(coordinates, 'EPSG:3857', 'EPSG:4326');
                } else if (geometry.getType() === 'LineString') {
                    coordinates = coordinates.map(coord => 
                        ol.proj.transform(coord, 'EPSG:3857', 'EPSG:4326')
                    );
                } else if (geometry.getType() === 'Polygon') {
                    coordinates = coordinates.map(ring =>
                        ring.map(coord => 
                            ol.proj.transform(coord, 'EPSG:3857', 'EPSG:4326')
                        )
                    );
                }

                return {
                    type: 'Feature',
                    properties: Object.keys(f.getProperties())
                        .filter(k => k !== 'geometry')
                        .reduce((props, k) => {
                            props[k] = f.getProperties()[k];
                            return props;
                        }, {}),
                    geometry: {
                        type: geometry.getType(),
                        coordinates: coordinates
                    }
                };
            })
        };

        downloadFile(JSON.stringify(geojson, null, 2), `${layerName}.geojson`, 'application/json');
    }

    function downloadAsCSV(layer, layerName) {
        if (!layer.getSource) return;

        const source = layer.getSource();
        const features = source.getFeatures();
        
        if (features.length === 0) {
            showNotification('Aucune entité à télécharger');
            return;
        }

        let csv = '';
        const headers = new Set();

        // Collect all property keys
        features.forEach(f => {
            Object.keys(f.getProperties()).forEach(key => {
                if (key !== 'geometry') headers.add(key);
            });
        });

        const headerArray = Array.from(headers);
        csv = headerArray.join(',') + '\n';

        // Add data
        features.forEach(f => {
            const props = f.getProperties();
            const row = headerArray.map(h => {
                const val = props[h] || '';
                return `"${String(val).replace(/"/g, '""')}"`;
            });
            csv += row.join(',') + '\n';
        });

        downloadFile(csv, `${layerName}.csv`, 'text/csv');
    }

    function downloadFile(content, filename, type) {
        const blob = new Blob([content], { type: type });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    // =====================
    // SEARCH FUNCTIONALITY
    // =====================

    waitForMap(() => {
        const searchLocalite = document.getElementById('search-localite');
        const searchArr = document.getElementById('search-arrondissement');
        const searchEcole = document.getElementById('search-ecole');

        [searchLocalite, searchArr, searchEcole].forEach(input => {
            if (input) {
                input.addEventListener('keyup', debounce(function(e) {
                    performSearch(e.target);
                }, 300));
            }
        });
    });

    function debounce(func, wait) {
        let timeout;
        return function() {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, arguments), wait);
        };
    }

    function performSearch(input) {
        const searchTerm = input.value.toLowerCase().trim();
       if (!searchTerm) return;

        let targetLayer = null;
        const layerName = input.id.split('-')[1];

        if (input.id === 'search-localite') {
            targetLayer = findLayerByName('Localit');
        } else if (input.id === 'search-arrondissement') {
            targetLayer = findLayerByName('Arrondissment');
        } else if (input.id === 'search-ecole') {
            targetLayer = findLayerByName('Ecoles');
        }

        if (!targetLayer || !targetLayer.getSource) return;

        const features = targetLayer.getSource().getFeatures();
        let matches = [];

        features.forEach(f => {
            const props = f.getProperties();
            for (let key in props) {
                if (String(props[key]).toLowerCase().includes(searchTerm)) {
                    matches.push({ feature: f, key: key });
                    break;
                }
            }
        });

        if (matches.length > 0) {
            const firstMatch = matches[0];
            const extent = ol.extent.boundingExtent([firstMatch.feature.getGeometry().getCoordinates()]);
            map.getView().fit(extent, { padding: [50, 50, 50, 50] });
            showNotification(`${matches.length} résultat${matches.length > 1 ? 's' : ''} trouvé${matches.length > 1 ? 's' : ''}`);
        } else {
            showNotification('Aucun résultat trouvé');
        }
    }

    // =====================
    // LAYERS PANEL IMPROVEMENTS
    // =====================

    function populateLaysPanel() {
        const layersList = document.getElementById('layers-list');
        layersList.innerHTML = '';

        const layers = map.getLayers().getArray();
        
        layers.forEach((layer, index) => {
            if (layer.get('type') !== 'base' && layer.get('type') !== 'group') {
                const title = layer.get('title') || layer.get('name') || '';
                
                // Skip unnamed layers
                if (!title || title.trim() === '' || title.toLowerCase().includes('unnamed')) {
                    return;
                }

                const layerItem = createSimpleLayerItem(layer, title);
                layersList.appendChild(layerItem);
            }
        });
    }

    function createSimpleLayerItem(layer, title) {
        const layerItem = document.createElement('div');
        layerItem.className = 'layer-item';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = layer.getVisible();
        checkbox.id = 'layer-' + (layer.get('name') || Math.random());

        checkbox.addEventListener('change', (e) => {
            layer.setVisible(e.target.checked);
        });

        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = title;

        layerItem.appendChild(checkbox);
        layerItem.appendChild(label);

        return layerItem;
    }

    // =====================
    // ATTRIBUTE QUERY HANDLER
    // =====================

    waitForMap(() => {
        const queryLayerSelect = document.getElementById('query-layer');
        const attributeResults = document.getElementById('attribute-results');

        if (queryLayerSelect) {
            queryLayerSelect.addEventListener('change', () => {
                const layerName = queryLayerSelect.value;
                if (!layerName) {
                    attributeResults.innerHTML = '<p style="color: #999;">Sélectionnez une couche pour voir ses attributs</p>';
                    return;
                }

                const layer = findLayerByName(layerName);
                if (layer && layer.getSource) {
                    const features = layer.getSource().getFeatures();
                    if (features.length === 0) {
                        attributeResults.innerHTML = '<p style="color: #999;">Aucune entité trouvée</p>';
                        return;
                    }

                    let html = `<p style="font-size: 12px; color: #666;">Nombre d'entités: <strong>${features.length}</strong></p>`;
                    html += '<div style="font-size: 11px; max-height: 250px; overflow-y: auto;">';

                    features.slice(0, 5).forEach((f, idx) => {
                        html += `<div style="padding: 8px; border-bottom: 1px solid #ddd; background-color: ${idx % 2 === 0 ? '#f9fafb' : 'white'}">`;
                        const props = f.getProperties();
                        for (let key in props) {
                            if (key !== 'geometry') {
                                html += `<div><strong>${key}:</strong> ${props[key]}</div>`;
                            }
                        }
                        html += '</div>';
                    });

                    if (features.length > 5) {
                        html += `<p style="padding: 8px; color: #999; font-size: 11px;">... et ${features.length - 5} autres entités</p>`;
                    }

                    html += '</div>';
                    attributeResults.innerHTML = html;
                }
            });
        }
    });

    // =====================
    // INITIALIZATION
    // =====================

    // Setup all event listeners
    waitForMap(() => {
        populateLaysPanel();
        populateBasemapsPanel();
        populateLegend();
    });

    // Mobile menu toggle
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            navbarMenu.classList.remove('active');
        }
    });

    // Expose functions to global scope
    window.modernMapApp = {
        openAboutModal,
        openDownloadModal,
        openAttributeQueryModal,
        togglePanel,
        populateLaysPanel,
        populateBasemapsPanel,
        populateLegend,
        updateScale,
        showNotification,
        fitMapToInitialView,
        activateSpatialQuery,
        activateMeasureTool
    };

    console.log('Modern Map App initialized successfully');

})();
