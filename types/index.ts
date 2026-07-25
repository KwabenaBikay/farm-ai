// types/index.ts

export type ScanResult = {
    id: string;
    timestamp: number;
    crop_detected: string;
    possible_disease: string;
    confidence_score: string; // Changed to string to handle "85%"
    symptoms_observed: string[];
    detailed_explanation: string;
    treatment_recommendations: string[];
    preventive_measures: string[];
    imageThumbnail: string;
    status: 'healthy' | 'diseased' | 'invalid';
    // New Rich Data Fields
    affected_areas_description?: string;
    environmental_factors?: string[];
    risk_assessment?: {
        severity: string;
        spread_potential: string;
        estimated_yield_loss: string;
    };
    affected_bounding_box?: number[];
    affected_bounding_boxes?: number[][];
    results?: any[];
};

export type UserProfile = {
    location: string; // e.g., "London, UK"
    lat: number;
    lon: number;
    primaryCrops: string[];
    soilType: string;
    preferredLanguage: string;
    language?: string;
};

export type AdvisoryData = {
    weatherData: string;
    pestDiseaseWarnings: string[];
    plantingRecommendations: string[];
};

export type DiseaseInfo = {
    name: string;
    susceptibleCrops: string[];
    description: string;
    treatments: string[];
};