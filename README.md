# 🌾 Farm AI — Multimodal Crop Diagnostic & Agronomic Advisor

> **A GenAI-for-Good submission for the "Build with Gemma: Ghana" Hackathon.**
> Farm AI is a localized, low-bandwidth agritech solution that enables smallholder farmers in Ghana and West Africa to instantly diagnose crop diseases and retrieve actionable, organic, and low-cost treatment advisories using native **Gemma 4** models.

---

## 📌 Project Overview & Problem Statement

Smallholder farmers in Ghana and West Africa face substantial agricultural challenges:
1. **Limited Agronomic Support:** The ratio of agricultural extension officers to farmers is extremely low, leaving many smallholders without expert guidance.
2. **Crop Diseases & Yield Loss:** Pathogens like **Cassava Mosaic Disease** and **Tomato Late Blight** cause devastating harvest failures, threatening regional food security.
3. **Economic Barriers:** Traditional advice often relies on expensive, imported chemical pesticides that are unaffordable and environmentally harmful.
4. **Low Bandwidth & Mobile-First Environment:** Farmers operate in remote areas with slow mobile networks, necessitating fast-loading, clean, and highly optimized digital payloads.

### The Solution: Farm AI
**Farm AI** puts an expert West African agronomist directly in the farmer's pocket:
- **Multimodal Scanning:** Captures or uploads a photo of leaf symptoms to instantly pinpoint the pathogen.
- **Organic & Low-Cost First:** Tailors treatment recommendations to focus on organic, affordable, and locally sourced West African resources (e.g., neem seed extract, wood ash, soap sprays, manual crop rotation).
- **Localized Multilingual Support:** Empowers users by translating advisory text into Ghanaian languages including **Twi**, **Ewe**, **Ga**, **Dagbani**, **Fante**, **Hausa**, and **Nzema**, while maintaining clean structured JSON output internally.
- **Dynamic Bounding Box Overlays:** Maps normalized coordinates onto leaf images to pinpoint infected spots.
- **Low-Bandwidth Optimization:** Minimizes API response payloads to facilitate smooth functioning in rural 2G/3G network conditions.

---

## 🛠️ System Architecture & Data Flow

Below is the step-by-step architecture outlining how Farm AI processes user inputs and coordinates with Gemma 4:

```mermaid
graph TD
    A[Farmer App / Mobile Device] -->|1. Uploads Leaf Image + GPS + Profile| B[Next.js App Router Backend]
    B -->|2. Resolves Live Weather| C[Open-Meteo API]
    B -->|3. Packages Contextual Prompt + Image Base64| D[Google GenAI Node.js SDK]
    D -->|4. Native Multimodal Inference| E[Google AI Studio: gemma-4-31b-it / gemma-4-26b-a4b-it]
    E -->|5. Structured JSON Output| D
    D -->|6. Safe JSON Clean & Parse| B
    B -->|7. Highly Compressed Mobile Payload| A
    A -->|8. Renders UI + Overlays Bounding Boxes| F[Interactive Leaf Scan Panel & Localized Advisory]
    A -->|9. Persistent Storage Offline| G[LocalStorage Scan History & Trend Graphs]
```

---

## 🧠 Gemma 4 Implementation Proof

Farm AI enforces the use of the latest **Gemma 4** models natively. Legacy models (Gemini 1.5/2.0/3.5) and third-party routers (Groq, HuggingFace) have been fully audited and removed.

### Model Enforcements
* **Primary model:** `gemma-4-31b-it` (highly capable multimodal text and vision model)
* **Secondary/Fallback model:** `gemma-4-26b-a4b-it`

### Technical Integration Details

1. **Google GenAI Node.js SDK:** We utilize the official `@google/genai` SDK to initialize connection and route requests.
2. **Structured JSON Output:** We configure strict schemas using the SDK's `responseSchema` parameters to ensure that coordinates and diagnostics strictly map to TypeScript interfaces without parsing errors.
3. **Structured Prompt Injection:** We build dynamic prompts containing the user's localized coordinates, crops cultivated, and preferred language, instructing Gemma 4 to output all text fields translated to that language while keeping JSON keys in English.
4. **Safe Fail-Safe & JSON Parsing:** In addition to the SDK schema config, we implement a robust cleanup regex that strips `<think>` tags and markdown code blocks, ensuring zero JSON parsing crashes.

Example integration code block from the Crop Diagnostic API (`app/api/analyze/route.ts`):
```typescript
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMMA_API_KEY });
const response = await ai.models.generateContent({
    model: "gemma-4-31b-it", // Primary Gemma 4
    contents: [
        { inlineData: { data: rawBase64, mimeType: finalMimeType } },
        { text: promptString }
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
                            affected_bounding_box: { type: Type.ARRAY, items: { type: Type.INTEGER } },
                            treatment_recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                            preventive_measures: { type: Type.ARRAY, items: { type: Type.STRING } }
                        },
                        required: ["crop_detected", "possible_disease", "affected_bounding_box", "treatment_recommendations", "preventive_measures"]
                    }
                }
            },
            required: ["results"]
        }
    }
});
```

---

## 🚀 Quickstart & Setup Guide

### Prerequisites
- Node.js (version 18+ recommended)
- A Google AI Studio API Key (Free tier is fully supported)

### 1. Installation
Clone the repository and install the dependencies:
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Open `.env.local` and add your Google AI Studio API Key:
```env
GEMMA_API_KEY=AIzaSy...YourActualKeyHere
```
*Note: If no API key is specified, the application will activate its **Offline High-Fidelity Mock Scanner Mode**, allowing judges to audit the entire interface, bounding box overlays, history logs, and weather charts completely offline.*

### 3. Run the Development Server
Launch the local environment:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛡️ Hackathon Submission Checklist & Verification
* [x] **Native Gemma 4 Models Only:** Audited all endpoints; legacy models and Groq/HuggingFace fallbacks removed.
* [x] **Ghana Context Integration:** System prompts optimized for organic, accessible smallholder solutions.
* [x] **Safe JSON Parsing:** Implemented regex cleanup for `<think>` tags and markdown wrappers.
* [x] **Type Safety Verified:** Standard `npx tsc --noEmit` check passes with zero compilation errors.
* [x] **Mobile & Bandwidth Optimized:** Compact JSON response payloads with low storage overhead.
