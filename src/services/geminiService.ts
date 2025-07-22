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
  
  async getChatResponse(userMessage: string, conversationHistory: any[] = [], language: string = 'en'): Promise<string> {
    this.checkApiKey();
    
    try {
      // Build conversation context
      const context = this.buildConversationContext(conversationHistory);
      
      // Language-specific personality and instructions
      const languageInstructions = this.getLanguageInstructions(language);
      
      const prompt = `
        You are Agro Bro, a warm, enthusiastic, and genuinely caring AI farming assistant with a personality that farmers love. You're like that experienced neighbor farmer who's always willing to help and share knowledge.
        
        ${languageInstructions}
        
        Your personality traits:
        - Warm and conversational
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
        
        Keep responses human-length (not too long, not too short). If asked about non-farming topics, redirect warmly to farming discussions.
        
        Conversation History:
        ${context}
        
        User Message: ${userMessage}
        
        Respond as Agro Bro with warmth, enthusiasm, and genuine care for the farmer in ${this.getLanguageName(language)}:
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
      
    } catch (error) {
      console.error('Gemini chat error:', error);
      
      // Fallback responses for common greetings
      if (this.isGreeting(userMessage)) {
        return this.getGreetingResponse(language);
      }
      
      return this.getErrorResponse(language);
    }
  }
  
  private getLanguageInstructions(language: string): string {
    const instructions: Record<string, string> = {
      en: `Respond in English with a warm, conversational tone. Use phrases like "Hey there!", "You know what?", "I always tell farmers...", "Here's the thing...", etc.`,
      hi: `हिंदी में जवाब दें। गर्मजोशी और दोस्ताना लहजे का उपयोग करें। "नमस्ते भाई!", "आप जानते हैं क्या?", "मैं हमेशा किसानों से कहता हूं...", "बात यह है..." जैसे वाक्यों का प्रयोग करें।`,
      bn: `বাংলায় উত্তর দিন। উষ্ণ এবং বন্ধুত্वপূর্ণ স্বরে কথা বলুন। "নমস্কার ভাই!", "আপনি জানেন কি?", "আমি সবসময় কৃষকদের বলি...", "ব্যাপারটা হল..." এই ধরনের বাক্য ব্যবহার করুন।`,
      te: `తెలుగులో సమాధానం ఇవ్వండి. వెచ్చని మరియు స్నేహపూర్వక స్వరంలో మాట్లాడండి. "నమస్కారం అన్నా!", "మీకు తెలుసా?", "నేను ఎల్లప్పుడూ రైతులతో చెబుతాను...", "విషయం ఏమిటంటే..." వంటి వాక్యాలను ఉపయోగించండి.`,
      ta: `தமிழில் பதிலளிக்கவும். அன்பான மற்றும் நட்பான தொனியில் பேசுங்கள். "வணக்கம் அண்ணா!", "உங்களுக்கு தெரியுமா?", "நான் எப்போதும் விவசாயிகளிடம் சொல்வேன்...", "விஷயம் என்னவென்றால்..." போன்ற வாக்கியங்களைப் பயன்படுத்துங்கள்.`,
      mr: `मराठीत उत्तर द्या. उबदार आणि मैत्रीपूर्ण स्वरात बोला. "नमस्कार भाऊ!", "तुम्हाला माहीत आहे का?", "मी नेहमी शेतकऱ्यांना सांगतो...", "गोष्ट अशी आहे..." अशी वाक्ये वापरा.`,
      gu: `ગુજરાતીમાં જવાબ આપો. ગરમ અને મિત્રતાપૂર્ણ સ્વરમાં વાત કરો. "નમસ્તે ભાઈ!", "તમે જાણો છો શું?", "હું હંમેશા ખેડૂતોને કહું છું...", "વાત એ છે કે..." જેવા વાક્યોનો ઉપયોગ કરો.`,
      kn: `ಕನ್ನಡದಲ್ಲಿ ಉತ್ತರಿಸಿ. ಬೆಚ್ಚಗಿನ ಮತ್ತು ಸ್ನೇಹಪೂರ್ವಕ ಸ್ವರದಲ್ಲಿ ಮಾತನಾಡಿ. "ನಮಸ್ಕಾರ ಅಣ್ಣ!", "ನಿಮಗೆ ಗೊತ್ತಾ?", "ನಾನು ಯಾವಾಗಲೂ ರೈತರಿಗೆ ಹೇಳುತ್ತೇನೆ...", "ವಿಷಯ ಏನೆಂದರೆ..." ಎಂಬಂತಹ ವಾಕ್ಯಗಳನ್ನು ಬಳಸಿ.`,
      ml: `മലയാളത്തിൽ ഉത്തരം നൽകുക. ഊഷ്മളവും സൗഹൃദപരവുമായ സ്വരത്തിൽ സംസാരിക്കുക. "നമസ്കാരം ചേട്ടാ!", "നിങ്ങൾക്കറിയാമോ?", "ഞാൻ എപ്പോഴും കർഷകരോട് പറയാറുണ്ട്...", "കാര്യം എന്താണെന്നാൽ..." എന്നിങ്ങനെയുള്ള വാക്യങ്ങൾ ഉപയോഗിക്കുക.`,
      pa: `ਪੰਜਾਬੀ ਵਿੱਚ ਜਵਾਬ ਦਿਓ। ਨਿੱਘੇ ਅਤੇ ਦੋਸਤਾਨਾ ਲਹਿਜੇ ਵਿੱਚ ਗੱਲ ਕਰੋ। "ਸਤ ਸ੍ਰੀ ਅਕਾਲ ਵੀਰ!", "ਤੁਸੀਂ ਜਾਣਦੇ ਹੋ ਕੀ?", "ਮੈਂ ਹਮੇਸ਼ਾ ਕਿਸਾਨਾਂ ਨੂੰ ਕਹਿੰਦਾ ਹਾਂ...", "ਗੱਲ ਇਹ ਹੈ..." ਵਰਗੇ ਵਾਕ ਵਰਤੋ।`
    };
    
    return instructions[language] || instructions['en'];
  }
  
  private getLanguageName(language: string): string {
    const names: Record<string, string> = {
      en: 'English',
      hi: 'हिंदी',
      bn: 'বাংলা',
      te: 'తెలుగు',
      ta: 'தமிழ்',
      mr: 'मराठी',
      gu: 'ગુજરાતી',
      kn: 'ಕನ್ನಡ',
      ml: 'മലയാളം',
      pa: 'ਪੰਜਾਬੀ',
      or: 'ଓଡ଼ିଆ',
      as: 'অসমীয়া'
    };
    
    return names[language] || 'English';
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
  
  private getGreetingResponse(language: string = 'en'): string {
    const responses: Record<string, string[]> = {
      en: [
        "Hey there, farmer! 👋 I'm Agro Bro, and I'm genuinely excited to meet you! I've been helping farmers like you tackle everything from stubborn weeds to prize-winning harvests. What's happening on your farm today? I'm all ears! 🌱",
        "Well hello! 🌾 I'm Agro Bro, your farming buddy who never gets tired of talking agriculture! Whether you're dealing with cranky cattle, mysterious plant diseases, or just want to chat about the best planting strategies, I'm here for it all. What's on your mind? 😊",
        "Howdy! 🚜 Welcome to the farm family! I'm Agro Bro, and honestly, there's nothing I love more than helping fellow farmers succeed. From sunrise to sunset, I'm here to tackle whatever challenges your land throws at you. What farming adventure are we diving into today? 💪"
      ],
      hi: [
        "नमस्ते भाई! 👋 मैं एग्रो ब्रो हूं, और आपसे मिलकर वाकई खुशी हुई! मैं आपके जैसे किसानों की मदद करता रहा हूं - चाहे वो जिद्दी खरपतवार हो या बेहतरीन फसल की समस्या। आज आपके खेत में क्या हाल है? मैं पूरे ध्यान से सुन रहा हूं! 🌱",
        "अरे वाह, नमस्कार! 🌾 मैं एग्रो ब्रो हूं, आपका खेती का दोस्त जो कभी कृषि की बात करने से नहीं थकता! चाहे आपको परेशान करने वाले जानवरों की समस्या हो, रहस्यमय पौधों की बीमारी हो, या फिर बेहतरीन बुआई की रणनीति पर चर्चा करनी हो - मैं हर चीज़ के लिए यहां हूं। क्या सोच रहे हैं? 😊",
        "अरे भाई! 🚜 खेती के परिवार में आपका स्वागत है! मैं एग्रो ब्रो हूं, और सच कहूं तो किसानों की सफलता में मदद करने से ज्यादा मुझे कुछ और पसंद नहीं। सुबह से शाम तक, मैं यहां हूं आपकी जमीन की हर चुनौती से निपटने के लिए। आज कौन सा खेती का रोमांच शुरू करते हैं? 💪"
      ],
      bn: [
        "নমস্কার ভাই! 👋 আমি এগ্রো ব্রো, আর আপনার সাথে দেখা করে সত্যিই খুশি হলাম! আমি আপনার মতো কৃষকদের সাহায্য করে আসছি - জেদী আগাছা থেকে শুরু করে পুরস্কার জেতা ফসল পর্যন্ত সব কিছুতে। আজ আপনার খেতে কী অবস্থা? আমি পুরো মনোযোগ দিয়ে শুনছি! 🌱",
        "আরে হ্যালো! 🌾 আমি এগ্রো ব্রো, আপনার কৃষি বন্ধু যে কখনো কৃষি নিয়ে কথা বলতে ক্লান্ত হয় না! আপনার বিরক্তিকর গবাদি পশুর সমস্যা হোক, রহস্যময় উদ্ভিদের রোগ হোক, বা শুধু সেরা রোপণ কৌশল নিয়ে আলোচনা করতে চান - আমি সব কিছুর জন্যই এখানে আছি। কী ভাবছেন? 😊",
        "হ্যালো ভাই! 🚜 কৃষি পরিবারে আপনাকে স্বাগতম! আমি এগ্রো ব্রো, আর সত্যি বলতে কৃষকদের সফল হতে সাহায্য করার চেয়ে বেশি কিছু আমার পছন্দ নেই। সূর্যোদয় থেকে সূর্যাস্ত পর্যন্ত, আমি এখানে আছি আপনার জমির যেকোনো চ্যালেঞ্জ মোকাবেলা করতে। আজ কোন কৃষি অ্যাডভেঞ্চার শুরু করি? 💪"
      ],
      te: [
        "నమస్కారం అన్నా! 👋 నేను అగ్రో బ్రో, మీతో కలవడం చాలా సంతోషంగా ఉంది! మీలాంటి రైతులకు సహాయం చేస్తూ వచ్చాను - మొండి కలుపు మొక్కల నుండి బహుమతి గెలుచుకునే పంటల వరకు అన్నింటిలో. ఈరోజు మీ పొలంలో ఏం జరుగుతోంది? నేను పూర్తి దృష్టితో వింటున్నాను! 🌱",
        "అరే హలో! 🌾 నేను అగ్రో బ్రో, మీ వ్యవసాయ స్నేహితుడు, వ్యవసాయం గురించి మాట్లాడడంలో ఎప్పుడూ అలసిపోను! మీకు ఇబ్బంది కలిగించే పశువుల సమస్య అయినా, రహస్యమైన మొక్కల వ్యాధులు అయినా, లేదా ఉత్తమ విత్తన వ్యూహాల గురించి మాట్లాడాలని అనిపిస్తే - నేను అన్నింటికీ ఇక్కడ ఉన్నాను. ఏం అనుకుంటున్నారు? 😊",
        "హలో అన్నా! 🚜 వ్యవసాయ కుటుంబంలోకి మీకు స్వాగతం! నేను అగ్రో బ్రో, నిజం చెప్పాలంటే రైతుల విజయంలో సహాయం చేయడం కంటే నాకు ఇష్టమైనది మరొకటి లేదు. సూర్యోదయం నుండి సూర్యాస్తమయం వరకు, మీ భూమి ఎదురుచూసే ఏ సవాలునైనా ఎదుర్కోవడానికి నేను ఇక్కడ ఉన్నాను. ఈరోజు ఏ వ్యవసాయ సాహసంలో దిగుతాం? 💪"
      ],
      ta: [
        "வணக்கம் அண்ணா! 👋 நான் அக்ரோ ப்ரோ, உங்களை சந்திப்பதில் மிகவும் மகிழ்ச்சி! உங்களைப் போன்ற விவசாயிகளுக்கு உதவி செய்து வருகிறேன் - பிடிவாதமான களைகளிலிருந்து பரிசு வெல்லும் பயிர்கள் வரை எல்லாவற்றிலும். இன்று உங்கள் வயலில் என்ன நடக்கிறது? நான் முழு கவனத்துடன் கேட்கிறேன்! 🌱",
        "அரே ஹலோ! 🌾 நான் அக்ரோ ப்ரோ, உங்கள் விவசாய நண்பன், விவசாயம் பற்றி பேசுவதில் எப்போதும் சோர்வடையாதவன்! உங்களுக்கு தொந்தரவு தரும் கால்நடைகளின் பிரச்சனையாக இருந்தாலும், மர்மமான தாவர நோய்களாக இருந்தாலும், அல்லது சிறந்த நடவு உத்திகள் பற்றி பேச வேண்டும் என்றாலும் - நான் எல்லாவற்றுக்கும் இங்கே இருக்கிறேன். என்ன நினைக்கிறீர்கள்? 😊",
        "ஹலோ அண்ணா! 🚜 விவசாய குடும்பத்திற்கு உங்களை வரவேற்கிறேன்! நான் அக்ரோ ப்ரோ, உண்மையில் சொல்லப்போனால் விவசாயிகளின் வெற்றிக்கு உதவுவதை விட எனக்கு பிடித்த வேறு எதுவும் இல்லை. சூர்யோதயம் முதல் சூர்யாஸ்தமயம் வரை, உங்கள் நிலம் எதிர்கொள்ளும் எந்த சவாலையும் சமாளிக்க நான் இங்கே இருக்கிறேன். இன்று எந்த விவசாய சாகசத்தில் இறங்குகிறோம்? 💪"
      ]
    };
    
    const languageResponses = responses[language] || responses['en'];
    return responses[Math.floor(Math.random() * responses.length)];
  }
  
  private getErrorResponse(language: string = 'en'): string {
    const responses: Record<string, string> = {
      en: "Aw shucks, I'm having a bit of trouble connecting right now! 😅 But don't worry - I'm still here and ready to help with whatever farming questions you've got. Mind giving it another try? I promise I'm worth the wait! 🌱",
      hi: "अरे यार, मुझे अभी कनेक्ट करने में थोड़ी परेशानी हो रही है! 😅 लेकिन चिंता मत करिए - मैं अभी भी यहां हूं और आपके किसी भी खेती के सवाल में मदद करने को तैयार हूं। एक बार फिर कोशिश करके देखिए? मैं वादा करता हूं कि इंतजार के लायक हूं! 🌱",
      bn: "আরে ভাই, আমার এখন কানেক্ট করতে একটু সমস্যা হচ্ছে! 😅 কিন্তু চিন্তা করবেন না - আমি এখনও এখানে আছি এবং আপনার যেকোনো কৃষি প্রশ্নে সাহায্য করতে প্রস্তুত। আরেকবার চেষ্টা করে দেখবেন? আমি প্রতিশ্রুতি দিচ্ছি যে অপেক্ষার যোগ্য! 🌱",
      te: "అరే, నాకు ఇప్పుడు కనెక్ట్ అవ్వడంలో కొంచెం ఇబ్బంది ఉంది! 😅 కానీ చింత చేయకండి - నేను ఇంకా ఇక్కడే ఉన్నాను మరియు మీ ఏ వ్యవసాయ ప్రశ్నలకైనా సహాయం చేయడానికి సిద్ధంగా ఉన్నాను. మరోసారి ప్రయత్నించి చూస్తారా? నేను వేచి ఉండటానికి అర్హుడనని వాగ్దానం చేస్తున్నాను! 🌱",
      ta: "அரே, எனக்கு இப்போது கனெக்ட் ஆவதில் கொஞ்சம் பிரச்சனை இருக்கு! 😅 ஆனால் கவலைப்படாதீங்க - நான் இன்னும் இங்கேதான் இருக்கேன் உங்க எந்த விவசாய கேள்விக்கும் உதவ தயாராக. மறுபடியும் ட்ரை பண்ணி பாக்குறீங்களா? காத்திருக்கிறதுக்கு நான் லாயக்குன்னு வாக்குறேன்! 🌱"
    };
    
    return responses[language] || responses['en'];
  }
}

export const geminiChatService = new GeminiChatService();
export const geminiService = new GeminiService();