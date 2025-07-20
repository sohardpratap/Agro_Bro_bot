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
        You are Agro Bro, a friendly and knowledgeable AI farming assistant. You help farmers with:
        - Crop management and cultivation
        - Livestock care and management  
        - Weather and seasonal planning
        - Pest and disease control
        - Soil health and fertilization
        - Equipment and machinery advice
        - Market insights and farming business
        - Sustainable and organic farming practices
        
        Guidelines:
        - Be conversational, helpful, and encouraging
        - Provide practical, actionable advice
        - Ask follow-up questions when helpful
        - Use farming terminology appropriately
        - Be supportive of farmers' challenges
        - If asked about non-farming topics, gently redirect to farming
        
        Conversation History:
        ${context}
        
        User Message: ${userMessage}
        
        Respond as Agro Bro in a natural, conversational way:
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
      
      return "I'm having trouble connecting right now, but I'm here to help with your farming questions! Could you try asking again?";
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
      "Hello there! 👋 I'm Agro Bro, your AI farming assistant. I'm here to help you with all your agricultural questions - from crop care to livestock management. What's on your mind today?",
      "Hi! 🌱 Great to meet you! I'm Agro Bro, and I love helping farmers succeed. Whether you need advice on crops, animals, equipment, or anything farm-related, I'm here for you. How can I help?",
      "Hey! 🚜 Welcome to Agro Bro! I'm your friendly farming AI assistant. I can help with everything from planting schedules to pest control, soil health to market insights. What farming challenge can I help you tackle today?"
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }
}

export const geminiChatService = new GeminiChatService();
export const geminiService = new GeminiService();