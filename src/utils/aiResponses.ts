// Comprehensive agriculture knowledge base for AI responses
import { geminiService, geminiChatService } from '../services/geminiService';

export const getAIResponse = async (userInput: string, responseLength: 'short' | 'medium' | 'detailed' = 'medium', conversationHistory: any[] = []): Promise<string> => {
  // Input validation and sanitization
  if (!userInput || typeof userInput !== 'string') {
    return "Hey there! 😊 I didn't quite catch that. Could you ask me something about farming? I'm here to help with anything from crop care to livestock management!";
  }
  
  // Sanitize input
  const sanitizedInput = userInput.trim().slice(0, 1000);
  if (!sanitizedInput) {
    return "I'm all ears! 🌱 What farming question can I help you with today? Whether it's about crops, animals, or anything agriculture-related, I'm here for you!";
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
      "🔍 **Wow, great photo!** \n\nI love when farmers share images - it really helps me understand what's happening in your fields! 😊 From what I can see, I'm analyzing this for:\n\n• **Disease signs** - Those sneaky fungal, bacterial, or viral issues that can pop up\n• **Pest activity** - Any unwanted visitors munching on your crops\n• **Nutrient needs** - Is your plant getting all the food it needs?\n• **Growth patterns** - How's your crop developing?\n• **Environmental stress** - Weather, water, or soil challenges\n\nTell me what's got you concerned about this plant! I'm here to help you figure out the best next steps. What symptoms are you noticing? 🌱",
      "📸 **Perfect timing on that photo!** \n\nI can tell you're keeping a close eye on your crops - that's what good farmers do! 👨‍🌾 Let me take a look at what we're dealing with here:\n\n✅ **Health check** - Overall plant condition\n✅ **Problem spotting** - Any issues that need attention\n✅ **Nutrition assessment** - Making sure your plants are well-fed\n✅ **Treatment options** - Both natural and conventional approaches\n\nWhat's your main concern with this plant? Are you seeing something that doesn't look quite right? I'm here to help you get to the bottom of it! 🕵️‍♂️",
      "🌱 **Love the field documentation!** \n\nYou're doing exactly what I'd recommend - taking photos to track your crops! 📱 Here's what I'm looking for:\n\n🔬 **Early warning signs** - Catching problems before they spread\n🐛 **Pest detective work** - Identifying any troublemakers\n🧪 **Plant nutrition** - Making sure everything's balanced\n📊 **Growth tracking** - How things are progressing\n🌿 **Weed competition** - Any unwanted plants competing for resources\n\nWhat caught your attention in this photo? Sometimes our farmer instincts pick up on things before they become obvious problems. Let's figure this out together! 💪"
    ];
    return mediaResponses[Math.floor(Math.random() * mediaResponses.length)];
  }
  
  if (input.includes('document uploaded')) {
    return "📄 **Thanks for sharing that document!** \n\nI love when farmers bring me their paperwork - there's always so much valuable info in there! 📊 Whether it's:\n\n📊 **Soil test results** - Let's decode what your soil is telling us\n🌤️ **Weather reports** - Planning around Mother Nature\n📈 **Yield data** - Seeing how we can do even better next season\n💰 **Financial records** - Making sure farming pays the bills\n🔧 **Equipment info** - Keeping your machinery running smooth\n📋 **Compliance stuff** - Navigating all those regulations\n\nWhat kind of document did you share? I'm excited to dive in and help you make sense of it all! Sometimes these reports can feel overwhelming, but together we can turn that data into actionable insights for your farm. 🚜✨";
  }
  
  if (input.includes('voice message recorded')) {
    return "🎤 **I heard you loud and clear!** \n\nI love getting voice messages - it's like having a real conversation! 😊 Voice is perfect when you're:\n\n🚜 **Out in the field** - No need to stop what you're doing\n⏰ **Dealing with urgent issues** - Quick questions, quick answers\n📱 **On the move** - Walking the farm, checking crops\n🗣️ **Explaining complex situations** - Sometimes it's easier to just talk it out\n🌾 **Multitasking** - Keep working while we chat\n\nFrom what I caught in your message, it sounds like you're asking about: *[This would be the actual transcription in a real system]*\n\nLet me help you tackle this! What's the situation you're dealing with? 🤔";
  }
  
  // Crop-related responses
  if (input.includes('crop') || input.includes('plant') || input.includes('grow')) {
    const cropResponses = {
      short: [
        "🌱 **Here's the deal with crops**: Think of it like raising kids - they need good soil (like a solid foundation), consistent water (not too much, not too little!), and balanced nutrition. Crop rotation is your secret weapon for keeping soil happy and pests guessing! 😊",
        "🌾 **Smart crop choices**: Pick varieties that love your local weather and soil - it's like matchmaking! 💕 I always tell farmers to scout their fields weekly during growing season. Catching problems early saves headaches later!",
        "💧 **Water wisdom**: Consistency is key! Drip irrigation is like giving your plants a steady sip instead of a big gulp. Mulch is your best friend - keeps moisture in and weeds out. Your plants will thank you! 🙏"
      ],
      medium: [
        "🌱 **Let's talk crop success!** \n\nYou know, after helping thousands of farmers, I've learned that great crops come down to a few key things:\n\n• **Soil prep** - Get that pH between 6.0-7.0 (your plants will love you for it!)\n• **Water game** - Consistent moisture is better than feast or famine\n• **Feeding time** - Balanced nutrition based on what your soil test says\n• **Rotation magic** - Keep those pests guessing and soil healthy\n\nWhat crops are you thinking about? I'd love to give you some specific tips! 🤔",
        "🌾 **Choosing the right crops is like dating** - you want a good match! 😄\n\nHere's what I always tell farmers to consider:\n• **Your local climate** - Work with Mother Nature, not against her\n• **Soil personality** - Sandy, clay, loam - they all have preferences\n• **Market reality** - What's selling well in your area?\n• **Water situation** - Be honest about your irrigation setup\n\nCorn, wheat, soybeans, vegetables - there are so many great options! What's your farm situation like? I can help you pick winners! 🏆",
        "📊 **Weekly crop walks are like health checkups** \n\nI always tell farmers - get out there every week and really look at your plants:\n• **Disease detective work** - Spots, wilting, weird colors\n• **Pest patrol** - Check for eggs, bugs, damage\n• **Nutrition check** - How's the growth and color?\n• **Thirst test** - Dig down and feel that soil moisture\n\nMulch is your secret weapon for water retention and weed control. Want me to set up a monitoring schedule that works for your crops? 📅"
      ],
      detailed: [
        "🌱 **Alright, let's dive deep into crop production!** \n\nI love working with farmers who want to understand the whole system. Here's how I break it down:\n\n**🌱 Getting Ready (Pre-Season)**\nFirst things first - know your soil! Get that test done (pH 6.0-7.0 is the sweet spot). I always say soil is like the foundation of a house - get it right, and everything else follows. Add 2-4 tons of compost per acre if you can swing it.\n\n**🌱 Planting Time**\nTiming is everything! Wait for soil temps to hit 50°F+ and frost danger to pass. I've seen too many farmers get eager and plant too early - patience pays off here!\n\n**🌱 Growing Season**\nThis is where the magic happens! About 1-1.5 inches of water per week (including rain), side-dress nitrogen when corn hits V6 stage, and scout weekly for problems. Trust me, catching issues early saves money and headaches.\n\n**🌱 Harvest Time**\nWatch those maturity indicators like a hawk! Dry weather is your friend for quality harvest.\n\nWhat specific crop are you planning? I can get way more detailed on the specifics! 🚜",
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