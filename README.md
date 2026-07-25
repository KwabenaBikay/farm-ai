# 🌾 Farm AI — Smart Crop Scan & Advisor

> **An AI-powered crop diagnostics platform that scans leaf photos to identify plant diseases and deliver targeted treatment blueprints.**

Farm AI utilizes advanced Vision AI to put an expert agronomist in every farmer's pocket, helping protect crops and optimize yields.

---

## ✨ Features

- 📸 **AI Crop Scanner:** Instant recognition of crop types and possible leaf diseases.
- 🔴 **Responsive Bounding Box Overlay:** Highlights the exact infection spots on the leaf using dynamic coordinate mapping.
- 🧠 **Gemma 4 Advisory Engine:** Custom daily agronomic weather advisories and planting recommendations powered by a native **Gemma 4** (`gemma-4-31b-it`) model.
- 📊 **Scan History & Trends:** Logs past diagnoses to track crop health trends over time.

---

## 🛠️ Technology Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript
- **Styling:** Vanilla CSS & Tailwind CSS
- **AI Integration:** Google GenAI Node.js SDK (`@google/genai`)
- **Primary AI Models:** Gemini 3.5 Flash & Gemma 4 (`gemma-4-31b-it`)
- **Weather Data:** Open-Meteo API integration
