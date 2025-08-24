/**
 * Gemini API Usage Examples
 * 
 * This file demonstrates various ways to use Gemini API in your BillEye project
 * 
 * Usage: node gemini-examples.js
 */

const { 
    geminiClient,
    generateText,
    analyzeImage,
    analyzeBillboardViolation,
    generateComplianceReport
} = require('./geminiClient')

// Example 1: Basic Text Generation
async function basicTextGeneration() {
    console.log('📋 Example 1: Basic Text Generation')
    console.log('='.repeat(50))
    
    try {
        const result = await generateText('Write a brief introduction to BillEye - a billboard compliance monitoring system.')
        
        if (result.success) {
            console.log('✅ Text generation successful:')
            console.log(result.text)
        } else {
            console.log('❌ Text generation failed:', result.error)
        }
        
    } catch (error) {
        console.log('⚠️  Text generation example failed:', error.message)
    }
}

// Example 2: Billboard Analysis Prompts
async function billboardAnalysisPrompts() {
    console.log('\n📋 Example 2: Billboard Analysis Prompts')
    console.log('='.repeat(50))
    
    try {
        const prompts = [
            'What are the common violations found in outdoor billboards?',
            'How can billboard owners ensure compliance with local regulations?',
            'What are the safety considerations for billboard installations?'
        ]
        
        for (let i = 0; i < prompts.length; i++) {
            console.log(`\nPrompt ${i + 1}: ${prompts[i]}`)
            const result = await generateText(prompts[i])
            
            if (result.success) {
                console.log('✅ Response:', result.text.substring(0, 150) + '...')
            } else {
                console.log('❌ Failed:', result.error)
            }
        }
        
    } catch (error) {
        console.log('⚠️  Billboard analysis prompts failed:', error.message)
    }
}

// Example 3: Compliance Guidelines Generation
async function complianceGuidelinesGeneration() {
    console.log('\n📋 Example 3: Compliance Guidelines Generation')
    console.log('='.repeat(50))
    
    try {
        const prompt = `Generate a comprehensive compliance checklist for billboard owners in Bhubaneswar, Odisha. 
        
Include:
1. Size and dimension requirements
2. Location restrictions
3. Content guidelines
4. Safety standards
5. Renewal procedures
6. Penalty information

Format as a numbered list with clear action items.`

        const result = await generateText(prompt)
        
        if (result.success) {
            console.log('✅ Compliance guidelines generated:')
            console.log(result.text)
        } else {
            console.log('❌ Guidelines generation failed:', result.error)
        }
        
    } catch (error) {
        console.log('⚠️  Compliance guidelines generation failed:', error.message)
    }
}

// Example 4: Report Template Generation
async function reportTemplateGeneration() {
    console.log('\n📋 Example 4: Report Template Generation')
    console.log('='.repeat(50))
    
    try {
        const prompt = `Create a professional billboard violation report template for BillEye system.

The template should include:
1. Report Header (ID, Date, Inspector)
2. Location Details (Address, Coordinates, Landmark)
3. Violation Description (Type, Severity, Evidence)
4. Compliance Requirements (What needs to be fixed)
5. Timeline for Resolution
6. Contact Information
7. Supporting Documentation

Format as a structured template with placeholders.`

        const result = await generateText(prompt)
        
        if (result.success) {
            console.log('✅ Report template generated:')
            console.log(result.text)
        } else {
            console.log('❌ Template generation failed:', result.error)
        }
        
    } catch (error) {
        console.log('⚠️  Report template generation failed:', error.message)
    }
}

// Example 5: Training Content Generation
async function trainingContentGeneration() {
    console.log('\n📋 Example 5: Training Content Generation')
    console.log('='.repeat(50))
    
    try {
        const prompt = `Create a training module outline for new BillEye inspectors.

Topics should cover:
1. Introduction to Billboard Regulations
2. Common Violation Types
3. Inspection Procedures
4. Documentation Requirements
5. Safety Protocols
6. Communication Skills
7. Technology Usage

Format as a structured training outline with learning objectives.`

        const result = await generateText(prompt)
        
        if (result.success) {
            console.log('✅ Training content generated:')
            console.log(result.text)
        } else {
            console.log('❌ Training content generation failed:', result.error)
        }
        
    } catch (error) {
        console.log('⚠️  Training content generation failed:', error.message)
    }
}

// Example 6: FAQ Generation
async function faqGeneration() {
    console.log('\n📋 Example 6: FAQ Generation')
    console.log('='.repeat(50))
    
    try {
        const prompt = `Generate frequently asked questions (FAQs) for the BillEye system.

Include questions about:
1. How to report violations
2. What constitutes a violation
3. How long inspections take
4. Appeal processes
5. Contact information
6. System usage
7. Mobile app features

Format as Q&A pairs with clear, helpful answers.`

        const result = await generateText(prompt)
        
        if (result.success) {
            console.log('✅ FAQ generated:')
            console.log(result.text)
        } else {
            console.log('❌ FAQ generation failed:', result.error)
        }
        
    } catch (error) {
        console.log('⚠️  FAQ generation failed:', error.message)
    }
}

// Example 7: Integration Ideas
async function integrationIdeas() {
    console.log('\n📋 Example 7: Integration Ideas')
    console.log('='.repeat(50))
    
    try {
        const prompt = `Suggest innovative ways to integrate Gemini AI with the BillEye system.

Consider:
1. Automated violation detection
2. Smart reporting suggestions
3. Predictive compliance analysis
4. Natural language queries
5. Automated documentation
6. Training and education
7. Customer support

Provide specific implementation ideas with benefits.`

        const result = await generateText(prompt)
        
        if (result.success) {
            console.log('✅ Integration ideas generated:')
            console.log(result.text)
        } else {
            console.log('❌ Integration ideas generation failed:', result.error)
        }
        
    } catch (error) {
        console.log('⚠️  Integration ideas generation failed:', error.message)
    }
}

// Main function to run all examples
async function runAllExamples() {
    console.log('🚀 Gemini API Integration Examples for BillEye\n')
    
    await basicTextGeneration()
    await billboardAnalysisPrompts()
    await complianceGuidelinesGeneration()
    await reportTemplateGeneration()
    await trainingContentGeneration()
    await faqGeneration()
    await integrationIdeas()
    
    console.log('\n🎉 All examples completed!')
    console.log('\n💡 These examples show how Gemini AI can enhance your BillEye system with:')
    console.log('   - Automated content generation')
    console.log('   - Compliance assistance')
    console.log('   - Training and documentation')
    console.log('   - Smart reporting features')
    console.log('   - Customer support automation')
}

// Run examples if this script is executed directly
if (require.main === module) {
    runAllExamples().catch(error => {
        console.error('❌ Examples execution failed:', error)
        process.exit(1)
    })
}

module.exports = {
    basicTextGeneration,
    billboardAnalysisPrompts,
    complianceGuidelinesGeneration,
    reportTemplateGeneration,
    trainingContentGeneration,
    faqGeneration,
    integrationIdeas
}
