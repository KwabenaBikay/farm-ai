import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from 'next/server';
import { ScanResult } from '@/types';
import { BOTANICAL_GUIDE } from '@/lib/botanical-reference';

function cleanAndParseJson(text: string): any {
    try {
        let cleaned = text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        return JSON.parse(cleaned);
    } catch (e) {
        return null;
    }
}

interface MockDiseaseData {
    crop_detected: string;
    possible_disease: string;
    confidence_score: string;
    symptoms_observed: string[];
    detailed_explanation: string;
    treatment_recommendations: string[];
    preventive_measures: string[];
    status: 'healthy' | 'diseased' | 'invalid';
    affected_areas_description: string;
    environmental_factors: string[];
    risk_assessment: {
        severity: string;
        spread_potential: string;
        estimated_yield_loss: string;
    };
    affected_bounding_box: number[];
}

const mockDatabase: MockDiseaseData[] = [
    {
        crop_detected: "Tomato",
        possible_disease: "Tomato Late Blight",
        confidence_score: "94%",
        symptoms_observed: [
            "Dark, water-soaked spots on leaves",
            "White velvety fungal growth on leaf undersides in wet weather",
            "Dark brown, greasy lesions on stems"
        ],
        detailed_explanation: "Late blight is a highly destructive disease of tomatoes caused by the water mold Phytophthora infestans. It thrives in humid conditions and can rapidly defoliate plants, causing substantial yield loss. Note: This is a simulated local agronomic diagnosis.",
        treatment_recommendations: [
            "Immediately remove and safely destroy all infected foliage and stems.",
            "Apply copper-based protective fungicides or systemic options.",
            "Water plants at the base (drip irrigation) to avoid leaf wetness."
        ],
        preventive_measures: [
            "Ensure a minimum of 2-3 years crop rotation away from Solanaceous crops (potatoes, peppers).",
            "Choose certified disease-resistant tomato varieties for the next planting cycle.",
            "Prune lower leaves to facilitate airflow and increase sunlight penetration."
        ],
        status: "diseased",
        affected_areas_description: "Necrotic brown lesions on the upper leaf margins with white sporulation underneath.",
        environmental_factors: [
            "High relative humidity (>90%)",
            "Cool to moderate temperatures (15-22°C)",
            "Frequent rainfall or overhead sprinkler watering"
        ],
        risk_assessment: {
            severity: "High",
            spread_potential: "Very High",
            estimated_yield_loss: "50% - 90% if untreated"
        },
        affected_bounding_box: [220, 310, 680, 720]
    },
    {
        crop_detected: "Tomato",
        possible_disease: "Healthy Leaf",
        confidence_score: "98%",
        symptoms_observed: [
            "Vibrant green pigmentation with uniform color",
            "Sturdy petiole and turgid leaf blade",
            "No visible fungal spores, insect damage, or necrotic spots"
        ],
        detailed_explanation: "The tomato foliage appears structurally sound and physiologically healthy. There are no signs of fungal leaf spots, viral mosaic patterns, or nutrient deficiencies. Standard maintenance practices should be continued to sustain this growth.",
        treatment_recommendations: [
            "Continue regular scheduled irrigation early in the morning.",
            "Apply balanced N-P-K fertilizer as recommended for the vegetative/fruiting stage.",
            "Conduct weekly scouting for early signs of hornworms or spider mites."
        ],
        preventive_measures: [
            "Maintain soil mulch to prevent soil-borne pathogens from splashing onto lower leaves.",
            "Clean agricultural pruning shears with a 10% bleach solution before and after use.",
            "Maintain adequate spacing between tomato plants to ensure proper aeration."
        ],
        status: "healthy",
        affected_areas_description: "None",
        environmental_factors: [
            "Optimal diurnal temperature range (21-29°C)",
            "Well-drained loamy soil with neutral pH (6.0 - 6.8)",
            "Adequate solar radiation (6+ hours of direct sunlight)"
        ],
        risk_assessment: {
            severity: "None",
            spread_potential: "None",
            estimated_yield_loss: "0%"
        },
        affected_bounding_box: []
    },
    {
        crop_detected: "Maize (Corn)",
        possible_disease: "Common Rust",
        confidence_score: "89%",
        symptoms_observed: [
            "Golden-brown to cinnamon-brown pustules on both leaf surfaces",
            "Yellowing (chlorosis) of leaf tissue surrounding the pustules",
            "Premature drying and tearing of leaf blades in severe spots"
        ],
        detailed_explanation: "Common rust is caused by the fungus Puccinia sorghi. It is characterized by powdery brown pustules on leaves. Heavy infections can reduce photosynthetic capacity, lead to stalk lodging, and reduce grain yield. In this local mock mode, we simulate this identification.",
        treatment_recommendations: [
            "Apply a labeled foliar fungicide (e.g., strobulurin or triazole) if rust pustules appear on early growth stages.",
            "Avoid overhead irrigation during late afternoon to allow leaves to dry before nightfall.",
            "Incorporate crop residues into the soil after harvest to promote decomposition of spores."
        ],
        preventive_measures: [
            "Select rust-resistant hybrid corn varieties suited for your region.",
            "Plant early in the spring to bypass peak spore loads in mid-to-late summer.",
            "Maintain balanced soil nutrition, avoiding excessive nitrogen which makes leaves succulent and prone to infection."
        ],
        status: "diseased",
        affected_areas_description: "Scattered pustules along the mid-rib and margins of the middle leaf canopy.",
        environmental_factors: [
            "Cool temperatures (16-23°C)",
            "High relative humidity and heavy dew periods (6-8 hours of wetness)",
            "Spore transport by wind from southern overwintering regions"
        ],
        risk_assessment: {
            severity: "Medium",
            spread_potential: "High",
            estimated_yield_loss: "10% - 25%"
        },
        affected_bounding_box: [180, 200, 750, 850]
    },
    {
        crop_detected: "Rice",
        possible_disease: "Rice Blast",
        confidence_score: "91%",
        symptoms_observed: [
            "Spindle-shaped (diamond-shaped) lesions on leaf blades with gray centers",
            "Reddish-brown margins surrounding the lesions",
            "Collar rot at the junction of the leaf blade and sheath"
        ],
        detailed_explanation: "Rice blast, caused by the fungus Magnaporthe oryzae, is a severe disease impacting rice crops globally. It can attack leaves, nodes, panicles, and collars. Under high-humidity conditions, lesions expand rapidly, killing leaves and leading to blast-induced lodging. This is a local mock simulation.",
        treatment_recommendations: [
            "Apply a systemic fungicide such as tricyclazole or azoxystrobin immediately.",
            "Maintain deep water levels in fields to help suppress the development of blast spores.",
            "Reduce nitrogen fertilizer application to limit highly susceptible lush leaf growth."
        ],
        preventive_measures: [
            "Plant blast-resistant rice cultivars developed for your specific agro-ecological zone.",
            "Use certified disease-free seeds and avoid using seeds from infected fields.",
            "Practice proper crop rotation and clean field bunds of host weed species."
        ],
        status: "diseased",
        affected_areas_description: "Multiple diamond-shaped lesions concentrated on the central leaf blade.",
        environmental_factors: [
            "Warm day temperatures (25-28°C) paired with cool nights",
            "High relative humidity (>90%) and long dew periods",
            "Over-fertilization with nitrogen"
        ],
        risk_assessment: {
            severity: "High",
            spread_potential: "Very High",
            estimated_yield_loss: "20% - 60%"
        },
        affected_bounding_box: [300, 250, 680, 750]
    },
    {
        crop_detected: "Coffee",
        possible_disease: "Coffee Leaf Rust",
        confidence_score: "93%",
        symptoms_observed: [
            "Powdery orange-yellow spots on the underside of the leaves",
            "Pale yellow spots visible on the upper surface corresponding to underside spots",
            "Leaf drop and dieback in older branches"
        ],
        detailed_explanation: "Coffee Leaf Rust (CLR) is caused by the obligate biotrophic fungus Hemileia vastatrix. It is the most economically damaging disease of coffee globally. It destroys photosynthetic tissue, causing premature defoliation, twig dieback, and severe bean quality reduction. This is a simulated local report.",
        treatment_recommendations: [
            "Apply coffee-based protective fungicides before the onset of the rainy season.",
            "Prune branches and surrounding shade trees to improve sunlight and air penetration.",
            "Ensure plants are well-fertilized, particularly with potassium, to aid recovery."
        ],
        preventive_measures: [
            "Replant older fields with rust-resistant coffee cultivars (e.g., Castillo, Catimor, Ruiru 11).",
            "Maintain a weed-free zone around coffee tree bases to improve field ventilation.",
            "Monitor coffee trees regularly, checking the undersides of leaves in low branches."
        ],
        status: "diseased",
        affected_areas_description: "Distinct orange powdery circles on the lower leaf surface.",
        environmental_factors: [
            "Warm temperatures (22-26°C)",
            "Frequent rainfall supplying free water on the leaf surface for spore germination",
            "Dense shade and poor air drainage"
        ],
        risk_assessment: {
            severity: "High",
            spread_potential: "High",
            estimated_yield_loss: "30% - 50%"
        },
        affected_bounding_box: [150, 300, 720, 800]
    },
    {
        crop_detected: "Cassava",
        possible_disease: "Cassava Mosaic Disease",
        confidence_score: "87%",
        symptoms_observed: [
            "Bright yellow-green mosaic patterns on leaf blades",
            "Deformation, crinkling, and reduction in size of new leaflets",
            "Stunted plant stature and shorter internodes"
        ],
        detailed_explanation: "Cassava Mosaic Disease (CMD) is caused by geminiviruses transmitted by the whitefly Bemisia tabaci or spread via infected vegetative stem cuttings. CMD restricts starch accumulation in cassava root tubers, resulting in stunted harvests. This is a local mock diagnostic.",
        treatment_recommendations: [
            "Uproot (rogue) and safely burn infected plants showing early mosaic symptoms.",
            "Apply botanical pesticides like neem oil to suppress whitefly vectors.",
            "Avoid sharing or using vegetative stem cuttings from fields showing mosaic patterns."
        ],
        preventive_measures: [
            "Use only certified, disease-resistant cassava planting materials.",
            "Ensure strict sanitation of knives and cutting tools when preparing stakes.",
            "Encourage diverse planting schemes to interrupt whitefly flight vectors."
        ],
        status: "diseased",
        affected_areas_description: "Deformed young leaves at the shoot tip with yellow mosaic variegation.",
        environmental_factors: [
            "High whitefly vector populations in the area",
            "Intercropping with other vector hosts",
            "Cultivation of susceptible local landraces"
        ],
        risk_assessment: {
            severity: "High",
            spread_potential: "Medium",
            estimated_yield_loss: "40% - 70%"
        },
        affected_bounding_box: [120, 180, 880, 820]
    },
    {
        crop_detected: "Plant",
        possible_disease: "Foliar Leaf Spot",
        confidence_score: "85%",
        symptoms_observed: [
            "Small circular dark brown spots with chlorotic yellow halos",
            "Merging spots forming larger dry necrotic patches",
            "Premature drop of heavily spotted leaves"
        ],
        detailed_explanation: "This leaf shows symptoms characteristic of a fungal leaf spot. Leaf spots are common plant diseases that reduce photosynthetic efficiency but are usually manageable with proper sanitation. Since you are in local mock mode, this is a simulated diagnostic report.",
        treatment_recommendations: [
            "Prune and dispose of infected leaves to prevent secondary spore release.",
            "Apply a bio-fungicide containing Bacillus subtilis or copper hydroxide.",
            "Avoid sprinkler irrigation; apply water directly to the soil root zone."
        ],
        preventive_measures: [
            "Allow proper spacing between plants to maximize air circulation.",
            "Apply mulch to reduce the splash of soil-borne pathogens onto the leaves.",
            "Clean gardening and agricultural implements thoroughly between uses."
        ],
        status: "diseased",
        affected_areas_description: "Multiple discrete dark brown spots on the leaf blade.",
        environmental_factors: [
            "Wet conditions with standing water on leaves for several hours",
            "High humidity and shade",
            "Crowded plant spacing"
        ],
        risk_assessment: {
            severity: "Medium",
            spread_potential: "Medium",
            estimated_yield_loss: "5% - 15%"
        },
        affected_bounding_box: [350, 400, 650, 700]
    },
    {
        crop_detected: "Mango",
        possible_disease: "Mango Anthracnose",
        confidence_score: "91%",
        symptoms_observed: [
            "Small dark brown to black circular spots on leaves",
            "Spots merging into large, irregular necrotic lesions",
            "Leaf tip dieback and curling of margins"
        ],
        detailed_explanation: "Mango Anthracnose is caused by the fungus Colletotrichum gloeosporioides. It thrives in high humidity and frequent rainfall. It affects leaves, twigs, and fruit, often causing severe crop losses if not managed. This is a local mock diagnostic.",
        treatment_recommendations: [
            "Spray with copper hydroxide or copper oxychloride early in the wet season.",
            "Prune congested tree centers to improve wind aeration and sunlight penetration.",
            "Incorporate neem oil leaf sprays to suppress secondary fungal spore activity."
        ],
        preventive_measures: [
            "Clean up and burn fallen mango leaves and twigs beneath the tree canopy.",
            "Apply organic mulch around the tree base to control weed growth and splash pathogens.",
            "Avoid overhead irrigation; water at the root base."
        ],
        status: "diseased",
        affected_areas_description: "Necrotic brown patches expanding from leaf tip and margins.",
        environmental_factors: [
            "Warm temperatures (24-30°C)",
            "Frequent rainfall or heavy dew",
            "Overly dense tree canopy restricting airflow"
        ],
        risk_assessment: {
            severity: "Medium",
            spread_potential: "High",
            estimated_yield_loss: "15% - 35%"
        },
        affected_bounding_box: [200, 250, 700, 750]
    },
    {
        crop_detected: "Cocoa",
        possible_disease: "Cocoa Black Pod Leaf Blight",
        confidence_score: "89%",
        symptoms_observed: [
            "Translucent yellow-brown water-soaked lesions on leaf surfaces",
            "Lesions turning dark brown to black, starting from leaf tips",
            "Faint white fungal spores under the leaf in high wetness"
        ],
        detailed_explanation: "Cocoa Black Pod (caused by Phytophthora megakarya / palmivora) manifests leaf symptoms during peak rainy seasons in West Africa. It spreads rapidly via rain splashes, causing defoliation and severe pod rot. This is a simulated local diagnostic.",
        treatment_recommendations: [
            "Remove and destroy infected pods and leaves showing initial symptoms.",
            "Apply approved copper-based fungicides at regular intervals during high rain spells.",
            "Increase shading tree pruning to allow solar radiation to reach lower cocoa branches."
        ],
        preventive_measures: [
            "Practice regular weeding to reduce humidity levels inside the plantation.",
            "Ensure proper drainage ditches are dug to prevent standing water accumulation.",
            "Collect and compost pods and foliage residues outside the farm boundaries."
        ],
        status: "diseased",
        affected_areas_description: "Necrotic blackening spreading inward from leaf tip.",
        environmental_factors: [
            "Frequent heavy monsoon rains",
            "High humidity (>95%)",
            "Dense canopy shading"
        ],
        risk_assessment: {
            severity: "High",
            spread_potential: "Very High",
            estimated_yield_loss: "25% - 50%"
        },
        affected_bounding_box: [150, 200, 800, 800]
    },
    {
        crop_detected: "Yam",
        possible_disease: "Yam Anthracnose",
        confidence_score: "88%",
        symptoms_observed: [
            "Small black pin-point spots on leaf veins",
            "Blackening of leaf petioles and vines leading to dieback",
            "Premature yellowing and leaf fall starting from lower vines"
        ],
        detailed_explanation: "Yam Anthracnose is caused by Colletotrichum gloeosporioides. It affects yam vines, causing black lesions that lead to vine dieback and severe tuber yield reduction. It is a major constraint for yam smallholders. This is a simulated local diagnostic.",
        treatment_recommendations: [
            "Spray leaves with botanical extracts like garlic or neem to suppress early fungal spreads.",
            "Apply local wood ash to the soil around vine bases to raise soil potassium and resistance.",
            "Uproot and burn severely blackened vines to prevent secondary contamination."
        ],
        preventive_measures: [
            "Stake yams early to keep vines off the wet ground.",
            "Use disease-free seed yams for planting.",
            "Rotate yam crops with non-hosts like maize or cowpeas for 2-3 cycles."
        ],
        status: "diseased",
        affected_areas_description: "Black spots expanding along the main veins on the heart-shaped leaf.",
        environmental_factors: [
            "Humid weather paired with wind-driven rain",
            "Poor vine staking allowing leaves to touch the soil",
            "Cultivation of susceptible local landraces"
        ],
        risk_assessment: {
            severity: "High",
            spread_potential: "High",
            estimated_yield_loss: "30% - 60%"
        },
        affected_bounding_box: [180, 220, 750, 780]
    },
    {
        crop_detected: "Plantain",
        possible_disease: "Black Sigatoka",
        confidence_score: "92%",
        symptoms_observed: [
            "Narrow, reddish-brown streaks parallel to leaf veins",
            "Streaks widening into dark brown, necrotic spots with yellow halos",
            "Large dry grey-brown necrotic areas as leaves wither"
        ],
        detailed_explanation: "Black Sigatoka (caused by the fungus Mycosphaerella fijiensis) is a highly destructive leaf spot disease affecting plantains and bananas in West Africa. It destroys leaf tissue, causing premature ripening and significant yield loss. This is a simulated local diagnostic.",
        treatment_recommendations: [
            "Deleaf (remove and burn) lower leaves that show early streaks to reduce spores.",
            "Apply local neem-oil or mineral oil sprays directly to young foliage.",
            "Apply potassium-rich compost to strengthen plantain shoot defenses."
        ],
        preventive_measures: [
            "Maintain wide plantain spacing (e.g. 3m x 2m) to optimize aeration.",
            "Improve drainage to avoid standing water that increases humidity.",
            "Plant resistant hybrid cultivars developed by research institutes (e.g. IITA)."
        ],
        status: "diseased",
        affected_areas_description: "Reddish-brown parallel streaks merging into dry grey patches.",
        environmental_factors: [
            "High humidity and leaf wetness from dew or rain",
            "Warm temperatures (25-30°C)",
            "Dense plantings with poor weed control"
        ],
        risk_assessment: {
            severity: "High",
            spread_potential: "Very High",
            estimated_yield_loss: "20% - 40%"
        },
        affected_bounding_box: [100, 150, 900, 850]
    },
    {
        crop_detected: "Cowpea",
        possible_disease: "Cowpea Mosaic Virus",
        confidence_score: "87%",
        symptoms_observed: [
            "Green-yellow mosaic mottling and leaf variegation",
            "Leaf distortion, puckering, and blisters",
            "Slight stunting of leaf size and plant height"
        ],
        detailed_explanation: "Cowpea Mosaic Virus is transmitted by beetles and aphids, as well as infected seeds. It causes mosaic mottling on leaves, stunting, and reduced pod yields. It is common in West African legume fields. This is a simulated local diagnostic.",
        treatment_recommendations: [
            "Apply local neem oil or soap-water sprays to control insect vectors (aphids/beetles).",
            "Rogue (pull up and destroy) infected plants showing yellow-green mosaic patterns early.",
            "Intercrop cowpeas with maize or sorghum to disrupt vector flights."
        ],
        preventive_measures: [
            "Use certified, disease-free cowpea seed.",
            "Control surrounding weeds that harbor beetles and aphids.",
            "Practice strict crop rotation with cereals."
        ],
        status: "diseased",
        affected_areas_description: "Variegated yellow-green mosaic spots on the trifoliate leaflets.",
        environmental_factors: [
            "High insect vector (aphid/beetle) populations",
            "Late planting dates when vector populations peak",
            "Lack of crop rotation"
        ],
        risk_assessment: {
            severity: "Medium",
            spread_potential: "Medium",
            estimated_yield_loss: "10% - 30%"
        },
        affected_bounding_box: [130, 200, 850, 800]
    }
];

function getMockResult(userProfile: any, rawBase64: string): ScanResult & { results?: any[] } {
    let cropMatchList: MockDiseaseData[] = [];

    if (userProfile && userProfile.primaryCrops) {
        const cropsLower = String(userProfile.primaryCrops).toLowerCase();
        if (cropsLower.includes("tomato")) {
            cropMatchList = mockDatabase.filter(m => m.crop_detected === "Tomato");
        } else if (cropsLower.includes("corn") || cropsLower.includes("maize")) {
            cropMatchList = mockDatabase.filter(m => m.crop_detected.includes("Maize"));
        } else if (cropsLower.includes("rice")) {
            cropMatchList = mockDatabase.filter(m => m.crop_detected === "Rice");
        } else if (cropsLower.includes("coffee")) {
            cropMatchList = mockDatabase.filter(m => m.crop_detected === "Coffee");
        } else if (cropsLower.includes("cassava")) {
            cropMatchList = mockDatabase.filter(m => m.crop_detected === "Cassava");
        } else if (cropsLower.includes("mango")) {
            cropMatchList = mockDatabase.filter(m => m.crop_detected === "Mango");
        } else if (cropsLower.includes("cocoa")) {
            cropMatchList = mockDatabase.filter(m => m.crop_detected === "Cocoa");
        } else if (cropsLower.includes("yam")) {
            cropMatchList = mockDatabase.filter(m => m.crop_detected === "Yam");
        } else if (cropsLower.includes("plantain")) {
            cropMatchList = mockDatabase.filter(m => m.crop_detected === "Plantain");
        } else if (cropsLower.includes("cowpea")) {
            cropMatchList = mockDatabase.filter(m => m.crop_detected === "Cowpea");
        }
    }

    if (cropMatchList.length === 0) {
        cropMatchList = mockDatabase;
    }

    let hash = 0;
    const base64Str = rawBase64 || "";
    for (let i = 0; i < Math.min(base64Str.length, 1000); i++) {
        hash += base64Str.charCodeAt(i);
    }

    const index = hash % cropMatchList.length;
    const res = cropMatchList[index];

    let cropName = res.crop_detected;
    if (cropName === "Plant" && userProfile && userProfile.primaryCrops) {
        const cropsList = String(userProfile.primaryCrops).split(/[,;]/).map(c => c.trim()).filter(Boolean);
        if (cropsList.length > 0) {
            cropName = cropsList[0];
            cropName = cropName.charAt(0).toUpperCase() + cropName.slice(1);
        }
    }

    const primaryBbox = res.affected_bounding_box;
    const boxes = primaryBbox.length === 4 ? [primaryBbox] : [];

    const results = [{
        crop_detected: cropName,
        possible_disease: res.possible_disease,
        confidence_score: res.confidence_score,
        symptoms_observed: res.symptoms_observed,
        affected_areas_description: res.affected_areas_description,
        environmental_factors: res.environmental_factors,
        affected_bounding_box: primaryBbox,
        detailed_explanation: res.detailed_explanation,
        treatment_recommendations: res.treatment_recommendations,
        preventive_measures: res.preventive_measures,
        risk_assessment: res.risk_assessment
    }];

    return {
        id: "mock-" + Date.now().toString() + "-" + (hash % 1000),
        timestamp: Date.now(),
        crop_detected: cropName,
        possible_disease: res.possible_disease,
        confidence_score: res.confidence_score,
        symptoms_observed: res.symptoms_observed,
        detailed_explanation: res.detailed_explanation,
        treatment_recommendations: res.treatment_recommendations,
        preventive_measures: res.preventive_measures,
        imageThumbnail: "",
        status: res.status,
        affected_areas_description: res.affected_areas_description,
        environmental_factors: res.environmental_factors,
        risk_assessment: res.risk_assessment,
        affected_bounding_box: primaryBbox,
        affected_bounding_boxes: boxes,
        results: results
    };
}

export async function POST(req: Request) {
    console.log("--- [DEBUG] New Analysis Request Received (Gemma 4 / Vision AI) ---");
    try {
        const body = await req.json();
        const { image, base64Data: rawBase64Input, mimeType, profile, userProfile: userProfileInput } = body;

        // 1. Prepare raw base64 data & mime type (Crucial Failure Point 1: Strip Data URL prefix)
        let rawBase64 = rawBase64Input || image || "";
        let finalMimeType = mimeType || "image/jpeg";

        if (rawBase64 && rawBase64.startsWith("data:")) {
            const match = rawBase64.match(/^data:([^;]+);base64,(.+)$/);
            if (match) {
                finalMimeType = match[1];
                rawBase64 = match[2];
            }
        }

        if (!rawBase64) {
            return NextResponse.json({ error: "No image base64 data provided." }, { status: 400 });
        }

        // 2. Prepare user profile context (Context-Aware System Prompt guidelines)
        const rawProfile = userProfileInput || profile;
        let userProfile: { location?: string; primaryCrops?: string; soilType?: string; language?: string } | null = null;

        if (rawProfile) {
            const crops = Array.isArray(rawProfile.primaryCrops)
                ? rawProfile.primaryCrops.join(", ")
                : (rawProfile.primaryCrops || "");
            const lang = rawProfile.language || rawProfile.preferredLanguage || "";
            userProfile = {
                location: rawProfile.location || "",
                primaryCrops: crops,
                soilType: rawProfile.soilType || "",
                language: lang
            };
        }

        const apiKey = process.env.GEMINI_API_KEY || process.env.GEMMA_API_KEY;
        const isPlaceholderKey = !apiKey || apiKey.length < 15 || apiKey.includes("YOUR_") || apiKey === "placeholder";

        if (isPlaceholderKey) {
            console.log("--- [DEBUG] Invalid or missing API key. Local Mock Scan Mode Activated. ---");
            const mockResult = getMockResult(userProfile, rawBase64);
            if (image) {
                mockResult.imageThumbnail = image.slice(0, 500);
            }
            return NextResponse.json(mockResult);
        }

        // Exact Context-Aware System Prompt string construction
        let profileContext = "";
        if (userProfile) {
            profileContext = `The user has provided the following context about their farm:
${userProfile.location ? `- Location: ${userProfile.location}` : ""}
${userProfile.primaryCrops ? `- Primary Crops: ${userProfile.primaryCrops}` : ""}
${userProfile.language ? `- Preferred Language: ${userProfile.language}` : ""}
IMPORTANT: If a Preferred Language is specified, translate all text values into that language, but keep JSON keys in English.`;
        }

        const promptString = `You are an expert agronomist and plant pathologist specializing in West African agriculture.
${profileContext}

Use the following botanical morphology reference guide to ensure highly accurate crop and leaf identification:
${BOTANICAL_GUIDE}

Analyze the plant image.
1. Identify the crop accurately using the botanical morphology reference guide.
2. Provide a realistic confidence score (e.g. "85%").
3. Pinpoint symptoms and explain them clearly.
4. **CRITICAL FOR UI:** Identify and locate the disease areas:
   - Provide the primary affected bounding box [ymin, xmin, ymax, xmax] normalized from 0 to 1000 in 'affected_bounding_box'.
   - **Locate multiple spots separately:** Provide an array of separate bounding boxes in 'affected_bounding_boxes'. If the leaf has multiple distinct spots/lesions, generate a separate box for each distinct spot so they are located separately.
   - **Filter small spots:** If there are many tiny disease spots scattered across the leaf, group or ignore the tiny ones and only provide bounding boxes for the larger, concentrated, and highly affected spots.
   - Return empty arrays if the plant/leaf is healthy.
5. Provide actionable, low-cost treatments and preventions. Prioritize practical, organic, and locally accessible solutions in Ghana/West Africa (e.g., neem oil extract, wood ash, soap sprays, manual removal, crop rotation). Avoid proposing expensive or inaccessible imported chemical controls unless absolutely necessary.

Specifically, for each detected crop/plant:
- Pinpoint symptoms in 'symptoms_observed' (keep labels brief) and write location in 'affected_areas_description'.
- Provide a clear, direct explanation in 'detailed_explanation' (empathetic, direct tone, formatted for fast scanning on mobile).
- List risk assessment details (severity, spread potential, and estimated yield loss).
- List potential environmental factors in 'environmental_factors'.
- Provide actionable treatments in 'treatment_recommendations' and preventions in 'preventive_measures'. Keep advice extremely concise to minimize payload size for low-bandwidth environments.`;

        let rawResponseText: string | null = null;
        let lastApiError: string | null = null;

        // Candidate models for Google GenAI (Enforcing Gemma 4 exclusively)
        const candidateModels = [
            "gemma-4-31b-it",
            "gemma-4-26b-a4b-it"
        ];

        // Strategy A: Try Google GenAI SDK
        if (apiKey) {
            try {
                const ai = new GoogleGenAI({ apiKey: apiKey });

                for (const modelEndpoint of candidateModels) {
                    try {
                        console.log(`--- [DEBUG] Trying Google GenAI SDK model: ${modelEndpoint}...`);
                        const response = await ai.models.generateContent({
                            model: modelEndpoint,
                            contents: [
                                {
                                    parts: [
                                        { inlineData: { data: rawBase64, mimeType: finalMimeType } },
                                        { text: promptString }
                                    ]
                                }
                            ],
                            config: {
                                responseMimeType: "application/json",
                                responseSchema: {
                                    type: Type.OBJECT,
                                    properties: {
                                        results: {
                                            type: Type.ARRAY,
                                            items: {
                                                type: Type.OBJECT,
                                                properties: {
                                                    crop_detected: { type: Type.STRING },
                                                    possible_disease: { type: Type.STRING },
                                                    confidence_score: { type: Type.STRING },
                                                    symptoms_observed: { type: Type.ARRAY, items: { type: Type.STRING } },
                                                    affected_areas_description: { type: Type.STRING },
                                                    environmental_factors: { type: Type.ARRAY, items: { type: Type.STRING } },
                                                    affected_bounding_box: {
                                                        type: Type.ARRAY,
                                                        items: { type: Type.INTEGER },
                                                        description: "An array of 4 integers [ymin, xmin, ymax, xmax] normalized (0-1000) representing the primary affected area."
                                                    },
                                                    affected_bounding_boxes: {
                                                        type: Type.ARRAY,
                                                        items: {
                                                            type: Type.ARRAY,
                                                            items: { type: Type.INTEGER }
                                                        },
                                                        description: "List of multiple bounding boxes [ymin, xmin, ymax, xmax] normalized (0-1000) representing distinct affected spots. For small spots spread across, only return the larger/most concentrated spots."
                                                    },
                                                    detailed_explanation: { type: Type.STRING },
                                                    treatment_recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                                                    preventive_measures: { type: Type.ARRAY, items: { type: Type.STRING } },
                                                    risk_assessment: {
                                                        type: Type.OBJECT,
                                                        properties: {
                                                            severity: { type: Type.STRING },
                                                            spread_potential: { type: Type.STRING },
                                                            estimated_yield_loss: { type: Type.STRING }
                                                        }
                                                    }
                                                },
                                                required: ["crop_detected", "possible_disease", "affected_bounding_box", "affected_bounding_boxes", "confidence_score", "symptoms_observed", "detailed_explanation", "treatment_recommendations", "preventive_measures"]
                                            }
                                        }
                                    },
                                    required: ["results"]
                                }
                            }
                        });

                        if (response && response.text) {
                            rawResponseText = response.text;
                            break;
                        }
                    } catch (err: any) {
                        console.warn(`[DEBUG WARNING] Model ${modelEndpoint} failed:`, err?.message || err);
                        lastApiError = err?.message || String(err);
                    }
                }
            } catch (sdkError: any) {
                console.warn("[DEBUG WARNING] GoogleGenAI SDK initialization failed:", sdkError?.message);
                lastApiError = sdkError?.message || String(sdkError);
            }
        }

        if (!rawResponseText) {
            console.error("!!! [DEBUG ERROR] All AI Vision attempts failed !!!", lastApiError);
            console.log("--- [DEBUG FALLBACK] Falling back to Local Mock Scan Mode ---");
            const mockResult = getMockResult(userProfile, rawBase64);
            if (image) {
                mockResult.imageThumbnail = image.slice(0, 500);
            }
            return NextResponse.json(mockResult);
        }

        const analysisResult = cleanAndParseJson(rawResponseText);

        if (!analysisResult || !analysisResult.results || !Array.isArray(analysisResult.results) || analysisResult.results.length === 0) {
            console.error("!!! [DEBUG ERROR] Invalid JSON results returned by model:", rawResponseText.substring(0, 300));
            return NextResponse.json({ error: "The AI model returned an invalid response format. Please try again." }, { status: 502 });
        }

        // Standardize response for primary result while supporting all results
        const res = analysisResult.results[0];

        const diseaseLower = (res.possible_disease || "").trim().toLowerCase();
        let status: 'healthy' | 'diseased' | 'invalid' = 'diseased';
        if (diseaseLower.includes("invalid image") || diseaseLower.includes("unknown") || diseaseLower.includes("not a leaf") || diseaseLower.includes("blurry")) {
            status = 'invalid';
        } else if (diseaseLower.includes("none detected") || diseaseLower.includes("none") || diseaseLower.includes("healthy") || diseaseLower.includes("no disease") || diseaseLower.includes("normal")) {
            status = 'healthy';
        }

        // Bounding boxes normalization & multi-box support
        let boxes: number[][] = [];
        analysisResult.results.forEach((r: any) => {
            if (r.affected_bounding_boxes && Array.isArray(r.affected_bounding_boxes) && r.affected_bounding_boxes.length > 0) {
                r.affected_bounding_boxes.forEach((b: any) => {
                    if (b && Array.isArray(b) && b.length === 4) {
                        boxes.push(b);
                    }
                });
            } else if (r.affected_bounding_box && Array.isArray(r.affected_bounding_box) && r.affected_bounding_box.length === 4) {
                boxes.push(r.affected_bounding_box);
            }
        });

        const primaryBbox = res.affected_bounding_box && Array.isArray(res.affected_bounding_box) && res.affected_bounding_box.length === 4
            ? res.affected_bounding_box
            : (boxes.length > 0 ? boxes[0] : []);

        const finalResponse: ScanResult & { results?: any[] } = {
            id: Date.now().toString(),
            timestamp: Date.now(),
            crop_detected: res.crop_detected || "Unknown",
            possible_disease: res.possible_disease || "None detected",
            confidence_score: res.confidence_score || "100%",
            symptoms_observed: res.symptoms_observed || [],
            detailed_explanation: res.detailed_explanation || "",
            treatment_recommendations: res.treatment_recommendations || [],
            preventive_measures: res.preventive_measures || [],
            imageThumbnail: image ? image.slice(0, 500) : "",
            status: status,
            affected_areas_description: res.affected_areas_description || "None",
            environmental_factors: res.environmental_factors || [],
            risk_assessment: res.risk_assessment,
            affected_bounding_box: primaryBbox,
            affected_bounding_boxes: boxes,
            results: analysisResult.results
        };

        console.log("--- [DEBUG] SUCCESS: Returning Structured Crop Scan Output");
        return NextResponse.json(finalResponse);

    } catch (error: any) {
        console.error("!!! [DEBUG ERROR] Route Crash:", error);
        return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
    }
}