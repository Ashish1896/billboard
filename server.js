/**
 * BillEye Backend Server
 * Handles Google Cloud Vision API calls securely
 */

const express = require('express');
const cors = require('cors');
const { ImageAnnotatorClient } = require('@google-cloud/vision');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Gemini AI client
const genAI = new GoogleGenerativeAI('AIzaSyDofvNzGLHJ7lt91jp4xffUxEzglyTjGrA');
const geminiModel = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('.'));

// Initialize Google Cloud Vision client
let visionClient;
try {
    const credentials = JSON.parse(fs.readFileSync('gen-lang-client-0467919735-806b1880565e.json', 'utf8'));
    visionClient = new ImageAnnotatorClient({
        credentials: credentials
    });
    console.log('✅ Google Cloud Vision client initialized');
} catch (error) {
    console.error('❌ Failed to initialize Vision client:', error);
    process.exit(1);
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

/**
 * Analyze billboard image endpoint
 */
app.post('/api/analyze-billboard', async (req, res) => {
    try {
        const { image, imageData } = req.body;
        
        // Accept both 'image' and 'imageData' for compatibility
        const imageContent = image || imageData;
        
        if (!imageContent) {
            return res.status(400).json({ error: 'Image data is required' });
        }

        console.log('🔍 Analyzing billboard image...');
        console.log('🔍 Image data length:', imageContent.length);
        console.log('🔍 Image data type:', typeof imageContent);

        // Remove data URL prefix if present
        const base64Image = imageContent.startsWith('data:') 
            ? imageContent.split(',')[1] 
            : imageContent;

        // Validate base64 data
        if (!base64Image || base64Image.length < 100) {
            return res.status(400).json({ error: 'Invalid image data provided' });
        }

        console.log('🔍 Base64 image length:', base64Image.length);

        try {
            // Perform multiple analyses
            const [textResult, objectResult, labelResult] = await Promise.all([
                visionClient.textDetection({ image: { content: base64Image } }),
                visionClient.objectLocalization({ image: { content: base64Image } }),
                visionClient.labelDetection({ image: { content: base64Image } })
            ]);

            console.log('🔍 Vision API results received:');
            console.log('  - Text detection:', textResult[0] ? 'Success' : 'Failed');
            console.log('  - Object detection:', objectResult[0] ? 'Success' : 'Failed');
            console.log('  - Label detection:', labelResult[0] ? 'Success' : 'Failed');

            // Parse results
            const analysis = {
                text: parseTextDetection(textResult[0]),
                objects: parseObjectDetection(objectResult[0]),
                labels: parseLabelDetection(labelResult[0])
            };

            console.log('🔍 Parsed analysis:', {
                textLength: analysis.text?.fullText?.length || 0,
                objectCount: analysis.objects?.objects?.length || 0,
                labelCount: analysis.labels?.labels?.length || 0
            });

            // Analyze for compliance violations
            const violations = await analyzeComplianceViolations(analysis);

            res.json({
                success: true,
                violations: violations,
                analysis: analysis,
                timestamp: new Date().toISOString()
            });

        } catch (visionError) {
            console.error('❌ Vision API analysis failed:', visionError);
            res.status(500).json({
                success: false,
                error: `Vision API analysis failed: ${visionError.message}`,
                timestamp: new Date().toISOString()
            });
        }

    } catch (error) {
        console.error('❌ Analysis failed:', error);
        res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * Alias endpoint for frontend compatibility
 */
app.post('/api/analyze-image', async (req, res) => {
    try {
        const { image, imageData } = req.body;
        
        // Accept both 'image' and 'imageData' for compatibility
        const imageContent = image || imageData;
        
        if (!imageContent) {
            return res.status(400).json({ error: 'Image data is required' });
        }

        console.log('🔍 Analyzing billboard image (alias endpoint)...');
        console.log('🔍 Image data length:', imageContent.length);
        console.log('🔍 Image data type:', typeof imageContent);

        // Remove data URL prefix if present
        const base64Image = imageContent.startsWith('data:') 
            ? imageContent.split(',')[1] 
            : imageContent;

        // Validate base64 data
        if (!base64Image || base64Image.length < 100) {
            return res.status(400).json({ error: 'Invalid image data provided' });
        }

        console.log('🔍 Base64 image length:', base64Image.length);

        try {
            // Perform multiple analyses
            const [textResult, objectResult, labelResult] = await Promise.all([
                visionClient.textDetection({ image: { content: base64Image } }),
                visionClient.objectLocalization({ image: { content: base64Image } }),
                visionClient.labelDetection({ image: { content: base64Image } })
            ]);

            console.log('🔍 Vision API results received (alias endpoint):');
            console.log('  - Text detection:', textResult[0] ? 'Success' : 'Failed');
            console.log('  - Object detection:', objectResult[0] ? 'Success' : 'Failed');
            console.log('  - Label detection:', labelResult[0] ? 'Success' : 'Failed');

            // Parse results
            const analysis = {
                text: parseTextDetection(textResult[0]),
                objects: parseObjectDetection(objectResult[0]),
                labels: parseLabelDetection(labelResult[0])
            };

            console.log('🔍 Parsed analysis (alias endpoint):', {
                textLength: analysis.text?.fullText?.length || 0,
                objectCount: analysis.objects?.objects?.length || 0,
                labelCount: analysis.labels?.labels?.length || 0
            });

            // Analyze for compliance violations
            const violations = await analyzeComplianceViolations(analysis);

            res.json({
                success: true,
                violations: violations,
                analysis: analysis,
                timestamp: new Date().toISOString()
            });

        } catch (visionError) {
            console.error('❌ Vision API analysis failed (alias endpoint):', visionError);
            res.status(500).json({
                success: false,
                error: `Vision API analysis failed: ${visionError.message}`,
                timestamp: new Date().toISOString()
            });
        }

    } catch (error) {
        console.error('❌ Analysis failed (alias endpoint):', error);
        res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * Generate enhanced violation description using Gemini AI
 */
async function generateViolationDescription(violation, analysis) {
    try {
        const prompt = `Analyze this billboard violation and provide a clear, professional explanation:

Violation Type: ${violation.type}
Severity: ${violation.severity}
Category: ${violation.category}

Vision API Analysis:
- Text Detected: ${analysis.text?.fullText || 'None'}
- Objects Detected: ${analysis.objects?.objects?.map(obj => `${obj.name} (${(obj.confidence * 100).toFixed(1)}%)`).join(', ') || 'None'}
- Labels: ${analysis.labels?.labels?.map(label => `${label.description} (${(label.confidence * 100).toFixed(1)}%)`).join(', ') || 'None'}

Please provide:
1. A clear explanation of why this violation occurred
2. Specific details about what was detected
3. Professional language suitable for compliance reporting
4. Keep it concise (2-3 sentences)

Format as a professional compliance report description.`;

        const result = await geminiModel.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error('❌ Gemini AI description generation failed:', error);
        // Fallback to default description
        return violation.description || 'AI analysis detected compliance issues that require review.';
    }
}

/**
 * Parse text detection response
 */
function parseTextDetection(response) {
    if (!response || !response.textAnnotations || response.textAnnotations.length === 0) {
        return { textBlocks: [], fullText: '' };
    }

    const annotations = response.textAnnotations;
    const fullText = annotations[0].description || '';
    
    const textBlocks = annotations.slice(1).map(annotation => ({
        text: annotation.description || '',
        confidence: 0.95, // Vision API doesn't provide confidence for text detection
        boundingBox: {
            x: Math.min(...annotation.boundingPoly.vertices.map(v => v.x)),
            y: Math.min(...annotation.boundingPoly.vertices.map(v => v.y)),
            width: Math.max(...annotation.boundingPoly.vertices.map(v => v.x)) - Math.min(...annotation.boundingPoly.vertices.map(v => v.x)),
            height: Math.max(...annotation.boundingPoly.vertices.map(v => v.y)) - Math.min(...annotation.boundingPoly.vertices.map(v => v.y))
        }
    }));

    return { textBlocks, fullText };
}

/**
 * Parse object detection response
 */
function parseObjectDetection(response) {
    if (!response || !response.localizedObjectAnnotations) {
        return { objects: [] };
    }

    const objects = response.localizedObjectAnnotations.map(obj => ({
        name: obj.name,
        confidence: obj.score,
        boundingBox: {
            x: Math.min(...obj.boundingPoly.normalizedVertices.map(v => v.x * 100)),
            y: Math.min(...obj.boundingPoly.normalizedVertices.map(v => v.y * 100)),
            width: (Math.max(...obj.boundingPoly.normalizedVertices.map(v => v.x)) - Math.min(...obj.boundingPoly.normalizedVertices.map(v => v.x))) * 100,
            height: (Math.max(...obj.boundingPoly.normalizedVertices.map(v => v.y)) - Math.min(...obj.boundingPoly.normalizedVertices.map(v => v.y))) * 100
        }
    }));

    return { objects };
}

/**
 * Parse label detection response
 */
function parseLabelDetection(response) {
    if (!response || !response.labelAnnotations) {
        return { labels: [] };
    }

    const labels = response.labelAnnotations.map(label => ({
        description: label.description,
        confidence: label.score
    }));

    return { labels };
}

/**
 * Analyze compliance violations based on Vision API results
 */
async function analyzeComplianceViolations(analysis) {
    const violations = [];
    let hasViolations = false;
    
    // Check for text content violations
    if (analysis.text && analysis.text.fullText) {
        const text = analysis.text.fullText.toLowerCase();
        
        // Check for inappropriate content
        const inappropriateWords = ['alcohol', 'tobacco', 'gambling', 'adult', 'casino', 'betting', 'beer', 'wine', 'cigarette', 'smoking'];
        const foundInappropriate = inappropriateWords.some(word => text.includes(word));
        
        if (foundInappropriate) {
            violations.push({
                type: 'Content Violation',
                severity: 'High',
                confidence: 0.92,
                description: 'Inappropriate content detected in billboard text',
                category: 'content'
            });
            hasViolations = true;
        }
        
        // Check for political content
        const politicalWords = ['vote', 'election', 'campaign', 'political', 'party', 'candidate'];
        const foundPolitical = politicalWords.some(word => text.includes(word));
        
        if (foundPolitical) {
            violations.push({
                type: 'Political Content Violation',
                severity: 'Medium',
                confidence: 0.88,
                description: 'Political content detected in billboard text',
                category: 'content'
            });
            hasViolations = true;
        }
    }

    // Check for size violations (based on object detection)
    if (analysis.objects && analysis.objects.objects.length > 0) {
        const billboard = analysis.objects.objects.find(obj => 
            obj.name.toLowerCase().includes('billboard') || 
            obj.name.toLowerCase().includes('sign') ||
            obj.name.toLowerCase().includes('advertisement')
        );
        
        if (billboard) {
            const size = billboard.boundingBox.width * billboard.boundingBox.height;
            if (size > 5000) { // Threshold for large billboards
                violations.push({
                    type: 'Size Violation',
                    severity: 'Medium',
                    confidence: 0.85,
                    description: 'Billboard appears to exceed size regulations',
                    category: 'size'
                });
                hasViolations = true;
            }
        }
        
        // Check for multiple billboards
        const billboardCount = analysis.objects.objects.filter(obj => 
            obj.name.toLowerCase().includes('billboard') || 
            obj.name.toLowerCase().includes('sign')
        ).length;
        
        if (billboardCount > 2) {
            violations.push({
                type: 'Multiple Billboard Violation',
                severity: 'Medium',
                confidence: 0.87,
                description: 'Multiple billboards detected in restricted area',
                category: 'quantity'
            });
            hasViolations = true;
        }
    }

    // Check for location violations (based on labels)
    if (analysis.labels && analysis.labels.labels.length > 0) {
        const labels = analysis.labels.labels.map(l => l.description.toLowerCase());
        
        const restrictedAreas = ['school', 'hospital', 'religious', 'church', 'temple', 'mosque', 'cemetery', 'park', 'playground'];
        const foundRestricted = restrictedAreas.some(area => labels.includes(area));
        
        if (foundRestricted) {
            violations.push({
                type: 'Location Violation',
                severity: 'High',
                confidence: 0.89,
                description: 'Billboard appears to be in a restricted area',
                category: 'location'
            });
            hasViolations = true;
        }
        
        // Check for traffic safety violations
        const trafficLabels = ['traffic', 'signal', 'stop', 'yield', 'intersection'];
        const foundTraffic = trafficLabels.some(label => labels.includes(label));
        
        if (foundTraffic) {
            violations.push({
                type: 'Traffic Safety Violation',
                severity: 'High',
                confidence: 0.91,
                description: 'Billboard may obstruct traffic signs or signals',
                category: 'safety'
            });
            hasViolations = true;
        }
    }

    // If no violations found, create a compliance report
    if (!hasViolations) {
        violations.push({
            type: 'Compliant',
            severity: 'None',
            confidence: 0.95,
            description: 'Billboard appears to be compliant with regulations',
            category: 'compliant'
        });
    }

    // Enhance descriptions using Gemini AI
    for (let violation of violations) {
        try {
            violation.description = await generateViolationDescription(violation, analysis);
        } catch (error) {
            console.error('❌ Failed to enhance violation description:', error);
            // Keep original description if Gemini fails
        }
    }

    return violations;
}

/**
 * Generate detailed violation report using Gemini AI
 */
app.post('/api/generate-report', async (req, res) => {
    try {
        const { violations, analysis, location, timestamp } = req.body;
        
        if (!violations || !Array.isArray(violations)) {
            return res.status(400).json({ error: 'Violations data is required' });
        }

        console.log('📋 Generating detailed violation report...');

        const prompt = `Generate a comprehensive billboard compliance violation report:

Location: ${location || 'Not specified'}
Timestamp: ${timestamp || new Date().toISOString()}

Violations Found:
${violations.map((v, i) => `${i + 1}. ${v.type} (${v.severity} severity, ${(v.confidence * 100).toFixed(1)}% confidence)
   Category: ${v.category}
   Description: ${v.description}`).join('\n\n')}

Vision API Analysis Summary:
- Text Detected: ${analysis?.text?.fullText ? `"${analysis.text.fullText.substring(0, 200)}..."` : 'None'}
- Objects Detected: ${analysis?.objects?.objects?.length || 0} objects
- Labels Identified: ${analysis?.labels?.labels?.length || 0} labels

Please provide:
1. Executive Summary (2-3 sentences)
2. Detailed Violation Analysis (each violation with explanation)
3. Compliance Recommendations (specific actions needed)
4. Risk Assessment (severity and impact)
5. Timeline for Resolution
6. Professional formatting suitable for authorities

Format as a professional compliance report.`;

        const result = await geminiModel.generateContent(prompt);
        const response = await result.response;
        const report = response.text();

        res.json({
            success: true,
            report: report,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('❌ Report generation failed:', error);
        res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        service: 'BillEye Backend',
        visionAPI: visionClient ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 BillEye Backend Server running on port ${PORT}`);
    console.log(`📱 Frontend available at: http://localhost:${PORT}`);
    console.log(`🔍 Vision API endpoint: http://localhost:${PORT}/api/analyze-billboard`);
});
