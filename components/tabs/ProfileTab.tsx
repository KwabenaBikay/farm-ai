"use client";
import React, { useState, useEffect } from 'react';
import { MapPin, Globe, Leaf, Database, Save, Loader2, Check } from 'lucide-react';
import { UserProfile } from '@/types';

export default function ProfileTab() {
    const [profile, setProfile] = useState<UserProfile>({
        location: '',
        lat: 0,
        lon: 0,
        primaryCrops: [],
        soilType: 'Loamy',
        preferredLanguage: 'English'
    });
    
    const [cropInput, setCropInput] = useState('');
    const [loadingLocation, setLoadingLocation] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem('farmai_profile');
        if (saved) {
            try {
                setProfile(JSON.parse(saved));
            } catch (err) {
                console.error("Failed to parse profile", err);
            }
        }
    }, []);

    const detectLocation = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            return;
        }

        setLoadingLocation(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                
                let detectedName = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
                try {
                    // Reverse geocoding using OSM Nominatim
                    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`, {
                        headers: {
                            'User-Agent': 'FarmAi-Agritech-Application'
                        }
                    });
                    if (res.ok) {
                        const data = await res.json();
                        detectedName = data.address.city || data.address.town || data.address.village || data.address.state || data.display_name;
                    }
                } catch (e) {
                    console.error("Reverse geocoding failed", e);
                }

                setProfile(prev => ({
                    ...prev,
                    lat: parseFloat(latitude.toFixed(6)),
                    lon: parseFloat(longitude.toFixed(6)),
                    location: detectedName
                }));
                setLoadingLocation(false);
            },
            (error) => {
                console.error(error);
                alert("Failed to acquire location. Please enter manually.");
                setLoadingLocation(false);
            },
            { enableHighAccuracy: true, timeout: 8000 }
        );
    };

    const handleAddCrop = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = cropInput.trim();
        if (trimmed && !profile.primaryCrops.includes(trimmed)) {
            setProfile(prev => ({
                ...prev,
                primaryCrops: [...prev.primaryCrops, trimmed]
            }));
            setCropInput('');
        }
    };

    const handleRemoveCrop = (crop: string) => {
        setProfile(prev => ({
            ...prev,
            primaryCrops: prev.primaryCrops.filter(c => c !== crop)
        }));
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        localStorage.setItem('farmai_profile', JSON.stringify(profile));
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
    };

    const soilTypes = ['Sandy', 'Clay', 'Loamy', 'Silt', 'Peat', 'Saline'];
    const languages = ['English', 'Twi', 'Ewe', 'Ga', 'Dagbani', 'Hausa', 'Fante', 'Nzema', 'Dagomba', 'Konkomba'];

    return (
        <div className="space-y-6">
            <header className="border-b border-stone-100 pb-4">
                <h2 className="text-3xl font-extrabold text-stone-800 tracking-tight">Farm Settings & Profile</h2>
                <p className="text-stone-500 mt-1">Configure your farm profile to get personalized weather, disease, and cultivation advisories.</p>
            </header>

            <form onSubmit={handleSave} className="bg-white border border-gray-200 p-8 shadow-sm rounded-none space-y-6 max-w-3xl">
                {saveSuccess && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-none flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="p-1 bg-emerald-600 text-white rounded-none">
                            <Check className="w-4 h-4" />
                        </div>
                        <p className="text-sm font-bold uppercase tracking-widest text-xs">Farm profile saved successfully! Settings applied.</p>
                    </div>
                )}
 
                <div className="grid md:grid-cols-2 gap-6">
                    {/* Location Field */}
                    <div className="space-y-2 col-span-2 md:col-span-1">
                        <label className="text-xs font-bold text-stone-700 flex items-center gap-2 uppercase tracking-widest">
                            <MapPin className="w-4 h-4 text-emerald-600" /> Farm Location
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="e.g., Iowa, USA or Nakuru, Kenya"
                            value={profile.location}
                            onChange={e => setProfile(prev => ({ ...prev, location: e.target.value }))}
                            className="w-full border border-gray-300 bg-gray-50 p-3 focus:outline-none focus:border-[#3FAF47] focus:ring-0 text-stone-850 font-medium rounded-none text-sm"
                        />
                    </div>
 
                    {/* Geolocation Coordinate Fetcher */}
                    <div className="space-y-2 col-span-2 md:col-span-1 flex flex-col justify-end">
                        <button
                            type="button"
                            onClick={detectLocation}
                            disabled={loadingLocation}
                            className="w-full py-3 bg-stone-100 text-stone-700 hover:bg-stone-200 disabled:bg-stone-50 rounded-none font-bold flex items-center justify-center gap-2 border border-stone-200/60 shadow-sm transition-all text-xs uppercase tracking-widest cursor-pointer"
                        >
                            {loadingLocation ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin text-stone-600" />
                                    Acquiring GPS coordinates...
                                </>
                            ) : (
                                <>
                                    <MapPin className="w-4 h-4 text-stone-600" />
                                    Detect GPS Location
                                </>
                            )}
                        </button>
                    </div>
 
                    {/* Coordinates Inputs */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">Latitude</label>
                        <input
                            type="number"
                            step="any"
                            required
                            value={profile.lat || ''}
                            onChange={e => setProfile(prev => ({ ...prev, lat: parseFloat(e.target.value) || 0 }))}
                            className="w-full border border-gray-300 bg-gray-50 p-3 focus:outline-none focus:border-[#3FAF47] focus:ring-0 text-stone-850 font-medium rounded-none text-sm"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">Longitude</label>
                        <input
                            type="number"
                            step="any"
                            required
                            value={profile.lon || ''}
                            onChange={e => setProfile(prev => ({ ...prev, lon: parseFloat(e.target.value) || 0 }))}
                            className="w-full border border-gray-300 bg-gray-50 p-3 focus:outline-none focus:border-[#3FAF47] focus:ring-0 text-stone-850 font-medium rounded-none text-sm"
                        />
                    </div>
 
                    {/* Soil Type Dropdown */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-stone-700 flex items-center gap-2 uppercase tracking-widest">
                            <Database className="w-4 h-4 text-emerald-600" /> Soil Classification
                        </label>
                        <select
                            value={profile.soilType}
                            onChange={e => setProfile(prev => ({ ...prev, soilType: e.target.value }))}
                            className="w-full border border-gray-300 bg-gray-50 p-3 focus:outline-none focus:border-[#3FAF47] focus:ring-0 text-stone-800 font-medium rounded-none text-sm"
                        >
                            {soilTypes.map(st => <option key={st} value={st}>{st}</option>)}
                        </select>
                    </div>
 
                    {/* Preferred Language Dropdown */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-stone-700 flex items-center gap-2 uppercase tracking-widest">
                            <Globe className="w-4 h-4 text-emerald-600" /> AI Response Language
                        </label>
                        <select
                            value={profile.preferredLanguage || profile.language || 'English'}
                            onChange={e => setProfile(prev => ({ ...prev, preferredLanguage: e.target.value, language: e.target.value }))}
                            className="w-full border border-gray-300 bg-gray-50 p-3 focus:outline-none focus:border-[#3FAF47] focus:ring-0 text-stone-800 font-medium rounded-none text-sm"
                        >
                            {languages.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                        </select>
                    </div>
                </div>
 
                {/* Primary Crops Tag Input */}
                <div className="space-y-3 pt-2">
                    <label className="text-xs font-bold text-stone-700 flex items-center gap-2 uppercase tracking-widest">
                        <Leaf className="w-4 h-4 text-emerald-600" /> Cultivated Crops
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Type crop name (e.g., Tomato) and click Add"
                            value={cropInput}
                            onChange={e => setCropInput(e.target.value)}
                            className="flex-1 border border-gray-300 bg-gray-50 p-3 focus:outline-none focus:border-[#3FAF47] focus:ring-0 text-stone-800 font-medium rounded-none text-sm"
                        />
                        <button
                            type="button"
                            onClick={handleAddCrop}
                            className="px-5 py-3 bg-[#EAF5EC] hover:bg-[#cbeacf] border border-[#3FAF47]/30 text-[#3FAF47] font-bold rounded-none text-xs uppercase tracking-widest transition-colors cursor-pointer"
                        >
                            Add Crop
                        </button>
                    </div>
 
                    {profile.primaryCrops.length > 0 ? (
                        <div className="flex flex-wrap gap-2 pt-2 p-4 bg-stone-50 rounded-none border border-stone-200/50">
                            {profile.primaryCrops.map(crop => (
                                <span
                                    key={crop}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#EAF5EC] text-[#3FAF47] border border-[#3FAF47]/50 text-xs font-bold rounded-none shadow-sm"
                                >
                                    {crop}
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveCrop(crop)}
                                        className="w-4 h-4 flex items-center justify-center bg-[#3FAF47]/20 hover:bg-red-650 hover:text-white rounded-none transition-colors text-[9px] cursor-pointer"
                                    >
                                        ✕
                                    </button>
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-stone-400 italic">No crops registered yet. Add crops to receive custom advisories.</p>
                    )}
                </div>
 
                {/* Save Button */}
                <button
                    type="submit"
                    className="w-full md:w-auto px-8 py-3.5 bg-[#3FAF47] text-white px-6 py-3 font-bold uppercase tracking-widest hover:bg-[#328C38] transition-colors shadow-sm rounded-none text-xs cursor-pointer flex items-center justify-center gap-2 mt-4"
                >
                    <Save className="w-4 h-4" /> Save Profile Settings
                </button>
            </form>
        </div>
    );
}
