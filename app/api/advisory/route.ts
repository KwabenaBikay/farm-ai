import { NextResponse } from 'next/server';
import { GoogleGenAI, Type } from "@google/genai";

// Translation helper dictionary for high-quality language fallbacks
const translations: Record<string, {
    weatherSummary: (summary: string, temp: number, hum: number) => string;
    warnings: Record<string, string>;
    recs: Record<string, string>;
}> = {
    English: {
        weatherSummary: (summary, temp, hum) => `Currently experiencing ${summary.toLowerCase()} with a temperature of ${temp}°C and relative humidity at ${hum}%. This environment affects transpiration rates and soil hydration.`,
        warnings: {
            fungal: "High risk of fungal diseases (blights, mildews) due to elevated humidity.",
            pests: "Warm temperature favors insect activities such as aphids and whiteflies.",
            rot: "Uneven watering in hot weather increases risk of blossom end rot.",
            wind: "High wind speeds may cause physical foliage tearing and soil drying."
        },
        recs: {
            water_cool: "Water in the cool morning hours to minimize evaporation.",
            mulch: "Apply organic mulch around crops to regulate soil moisture.",
            drain: "Ensure proper bed drainage to prevent root rot during wet spells.",
            inspect: "Conduct visual leaf check on all crops for early mildew sign.",
            fertilize: "Avoid nitrogen heavy feed which causes weak rapid green growth."
        }
    },
    Spanish: {
        weatherSummary: (summary, temp, hum) => `Actualmente experimentando ${summary.toLowerCase()} con una temperatura de ${temp}°C y humedad relativa del ${hum}%. Este entorno afecta las tasas de transpiración y la hidratación del suelo.`,
        warnings: {
            fungal: "Alto riesgo de enfermedades fúngicas (tizón, mildiu) debido a la alta humedad.",
            pests: "La temperatura cálida favorece la actividad de insectos como pulgones y mosca blanca.",
            rot: "El riego irregular en clima cálido aumenta el riesgo de pudrición apical.",
            wind: "Las altas velocidades del viento pueden causar desgarros en el follaje y secar el suelo."
        },
        recs: {
            water_cool: "Riegue en las horas frescas de la mañana para minimizar la evaporación.",
            mulch: "Aplique mantillo orgánico alrededor de los cultivos para regular la humedad del suelo.",
            drain: "Asegure un drenaje adecuado del suelo para evitar la pudrición de las raíces durante lluvias.",
            inspect: "Realice una inspección visual de las hojas en todos los cultivos para detectar mildiu.",
            fertilize: "Evite fertilizantes ricos en nitrógeno que causen crecimiento verde débil y rápido."
        }
    },
    French: {
        weatherSummary: (summary, temp, hum) => `Climat actuel : ${summary.toLowerCase()} avec une température de ${temp}°C et une humidité de ${hum}%. Cet environnement influence la transpiration et l'hydratation du sol.`,
        warnings: {
            fungal: "Risque élevé de maladies fongiques (mildiou) dû à une forte humidité.",
            pests: "Les températures chaudes favorisent l'activité des ravageurs (pucerons, mouches blanches).",
            rot: "Un arrosage irrégulier par temps chaud augmente le risque de nécrose apicale.",
            wind: "Des vents forts peuvent déchirer le feuillage et assécher rapidement le sol."
        },
        recs: {
            water_cool: "Arrosez tôt le matin à la fraîche pour limiter l'évaporation.",
            mulch: "Paillez le sol autour des plants pour stabiliser l'humidité.",
            drain: "Vérifiez le drainage pour éviter l'asphyxie racinaire en période humide.",
            inspect: "Inspectez le dessous des feuilles pour déceler tout début d'oïdium.",
            fertilize: "Évitez les apports massifs d'azote qui fragilisent la structure des feuilles."
        }
    },
    Swahili: {
        weatherSummary: (summary, temp, hum) => `Hali ya hewa kwa sasa ni ${summary.toLowerCase()} yenye joto la ${temp}°C na unyevu wa ${hum}%. Hali hii inaathiri unyaufu na kiwango cha maji ardhini.`,
        warnings: {
            fungal: "Hatari kubwa ya magonjwa ya ukungu (ukungu wa majani) kwa sababu ya unyevu mwingi.",
            pests: "Joto kali linachochea wadudu waharibifu kama vile chawa wa mimea na nzi weupe.",
            rot: "Mwagiliaji usio sawa wakati wa joto huongeza hatari ya kuoza kwa kitako cha matunda.",
            wind: "Upepo mkali unaweza kusababisha kupasuka kwa majani na kukausha udongo haraka."
        },
        recs: {
            water_cool: "Mwagilia maji asubuhi wakati wa baridi ili kupunguza mvuke.",
            mulch: "Weka matandazo ya kikaboni kwenye udongo ili kudhibiti unyevunyevu.",
            drain: "Hakikisha mifereji mizuri ya maji ili kuzuia mizizi kuoza wakati wa mvua.",
            inspect: "Kagua mimea yote mara kwa mara ili kugundua dalili za mapema za ukungu.",
            fertilize: "Epuka mbolea yenye nitrojeni nyingi inayosababisha majani kukua haraka lakini dhaifu."
        }
    },
    Hindi: {
        weatherSummary: (summary, temp, hum) => `वर्तमान मौसम ${summary.toLowerCase()} है, तापमान ${temp}°C और सापेक्ष आर्द्रता ${hum}% है। यह वातावरण मिट्टी की नमी को प्रभावित करता है।`,
        warnings: {
            fungal: "अधिक आर्द्रता के कारण कवक (फफूंद) रोगों का उच्च जोखिम है।",
            pests: "गर्म तापमान एफिड्स और सफेद मक्खियों जैसे कीटों की गतिविधि को बढ़ावा देता है।",
            rot: "गर्म मौसम में अनियमित सिंचाई से फल सड़ने का खतरा बढ़ जाता है।",
            wind: "तेज हवाओं के कारण पत्तियों को नुकसान हो सकता है और मिट्टी जल्दी सूख सकती है।"
        },
        recs: {
            water_cool: "वाष्पीकरण को कम करने के लिए सुबह के ठंडे समय में सिंचाई करें।",
            mulch: "मिट्टी की नमी को नियंत्रित करने के लिए फसलों के चारों ओर जैविक मल्च लगाएं।",
            drain: "गीले मौसम में जड़ों को सड़ने से बचाने के लिए उचित जल निकासी सुनिश्चित करें।",
            inspect: "फफूंद के शुरुआती लक्षणों के लिए नियमित रूप से पत्तियों की जांच करें।",
            fertilize: "अत्यधिक नाइट्रोजन युक्त खादों से बचें जो कमजोर पत्तियों का तेजी से विकास करते हैं।"
        }
    }
};

export async function POST(req: Request) {
    try {
        const { profile, weather } = await req.json();

        const GEMMA_API_KEY = process.env.GEMMA_API_KEY;
        const lang = profile.language || profile.preferredLanguage || 'English';
        
        let apiAdvisory = null;

        let profileContext = "";
        if (profile) {
            profileContext = `The user has provided the following context about their farm:
            ${profile.location ? `- Location: ${profile.location}` : ""}
            ${profile.primaryCrops ? `- Primary Crops: ${profile.primaryCrops.join(', ')}` : ""}
            ${profile.soilType ? `- Soil Type: ${profile.soilType}` : ""}
            ${lang ? `- Preferred Language: ${lang}` : ""}

            IMPORTANT: If a Preferred Language is specified, you MUST provide ALL analysis, explanations, symptoms, and recommendations entirely in that language. Keep the JSON keys in English, but translate all the values.`;
        }

        // Construct Prompts for Gemma
        const prompt = `
            Act as an expert Agronomist. 
            ${profileContext}

            Current Weather Conditions:
            - Summary: ${weather.summary}
            - Temperature: ${weather.temperature}°C
            - Humidity: ${weather.humidity}%
            - Wind Speed: ${weather.windSpeed} km/h

            Provide a comprehensive agricultural advisory in the ${lang} language.
            Return a JSON object with EXACTLY the following format:
            {
              "weatherData": "A brief summary in ${lang} explaining the current weather impact on crops.",
              "pestDiseaseWarnings": ["Warning 1 in ${lang}", "Warning 2 in ${lang}"],
              "plantingRecommendations": ["Recommendation 1 in ${lang}", "Recommendation 2 in ${lang}"]
            }
            Return ONLY the valid JSON object. Do not include markdown wraps like \`\`\`json.
        `;

        if (GEMMA_API_KEY) {
            try {
                // If it is a Google Gemini API Key (which hosts Gemma 4 natively)
                if (GEMMA_API_KEY.startsWith("AIzaSy") || GEMMA_API_KEY.startsWith("AQ.Ab8")) {
                    console.log("--- [DEBUG] Querying Google's native Gemma 4 (gemma-4-31b-it) via SDK ---");
                    const ai = new GoogleGenAI({ apiKey: GEMMA_API_KEY });
                    const response = await ai.models.generateContent({
                        model: "gemma-4-31b-it",
                        contents: prompt,
                        config: {
                            responseMimeType: "application/json",
                            responseSchema: {
                                type: Type.OBJECT,
                                properties: {
                                    weatherData: { type: Type.STRING },
                                    pestDiseaseWarnings: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    plantingRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
                                },
                                required: ["weatherData", "pestDiseaseWarnings", "plantingRecommendations"]
                            }
                        }
                    });

                    if (response && response.text) {
                        const jsonMatch = response.text.match(/\{[\s\S]*\}/);
                        if (jsonMatch) {
                            apiAdvisory = JSON.parse(jsonMatch[0]);
                        }
                    }
                }
                // If it is a Groq key, use Groq completions API
                else if (GEMMA_API_KEY.startsWith("gsk_")) {
                    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                        method: "POST",
                        headers: {
                            "Authorization": `Bearer ${GEMMA_API_KEY}`,
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            model: "gemma2-9b-it",
                            messages: [{ role: "user", content: prompt }],
                            temperature: 0.2,
                            response_format: { type: "json_object" }
                        })
                    });

                    if (response.ok) {
                        const data = await response.json();
                        const content = data.choices?.[0]?.message?.content;
                        if (content) {
                            apiAdvisory = JSON.parse(content);
                        }
                    }
                } else {
                    // Fall back to Hugging Face Inference Providers API using Gemma 4
                    const response = await fetch(
                        "https://router.huggingface.co/v1/chat/completions",
                        {
                            method: "POST",
                            headers: {
                                "Authorization": `Bearer ${GEMMA_API_KEY}`,
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                model: "google/gemma-4-31B-it",
                                messages: [{ role: "user", content: prompt }],
                                temperature: 0.2,
                                max_tokens: 800
                            })
                        }
                    );

                    if (response.ok) {
                        const data = await response.json();
                        const content = data.choices?.[0]?.message?.content;
                        if (content) {
                            const jsonMatch = content.match(/\{[\s\S]*\}/);
                            if (jsonMatch) {
                                apiAdvisory = JSON.parse(jsonMatch[0]);
                            }
                        }
                    }
                }
            } catch (apiError) {
                console.error("Real Gemma Text API call failed, falling back to local generator:", apiError);
            }
        }

        // Simulating latency for realistic user experience
        if (!apiAdvisory) {
            await new Promise(resolve => setTimeout(resolve, 1200));
        }

        // HIGH-FIDELITY LOCAL ADVISORY ENGINE (FALLBACK / OFFLINE MODE)
        const dict = translations[lang] || translations['English'];
        const temp = weather.temperature;
        const hum = weather.humidity;
        const wind = weather.windSpeed;

        const weatherDataStr = dict.weatherSummary(weather.summary, temp, hum);
        const warnings: string[] = [];
        const recommendations: string[] = [];

        // Logical warnings assignment
        if (hum > 75) {
            warnings.push(dict.warnings.fungal);
        }
        if (temp > 25) {
            warnings.push(dict.warnings.pests);
        }
        if (temp > 30 && hum < 50) {
            warnings.push(dict.warnings.rot);
        }
        if (wind > 20) {
            warnings.push(dict.warnings.wind);
        }
        // Default warnings fallback if empty
        if (warnings.length === 0) {
            warnings.push(lang === 'Spanish' ? "Monitorear las condiciones de humedad del suelo." : "Monitor general soil moisture indices.");
        }

        // Logical recommendations assignment
        if (temp > 28) {
            recommendations.push(dict.recs.water_cool);
            recommendations.push(dict.recs.mulch);
        } else {
            recommendations.push(lang === 'Spanish' ? "Regar moderadamente según las necesidades del cultivo." : "Water moderately based on crop classification requirements.");
        }

        if (hum > 70) {
            recommendations.push(dict.recs.drain);
            recommendations.push(dict.recs.inspect);
        } else {
            recommendations.push(dict.recs.fertilize);
        }

        const fallbackAdvisory = {
            weatherData: weatherDataStr,
            pestDiseaseWarnings: warnings,
            plantingRecommendations: recommendations
        };

        const finalAdvisory = apiAdvisory || fallbackAdvisory;

        return NextResponse.json(finalAdvisory);
    } catch (error) {
        console.error("Advisory API Route error:", error);
        return NextResponse.json({ error: "Failed to generate advisory" }, { status: 500 });
    }
}