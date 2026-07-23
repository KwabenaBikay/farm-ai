import { NextResponse } from 'next/server';
import { BOTANICAL_GUIDE } from '@/lib/botanical-reference';
import { UserProfile, ScanResult } from '@/types';

function extractJsonFromText(text: string): any {
    try {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        return null;
    } catch (e) {
        return null;
    }
}

export async function POST(req: Request) {
    console.log("--- [DEBUG] New Analysis Request Received ---");
    try {
        const { image, profile } = await req.json();
        console.log("--- [DEBUG] Image received. Profile status:", profile ? "Found" : "Not Found");

        const GEMMA_API_KEY = process.env.GEMMA_API_KEY;
        if (!GEMMA_API_KEY) {
            console.error("!!! [DEBUG ERROR] GEMMA_API_KEY IS MISSING IN .ENV.LOCAL !!!");
            return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
        }

        let apiData: any = null;

        let profileContext = "";
        if (profile) {
            const lang = profile.language || profile.preferredLanguage;
            profileContext = `The user has provided the following context about their farm:
            ${profile.location ? `- Location: ${profile.location}` : ""}
            ${profile.primaryCrops ? `- Primary Crops: ${profile.primaryCrops}` : ""}
            ${profile.soilType ? `- Soil Type: ${profile.soilType}` : ""}
            ${lang ? `- Preferred Language: ${lang}` : ""}

            IMPORTANT: If a Preferred Language is specified, you MUST provide ALL analysis, explanations, symptoms, and recommendations entirely in that language. Keep the JSON keys in English, but translate all the values.`;
        }

        const systemPrompt = `
            You are an expert agronomist, plant pathologist, and agricultural AI identifying crop diseases.
            
            BOTANICAL REFERENCE GUIDE (Note: This is only a reference for common crops in the area; you are not limited to this list):
            ${BOTANICAL_GUIDE}
            
            ${profileContext}

            Analyze the provided image of a plant or leaf. If there are multiple distinct crops, analyze EACH separately. 

            INSTRUCTIONS & GUARDRAILS:
            1. Validate the image: If the image does not show a plant or crop leaf (e.g., it is a person, animal, object, text, or blank/solid color), set "crop_detected" to "Unknown", "possible_disease" to "Invalid Image", and provide appropriate advice.
            2. Identify the specific crop with maximum accuracy (striving for 100% precision):
               - You must be able to identify ANY plant, crop, tree, flower, vegetable, fruit, weed, or botanical species.
               - DO NOT restrict your detection to the user's primary crops or the Botanical Reference Guide. Whether a profile is set or not, and whether the crop is in the profile or not, utilize your full global botanical knowledge base to identify the exact plant.
               - Look closely at leaf morphology: shape (e.g. lanceolate, lobed, compound, linear), margins (e.g. serrated, smooth, wavy), venation (e.g. parallel, net, pinnate), arrangement, color, and texture (e.g. fuzzy, waxy, sandpapery).
            3. Diagnose the condition with high precision (striving for 100% accuracy):
               - Identify the specific disease, pathogen, fungal infection, bacterial wilt, viral infection, pest damage, nutrient deficiency (e.g., nitrogen, phosphorus, potassium, iron deficiency), or environmental stress.
               - Check the leaf surface, spot patterns, color changes (chlorosis, necrosis), halo rings, pattern distribution, powder/mold growth, or bite marks.
               - IMPORTANT GUARDRAIL: Be extremely careful not to confuse normal botanical growth stages (such as natural growth flushes, new reddish or pale green leaves common in certain plants) with diseases. 
            4. Provide a realistic confidence score as a percentage (e.g., '85%'). Do NOT simply output "90%" every time. If the image is blurry, ambiguous, or symptoms are general, output a lower confidence score (50-70%). Only output high confidence (90%+) if the symptoms are distinctly characteristic.
            5. Pinpoint the exact location of the symptoms.
            6. Provide a human-friendly detailed explanation.
            7. Provide a risk assessment (severity, spread potential, estimated yield loss).
            8. List environmental factors (e.g., extreme humidity) that favor this issue.
            9. Provide actionable treatment steps (immediate actions, suggested methods).
            10. Provide prevention tips (long-term practices, resistant varieties).
            11. Identify all distinct affected areas on the leaf/crop. If multiple areas are affected with significant distance between them, provide a list of spatial bounding boxes in 'affected_bounding_boxes', where each bounding box is [ymin, xmin, ymax, xmax] normalized from 0 to 1000. If the affected areas are clustered together at one place, you should group them into a single bounding box. Return an empty array of arrays ([]) if the plant is healthy or the symptom is undetectable. Also, provide a single bounding box [ymin, xmin, ymax, xmax] in 'affected_bounding_box' representing either the most prominent affected region or a box encompassing all affected areas.

            Return ONLY valid JSON in this exact format:
            {
              "results": [
                {
                  "crop_detected": "Crop Name (e.g., Mango, Tomato, Lettuce)",
                  "possible_disease": "Disease Name or 'None detected' or 'Invalid Image'",
                  "confidence_score": "e.g., 85%",
                  "symptoms_observed": ["list of observed symptoms"],
                  "affected_areas_description": "description of where symptoms are located",
                  "environmental_factors": ["environmental factors favoring this state"],
                  "detailed_explanation": "human-friendly detailed explanation of the condition",
                  "treatment_recommendations": ["actionable immediate treatment steps"],
                  "preventive_measures": ["prevention tips and long-term practices"],
                  "risk_assessment": {
                    "severity": "Low, Moderate, or High (or 'None')",
                    "spread_potential": "description of spread risk or 'None'",
                    "estimated_yield_loss": "estimated yield impact or 'None'"
                  },
                  "affected_bounding_box": [ymin, xmin, ymax, xmax],
                  "affected_bounding_boxes": [[ymin, xmin, ymax, xmax], ...]
                }
              ]
            }
        `;

        console.log("--- [DEBUG] Attempting API call to Hugging Face...");

        try {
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
                        messages: [
                            {
                                role: "user",
                                content: [
                                    { type: "text", text: systemPrompt },
                                    { type: "image_url", image_url: { url: image } }
                                ]
                            }
                        ],
                        max_tokens: 1000
                    })
                }
            );

            console.log(`--- [DEBUG] API Status: ${response.status} ${response.statusText}`);

            if (response.ok) {
                const output = await response.json();
                console.log("--- [DEBUG] Raw AI Output:", JSON.stringify(output).substring(0, 500));

                const text = output.choices?.[0]?.message?.content;
                if (text) {
                    apiData = extractJsonFromText(text);
                    console.log("--- [DEBUG] Extracted JSON:", JSON.stringify(apiData).substring(0, 500));
                }
            } else {
                const errorText = await response.text();
                console.error(`!!! [DEBUG ERROR] API rejected request: ${errorText}`);
            }
        } catch (apiError) {
            console.error("!!! [DEBUG ERROR] Exception during fetch:", apiError);
        }

        // 3. TRANSFORMATION
        let finalResponse: ScanResult;

        if (apiData && apiData.results && apiData.results.length > 0) {
            const res = apiData.results[0];
            
            // Normalize possible_disease string to safely classify health status
            const diseaseLower = (res.possible_disease || "").trim().toLowerCase();
            let status: 'healthy' | 'diseased' | 'invalid' = 'diseased';
            if (diseaseLower.includes("invalid image") || diseaseLower.includes("unknown") || diseaseLower.includes("not a leaf")) {
                status = 'invalid';
            } else if (diseaseLower.includes("none detected") || diseaseLower.includes("none") || diseaseLower.includes("healthy") || diseaseLower.includes("no disease") || diseaseLower.includes("normal")) {
                status = 'healthy';
            }

            let boxes: number[][] = res.affected_bounding_boxes || [];
            if ((!boxes || boxes.length === 0) && res.affected_bounding_box && res.affected_bounding_box.length === 4) {
                boxes = [res.affected_bounding_box];
            }

            finalResponse = {
                id: Date.now().toString(),
                timestamp: Date.now(),
                crop_detected: res.crop_detected,
                possible_disease: res.possible_disease,
                confidence_score: res.confidence_score,
                symptoms_observed: res.symptoms_observed || [],
                detailed_explanation: res.detailed_explanation,
                treatment_recommendations: res.treatment_recommendations || [],
                preventive_measures: res.preventive_measures || [],
                imageThumbnail: image.slice(0, 500),
                status: status,
                affected_areas_description: res.affected_areas_description,
                environmental_factors: res.environmental_factors,
                risk_assessment: res.risk_assessment,
                affected_bounding_box: res.affected_bounding_box || (boxes.length > 0 ? boxes[0] : []),
                affected_bounding_boxes: boxes
            };
            console.log("--- [DEBUG] SUCCESS: Returning AI Data");
        } else {
            console.warn("--- [DEBUG WARNING] API failed or returned empty. Using fallback.");
            finalResponse = {
                id: Date.now().toString(),
                timestamp: Date.now(),
                crop_detected: "Unknown",
                possible_disease: "Analysis Unavailable",
                confidence_score: "0%",
                symptoms_observed: [],
                detailed_explanation: "The AI was unable to analyze this image. Please check your server logs.",
                treatment_recommendations: [],
                preventive_measures: [],
                imageThumbnail: image.slice(0, 500),
                status: 'invalid',
                affected_bounding_box: [],
                affected_bounding_boxes: []
            };
        }

        return NextResponse.json(finalResponse);

    } catch (error) {
        console.error("!!! [DEBUG ERROR] Route Crash:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}