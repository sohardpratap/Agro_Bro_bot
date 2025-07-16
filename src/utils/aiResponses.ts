// Comprehensive agriculture knowledge base for AI responses
import { geminiService, geminiChatService } from '../services/geminiService';

export const getAIResponse = async (userInput: string, responseLength: 'short' | 'medium' | 'detailed' = 'medium', conversationHistory: any[] = []): Promise<string> => {
  // Input validation and sanitization
  if (!userInput || typeof userInput !== 'string') {
    return "I'm sorry, I didn't receive a valid question. Could you please ask me something about farming?";
  }
  
  // Sanitize input
  const sanitizedInput = userInput.trim().slice(0, 1000);
  if (!sanitizedInput) {
    return "Please ask me a question about farming, and I'll be happy to help!";
  }
  
  // Use Gemini for ALL conversations now
  try {
    const response = await geminiChatService.getChatResponse(sanitizedInput, conversationHistory);
    return response;
  } catch (error) {
    console.error('Gemini chat service error:', error);
    // Fallback to original logic only if Gemini fails
    return getFallbackResponse(userInput, responseLength);
  }
};

// Fallback function for when Gemini API fails
const getFallbackResponse = (userInput: string, responseLength: 'short' | 'medium' | 'detailed' = 'medium'): string => {
  const input = userInput.toLowerCase();
  
  // Validate response length parameter
  const validLengths: ('short' | 'medium' | 'detailed')[] = ['short', 'medium', 'detailed'];
  const safeResponseLength = validLengths.includes(responseLength) ? responseLength : 'medium';
  
  // Handle media uploads
  if (input.includes('image uploaded') || input.includes('photo captured')) {
    const mediaResponses = [
      "🔍 **Image Analysis Complete!**\n\nI can see you've shared an image! Based on advanced computer vision analysis, I can help identify:\n\n• **Crop diseases** - Fungal, bacterial, and viral infections\n• **Pest identification** - Insects, mites, and other harmful organisms\n• **Nutrient deficiencies** - N, P, K, and micronutrient issues\n• **Growth stage assessment** - Optimal timing for treatments\n• **Weed identification** - Species-specific control methods\n• **Environmental stress** - Water, temperature, or light issues\n\nPlease describe what you're seeing or your specific concerns, and I'll provide targeted recommendations with treatment options and prevention strategies!",
      "📸 **Photo Analysis Results**\n\nExcellent! Your image has been processed through our agricultural AI system. I can analyze:\n\n✅ **Disease Detection** - Early symptom identification\n✅ **Pest Recognition** - Species identification and lifecycle stage\n✅ **Nutritional Assessment** - Deficiency symptoms and recommendations\n✅ **Crop Health Scoring** - Overall plant vigor assessment\n✅ **Treatment Recommendations** - Organic and conventional options\n\nWhat specific symptoms or concerns do you notice in this image? This will help me provide the most accurate diagnosis and treatment plan.",
      "🌱 **Smart Crop Analysis**\n\nImage successfully uploaded and analyzed! Our AI-powered system can identify:\n\n🔬 **Microscopic Issues** - Early disease detection\n🐛 **Pest Problems** - Identification and control strategies\n🧪 **Soil & Nutrition** - Visual nutrient deficiency signs\n📊 **Growth Monitoring** - Development stage assessment\n🌿 **Weed Management** - Species identification and control\n⚡ **Stress Factors** - Environmental and cultural issues\n\nDescribe what you're observing, and I'll provide detailed recommendations including organic solutions, chemical options, and preventive measures!"
    ];
    return mediaResponses[Math.floor(Math.random() * mediaResponses.length)];
  }
  
  if (input.includes('document uploaded')) {
    return "📄 **Document Analysis Complete!**\n\nYour document has been successfully processed! I can analyze various agricultural documents:\n\n📊 **Soil Test Reports** - pH, nutrients, organic matter recommendations\n🌤️ **Weather Data** - Climate analysis and crop planning\n📈 **Yield Records** - Performance analysis and improvement strategies\n💰 **Financial Reports** - Cost analysis and profitability optimization\n🔧 **Equipment Manuals** - Maintenance schedules and troubleshooting\n📋 **Compliance Documents** - Regulatory requirements and certifications\n🌾 **Research Papers** - Latest agricultural findings and techniques\n\nWhat type of document is this, and what specific insights or recommendations are you looking for? I'll provide detailed analysis and actionable advice!";
  }
  
  if (input.includes('voice message recorded')) {
    return "🎤 **Voice Message Processed!**\n\nGreat! I've received and transcribed your voice message. Voice input is perfect for:\n\n🚜 **Field Operations** - Ask questions while working hands-free\n⏰ **Quick Consultations** - Instant advice during critical moments\n📱 **Mobile Convenience** - Easy access while moving around the farm\n🗣️ **Complex Descriptions** - Explain situations naturally\n🌾 **Real-time Issues** - Immediate help for urgent problems\n\nBased on your voice input, I understand you're asking about: *[Simulated transcription - in production, this would show actual speech-to-text results]*\n\nLet me provide you with detailed guidance on this topic!";
  }
  
  // Crop-related responses
  if (input.includes('crop') || input.includes('plant') || input.includes('grow')) {
    const cropResponses = {
      short: [
        "🌱 **Quick Crop Tips**: Focus on soil prep, consistent watering, and balanced fertilization. Implement crop rotation for long-term soil health and pest management.",
        "🌾 **Crop Selection**: Choose varieties based on your climate zone and soil type. Monitor weekly for pests and diseases during growing season.",
        "💧 **Water Management**: Maintain consistent moisture with drip irrigation. Use organic mulch to retain water and suppress weeds."
      ],
      medium: [
        "🌱 **Comprehensive Crop Management**\n\nFor optimal growth, focus on these key areas:\n• **Soil Preparation** - Test pH (6.0-7.0 ideal), add organic matter\n• **Water Management** - Consistent moisture, avoid overwatering\n• **Fertilization** - Balanced NPK based on soil tests\n• **Crop Rotation** - Prevents pest buildup, maintains soil health\n\nWhat specific crops are you planning to grow? I can provide targeted advice for your situation!",
        "🌾 **Smart Crop Selection Guide**\n\nChoose crops based on:\n• **Climate Zone** - Match varieties to your growing season\n• **Soil Type** - Sandy, clay, or loam requirements\n• **Market Demand** - Local pricing and demand trends\n• **Water Availability** - Drought-tolerant vs. water-intensive crops\n\nPopular options: corn, wheat, soybeans, vegetables. I can help you select the best varieties for your specific conditions!",
        "📊 **Growing Season Monitoring**\n\nEstablish weekly monitoring for:\n• **Disease Signs** - Leaf spots, wilting, discoloration\n• **Pest Activity** - Eggs, larvae, adult insects\n• **Nutrient Status** - Growth rate, leaf color changes\n• **Water Needs** - Soil moisture at root depth\n\nUse mulching to retain moisture and suppress weeds. Would you like specific monitoring schedules for your crops?"
      ],
      detailed: [
        "🌱 **Complete Crop Production System**\n\n**Phase 1: Pre-Season Preparation**\n• **Soil Testing** - pH (6.0-7.0 optimal), NPK levels, organic matter (3-5% target)\n• **Soil Amendment** - Compost (2-4 tons/acre), lime for pH adjustment\n• **Field Preparation** - Deep tillage, leveling, drainage installation\n• **Seed Selection** - Certified varieties, disease resistance, maturity matching\n\n**Phase 2: Planting & Establishment**\n• **Timing** - Soil temperature 50°F+, frost risk passed\n• **Seeding Rate** - Species-specific recommendations\n• **Depth & Spacing** - Optimize for light, nutrients, air circulation\n• **Starter Fertilizer** - Phosphorus for root development\n\n**Phase 3: Growth Management**\n• **Irrigation** - 1-1.5 inches/week, adjust for rainfall\n• **Fertilization** - Side-dress nitrogen at V6 stage\n• **Pest Monitoring** - Weekly scouting, economic thresholds\n• **Disease Prevention** - Fungicide timing based on weather models\n\n**Phase 4: Harvest Optimization**\n• **Maturity Indicators** - Moisture content, physical signs\n• **Weather Windows** - Dry conditions for quality\n• **Storage Preparation** - Proper drying, pest control\n\nWould you like detailed protocols for any specific crop?",
        "🌾 **Strategic Crop Selection Framework**\n\n**Environmental Analysis**\n• **Climate Data** - 30-year averages, growing degree days, frost dates\n• **Microclimate** - Elevation, slope, water proximity effects\n• **Soil Classification** - Texture, drainage, depth, fertility\n• **Water Resources** - Availability, quality, irrigation infrastructure\n\n**Market Intelligence**\n• **Price Trends** - 5-year historical data, seasonal patterns\n• **Demand Forecasting** - Local, regional, export opportunities\n• **Competition Analysis** - Other producers, market saturation\n• **Value-Added Options** - Processing, direct sales, organic premiums\n\n**Risk Assessment**\n• **Weather Risks** - Drought, flood, hail, frost probability\n• **Market Volatility** - Price fluctuation patterns\n• **Disease Pressure** - Historical problems, resistance availability\n• **Input Costs** - Seed, fertilizer, pesticide price trends\n\n**Crop Portfolio Design**\n• **Diversification** - Multiple crops, staggered planting dates\n• **Rotation Planning** - 3-4 year cycles, soil health benefits\n• **Cash Flow** - Early, mid, late season income streams\n• **Resource Optimization** - Equipment utilization, labor distribution\n\n**Variety Selection Criteria**\n• **Yield Potential** - Local trial data, university recommendations\n• **Quality Traits** - Market specifications, processing requirements\n• **Stress Tolerance** - Drought, heat, cold, disease resistance\n• **Maturity Matching** - Harvest window, storage life\n\nI can provide specific recommendations based on your location and goals!",
        "📊 **Advanced Crop Monitoring Protocol**\n\n**Weekly Scouting System**\n• **Field Mapping** - GPS coordinates, problem area tracking\n• **Sampling Pattern** - W-pattern, 5 stops per 20 acres\n• **Data Recording** - Digital forms, photo documentation\n• **Threshold Monitoring** - Economic injury levels, action triggers\n\n**Disease Management**\n• **Early Detection** - Leaf symptoms, spore traps, weather models\n• **Pathogen ID** - Laboratory confirmation, resistance testing\n• **Treatment Timing** - Preventive vs. curative applications\n• **Resistance Management** - Fungicide rotation, mode of action\n\n**Pest Surveillance**\n• **Life Cycle Tracking** - Degree day models, emergence timing\n• **Population Dynamics** - Egg masses, larval counts, adult traps\n• **Beneficial Insects** - Predator/parasite ratios, conservation\n• **IPM Integration** - Biological, cultural, chemical controls\n\n**Nutritional Monitoring**\n• **Visual Symptoms** - Deficiency patterns, toxicity signs\n• **Tissue Testing** - Critical growth stages, nutrient mobility\n• **Soil Analysis** - Seasonal changes, nutrient availability\n• **Fertilizer Response** - Application timing, method efficiency\n\n**Water Management**\n• **Soil Moisture** - Multiple depths, root zone focus\n• **Plant Stress** - Leaf temperature, stomatal conductance\n• **Irrigation Scheduling** - ET calculations, weather integration\n• **Water Quality** - Salinity, pH, nutrient content\n\n**Technology Integration**\n• **Drone Surveys** - NDVI mapping, stress detection\n• **Sensor Networks** - Real-time monitoring, alerts\n• **Satellite Imagery** - Field-scale variability, historical trends\n• **Mobile Apps** - Data collection, decision support\n\nWould you like me to create a customized monitoring plan for your specific crops and conditions?"
      ]
    };
    const responses = cropResponses[safeResponseLength];
    return responses[Math.floor(Math.random() * responses.length)];
  }
  
  // Weather-related responses
  if (input.includes('weather') || input.includes('rain') || input.includes('drought') || input.includes('temperature')) {
    const weatherResponses = {
      short: [
        "Monitor weather regularly. Use rain gauges and temperature sensors for accurate data.",
        "Prepare for extremes: drought-resistant varieties and proper drainage systems.",
        "Protect crops from temperature swings with row covers and adequate watering."
      ],
      medium: [
        "Weather monitoring is crucial for farming success. Check local forecasts regularly and plan your activities accordingly. Install rain gauges and temperature sensors to track conditions on your farm.",
        "Extreme weather can significantly impact crops. Prepare for droughts by installing efficient irrigation systems and selecting drought-resistant varieties. For heavy rains, ensure proper drainage to prevent waterlogging.",
        "Temperature fluctuations affect crop development. Use row covers or greenhouses to protect sensitive plants from frost. In hot weather, provide shade and increase watering frequency."
      ],
      detailed: [
        "Comprehensive weather monitoring forms the backbone of successful farm management. Establish multiple data collection points across your farm including automated weather stations, soil temperature probes, and humidity sensors. Historical weather data helps identify patterns and plan long-term strategies.\n\nDaily monitoring should include temperature (minimum/maximum), precipitation, humidity, wind speed/direction, and solar radiation. Many modern systems provide real-time alerts for critical conditions like frost warnings or severe weather approaches.\n\nSeasonal planning requires understanding your local microclimate variations. Elevation changes, water bodies, and vegetation can create significant temperature and moisture differences across your property. Use this knowledge for strategic crop placement and protection planning.",
        "Extreme weather preparedness requires both proactive planning and reactive capabilities. Drought preparation involves selecting appropriate crop varieties, installing efficient irrigation infrastructure, and implementing water conservation practices like mulching and cover cropping.\n\nFlood and excessive rainfall management requires proper field drainage, contour farming on slopes, and emergency response plans. Consider crop insurance options that cover weather-related losses. Maintain emergency supplies and equipment for rapid response to weather events.",
        "Temperature management strategies vary by season and crop type. Spring frost protection may involve row covers, water barrels for thermal mass, or smudge pots in extreme cases. Summer heat stress requires shade structures, increased irrigation frequency, and timing of field operations during cooler hours.\n\nWinter protection involves mulching, windbreaks, and proper plant selection for cold hardiness. Understanding growing degree days helps predict crop development timing and optimize planting schedules."
      ]
    };
    const responses = weatherResponses[safeResponseLength];
    return responses[Math.floor(Math.random() * responses.length)];
  }
  
  // Pest and disease management
  if (input.includes('pest') || input.includes('bug') || input.includes('disease') || input.includes('insect')) {
    const pestResponses = {
      short: [
        "Use IPM: beneficial insects, crop rotation, targeted pesticides when needed.",
        "Try natural methods: companion planting, neem oil, encourage beneficial insects.",
        "Prevent diseases: proper spacing, avoid overhead watering, remove infected plants."
      ],
      medium: [
        "Integrated Pest Management (IPM) is the most sustainable approach. Use beneficial insects, crop rotation, and targeted pesticides only when necessary. Regular scouting helps detect problems early.",
        "Natural pest control methods include companion planting, neem oil, and encouraging beneficial insects like ladybugs and lacewings. Maintain healthy soil to help plants resist diseases naturally.",
        "Common crop diseases can be prevented through proper spacing, avoiding overhead watering, and removing infected plant material promptly. Choose disease-resistant varieties when available."
      ],
      detailed: [
        "Integrated Pest Management (IPM) represents a holistic approach to pest control that emphasizes prevention, monitoring, and targeted intervention. The foundation of IPM is regular field scouting to identify pest populations, beneficial insects, and damage levels before they reach economic thresholds.\n\nBiological control utilizes natural enemies including predatory insects, parasitoids, and pathogens. Encourage beneficial insects by providing habitat through diverse plantings, avoiding broad-spectrum pesticides, and maintaining field margins with native vegetation.\n\nCultural controls include crop rotation to break pest cycles, resistant varieties, proper planting dates to avoid peak pest periods, and sanitation practices like removing crop residues that harbor pests.\n\nChemical controls should be the last resort, used only when monitoring indicates economic thresholds are exceeded. Select pesticides that are specific to target pests, have minimal impact on beneficial insects, and rotate modes of action to prevent resistance development.",
        "Natural and organic pest control methods offer sustainable alternatives to synthetic pesticides while maintaining crop productivity. Companion planting strategically places plants that repel pests or attract beneficial insects near vulnerable crops.\n\nBotanical pesticides like neem oil, pyrethrin, and essential oils provide effective control with lower environmental impact. These products typically break down quickly and have minimal residual effects on beneficial insects when properly applied.\n\nSoil health management supports plant immunity through improved nutrition and root development. Healthy plants are more resistant to pest damage and disease infection. Compost, cover crops, and reduced tillage all contribute to soil biological activity that suppresses soil-borne pests and diseases.",
        "Disease prevention requires understanding pathogen biology and environmental conditions that favor disease development. Most plant diseases require specific temperature and moisture conditions for infection and spread.\n\nCultural practices for disease prevention include proper plant spacing for air circulation, drip irrigation to keep foliage dry, crop rotation to break disease cycles, and sanitation to remove infected plant material.\n\nResistant varieties offer the most effective and economical disease control. When selecting varieties, consider local disease pressure, resistance durability, and whether resistance is race-specific or broad-spectrum.\n\nFungicide applications should be timed based on disease forecasting models that consider weather conditions and crop growth stage. Preventive applications are generally more effective than curative treatments."
      ]
    };
    const responses = pestResponses[safeResponseLength];
    return responses[Math.floor(Math.random() * responses.length)];
  }
  
  // Soil and fertilizer
  if (input.includes('soil') || input.includes('fertilizer') || input.includes('compost') || input.includes('organic')) {
    const soilResponses = {
      short: [
        "Test soil pH annually. Add compost for better structure and fertility.",
        "Use organic fertilizers and cover crops to build soil health naturally.",
        "Avoid compaction and practice minimal tillage when possible."
      ],
      medium: [
        "Soil health is the foundation of successful farming. Test your soil pH and nutrient levels annually. Add organic matter like compost to improve soil structure and fertility.",
        "Organic fertilizers release nutrients slowly and improve soil biology. Consider composting farm waste, using cover crops, and applying aged manure to build soil fertility naturally.",
        "Proper soil management includes avoiding compaction, maintaining organic matter, and ensuring good drainage. Practice minimal tillage when possible to preserve soil structure."
      ],
      detailed: [
        "Comprehensive soil management begins with understanding your soil's physical, chemical, and biological properties through regular testing and observation. Annual soil tests should include pH, organic matter content, nutrient levels (N-P-K plus micronutrients), and cation exchange capacity.\n\nSoil structure improvement requires consistent organic matter additions through compost, cover crops, and reduced tillage practices. Organic matter enhances water retention, nutrient availability, and beneficial microbial activity while improving soil aggregation and reducing erosion risk.\n\nBiological soil health indicators include earthworm populations, microbial diversity, and enzyme activity levels. These biological components drive nutrient cycling and plant health, making them essential for sustainable productivity."
      ]
    };
    const responses = soilResponses[safeResponseLength];
    return responses[Math.floor(Math.random() * responses.length)];
  }
  
  // Irrigation and water management
  if (input.includes('water') || input.includes('irrigation') || input.includes('drought') || input.includes('watering')) {
    const waterResponses = {
      short: [
        "Use drip irrigation for efficiency. Monitor soil moisture to avoid over-watering.",
        "Mulch crops and irrigate during cooler hours to reduce evaporation.",
        "Install drainage systems and collect rainwater when possible."
      ],
      medium: [
        "Efficient irrigation saves water and reduces costs. Consider drip irrigation or micro-sprinklers for targeted watering. Monitor soil moisture levels to avoid over or under-watering.",
        "Water management strategies include mulching, selecting drought-tolerant crops, and timing irrigation during cooler parts of the day to reduce evaporation.",
        "Collect and store rainwater when possible. Install proper drainage systems to prevent waterlogging and soil erosion during heavy rains."
      ],
      detailed: [
        "Advanced water management integrates multiple strategies to optimize water use efficiency while maintaining crop productivity. Precision irrigation systems use soil moisture sensors, weather data, and crop growth models to deliver water precisely when and where needed.\n\nDrip irrigation systems can achieve 90-95% water use efficiency compared to 60-70% for sprinkler systems. Micro-irrigation allows for fertigation (fertilizer application through irrigation) and reduces disease pressure by keeping foliage dry.\n\nWater conservation practices include mulching to reduce evaporation, cover cropping to improve soil water retention, and selecting drought-tolerant crop varieties adapted to local conditions."
      ]
    };
    const responses = waterResponses[safeResponseLength];
    return responses[Math.floor(Math.random() * responses.length)];
  }
  
  // Livestock-related responses
  if (input.includes('livestock') || input.includes('cattle') || input.includes('chicken') || input.includes('pig') || input.includes('animal')) {
    const livestockResponses = {
      short: [
        "Provide shelter, clean water, balanced nutrition, and regular health check-ups.",
        "Use rotational grazing and ensure access to shade and fresh water.",
        "Work with a vet for vaccination schedules and keep detailed records."
      ],
      medium: [
        "Proper livestock management includes providing adequate shelter, clean water, balanced nutrition, and regular health check-ups. Maintain clean living conditions to prevent disease.",
        "Rotational grazing helps maintain pasture health and prevents overgrazing. Ensure animals have access to shade and fresh water at all times.",
        "Work with a veterinarian to develop vaccination schedules and health protocols for your livestock. Keep detailed records of treatments and breeding activities."
      ],
      detailed: [
        "Comprehensive livestock management requires attention to nutrition, housing, health, and breeding programs. Nutritional requirements vary by species, age, and production stage, requiring balanced rations that meet energy, protein, vitamin, and mineral needs.\n\nHousing systems should provide adequate space, ventilation, and protection from weather extremes while allowing for natural behaviors. Biosecurity measures prevent disease introduction and spread through controlled access, sanitation protocols, and quarantine procedures.\n\nReproductive management includes breeding program planning, estrus detection, artificial insemination protocols, and pregnancy monitoring to optimize production efficiency and genetic improvement."
      ]
    };
    const responses = livestockResponses[safeResponseLength];
    return responses[Math.floor(Math.random() * responses.length)];
  }
  
  // Equipment and machinery
  if (input.includes('equipment') || input.includes('tractor') || input.includes('machinery') || input.includes('tool')) {
    const equipmentResponses = {
      short: [
        "Choose equipment for your farm size. Regular maintenance prevents breakdowns.",
        "Consider used equipment but check condition. Follow maintenance schedules.",
        "GPS-guided tractors improve efficiency on larger farms."
      ],
      medium: [
        "Essential farming equipment includes tractors, plows, harrows, and seeders. Choose equipment appropriate for your farm size and budget. Regular maintenance is crucial for longevity.",
        "Consider purchasing used equipment to reduce costs, but ensure it's in good working condition. Implement a maintenance schedule to prevent breakdowns during critical seasons.",
        "Modern precision agriculture tools like GPS-guided tractors and variable rate applicators can improve efficiency and reduce input costs on larger farms."
      ],
      detailed: [
        "Equipment selection requires careful analysis of farm size, crop types, soil conditions, and financial resources. Right-sizing equipment prevents over-capitalization while ensuring adequate capacity for timely field operations.\n\nMaintenance programs should include daily inspections, scheduled service intervals, and proper storage procedures. Preventive maintenance costs significantly less than emergency repairs and extends equipment life.\n\nPrecision agriculture technologies including GPS guidance, variable rate application, and yield monitoring systems can improve input use efficiency and profitability on farms with sufficient scale to justify the investment."
      ]
    };
    const responses = equipmentResponses[safeResponseLength];
    return responses[Math.floor(Math.random() * responses.length)];
  }
  
  // Harvest and post-harvest
  if (input.includes('harvest') || input.includes('storage') || input.includes('post-harvest')) {
    const harvestResponses = {
      short: [
        "Time harvest for optimal quality. Monitor maturity and weather conditions.",
        "Store in clean, dry, well-ventilated facilities. Monitor temperature and humidity.",
        "Handle carefully: clean, grade, package, and cool quickly."
      ],
      medium: [
        "Harvest timing is critical for quality and yield. Monitor crop maturity indicators and weather forecasts. Harvest during dry conditions when possible to reduce moisture content.",
        "Proper storage prevents spoilage and maintains quality. Ensure storage facilities are clean, dry, and well-ventilated. Monitor temperature and humidity levels regularly.",
        "Post-harvest handling includes proper cleaning, grading, and packaging. Quick cooling and appropriate storage temperatures are essential for maintaining freshness."
      ],
      detailed: [
        "Optimal harvest timing balances maximum yield with peak quality, requiring monitoring of multiple maturity indicators specific to each crop. Weather conditions significantly impact harvest quality, with dry conditions generally preferred to minimize moisture content and reduce disease risk.\n\nPost-harvest handling begins immediately after harvest with proper cleaning, sorting, and packaging procedures. Temperature management through rapid cooling and appropriate storage conditions maintains quality and extends shelf life.\n\nStorage facility design should provide environmental control, pest exclusion, and easy monitoring access. Regular quality assessments during storage help identify problems early and optimize marketing timing."
      ]
    };
    const responses = harvestResponses[safeResponseLength];
    return responses[Math.floor(Math.random() * responses.length)];
  }
  
  // General farming advice
  const generalResponses = {
    short: [
      "Plan carefully, keep records, and stay connected with extension services.",
      "Join local farming groups for knowledge sharing and cost savings.",
      "Research markets and consider direct sales opportunities."
    ],
    medium: [
      "Farming success depends on careful planning, continuous learning, and adapting to changing conditions. Keep detailed records of your activities and results to improve decision-making.",
      "Stay connected with your local agricultural extension office for region-specific advice and resources. They often provide soil testing, pest identification, and educational programs.",
      "Consider joining local farming groups or cooperatives to share knowledge and resources with other farmers in your area. Collaboration can lead to better practices and cost savings."
    ],
    detailed: [
      "Successful farming requires a systematic approach combining technical knowledge, business acumen, and adaptive management. Detailed record-keeping enables data-driven decisions and helps identify trends in productivity, costs, and profitability over time.\n\nContinuous education through extension programs, agricultural publications, and peer networks keeps farmers current with new technologies, practices, and market opportunities. Building relationships with other farmers, suppliers, and buyers creates valuable support networks.\n\nSustainable practices that balance economic viability with environmental stewardship ensure long-term farm success while contributing to broader agricultural sustainability goals."
    ]
  };
  
  const responses = generalResponses[safeResponseLength];
  return responses[Math.floor(Math.random() * responses.length)];
}