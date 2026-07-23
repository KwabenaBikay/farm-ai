"use client";
import React, { useState } from 'react';
import { Search, BookOpen, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';
import { DiseaseInfo } from '@/types';

export default function InfoTab() {
    const [searchQuery, setSearchQuery] = useState('');

    const diseases: DiseaseInfo[] = [
        {
            name: "Late Blight",
            susceptibleCrops: ["Tomato", "Potato"],
            description: "Late Blight is a devastating disease caused by the water mold Phytophthora infestans. It manifests as dark, water-soaked leaf spots that rapidly enlarge, followed by a white fungal growth on the underside under humid conditions. Can wipe out entire fields in days.",
            treatments: [
                "Remove and safely destroy all infected plant material.",
                "Apply preventive copper-based fungicides when conditions are cool and wet.",
                "Utilize crop rotation with non-solanaceous crops."
            ]
        },
        {
            name: "Powdery Mildew",
            susceptibleCrops: ["Pumpkin", "Cucumber", "Squash", "Grapes", "Apple"],
            description: "Powdery Mildew refers to diseases caused by several closely related fungal species. It produces a distinctive white-to-gray powdery coating on the surface of leaves, stems, and flowers, hindering photosynthesis and reducing yield.",
            treatments: [
                "Apply potassium bicarbonate, sulfur, or neem oil sprays.",
                "Water plants from below to keep foliage dry.",
                "Prune dense foliage to improve solar exposure and air circulation."
            ]
        },
        {
            name: "Rust",
            susceptibleCrops: ["Wheat", "Maize", "Beans", "Coffee"],
            description: "Rust is a fungal disease caused by species in the order Pucciniales. It causes reddish, orange, or yellow powdery pustules on the undersides of leaves and stems. Affected leaves may wither and fall prematurely.",
            treatments: [
                "Sow rust-resistant crop varieties (highly recommended).",
                "Apply appropriate fungicides early in the disease cycle.",
                "Clean up and burn crop residues after harvest to reduce spores."
            ]
        },
        {
            name: "Aphids Infestation",
            susceptibleCrops: ["Most Crops", "Cabbage", "Lettuce", "Roses"],
            description: "Aphids are tiny, soft-bodied insect pests that suck sap from plant stems and leaves. They cause leaf curling, stunting, and secrete sticky 'honeydew' which prompts black sooty mold growth. They are also major vectors for plant viruses.",
            treatments: [
                "Spray plants with a strong stream of water to dislodge them.",
                "Release natural predators like ladybugs or lacewings.",
                "Apply insecticidal soap, neem oil, or horticultural oils."
            ]
        },
        {
            name: "Blossom End Rot",
            susceptibleCrops: ["Tomato", "Pepper", "Eggplant"],
            description: "Blossom End Rot is a physiological disorder (not a disease) caused by calcium deficiency in the developing fruit, usually triggered by uneven soil moisture. It results in a dark, sunken, leathery spot at the blossom end of the fruit.",
            treatments: [
                "Maintain uniform soil moisture through mulching and consistent irrigation.",
                "Apply lime or gypsum to soil before planting to provide calcium.",
                "Avoid excessive nitrogen fertilization, which binds calcium."
            ]
        }
    ];

    const filteredDiseases = diseases.filter(d => 
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.susceptibleCrops.some(crop => crop.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="space-y-6">
            <header className="border-b border-stone-100 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold text-stone-800 tracking-tight">Disease Library</h2>
                    <p className="text-stone-500 mt-1">Browse and search common crop diseases, pests, and physiological disorders.</p>
                </div>
                
                {/* Search Bar */}
                <div className="relative w-full sm:w-80">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                        <Search className="w-4 h-4" />
                    </span>
                    <input
                        type="text"
                        placeholder="Search by disease or crop..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-none border border-gray-200 bg-white px-4 py-3 focus:outline-none focus:border-[#3FAF47] text-stone-850 font-medium text-sm transition-all shadow-sm"
                    />
                </div>
            </header>
 
            {filteredDiseases.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredDiseases.map((disease) => (
                        <div 
                            key={disease.name} 
                            className="bg-white border border-gray-200 shadow-sm flex flex-col justify-between rounded-none"
                        >
                            <div className="p-6 space-y-4">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-xl font-extrabold text-stone-850 uppercase tracking-wide">{disease.name}</h3>
                                    <span className="p-2 bg-stone-50 rounded-none text-stone-600 border border-stone-100">
                                        <BookOpen className="w-4 h-4" />
                                    </span>
                                </div>
 
                                {/* Susceptible Crops Tags */}
                                <div className="flex flex-wrap gap-1.5">
                                    {disease.susceptibleCrops.map(crop => (
                                        <span 
                                            key={crop} 
                                            className="bg-[#EAF5EC] text-[#3FAF47] text-[10px] font-bold px-2 py-1 uppercase tracking-wider border border-[#3FAF47] rounded-none"
                                        >
                                            {crop}
                                        </span>
                                    ))}
                                </div>
 
                                {/* Description */}
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest flex items-center gap-1.5">
                                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Overview
                                    </span>
                                    <p className="text-stone-650 text-sm leading-relaxed">{disease.description}</p>
                                </div>
                            </div>
 
                            {/* Treatments Box */}
                            <div className="p-6 pt-0">
                                <div className="bg-gray-50 p-4 border border-gray-200 rounded-none space-y-3">
                                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest flex items-center gap-1.5">
                                        <ShieldCheck className="w-3.5 h-3.5 text-[#3FAF47]" /> Standard Treatments
                                    </span>
                                    <ul className="space-y-1.5">
                                        {disease.treatments.map((tr, i) => (
                                            <li key={i} className="text-xs text-stone-600 leading-normal flex items-start gap-2">
                                                <span className="text-[#3FAF47] font-extrabold select-none">•</span>
                                                <span>{tr}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-none border border-stone-150 p-12 text-center max-w-md mx-auto">
                    <HelpCircle className="w-12 h-12 text-stone-305 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-stone-700">No diseases found</h3>
                    <p className="text-stone-500 text-sm mt-1">
                        We couldn't find any disease matching "{searchQuery}". Try searching for standard crops like "Tomato" or disease names like "Mildew".
                    </p>
                </div>
            )}
        </div>
    );
}
