/**
 * Google Cloud Vision API Integration for BillEye
 * Handles secure billboard image analysis using Google Cloud Vision API via backend server
 */

class VisionAPIService {
    constructor() {
        this.isInitialized = false;
    }

    /**
     * Initialize the Vision API service
     */
    async initialize() {
        try {
            console.log('🔍 Initializing Google Cloud Vision API...');
            
            // Test the connection to the backend
            await this.testConnection();
            
            this.isInitialized = true;
            console.log('✅ Google Cloud Vision API initialized successfully');
            
        } catch (error) {
            console.error('❌ Failed to initialize Vision API:', error);
            throw error;
        }
    }

    /**
     * Test the Vision API connection via backend
     */
    async testConnection() {
        try {
            // Test with a simple health check
            const response = await fetch('/api/health');
            if (!response.ok) {
                throw new Error('Backend server not responding');
            }
            
            const result = await response.json();
            console.log('✅ Vision API connection test successful:', result);
            
        } catch (error) {
            console.error('❌ Vision API connection test failed:', error);
            throw error;
        }
    }

    /**
     * Analyze billboard image for compliance violations
     */
    async analyzeBillboardImage(imageData) {
        if (!this.isInitialized) {
            throw new Error('Vision API not initialized');
        }

        try {
            console.log('🔍 Analyzing billboard image with Vision API...');
            
            // Make a single request to the backend server
            const response = await fetch('/api/analyze-billboard', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    imageData: this.getBase64Content(imageData)
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            
            if (!result.success) {
                throw new Error(result.error || 'Analysis failed');
            }

            return result;

        } catch (error) {
            console.error('❌ Image analysis failed:', error);
            return {
                success: false,
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }

    /**
     * Get base64 content from image data
     */
    getBase64Content(imageData) {
        // Remove data URL prefix if present
        if (imageData.startsWith('data:')) {
            return imageData.split(',')[1];
        }
        return imageData;
    }
}

// Export for use in other files
window.VisionAPIService = VisionAPIService;
