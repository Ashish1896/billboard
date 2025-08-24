/**
 * Google Gemini API Client Configuration
 * 
 * This file configures the Gemini API client for AI-powered features
 * 
 * API Key: AIzaSyDofvNzGLHJ7lt91jp4xffUxEzglyTjGrA
 */

const { GoogleGenerativeAI } = require('@google/generative-ai')

// Gemini API configuration
const GEMINI_API_KEY = 'AIzaSyDofvNzGLHJ7lt91jp4xffUxEzglyTjGrA'

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY)

// Available models
const MODELS = {
    GEMINI_PRO: 'gemini-1.5-pro',
    GEMINI_PRO_VISION: 'gemini-1.5-pro-vision'
}

/**
 * Gemini API Client Class
 * Provides methods for text generation, image analysis, and AI-powered features
 */
class GeminiAPIClient {
    constructor() {
        this.genAI = genAI
        this.model = genAI.getGenerativeModel({ model: MODELS.GEMINI_PRO })
        this.visionModel = genAI.getGenerativeModel({ model: MODELS.GEMINI_PRO_VISION })
    }

    /**
     * Generate text using Gemini Pro
     * @param {string} prompt - The text prompt to send to Gemini
     * @param {Object} options - Additional options for generation
     * @returns {Promise<Object>} Generated text and metadata
     */
    async generateText(prompt, options = {}) {
        try {
            console.log('🤖 Generating text with Gemini...')
            
            const result = await this.model.generateContent(prompt, options)
            const response = await result.response
            const text = response.text()
            
            console.log('✅ Text generation successful')
            
            return {
                success: true,
                text: text,
                usageMetadata: result.response.usageMetadata,
                timestamp: new Date().toISOString()
            }
            
        } catch (error) {
            console.error('❌ Text generation failed:', error.message)
            return {
                success: false,
                error: error.message,
                timestamp: new Date().toISOString()
            }
        }
    }

    /**
     * Analyze image and generate text using Gemini Pro Vision
     * @param {string} prompt - The text prompt for image analysis
     * @param {Buffer|string} imageData - Image data (buffer or base64)
     * @param {Object} options - Additional options for generation
     * @returns {Promise<Object>} Analysis results and metadata
     */
    async analyzeImage(prompt, imageData, options = {}) {
        try {
            console.log('🖼️  Analyzing image with Gemini Vision...')
            
            // Convert image data to proper format
            let imagePart
            if (Buffer.isBuffer(imageData)) {
                imagePart = {
                    inlineData: {
                        data: imageData.toString('base64'),
                        mimeType: 'image/jpeg' // Default, can be made configurable
                    }
                }
            } else if (typeof imageData === 'string') {
                // Assume it's already base64
                imagePart = {
                    inlineData: {
                        data: imageData,
                        mimeType: 'image/jpeg'
                    }
                }
            } else {
                throw new Error('Invalid image data format')
            }

            const result = await this.visionModel.generateContent([prompt, imagePart], options)
            const response = await result.response
            const text = response.text()
            
            console.log('✅ Image analysis successful')
            
            return {
                success: true,
                text: text,
                usageMetadata: result.response.usageMetadata,
                timestamp: new Date().toISOString()
            }
            
        } catch (error) {
            console.error('❌ Image analysis failed:', error.message)
            return {
                success: false,
                error: error.message,
                timestamp: new Date().toISOString()
            }
        }
    }

    /**
     * Generate billboard violation analysis
     * @param {string} location - Location of the billboard
     * @param {string} description - Description of the billboard
     * @param {Buffer|string} imageData - Image data for analysis
     * @returns {Promise<Object>} Violation analysis results
     */
    async analyzeBillboardViolation(location, description, imageData) {
        try {
            console.log('🚦 Analyzing billboard for violations...')
            
            const prompt = `Analyze this billboard image and provide a detailed violation analysis. 
            
Location: ${location}
Description: ${description}

Please provide:
1. Violation type (if any)
2. Severity level (low/medium/high)
3. Specific violations found
4. Recommendations for compliance
5. Estimated fine amount (if applicable)

Be specific and professional in your analysis.`

            const result = await this.analyzeImage(prompt, imageData)
            
            if (result.success) {
                console.log('✅ Billboard violation analysis complete')
                return {
                    ...result,
                    analysisType: 'billboard_violation',
                    location: location,
                    description: description
                }
            } else {
                throw new Error(result.error)
            }
            
        } catch (error) {
            console.error('❌ Billboard violation analysis failed:', error.message)
            return {
                success: false,
                error: error.message,
                timestamp: new Date().toISOString(),
                analysisType: 'billboard_violation'
            }
        }
    }

    /**
     * Generate compliance report
     * @param {Array} violations - Array of violations to analyze
     * @returns {Promise<Object>} Compliance report
     */
    async generateComplianceReport(violations) {
        try {
            console.log('📋 Generating compliance report...')
            
            const prompt = `Generate a comprehensive compliance report for the following billboard violations:

Violations: ${JSON.stringify(violations, null, 2)}

Please provide:
1. Executive Summary
2. Violation Analysis
3. Risk Assessment
4. Compliance Recommendations
5. Action Items
6. Timeline for Resolution

Format the report professionally with clear sections and actionable insights.`

            const result = await this.generateText(prompt)
            
            if (result.success) {
                console.log('✅ Compliance report generated')
                return {
                    ...result,
                    reportType: 'compliance_report',
                    violations: violations
                }
            } else {
                throw new Error(result.error)
            }
            
        } catch (error) {
            console.error('❌ Compliance report generation failed:', error.message)
            return {
                success: false,
                error: error.message,
                timestamp: new Date().toISOString(),
                reportType: 'compliance_report'
            }
        }
    }

    /**
     * Test Gemini API connection
     * @returns {Promise<Object>} Connection test results
     */
    async testConnection() {
        try {
            console.log('🔍 Testing Gemini API connection...')
            
            const result = await this.generateText('Hello! Please respond with "Gemini API is working correctly."')
            
            if (result.success) {
                console.log('✅ Gemini API connection successful!')
                return {
                    success: true,
                    message: 'Connection successful',
                    response: result.text,
                    timestamp: new Date().toISOString()
                }
            } else {
                throw new Error(result.error)
            }
            
        } catch (error) {
            console.error('❌ Gemini API connection failed:', error.message)
            return {
                success: false,
                error: error.message,
                timestamp: new Date().toISOString()
            }
        }
    }

    /**
     * Get available models
     * @returns {Object} Available model information
     */
    getAvailableModels() {
        return {
            text: MODELS.GEMINI_PRO,
            vision: MODELS.GEMINI_PRO_VISION,
            description: {
                [MODELS.GEMINI_PRO]: 'Text generation and analysis',
                [MODELS.GEMINI_PRO_VISION]: 'Image analysis and text generation from images'
            }
        }
    }
}

// Create and export client instance
const geminiClient = new GeminiAPIClient()

// Export functions and client
module.exports = {
    geminiClient,
    GeminiAPIClient,
    testConnection: () => geminiClient.testConnection(),
    generateText: (prompt, options) => geminiClient.generateText(prompt, options),
    analyzeImage: (prompt, imageData, options) => geminiClient.analyzeImage(prompt, imageData, options),
    analyzeBillboardViolation: (location, description, imageData) => 
        geminiClient.analyzeBillboardViolation(location, description, imageData),
    generateComplianceReport: (violations) => geminiClient.generateComplianceReport(violations),
    getAvailableModels: () => geminiClient.getAvailableModels()
}
