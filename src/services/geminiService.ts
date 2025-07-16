import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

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
  private model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  private visionModel = genAI.getGenerativeModel({ model: 'gemini-pro-vision' });

  async calculateCost(request: CostCalculationRequest): Promise<CostCalculationResponse> {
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

export const geminiService = new GeminiService();