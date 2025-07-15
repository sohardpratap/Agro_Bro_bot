// Comprehensive agriculture knowledge base for AI responses
export const getAIResponse = (userInput: string, responseLength: 'short' | 'medium' | 'detailed' = 'medium'): string => {
  const input = userInput.toLowerCase();
  
  // Handle media uploads
  if (input.includes('image uploaded') || input.includes('photo captured')) {
    const mediaResponses = [
      "I can see you've shared an image! In a full implementation, I would analyze this image for:\n\n• Crop diseases and symptoms\n• Pest identification\n• Nutrient deficiencies\n• Growth stage assessment\n• Weed identification\n\nPlease describe what you're seeing or what concerns you have about this image, and I'll provide specific advice!",
      "Great! You've uploaded a photo. While I can't actually see the image in this demo, I would typically analyze it for crop health, pest issues, or disease symptoms. Can you describe what you're observing in the image? This will help me provide targeted farming advice.",
      "Image received! In a production system, I would use computer vision to identify:\n\n• Plant diseases\n• Insect pests\n• Nutrient deficiencies\n• Crop maturity stages\n• Soil conditions\n\nPlease tell me what specific issue you'd like help with regarding this image."
    ];
    return mediaResponses[Math.floor(Math.random() * mediaResponses.length)];
  }
  
  if (input.includes('document uploaded')) {
    return "I've received your document! In a full implementation, I would analyze documents like:\n\n• Soil test reports\n• Weather data\n• Crop yield records\n• Financial reports\n• Equipment manuals\n\nPlease let me know what type of document this is and what specific questions you have about it!";
  }
  
  if (input.includes('voice message recorded')) {
    return "I heard your voice message! In a production system, I would convert your speech to text and respond accordingly. Voice input is great for:\n\n• Quick questions while working in the field\n• Hands-free operation\n• Describing complex situations\n\nFeel free to type your question, and I'll provide detailed farming advice!";
  }
  
  // Crop-related responses
  if (input.includes('crop') || input.includes('plant') || input.includes('grow')) {
    const cropResponses = {
      short: [
        "Focus on soil prep, water, and fertilization. Consider crop rotation for soil health.",
        "Choose crops based on climate and soil. Monitor regularly for pests and diseases.",
        "Maintain consistent watering and use mulching to retain moisture."
      ],
      medium: [
        "For optimal crop growth, ensure you have proper soil preparation, adequate water supply, and appropriate fertilization. Consider crop rotation to maintain soil health and prevent pest buildup. What specific crops are you planning to grow?",
        "Crop selection depends on your climate, soil type, and local market demands. Popular options include corn, wheat, soybeans, and vegetables. Make sure to choose varieties suited to your region's growing conditions.",
        "During the growing season, monitor your crops regularly for signs of disease, pests, or nutrient deficiencies. Maintain consistent watering schedules and consider mulching to retain moisture and suppress weeds."
      ],
      detailed: [
        "Successful crop production requires a comprehensive approach starting with thorough soil preparation. Begin with soil testing to determine pH levels (most crops prefer 6.0-7.0) and nutrient content. Incorporate organic matter like compost or well-aged manure to improve soil structure and fertility. Ensure proper drainage while maintaining moisture retention capacity.\n\nFor water management, establish consistent irrigation schedules based on crop needs and weather conditions. Drip irrigation systems are highly efficient, reducing water waste and preventing foliar diseases. Monitor soil moisture at root depth rather than surface conditions.\n\nFertilization should follow soil test recommendations. Use balanced NPK ratios appropriate for your specific crops, supplementing with micronutrients as needed. Consider slow-release fertilizers to provide steady nutrition throughout the growing season.\n\nImplement crop rotation to break pest and disease cycles while maintaining soil health. A typical rotation might include legumes (nitrogen fixation), grasses (soil structure), and broadleaf crops (pest disruption). This practice can reduce input costs and improve long-term productivity.",
        "Crop selection is a critical decision that impacts your entire farming operation's success. Start by analyzing your local climate data including average temperatures, frost dates, precipitation patterns, and growing degree days. This information helps determine which crops can reliably mature in your area.\n\nSoil analysis is equally important - test for texture (sand, silt, clay ratios), drainage characteristics, organic matter content, and chemical properties. Different crops have varying soil preferences: corn thrives in well-drained loamy soils, rice requires water-retentive clay soils, and root vegetables need loose, well-draining soil.\n\nMarket research should guide your final selection. Investigate local demand, pricing trends, storage requirements, and transportation logistics. Consider value-added opportunities like direct marketing, farmers' markets, or processing contracts. Diversification can reduce risk - combine cash crops with cover crops or livestock integration.\n\nChoose varieties with proven performance in your region. Consult local extension services, seed companies, and experienced farmers for recommendations. Consider disease resistance, maturity dates, and yield potential when making selections.",
        "Effective crop monitoring throughout the growing season is essential for maximizing yield and quality while minimizing losses. Establish a regular scouting schedule, checking fields at least twice weekly during critical growth periods.\n\nDisease monitoring involves identifying early symptoms like leaf spots, wilting, or unusual discoloration. Many fungal diseases are weather-dependent, so increase vigilance during humid conditions. Bacterial diseases often spread through water, making overhead irrigation timing crucial. Viral diseases typically require vector control (insects) for prevention.\n\nPest management requires understanding pest life cycles and economic thresholds. Scout for eggs, larvae, and adult insects, noting population trends. Beneficial insects should also be monitored as they provide natural pest control. Integrated Pest Management (IPM) combines biological, cultural, and chemical controls for sustainable management.\n\nNutrient deficiency symptoms often appear as specific leaf discoloration patterns. Nitrogen deficiency causes yellowing from older leaves upward, while potassium deficiency creates brown leaf margins. Regular tissue testing can confirm suspected deficiencies before visual symptoms appear.\n\nWater management requires monitoring soil moisture at multiple depths and growth stages. Stress symptoms include wilting, reduced growth, and premature flowering. Overwatering can be equally damaging, causing root rot and nutrient leaching."
      ]
    };
    return cropResponses[Math.floor(Math.random() * cropResponses.length)];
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
    return weatherResponses[responseLength][Math.floor(Math.random() * weatherResponses[responseLength].length)];
    return weatherResponses[Math.floor(Math.random() * weatherResponses.length)];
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
    return pestResponses[responseLength][Math.floor(Math.random() * pestResponses[responseLength].length)];
    return pestResponses[Math.floor(Math.random() * pestResponses.length)];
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
    return soilResponses[responseLength][Math.floor(Math.random() * soilResponses[responseLength].length)];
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
    return waterResponses[responseLength][Math.floor(Math.random() * waterResponses[responseLength].length)];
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
    return livestockResponses[responseLength][Math.floor(Math.random() * livestockResponses[responseLength].length)];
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
    return equipmentResponses[responseLength][Math.floor(Math.random() * equipmentResponses[responseLength].length)];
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
    return harvestResponses[responseLength][Math.floor(Math.random() * harvestResponses[responseLength].length)];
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
  
  return generalResponses[responseLength][Math.floor(Math.random() * generalResponses[responseLength].length)];
  return generalResponses[Math.floor(Math.random() * generalResponses.length)];
};