/**
 * Google Cloud Vision API - Standalone Node.js Script
 * 
 * This script demonstrates how to use Google Cloud Vision API for:
 * - Text detection (OCR)
 * - Label detection
 * - Object detection
 * 
 * Prerequisites:
 * 1. Service account JSON key file should be in the root folder as 'gen-lang-client-0467919735-806b1880565e.json'
 * 2. Install dependencies: npm install @google-cloud/vision
 * 3. Place a test image (e.g., 'test.jpg') in the project folder
 * 
 * Usage: node vision.js
 */

const vision = require('@google-cloud/vision');
const fs = require('fs');
const path = require('path');

class VisionAPIClient {
    constructor() {
        this.client = null;
        this.credentialsPath = 'gen-lang-client-0467919735-806b1880565e.json';
    }

    /**
     * Initialize the Vision API client with credentials
     */
    async initialize() {
        try {
            console.log('🔍 Initializing Google Cloud Vision API...');
            
            // Check if credentials file exists
            if (!fs.existsSync(this.credentialsPath)) {
                throw new Error(`Credentials file not found: ${this.credentialsPath}`);
            }

            // Create Vision API client with service account credentials
            this.client = new vision.ImageAnnotatorClient({
                keyFilename: this.credentialsPath
            });

            console.log('✅ Vision API client initialized successfully');
            return true;
            
        } catch (error) {
            console.error('❌ Failed to initialize Vision API:', error.message);
            throw error;
        }
    }

    /**
     * Detect text in an image (OCR)
     */
    async detectText(imagePath) {
        try {
            console.log(`📝 Detecting text in: ${imagePath}`);
            
            // Read the image file
            const imageBuffer = fs.readFileSync(imagePath);
            
            // Perform text detection
            const [result] = await this.client.textDetection(imageBuffer);
            const detections = result.textAnnotations;
            
            if (!detections || detections.length === 0) {
                console.log('ℹ️  No text detected in the image');
                return { text: '', confidence: 0 };
            }

            // Get the full text (first element contains the entire text)
            const fullText = detections[0].description;
            console.log('✅ Text detection completed');
            
            return {
                text: fullText,
                confidence: detections[0].confidence || 0,
                textBlocks: detections.slice(1).map(block => ({
                    text: block.description,
                    confidence: block.confidence || 0,
                    boundingBox: block.boundingPoly
                }))
            };
            
        } catch (error) {
            console.error('❌ Text detection failed:', error.message);
            throw error;
        }
    }

    /**
     * Detect labels in an image
     */
    async detectLabels(imagePath) {
        try {
            console.log(`🏷️  Detecting labels in: ${imagePath}`);
            
            // Read the image file
            const imageBuffer = fs.readFileSync(imagePath);
            
            // Perform label detection
            const [result] = await this.client.labelDetection(imageBuffer);
            const labels = result.labelAnnotations;
            
            if (!labels || labels.length === 0) {
                console.log('ℹ️  No labels detected in the image');
                return [];
            }

            console.log('✅ Label detection completed');
            
            return labels.map(label => ({
                description: label.description,
                confidence: label.score,
                mid: label.mid
            }));
            
        } catch (error) {
            console.error('❌ Label detection failed:', error.message);
            throw error;
        }
    }

    /**
     * Detect objects in an image
     */
    async detectObjects(imagePath) {
        try {
            console.log(`🎯 Detecting objects in: ${imagePath}`);
            
            // Read the image file
            const imageBuffer = fs.readFileSync(imagePath);
            
            // Perform object detection
            const [result] = await this.client.objectLocalization(imageBuffer);
            const objects = result.localizedObjectAnnotations;
            
            if (!objects || objects.length === 0) {
                console.log('ℹ️  No objects detected in the image');
                return [];
            }

            console.log('✅ Object detection completed');
            
            return objects.map(obj => ({
                name: obj.name,
                confidence: obj.score,
                boundingBox: obj.boundingPoly
            }));
            
        } catch (error) {
            console.error('❌ Object detection failed:', error.message);
            throw error;
        }
    }

    /**
     * Perform comprehensive image analysis
     */
    async analyzeImage(imagePath) {
        try {
            console.log(`🔍 Starting comprehensive analysis of: ${imagePath}`);
            
            // Check if image file exists
            if (!fs.existsSync(imagePath)) {
                throw new Error(`Image file not found: ${imagePath}`);
            }

            // Perform all analyses in parallel
            const [textResult, labelsResult, objectsResult] = await Promise.all([
                this.detectText(imagePath),
                this.detectLabels(imagePath),
                this.detectObjects(imagePath)
            ]);

            const analysis = {
                imagePath: imagePath,
                timestamp: new Date().toISOString(),
                text: textResult,
                labels: labelsResult,
                objects: objectsResult
            };

            console.log('✅ Comprehensive analysis completed');
            return analysis;
            
        } catch (error) {
            console.error('❌ Image analysis failed:', error.message);
            throw error;
        }
    }

    /**
     * Print analysis results in a formatted way
     */
    printResults(analysis) {
        console.log('\n' + '='.repeat(60));
        console.log('📊 VISION API ANALYSIS RESULTS');
        console.log('='.repeat(60));
        
        console.log(`📁 Image: ${analysis.imagePath}`);
        console.log(`⏰ Timestamp: ${analysis.timestamp}`);
        
        // Text Results
        console.log('\n📝 TEXT DETECTION:');
        console.log('-'.repeat(30));
        if (analysis.text.text) {
            console.log(`Full Text: "${analysis.text.text}"`);
            console.log(`Confidence: ${(analysis.text.confidence * 100).toFixed(1)}%`);
            
            if (analysis.text.textBlocks && analysis.text.textBlocks.length > 0) {
                console.log('\nText Blocks:');
                analysis.text.textBlocks.slice(0, 5).forEach((block, index) => {
                    console.log(`  ${index + 1}. "${block.text}" (${(block.confidence * 100).toFixed(1)}%)`);
                });
            }
        } else {
            console.log('No text detected');
        }
        
        // Label Results
        console.log('\n🏷️  LABELS:');
        console.log('-'.repeat(30));
        if (analysis.labels.length > 0) {
            analysis.labels.slice(0, 10).forEach((label, index) => {
                console.log(`  ${index + 1}. ${label.description} (${(label.confidence * 100).toFixed(1)}%)`);
            });
        } else {
            console.log('No labels detected');
        }
        
        // Object Results
        console.log('\n🎯 OBJECTS:');
        console.log('-'.repeat(30));
        if (analysis.objects.length > 0) {
            analysis.objects.slice(0, 10).forEach((obj, index) => {
                console.log(`  ${index + 1}. ${obj.name} (${(obj.confidence * 100).toFixed(1)}%)`);
            });
        } else {
            console.log('No objects detected');
        }
        
        console.log('\n' + '='.repeat(60));
    }
}

/**
 * Main function to run the Vision API analysis
 */
async function main() {
    const visionClient = new VisionAPIClient();
    
    try {
        // Initialize the client
        await visionClient.initialize();
        
        // Define the image path (you can change this to your test image)
        const imagePath = 'test.jpg'; // Change this to your image file
        
        // Check if test image exists, if not, provide instructions
        if (!fs.existsSync(imagePath)) {
            console.log('\n📋 INSTRUCTIONS:');
            console.log('1. Place your test image in the project root folder');
            console.log('2. Update the imagePath variable in this script or rename your image to "test.jpg"');
            console.log('3. Run the script again: node vision.js');
            console.log('\nSupported formats: JPG, PNG, GIF, BMP, WEBP');
            return;
        }
        
        // Perform comprehensive analysis
        const analysis = await visionClient.analyzeImage(imagePath);
        
        // Print results
        visionClient.printResults(analysis);
        
    } catch (error) {
        console.error('\n❌ Error running Vision API analysis:', error.message);
        console.log('\n🔧 Troubleshooting:');
        console.log('1. Make sure your service account JSON file is in the root folder');
        console.log('2. Verify the JSON file has the correct permissions');
        console.log('3. Check that @google-cloud/vision is installed: npm install @google-cloud/vision');
        console.log('4. Ensure you have a valid test image in the project folder');
    }
}

// Run the main function if this script is executed directly
if (require.main === module) {
    main();
}

// Export the class for use in other files
module.exports = VisionAPIClient;
