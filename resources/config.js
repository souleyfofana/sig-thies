/**
 * Configuration - ModernMapApp
 * ============================
 * 
 * Configuration centrale pour SIG Thiès
 * 
 */

const APP_CONFIG = {
    // Application Information
    app: {
        name: 'SIG Thiès',
        version: '1.0.0',
        description: 'Système d\'Information Géographique - Région de Thiès'
    },

    // Layers Configuration
    layers: {
        Departement: {
            title: 'Département',
            description: 'Limites administratives du département',
            type: 'polygon',
            searchable: false
        },
        Arrondissement: {
            title: 'Arrondissement',
            description: 'Divisions administratives au niveau arrondissement',
            type: 'polygon',
            searchable: true
        },
        Routes: {
            title: 'Routes',
            description: 'Réseau routier principal et secondaire',
            type: 'line',
            searchable: false
        },
        Hydrographie: {
            title: 'Hydrographie',
            description: 'Elements hydrologiques',
            type: 'line',
            searchable: false
        },
        Localite: {
            title: 'Localité',
            description: 'Localités et points d\'intérêt',
            type: 'point',
            searchable: true
        },
        Ecoles: {
            title: 'Écoles',
            description: 'Établissements scolaires',
            type: 'point',
            searchable: true
        }
    },

    // Map Configuration
    map: {
        initialExtent: [-1920534.015564, 1618509.531695, -1802901.829867, 1704706.607705],
        projection: 'EPSG:3857',
        displayProjection: 'EPSG:4326'
    },

    // Basemaps Configuration
    basemaps: [
        {
            name: 'Dark Matter',
            url: 'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png'
        },
        {
            name: 'OSM Standard',
            url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
        },
        {
            name: 'Google Satellite',
            url: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}'
        }
    ]
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP_CONFIG;
}
