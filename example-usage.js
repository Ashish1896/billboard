/**
 * Example Usage of VisionAPIClient
 * 
 * This script demonstrates how to use the VisionAPIClient class
 * in your own applications.
 */

const VisionAPIClient = require('./vision.js');

async function exampleUsage() {
    console.log('🚀 Vision API Example Usage\n');
    
    const client = new VisionAPIClient();
    
    try {
        // Initialize the client
        await client.initialize();
        console.log('✅ Client initialized successfully\n');
        
        // Example 1: Analyze a specific image
        const imagePath = 'test.jpg'; // Change this to your image
        
        if (require('fs').existsSync(imagePath)) {
            console.log('📸 Example 1: Comprehensive Analysis');
            console.log('='.repeat(50));
            
            const analysis = await client.analyzeImage(imagePath);
            client.printResults(analysis);
        } else {
            console.log('📸 Example 1: Image not found');
            console.log('   Place a test image named "test.jpg" in the project folder\n');
        }
        
        // Example 2: Individual feature analysis (if image exists)
        if (require('fs').existsSync(imagePath)) {
            console.log('\n🔍 Example 2: Individual Feature Analysis');
            console.log('='.repeat(50));
            
            // Text detection only
            console.log('\n📝 Text Detection:');
            const textResult = await client.detectText(imagePath);
            if (textResult.text) {
                console.log(`   Extracted text: "${textResult.text}"`);
                console.log(`   Confidence: ${(textResult.confidence * 100).toFixed(1)}%`);
            } else {
                console.log('   No text detected');
            }
            
            // Label detection only
            console.log('\n🏷️  Label Detection:');
            const labelsResult = await client.detectLabels(imagePath);
            if (labelsResult.length > 0) {
                console.log('   Top 3 labels:');
                labelsResult.slice(0, 3).forEach((label, index) => {
                    console.log(`   ${index + 1}. ${label.description} (${(label.confidence * 100).toFixed(1)}%)`);
                });
            } else {
                console.log('   No labels detected');
            }
            
            // Object detection only
            console.log('\n🎯 Object Detection:');
            const objectsResult = await client.detectObjects(imagePath);
            if (objectsResult.length > 0) {
                console.log('   Detected objects:');
                objectsResult.slice(0, 3).forEach((obj, index) => {
                    console.log(`   ${index + 1}. ${obj.name} (${(obj.confidence * 100).toFixed(1)}%)`);
                });
            } else {
                console.log('   No objects detected');
            }
        }
        
        // Example 3: Error handling
        console.log('\n⚠️  Example 3: Error Handling');
        console.log('='.repeat(50));
        
        try {
            await client.detectText('non-existent-image.jpg');
        } catch (error) {
            console.log(`   ✅ Properly caught error: ${error.message}`);
        }
        
        console.log('\n🎉 Example usage completed successfully!');
        
    } catch (error) {
        console.error('❌ Error in example usage:', error.message);
    }
}

// Run the example if this script is executed directly
if (require.main === module) {
    exampleUsage();
}

module.exports = { exampleUsage };
