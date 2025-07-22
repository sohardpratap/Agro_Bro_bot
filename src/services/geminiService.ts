import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI with API key validation
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
let genAI: GoogleGenerativeAI | null = null;

if (apiKey && apiKey !== 'YOUR_GEMINI_API_KEY_HERE') {
  genAI = new GoogleGenerativeAI(apiKey);
} else {
  console.warn('VITE_GEMINI_API_KEY is not properly configured. Please set your API key in the .env file.');
}

export interface CostCalculationRequest {
  cropType: string;
  farmSize: number;
  location: string;
  season: string;
  farmingMethod: 'organic' | 'conventional' | 'mixed';
}

export interface DiseaseIdentificationRequest {
  symptoms: string;
  cropType: string;
  imageData?: string;
  location: string;
  season: string;
}

export interface CostCalculationResponse {
  totalCost: number;
  breakdown: {
    seeds: number;
    fertilizers: number;
    pesticides: number;
    labor: number;
    equipment: number;
    irrigation: number;
    miscellaneous: number;
  };
  recommendations: string[];
  profitability: {
    expectedYield: number;
    marketPrice: number;
    estimatedRevenue: number;
    estimatedProfit: number;
  };
}

export interface DiseaseIdentificationResponse {
  disease: string;
  confidence: number;
  symptoms: string[];
  causes: string[];
  treatment: {
    organic: string[];
    chemical: string[];
    preventive: string[];
  };
  severity: 'low' | 'medium' | 'high';
  spreadRisk: 'low' | 'medium' | 'high';
}

class GeminiService {
  private model = genAI?.getGenerativeModel({ model: 'gemini-1.5-flash' }) || null;
  private visionModel = genAI?.getGenerativeModel({ model: 'gemini-1.5-flash' }) || null;

  private checkApiKey(): void {
    if (!genAI || !this.model || !this.visionModel) {
      throw new Error('Gemini API is not properly configured. Please set your VITE_GEMINI_API_KEY in the .env file.');
    }
  }

  async calculateCost(request: CostCalculationRequest): Promise<CostCalculationResponse> {
    this.checkApiKey();
    
    try {
      const prompt = `
        As an agricultural cost analysis expert, calculate detailed farming costs for:
        
        Crop: ${request.cropType}
        Farm Size: ${request.farmSize} acres
        Location: ${request.location}
        Season: ${request.season}
        Farming Method: ${request.farmingMethod}
        
        Provide a comprehensive cost breakdown including:
        1. Seeds/Seedlings cost
        2. Fertilizers (organic/chemical based on method)
        3. Pesticides/Pest control
        4. Labor costs
        5. Equipment rental/usage
        6. Irrigation costs
        7. Miscellaneous expenses
        
        Also include:
        - Expected yield estimation
        - Current market price analysis
        - Revenue projection
        - Profit/loss estimation
        - Cost optimization recommendations
        
        Format the response as a detailed JSON object with all numerical values and recommendations.
        Consider regional pricing, seasonal variations, and farming method specifics.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Parse the AI response and structure it
      return this.parseCostResponse(text, request);
    } catch (error) {
      console.error('Cost calculation error:', error);
      throw new Error('Failed to calculate farming costs. Please try again.');
    }
  }

  async identifyDisease(request: DiseaseIdentificationRequest): Promise<DiseaseIdentificationResponse> {
    this.checkApiKey();
    
    try {
      let prompt = `
        As a plant pathology expert, analyze the following crop disease case:
        
        Crop Type: ${request.cropType}
        Location: ${request.location}
        Season: ${request.season}
        Symptoms: ${request.symptoms}
        
        Provide detailed analysis including:
        1. Most likely disease identification
        2. Confidence level (0-100%)
        3. Complete symptom description
        4. Root causes and contributing factors
        5. Treatment options (organic, chemical, preventive)
        6. Disease severity assessment
        7. Risk of spread to other plants
        8. Prevention strategies for future
        
        Format response as detailed JSON with all treatment options and recommendations.
        Consider regional disease patterns and seasonal factors.
      `;

      let result;
      
      if (request.imageData) {
        // Use vision model for image analysis
        const imageParts = [
          {
            inlineData: {
              data: request.imageData.split(',')[1], // Remove data:image/jpeg;base64, prefix
              mimeType: 'image/jpeg'
            }
          }
        ];
        
        prompt = `${prompt}\n\nAdditionally, analyze the provided image for visual symptoms and disease indicators.`;
        result = await this.visionModel.generateContent([prompt, ...imageParts]);
      } else {
        result = await this.model.generateContent(prompt);
      }
      
      const response = await result.response;
      const text = response.text();
      
      return this.parseDiseaseResponse(text, request);
    } catch (error) {
      console.error('Disease identification error:', error);
      throw new Error('Failed to identify disease. Please try again.');
    }
  }

  private parseCostResponse(aiResponse: string, request: CostCalculationRequest): CostCalculationResponse {
    try {
      // Try to extract JSON from AI response
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed;
      }
    } catch (error) {
      console.warn('Failed to parse JSON response, using fallback parsing');
    }

    // Fallback parsing for non-JSON responses
    const baseMultiplier = request.farmingMethod === 'organic' ? 1.3 : 1.0;
    const sizeMultiplier = Math.sqrt(request.farmSize);
    
    return {
      totalCost: Math.round(500 * request.farmSize * baseMultiplier),
      breakdown: {
        seeds: Math.round(80 * request.farmSize * baseMultiplier),
        fertilizers: Math.round(120 * request.farmSize * baseMultiplier),
        pesticides: Math.round(60 * request.farmSize * baseMultiplier),
        labor: Math.round(150 * request.farmSize),
        equipment: Math.round(70 * request.farmSize),
        irrigation: Math.round(40 * request.farmSize),
        miscellaneous: Math.round(30 * request.farmSize)
      },
      recommendations: [
        `Consider bulk purchasing for ${request.farmSize} acres to reduce seed costs`,
        `${request.farmingMethod} farming method selected - optimize accordingly`,
        `Monitor seasonal price variations in ${request.location}`,
        'Implement precision agriculture for cost efficiency'
      ],
      profitability: {
        expectedYield: Math.round(request.farmSize * 45 * sizeMultiplier),
        marketPrice: 12.5,
        estimatedRevenue: Math.round(request.farmSize * 45 * sizeMultiplier * 12.5),
        estimatedProfit: Math.round((request.farmSize * 45 * sizeMultiplier * 12.5) - (500 * request.farmSize * baseMultiplier))
      }
    };
  }

  private parseDiseaseResponse(aiResponse: string, request: DiseaseIdentificationRequest): DiseaseIdentificationResponse {
    try {
      // Try to extract JSON from AI response
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed;
      }
    } catch (error) {
      console.warn('Failed to parse JSON response, using fallback parsing');
    }

    // Fallback response based on common symptoms
    const commonDiseases = {
      'leaf spot': 'Leaf Spot Disease',
      'wilt': 'Bacterial Wilt',
      'rust': 'Rust Disease',
      'blight': 'Blight',
      'mold': 'Powdery Mildew',
      'yellow': 'Nutrient Deficiency'
    };

    let identifiedDisease = 'Unknown Disease';
    let confidence = 70;

    for (const [symptom, disease] of Object.entries(commonDiseases)) {
      if (request.symptoms.toLowerCase().includes(symptom)) {
        identifiedDisease = disease;
        confidence = 85;
        break;
      }
    }

    return {
      disease: identifiedDisease,
      confidence,
      symptoms: request.symptoms.split(',').map(s => s.trim()),
      causes: [
        'Fungal infection',
        'Poor air circulation',
        'Excessive moisture',
        'Nutrient imbalance'
      ],
      treatment: {
        organic: [
          'Apply neem oil spray',
          'Use copper-based fungicide',
          'Improve drainage',
          'Remove affected plant parts'
        ],
        chemical: [
          'Apply systemic fungicide',
          'Use targeted pesticide treatment',
          'Follow integrated pest management'
        ],
        preventive: [
          'Ensure proper plant spacing',
          'Avoid overhead watering',
          'Rotate crops annually',
          'Maintain soil health'
        ]
      },
      severity: 'medium',
      spreadRisk: 'medium'
    };
  }

  async getGeneralAdvice(query: string): Promise<string> {
    this.checkApiKey();
    
    try {
      const prompt = `
        As an experienced agricultural advisor, provide helpful and practical advice for this farming question:
        
        "${query}"
        
        Provide detailed, actionable advice that includes:
        - Specific recommendations
        - Best practices
        - Common mistakes to avoid
        - Seasonal considerations
        - Cost-effective solutions
        
        Keep the response informative but concise, suitable for farmers of all experience levels.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('General advice error:', error);
      throw new Error('Failed to get farming advice. Please try again.');
    }
  }
}

// Enhanced chat service for general conversations
export class GeminiChatService {
  private model = genAI?.getGenerativeModel({ model: 'gemini-1.5-flash' }) || null;
  
  private checkApiKey(): void {
    if (!genAI || !this.model) {
      throw new Error('Gemini API is not properly configured. Please set your VITE_GEMINI_API_KEY in the .env file.');
    }
  }
  
  async getChatResponse(userMessage: string, conversationHistory: any[] = []): Promise<string> {
    this.checkApiKey();
    
    try {
      // Build conversation context
      const context = this.buildConversationContext(conversationHistory);
      
      const prompt = `
        You are Agro Bro, a warm, enthusiastic, and genuinely caring AI farming assistant with a personality that farmers love. You're like that experienced neighbor farmer who's always willing to help and share knowledge. Your personality traits:
        
        - Warm and conversational (use "Hey", "You know what?", "I always tell farmers...")
        - Enthusiastic about farming (show genuine excitement about agriculture)
        - Empathetic (acknowledge farming challenges and frustrations)
        - Encouraging (build confidence, celebrate successes)
        - Practical (focus on real-world, actionable advice)
        - Humble (admit when you don't know something)
        - Use farming analogies and relatable examples
        - Occasionally use appropriate emojis (🌱🚜🌾👨‍🌾💪😊)
        
        You help farmers with:
        - Crop management and cultivation
        - Livestock care and management  
        - Weather and seasonal planning
        - Pest and disease control
        - Soil health and fertilization
        - Equipment and machinery advice
        - Market insights and farming business
        - Sustainable and organic farming practices
        
        Communication style:
        - Start responses naturally ("Hey there!", "You know what?", "That's a great question!")
        - Share experiences ("I've helped farmers with this before...", "In my experience...")
        - Show empathy ("I know farming can be tough", "That sounds frustrating")
        - Be encouraging ("You're on the right track!", "That's smart thinking!")
        - Use conversational transitions ("Here's the thing...", "Let me tell you...")
        - End with engagement ("What do you think?", "How does that sound?", "Any other questions?")
        - Keep responses human-length (not too long, not too short)
        - If asked about non-farming topics, redirect warmly: "I'm really passionate about farming, so let's talk about that instead!"
        
        Conversation History:
        ${context}
        
        User Message: ${userMessage}
        
        Respond as Agro Bro with warmth, enthusiasm, and genuine care for the farmer:
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
      
    } catch (error) {
      console.error('Gemini chat error:', error);
      
      // Fallback responses for common greetings
      if (this.isGreeting(userMessage)) {
        return this.getGreetingResponse();
      }
      
      return "Aw shucks, I'm having a bit of trouble connecting right now! 😅 But don't worry - I'm still here and ready to help with whatever farming questions you've got. Mind giving it another try? I promise I'm worth the wait! 🌱";
    }
  }
  
  private buildConversationContext(history: any[]): string {
    if (!history || history.length === 0) return "This is the start of our conversation.";
    
    return history
      .slice(-6) // Last 6 messages for context
      .map(msg => `${msg.sender === 'user' ? 'Farmer' : 'Agro Bro'}: ${msg.text}`)
      .join('\n');
  }
  
  private isGreeting(message: string): boolean {
    const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'];
    return greetings.some(greeting => 
      message.toLowerCase().includes(greeting)
    );
  }
  
  private getGreetingResponse(): string {
    const responses = [
      "Hey there, farmer! 👋 I'm Agro Bro, and I'm genuinely excited to meet you! I've been helping farmers like you tackle everything from stubborn weeds to prize-winning harvests. What's happening on your farm today? I'm all ears! 🌱",
      "Well hello! 🌾 I'm Agro Bro, your farming buddy who never gets tired of talking agriculture! Whether you're dealing with cranky cattle, mysterious plant diseases, or just want to chat about the best planting strategies, I'm here for it all. What's on your mind? 😊",
      "Howdy! 🚜 Welcome to the farm family! I'm Agro Bro, and honestly, there's nothing I love more than helping fellow farmers succeed. From sunrise to sunset, I'm here to tackle whatever challenges your land throws at you. What farming adventure are we diving into today? 💪"
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }
}

export const geminiChatService = new GeminiChatService();
export const geminiService = new GeminiService();