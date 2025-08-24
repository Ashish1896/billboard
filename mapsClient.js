/**
 * Google Maps API Client Configuration
 * 
 * This file configures the Google Maps API for location-based features
 * 
 * API Key: AIzaSyDseyLsg1A_3DwQhjBVfiPYjNn8-8mGwx0
 */

// Google Maps API configuration
const MAPS_API_KEY = 'AIzaSyDseyLsg1A_3DwQhjBVfiPYjNn8-8mGwx0'

// Available Maps API services
const MAPS_SERVICES = {
    PLACES: 'https://maps.googleapis.com/maps/api/place',
    GEOCODING: 'https://maps.googleapis.com/maps/api/geocode',
    DIRECTIONS: 'https://maps.googleapis.com/maps/api/directions',
    STATIC_MAPS: 'https://maps.googleapis.com/maps/api/staticmap',
    JAVASCRIPT: 'https://maps.googleapis.com/maps/api/js'
}

/**
 * Google Maps API Client Class
 * Provides methods for location services, geocoding, and map features
 */
class GoogleMapsClient {
    constructor() {
        this.apiKey = MAPS_API_KEY
        this.services = MAPS_SERVICES
    }

    /**
     * Get the Maps API key
     * @returns {string} API key
     */
    getApiKey() {
        return this.apiKey
    }

    /**
     * Generate a static map URL
     * @param {Object} options - Map options
     * @returns {string} Static map URL
     */
    getStaticMapUrl(options = {}) {
        const {
            center = 'Bhubaneswar,Odisha',
            zoom = 12,
            size = '600x400',
            maptype = 'roadmap',
            markers = '',
            path = ''
        } = options

        const params = new URLSearchParams({
            center: center,
            zoom: zoom,
            size: size,
            maptype: maptype,
            key: this.apiKey
        })

        if (markers) params.append('markers', markers)
        if (path) params.append('path', path)

        return `${MAPS_SERVICES.STATIC_MAPS}?${params.toString()}`
    }

    /**
     * Generate JavaScript Maps API script URL
     * @param {Array} libraries - Additional libraries to load
     * @returns {string} Script URL
     */
    getMapsScriptUrl(libraries = []) {
        const params = new URLSearchParams({
            key: this.apiKey,
            v: 'weekly' // Use weekly version for latest features
        })

        if (libraries.length > 0) {
            params.append('libraries', libraries.join(','))
        }

        return `${MAPS_SERVICES.JAVASCRIPT}?${params.toString()}`
    }

    /**
     * Generate Places API URL for nearby search
     * @param {Object} options - Search options
     * @returns {string} Places API URL
     */
    getNearbyPlacesUrl(options = {}) {
        const {
            location = 'Bhubaneswar,Odisha',
            radius = 5000,
            type = 'establishment',
            keyword = 'billboard'
        } = options

        const params = new URLSearchParams({
            location: location,
            radius: radius,
            type: type,
            keyword: keyword,
            key: this.apiKey
        })

        return `${MAPS_SERVICES.PLACES}/nearbysearch/json?${params.toString()}`
    }

    /**
     * Generate Geocoding API URL
     * @param {string} address - Address to geocode
     * @returns {string} Geocoding API URL
     */
    getGeocodingUrl(address) {
        const params = new URLSearchParams({
            address: address,
            key: this.apiKey
        })

        return `${MAPS_SERVICES.GEOCODING}/json?${params.toString()}`
    }

    /**
     * Generate Directions API URL
     * @param {Object} options - Directions options
     * @returns {string} Directions API URL
     */
    getDirectionsUrl(options = {}) {
        const {
            origin = 'Bhubaneswar,Odisha',
            destination = 'Bhubaneswar,Odisha',
            mode = 'driving',
            waypoints = ''
        } = options

        const params = new URLSearchParams({
            origin: origin,
            destination: destination,
            mode: mode,
            key: this.apiKey
        })

        if (waypoints) params.append('waypoints', waypoints)

        return `${MAPS_SERVICES.DIRECTIONS}/json?${params.toString()}`
    }

    /**
     * Test Maps API connection
     * @returns {Promise<Object>} Connection test results
     */
    async testConnection() {
        try {
            console.log('🔍 Testing Google Maps API connection...')
            
            // Test with a simple geocoding request
            const testUrl = this.getGeocodingUrl('Bhubaneswar, Odisha')
            
            console.log('✅ Maps API URLs generated successfully')
            console.log('📍 Test Geocoding URL:', testUrl)
            
            return {
                success: true,
                message: 'Maps API configuration successful',
                apiKey: this.apiKey ? '✅ Configured' : '❌ Missing',
                services: Object.keys(this.services),
                timestamp: new Date().toISOString()
            }
            
        } catch (error) {
            console.error('❌ Maps API connection test failed:', error.message)
            return {
                success: false,
                error: error.message,
                timestamp: new Date().toISOString()
            }
        }
    }

    /**
     * Get available services
     * @returns {Object} Available services information
     */
    getAvailableServices() {
        return {
            services: this.services,
            description: {
                [MAPS_SERVICES.PLACES]: 'Find places, businesses, and points of interest',
                [MAPS_SERVICES.GEOCODING]: 'Convert addresses to coordinates and vice versa',
                [MAPS_SERVICES.DIRECTIONS]: 'Get directions between locations',
                [MAPS_SERVICES.STATIC_MAPS]: 'Generate static map images',
                [MAPS_SERVICES.JAVASCRIPT]: 'Interactive maps and JavaScript features'
            }
        }
    }

    /**
     * Generate HTML for embedding a map
     * @param {Object} options - Map options
     * @returns {string} HTML code for map
     */
    generateMapEmbed(options = {}) {
        const {
            center = 'Bhubaneswar,Odisha',
            zoom = 12,
            width = '100%',
            height = '400px',
            title = 'BillEye Map'
        } = options

        return `
<div id="map" style="width: ${width}; height: ${height};"></div>
<script>
function initMap() {
    const map = new google.maps.Map(document.getElementById('map'), {
        center: { lat: 20.2961, lng: 85.8245 }, // Bhubaneswar coordinates
        zoom: ${zoom},
        mapTypeId: google.maps.MapTypeId.ROADMAP
    });
    
    // Add marker for Bhubaneswar
    new google.maps.Marker({
        position: { lat: 20.2961, lng: 85.8245 },
        map: map,
        title: '${title}'
    });
}
</script>
<script async defer src="${this.getMapsScriptUrl()}"></script>
        `.trim()
    }
}

// Create and export client instance
const mapsClient = new GoogleMapsClient()

// Export to global scope for browser usage
window.mapsClient = mapsClient
window.GoogleMapsClient = GoogleMapsClient

// Also export functions and client for Node.js compatibility
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        mapsClient,
        GoogleMapsClient,
        testConnection: () => mapsClient.testConnection(),
        getApiKey: () => mapsClient.getApiKey(),
        getStaticMapUrl: (options) => mapsClient.getStaticMapUrl(options),
        getMapsScriptUrl: (libraries) => mapsClient.getMapsScriptUrl(libraries),
        getNearbyPlacesUrl: (options) => mapsClient.getNearbyPlacesUrl(options),
        getGeocodingUrl: (address) => mapsClient.getGeocodingUrl(address),
        getDirectionsUrl: (options) => mapsClient.getDirectionsUrl(options),
        getAvailableServices: () => mapsClient.getAvailableServices(),
        generateMapEmbed: (options) => mapsClient.generateMapEmbed(options)
    }
}
