"use client";
import React, { useState } from 'react';
import { Upload, Loader2, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { ScanResult } from '@/types';
import { compressImage } from '@/utils';

export default function ScanTab() {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<ScanResult | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const readFileAsDataURL = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = () => reject(new Error("Failed to read file"));
            reader.readAsDataURL(file);
        });
    };

    const analyzeFile = async (file: File) => {
        setError(null);
        setLoading(true);
        try {
            // 1. Show Preview immediately
            const base64Image = await readFileAsDataURL(file);
            setPreview(base64Image);

            // 2. Compress image for the API (max 1000px) and thumbnail for localStorage
            const apiImage = await compressImage(base64Image, 1000);
            const thumbnail = await compressImage(base64Image, 180);

            // 3. Send to Backend
            const savedProfile = localStorage.getItem('farmai_profile');
            const userProfile = savedProfile ? JSON.parse(savedProfile) : null;

            const res = await fetch('/api/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    image: apiImage, 
                    profile: userProfile
                }),
            });

            if (!res.ok) {
                throw new Error("Failed to analyze image with Gemma AI.");
            }

            const data = await res.json();
            if (data.error) {
                throw new Error(data.error);
            }

            // 4. Process and structure result
            const newResult: ScanResult = {
                id: Date.now().toString(),
                timestamp: Date.now(),
                crop_detected: data.crop_detected || "Unknown Crop",
                possible_disease: data.possible_disease || "None detected",
                confidence_score: data.confidence_score !== undefined ? String(data.confidence_score) : "1.0",
                symptoms_observed: data.symptoms_observed || [],
                detailed_explanation: data.detailed_explanation || "No explanation provided.",
                treatment_recommendations: data.treatment_recommendations || [],
                preventive_measures: data.preventive_measures || [],
                imageThumbnail: thumbnail,
                status: data.status || ((data.possible_disease && data.possible_disease !== "None detected" && data.possible_disease !== "None") ? 'diseased' : 'healthy'),
                affected_areas_description: data.affected_areas_description,
                environmental_factors: data.environmental_factors,
                risk_assessment: data.risk_assessment,
                affected_bounding_box: data.affected_bounding_box,
                affected_bounding_boxes: data.affected_bounding_boxes || (data.affected_bounding_box && data.affected_bounding_box.length === 4 ? [data.affected_bounding_box] : []),
            };

            setResult(newResult);

            // 5. Save to LocalStorage History
            const history = JSON.parse(localStorage.getItem('farmai_history') || '[]');
            localStorage.setItem('farmai_history', JSON.stringify([newResult, ...history]));

        } catch (err: any) {
            console.error(err);
            setError(err.message || "An unexpected error occurred during crop scanning.");
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            analyzeFile(file);
        }
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            analyzeFile(e.dataTransfer.files[0]);
        }
    };

    return (
        <div className="space-y-6">
            <header className="border-b border-stone-100 pb-4">
                <h2 className="text-3xl font-extrabold text-stone-800 tracking-tight">AI Crop Scanner</h2>
                <p className="text-stone-500 mt-1">Upload a clear photo of crop leaves to identify diseases and receive target treatment advice.</p>
            </header>

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-none flex items-center gap-3">
                    <AlertTriangle className="flex-shrink-0" />
                    <p className="text-sm font-bold uppercase tracking-widest">{error}</p>
                </div>
            )}
 
            {!result && !loading && (
                <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`relative flex flex-col items-center justify-center w-full h-80 border-2 border-dashed rounded-none cursor-pointer transition-all duration-300 ${
                        dragActive 
                        ? 'border-emerald-600 bg-emerald-50/50 scale-[1.01]' 
                        : 'border-stone-300 bg-white hover:border-emerald-500 hover:bg-stone-50/40'
                    }`}
                >
                    <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer p-6 text-center">
                        <div className="p-4 bg-emerald-50 text-emerald-700 rounded-none mb-4 group-hover:scale-110 transition-transform">
                            <Upload className="w-10 h-10" />
                        </div>
                        <p className="text-lg font-bold text-stone-700 uppercase tracking-widest text-xs">Drag and drop your leaf photo here</p>
                        <p className="text-xs text-stone-400 mt-1 mb-6 uppercase tracking-widest">Supports JPEG, PNG up to 10MB</p>
                        <span className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-none text-xs font-bold uppercase tracking-widest shadow-md transition-colors">
                            Browse Files
                        </span>
                        <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" />
                    </label>
                </div>
            )}
 
            {loading && (
                <div className="flex flex-col items-center justify-center h-80 bg-white rounded-none border border-stone-150 shadow-sm p-8 text-center animate-pulse">
                    <div className="p-4 bg-emerald-50 rounded-none animate-spin text-emerald-600 mb-4">
                        <Loader2 className="w-10 h-10" />
                    </div>
                    <p className="text-xl font-bold text-stone-800 uppercase tracking-widest text-xs">Analyzing leaf signature...</p>
                    <p className="text-stone-500 mt-2 max-w-md text-xs uppercase tracking-wider leading-relaxed">Gemma Vision AI is parsing structural changes, spot patterns, and biological anomalies.</p>
                </div>
            )}
 
            {result && (
                <div className="bg-white rounded-none shadow-sm border border-stone-200/80 animate-in fade-in slide-in-from-bottom-6 duration-500">
                    <div className={`p-4 flex items-center justify-between px-6 ${
                        result.status === 'healthy' 
                        ? 'bg-emerald-50 text-emerald-800 border-b border-emerald-100' 
                        : 'bg-red-50 text-red-800 border-b border-red-100'
                    }`}>
                        <div className="flex items-center gap-3">
                            <span className={`text-white text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-none ${
                                result.status === 'healthy' ? 'bg-[#3FAF47]' : 'bg-[#D9381E]'
                            }`}>
                                {result.status}
                            </span>
                            <span className="font-extrabold uppercase tracking-widest text-xs text-stone-800">
                                {result.crop_detected}
                            </span>
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-none bg-white/80 shadow-sm border border-stone-100">
                            Confidence: {(() => {
                                if (!result.confidence_score) return "100%";
                                const valStr = String(result.confidence_score);
                                if (valStr.includes('%')) return valStr;
                                const parsed = parseFloat(valStr);
                                if (!isNaN(parsed)) {
                                    return parsed <= 1.0 ? `${Math.round(parsed * 100)}%` : `${Math.round(parsed)}%`;
                                }
                                return valStr;
                            })()}
                        </span>
                    </div>
 
                    <div className="p-6 space-y-6">
                        <div className="grid md:grid-cols-5 gap-6">
                            <div className="md:col-span-2 relative inline-block w-full">
                                <img 
                                    src={preview || result.imageThumbnail} 
                                    alt="Uploaded crop leaf analysis" 
                                    className="w-full h-auto block rounded-none border border-stone-100" 
                                />
                                {result.affected_bounding_boxes && result.affected_bounding_boxes.length > 0 ? (
                                    result.affected_bounding_boxes.map((box, idx) => (
                                        box && box.length === 4 && (
                                            <div 
                                                key={idx}
                                                className="absolute border-2 border-red-500 bg-red-500/20 pointer-events-none transition-all duration-500 rounded-none"
                                                style={{
                                                    top: `${box[0] / 10}%`,
                                                    left: `${box[1] / 10}%`,
                                                    height: `${(box[2] - box[0]) / 10}%`,
                                                    width: `${(box[3] - box[1]) / 10}%`
                                                }}
                                            >
                                                <span className="absolute -top-6 left-[-2px] bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 whitespace-nowrap shadow-sm rounded-none">
                                                    Affected Area {result.affected_bounding_boxes && result.affected_bounding_boxes.length > 1 ? `#${idx + 1}` : ''}
                                                </span>
                                            </div>
                                        )
                                    ))
                                ) : (
                                    result.affected_bounding_box && result.affected_bounding_box.length === 4 && (
                                        <div 
                                            className="absolute border-2 border-red-500 bg-red-500/20 pointer-events-none transition-all duration-500 rounded-none"
                                            style={{
                                                top: `${result.affected_bounding_box[0] / 10}%`,
                                                left: `${result.affected_bounding_box[1] / 10}%`,
                                                height: `${(result.affected_bounding_box[2] - result.affected_bounding_box[0]) / 10}%`,
                                                width: `${(result.affected_bounding_box[3] - result.affected_bounding_box[1]) / 10}%`
                                            }}
                                        >
                                            <span className="absolute -top-6 left-[-2px] bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 whitespace-nowrap shadow-sm rounded-none">
                                                Affected Area
                                            </span>
                                        </div>
                                    )
                                )}
                            </div>
                            <div className="md:col-span-3 flex flex-col justify-center space-y-4">
                                <div>
                                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block mb-1">Diagnosis</span>
                                    <h3 className="text-xl font-bold text-stone-800 uppercase tracking-wider">
                                        {result.possible_disease === "None detected" ? "Healthy Crop Leaf" : result.possible_disease}
                                    </h3>
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block mb-1">Symptoms Observed</span>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {result.symptoms_observed.length > 0 ? (
                                            result.symptoms_observed.map((sym, i) => (
                                                <span key={i} className="text-xs px-2.5 py-1 bg-stone-100 text-stone-700 rounded-none font-bold uppercase tracking-wider border border-stone-200">
                                                    {sym}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-xs text-stone-400 italic">No symptoms detected. Leaf matches standard healthy profile.</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
 
                        <div className="border-t border-stone-100 pt-6">
                            <h4 className="font-bold text-stone-800 text-xs uppercase tracking-widest mb-2">Detailed Explanation</h4>
                            <p className="text-stone-600 leading-relaxed text-sm bg-gray-50 border border-gray-100 p-4 rounded-none">
                                {result.detailed_explanation}
                            </p>
                        </div>
 
                        {result.status === 'diseased' && (
                            <div className="grid md:grid-cols-2 gap-6 pt-2">
                                <div className="bg-gray-50 border border-gray-100 p-4 rounded-none shadow-sm">
                                    <h4 className="font-bold text-stone-850 text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
                                        <span className="w-1.5 h-3.5 bg-amber-600 rounded-none"></span>
                                        Recommended Treatments
                                    </h4>
                                    <ul className="list-disc list-inside text-stone-600 space-y-2 text-sm">
                                        {result.treatment_recommendations.map((t, i) => <li key={i} className="pl-1 text-stone-600">{t}</li>)}
                                    </ul>
                                </div>
                                <div className="bg-gray-50 border border-gray-100 p-4 rounded-none shadow-sm">
                                    <h4 className="font-bold text-emerald-900 text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
                                        <span className="w-1.5 h-3.5 bg-emerald-600 rounded-none"></span>
                                        Preventive Measures
                                    </h4>
                                    <ul className="list-disc list-inside text-emerald-850 space-y-2 text-sm">
                                        {result.preventive_measures.map((p, i) => <li key={i} className="pl-1 text-emerald-800/80">{p}</li>)}
                                    </ul>
                                </div>
                            </div>
                        )}
 
                        {result.status === 'healthy' && (
                            <div className="bg-gray-50 border border-gray-100 p-4 rounded-none flex items-start gap-4">
                                <CheckCircle2 className="text-emerald-600 mt-1 flex-shrink-0" />
                                <div>
                                    <h4 className="font-bold text-emerald-950 text-xs uppercase tracking-widest mb-1">Excellent Crop Health</h4>
                                    <p className="text-emerald-850 text-sm leading-relaxed">
                                        Keep up your routine inspection! Regular watering, weeding, and proper drainage will keep your {result.crop_detected} robust.
                                    </p>
                                </div>
                            </div>
                        )}
 
                        <button
                            onClick={() => { setResult(null); setPreview(null); }}
                            className="w-full py-3.5 bg-stone-800 text-white rounded-none font-bold uppercase tracking-widest text-xs hover:bg-stone-700 hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                            Scan Another Crop <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}