"use client";
import React, { useState, useEffect } from 'react';
import { CloudRain, Thermometer, Wind, AlertCircle, RefreshCw, CheckCircle2, ChevronRight, UserCog, Loader2 } from 'lucide-react';
import { UserProfile, AdvisoryData } from '@/types';
import { getWeatherDescription } from '@/utils';

interface AdvisoryTabProps {
    onSwitchTab?: (tabName: string) => void;
}

export default function AdvisoryTab({ onSwitchTab }: AdvisoryTabProps) {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [weather, setWeather] = useState<{
        summary: string;
        temperature: number;
        humidity: number;
        windSpeed: number;
    } | null>(null);
    const [advisory, setAdvisory] = useState<AdvisoryData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const savedProfile = localStorage.getItem('farmai_profile');
        if (savedProfile) {
            try {
                const parsed = JSON.parse(savedProfile);
                if (parsed.location && parsed.lat && parsed.lon) {
                    setProfile(parsed);
                }
            } catch (err) {
                console.error(err);
            }
        }
    }, []);

    useEffect(() => {
        if (profile) {
            fetchWeatherAndAdvisory();
        }
    }, [profile]);

    const fetchWeatherAndAdvisory = async () => {
        if (!profile) return;
        setLoading(true);
        setError(null);
        try {
            // 1. Fetch real-time weather from Open-Meteo
            const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${profile.lat}&longitude=${profile.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`;
            const weatherRes = await fetch(weatherUrl);
            if (!weatherRes.ok) {
                throw new Error("Unable to fetch weather data for your coordinates.");
            }
            const weatherData = await weatherRes.json();
            const current = weatherData.current;
            
            const summary = getWeatherDescription(current.weather_code);
            const weatherContext = {
                summary,
                temperature: Math.round(current.temperature_2m),
                humidity: current.relative_humidity_2m,
                windSpeed: Math.round(current.wind_speed_10m)
            };
            setWeather(weatherContext);

            // 2. Fetch advisory from our backend
            const advisoryRes = await fetch('/api/advisory', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    profile,
                    weather: weatherContext
                }),
            });

            if (!advisoryRes.ok) {
                throw new Error("Failed to generate advisor advisory from Gemma AI.");
            }

            const advisoryData = await advisoryRes.json();
            if (advisoryData.error) {
                throw new Error(advisoryData.error);
            }

            setAdvisory(advisoryData);
        } catch (err: any) {
            console.error(err);
            setError(err.message || "An unexpected error occurred loading your advisory.");
        } finally {
            setLoading(false);
        }
    };

    if (!profile) {
        return (
            <div className="space-y-6">
                <header className="border-b border-stone-100 pb-4">
                    <h2 className="text-3xl font-extrabold text-stone-800 tracking-tight">AI Farm Consultant</h2>
                    <p className="text-stone-500 mt-1">Get custom weather advisories and planting warnings.</p>
                </header>

                <div className="bg-amber-50 border border-amber-200 text-amber-905 rounded-3xl p-6 flex flex-col md:flex-row items-center gap-6 max-w-2xl animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <AlertCircle className="w-12 h-12 text-amber-600 flex-shrink-0" />
                    <div className="space-y-2 text-center md:text-left">
                        <h4 className="font-bold text-amber-900 text-lg">Setup Profile to Access AI Consultant</h4>
                        <p className="text-sm text-amber-800/90 leading-relaxed">
                            To generate localized weather agricultural recommendations, we need your farm location coordinates, primary crops, and soil details.
                        </p>
                        <button
                            onClick={() => onSwitchTab?.('Profile')}
                            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-xl text-xs transition-colors shadow-sm"
                        >
                            <UserCog className="w-3.5 h-3.5" /> Go to Profile Tab <ChevronRight className="w-3 h-3" />
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <header className="border-b border-stone-100 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold text-stone-800 tracking-tight">AI Farm Consultant</h2>
                    <p className="text-stone-500 mt-1">
                        Agronomic insights for <strong className="text-stone-700">{profile.location}</strong> ({profile.primaryCrops.join(', ') || 'No registered crops'})
                    </p>
                </div>
                <button
                    onClick={fetchWeatherAndAdvisory}
                    disabled={loading}
                    className="self-start sm:self-center px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-none text-xs flex items-center gap-1.5 border border-stone-200 shadow-sm transition-all uppercase tracking-widest cursor-pointer"
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    Refresh Advisory
                </button>
            </header>

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-none flex items-center gap-3">
                    <AlertCircle className="flex-shrink-0" />
                    <p className="text-sm font-bold uppercase tracking-widest">{error}</p>
                </div>
            )}

            {loading && !weather && (
                <div className="flex flex-col items-center justify-center h-80 bg-white rounded-none border border-stone-150 shadow-sm p-8 text-center animate-pulse">
                    <Loader2 className="w-10 h-10 animate-spin text-emerald-600 mb-4" />
                    <p className="text-lg font-bold text-stone-800 uppercase tracking-widest text-xs">Fetching live weather & generating advisory...</p>
                    <p className="text-stone-500 text-xs mt-1 uppercase tracking-widest">Polling Open-Meteo and consulting Gemma-2...</p>
                </div>
            )}

            {weather && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                    {/* Live Weather Card */}
                    <div className="md:col-span-1 bg-gradient-to-br from-emerald-800 to-emerald-950 text-white rounded-none p-6 shadow-md flex flex-col justify-between relative overflow-hidden">
                        <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 opacity-10">
                            <CloudRain className="w-40 h-40" />
                        </div>
                        
                        <div className="space-y-4 z-10">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-widest text-emerald-300/80">Local Weather</span>
                                <h3 className="text-2xl font-bold mt-1 text-emerald-100 uppercase tracking-wider">{profile.location}</h3>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-5xl font-extrabold tracking-tight">{weather.temperature}°C</span>
                                <span className="text-emerald-300 text-sm font-bold uppercase tracking-wider">{weather.summary}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 border-t border-emerald-700/60 pt-6 mt-6 z-10 text-emerald-150">
                            <div className="flex items-center gap-2">
                                <Thermometer className="w-5 h-5 text-emerald-400" />
                                <div>
                                    <span className="text-[10px] text-emerald-300 uppercase font-bold block tracking-wider">Humidity</span>
                                    <span className="text-sm font-semibold">{weather.humidity}%</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Wind className="w-5 h-5 text-emerald-400" />
                                <div>
                                    <span className="text-[10px] text-emerald-300 uppercase font-bold block tracking-wider">Wind Speed</span>
                                    <span className="text-sm font-semibold">{weather.windSpeed} km/h</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* AI Advisory Advisory */}
                    <div className="md:col-span-2 space-y-6">
                        {loading && (
                            <div className="p-6 bg-white border border-stone-200 rounded-none shadow-sm flex items-center justify-center gap-3">
                                <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
                                <span className="text-xs font-bold text-stone-600 uppercase tracking-widest">Gemma is updating recommendations...</span>
                            </div>
                        )}

                        {advisory && !loading && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                {/* Weather Summary Card */}
                                <div className="bg-white border border-gray-200 p-6 shadow-sm rounded-none">
                                    <h3 className="text-sm font-bold text-stone-850 mb-2 flex items-center gap-2 uppercase tracking-widest">
                                        <CloudRain className="w-5 h-5 text-emerald-600" /> Weather Context Summary
                                    </h3>
                                    <p className="text-stone-605 leading-relaxed text-sm bg-gray-50 border border-gray-100 p-4 rounded-none">
                                        {advisory.weatherData}
                                    </p>
                                </div>

                                {/* Warnings & Recommendations */}
                                <div className="grid sm:grid-cols-2 gap-6">
                                    {/* Warnings */}
                                    <div className="bg-white border border-gray-200 p-6 shadow-sm rounded-none">
                                        <h4 className="font-bold text-stone-800 text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
                                            <AlertCircle className="w-4 h-4 text-amber-600" /> Pest & Disease Warnings
                                        </h4>
                                        {advisory.pestDiseaseWarnings && advisory.pestDiseaseWarnings.length > 0 ? (
                                            <ul className="space-y-2">
                                                {advisory.pestDiseaseWarnings.map((warn, i) => (
                                                    <li key={i} className="text-xs text-stone-605 flex items-start gap-2 bg-amber-50/50 p-2.5 rounded-none border border-amber-100/50">
                                                        <span className="w-1.5 h-1.5 bg-amber-500 rounded-none mt-1.5 flex-shrink-0"></span>
                                                        <span>{warn}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest bg-emerald-50 p-3 rounded-none border border-emerald-100 flex items-center gap-1.5">
                                                <CheckCircle2 className="w-3.5 h-3.5" /> No active warnings for current weather.
                                            </p>
                                        )}
                                    </div>

                                    {/* Recommendations */}
                                    <div className="bg-white border border-gray-200 p-6 shadow-sm rounded-none">
                                        <h4 className="font-bold text-stone-800 text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
                                            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Planting & Cultivation
                                        </h4>
                                        {advisory.plantingRecommendations && advisory.plantingRecommendations.length > 0 ? (
                                            <ul className="space-y-2">
                                                {advisory.plantingRecommendations.map((rec, i) => (
                                                    <li key={i} className="text-xs text-stone-605 flex items-start gap-2 bg-stone-50 p-2.5 rounded-none border border-stone-200/60">
                                                        <span className="w-1.5 h-1.5 bg-emerald-600 rounded-none mt-1.5 flex-shrink-0"></span>
                                                        <span>{rec}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-xs text-stone-400 italic">No recommendations. Please set crops in profile.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
