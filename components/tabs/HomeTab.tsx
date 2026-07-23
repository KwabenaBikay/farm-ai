"use client";
import React from 'react';
import { 
    CloudRain, 
    Activity, 
    CheckCircle2, 
    AlertTriangle, 
    Camera, 
    History, 
    Shield, 
    ShieldCheck, 
    Sparkles, 
    Zap, 
    Sprout, 
    Target, 
    Leaf 
} from 'lucide-react';

interface HomeTabProps {
    onSwitchTab: (tabName: 'Scan' | 'Advisory' | 'History' | 'Information' | 'Profile') => void;
}

export default function HomeTab({ onSwitchTab }: HomeTabProps) {
    return (
        <div className="w-full flex flex-col font-sans">
            {/* The Hero Section (Sit directly on background, transparent, with floating icons) */}
            <section className="relative w-full px-4 py-20 md:py-28 overflow-hidden text-center bg-transparent rounded-none mb-8">
                {/* Background Decorative Icons (Lucide-react) */}
                <div className="absolute top-10 right-10 md:right-20 text-blue-600 opacity-[0.08] transform -rotate-12 pointer-events-none">
                    <CloudRain size={100} />
                </div>
                <div className="absolute bottom-10 left-10 md:left-20 text-yellow-500 opacity-[0.08] transform rotate-45 pointer-events-none">
                    <Activity size={120} />
                </div>
                <div className="absolute top-24 right-1/4 text-[#3FAF47] opacity-[0.06] transform rotate-[30deg] pointer-events-none">
                    <CheckCircle2 size={80} />
                </div>
                <div className="absolute bottom-20 left-1/4 text-red-500 opacity-[0.05] transform -rotate-[15deg] pointer-events-none">
                    <AlertTriangle size={100} />
                </div>

                {/* Hero Text */}
                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 leading-[1.15] mb-6">
                        The exact science of{" "}
                        <span className="text-[#3FAF47]">plant health.</span>
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed mb-10">
                        Instantly identify diseases, nutrient deficiencies, and pests with our state-of-the-art agricultural AI. 
                        Get precise treatment plans and safeguard your crops.
                    </p>

                    {/* Hero Buttons (No rounded corners) */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <button
                            onClick={() => onSwitchTab('Scan')}
                            className="w-full sm:w-auto bg-[#3FAF47] hover:bg-[#328C38] text-white uppercase tracking-widest font-bold px-8 py-4 rounded-none shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex items-center justify-center gap-2.5 text-xs cursor-pointer"
                        >
                            <Camera className="w-5 h-5" />
                            Start New Scan
                        </button>
                        <button
                            onClick={() => onSwitchTab('History')}
                            className="w-full sm:w-auto bg-white border-2 border-gray-200 text-gray-800 hover:border-gray-500 hover:bg-gray-50 uppercase tracking-widest font-bold px-8 py-4 rounded-none transition-all duration-300 hover:-translate-y-1 flex items-center justify-center gap-2.5 text-xs cursor-pointer"
                        >
                            <History className="w-5 h-5" />
                            View History
                        </button>
                    </div>
                </div>
            </section>

            {/* The Interactive Bento Grid (Features Section) */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                
                {/* Card 1 (Enterprise-Grade Accuracy) [Spans 2 columns] */}
                <div 
                    onClick={() => onSwitchTab('Scan')}
                    className="md:col-span-2 bg-white p-8 border border-gray-200 shadow-sm relative overflow-hidden cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 rounded-none flex flex-col justify-between min-h-[250px] group"
                >
                    {/* Large faint background icon */}
                    <div className="absolute -bottom-10 -right-10 text-gray-400 opacity-5 pointer-events-none transform group-hover:scale-110 transition-transform duration-500">
                        <Shield size={220} />
                    </div>

                    <div className="relative z-10">
                        {/* Top icon badge (Square edges) */}
                        <div className="w-12 h-12 bg-[#F0F8F1] text-[#3FAF47] border border-[#3FAF47]/20 flex items-center justify-center rounded-none">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                        
                        <h3 className="text-2xl font-extrabold text-gray-900 tracking-tight mt-6">
                            Enterprise-Grade Accuracy
                        </h3>
                        <p className="text-gray-500 mt-2 text-sm md:text-base leading-relaxed max-w-xl">
                            Our models are trained on millions of confirmed botanical textbooks and agricultural datasets to give you confidence in every diagnosis.
                        </p>
                    </div>
                </div>

                {/* Card 2 (Instant Action) [Spans 1 column] */}
                <div 
                    onClick={() => onSwitchTab('Scan')}
                    className="md:col-span-1 bg-white p-8 border border-gray-200 hover:border-[#7A4F2A] shadow-sm relative overflow-hidden cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 rounded-none flex flex-col justify-between min-h-[250px] group"
                >
                    {/* Large faint background icon */}
                    <div className="absolute -bottom-8 -right-8 text-[#7A4F2A] opacity-5 pointer-events-none transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                        <Sparkles size={160} />
                    </div>

                    <div className="relative z-10">
                        {/* Top icon badge (Square edges) */}
                        <div className="w-12 h-12 bg-[#FFF8F0] text-[#7A4F2A] border border-[#7A4F2A]/20 flex items-center justify-center rounded-none">
                            <Zap className="w-6 h-6" />
                        </div>
                        
                        <h3 className="text-2xl font-extrabold text-gray-900 tracking-tight mt-6">
                            Instant Action
                        </h3>
                        <p className="text-gray-500 mt-2 text-sm md:text-base leading-relaxed">
                            Stop guessing. Get detailed treatment blueprints immediately upon scan completion.
                        </p>
                    </div>
                </div>

                {/* Card 3 (Precision Ag) [Spans 1 column, Dark Mode] */}
                <div 
                    onClick={() => onSwitchTab('Advisory')}
                    className="md:col-span-1 bg-[#1a1a1a] text-white border border-gray-800 hover:border-gray-600 shadow-sm relative overflow-hidden cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 rounded-none flex flex-col justify-end min-h-[250px] p-8 group"
                >
                    {/* Decorative top-right blur (Allowed decorative blur circle) */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 opacity-50 blur-2xl rounded-full pointer-events-none" />
                    
                    {/* Large faint background icon */}
                    <div className="absolute -top-6 -left-6 text-gray-800 opacity-30 pointer-events-none transform rotate-0 group-hover:rotate-45 transition-transform duration-500">
                        <Sprout size={120} />
                    </div>

                    <div className="relative z-10">
                        <h3 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-white mb-2 uppercase tracking-wider">
                            Precision Ag <Target className="text-[#3FAF47] w-6 h-6 inline-block" />
                        </h3>
                        <p className="text-gray-400 text-sm md:text-base leading-relaxed">
                            Transform your farming outcomes with data-driven insights tailored to your specific region and soil profile.
                        </p>
                    </div>
                </div>

                {/* Card 4 (Track Your Progress) [Spans 2 columns, Flex Row Layout] */}
                <div 
                    onClick={() => onSwitchTab('History')}
                    className="md:col-span-2 bg-white p-8 border border-gray-200 shadow-sm relative overflow-hidden cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 rounded-none flex flex-col sm:flex-row items-center gap-8 group"
                >
                    {/* Left side (text) */}
                    <div className="flex-1 flex flex-col justify-between h-full relative z-10">
                        <div>
                            {/* Top icon badge (Square edges) */}
                            <div className="w-12 h-12 bg-[#F0F8F1] text-[#3FAF47] border border-[#3FAF47]/20 flex items-center justify-center rounded-none">
                                <History className="w-6 h-6" />
                            </div>
                            
                            <h3 className="text-2xl font-extrabold text-gray-900 tracking-tight mt-6">
                                Track Your Progress
                            </h3>
                            <p className="text-gray-500 mt-2 text-sm md:text-base leading-relaxed">
                                Save your analyses, monitor your crop's recovery over time, and generate professional PDF reports.
                            </p>
                        </div>
                    </div>

                    {/* Right side (visual) */}
                    <div className="flex-1 w-full bg-gray-50 border border-gray-100 rounded-none p-6 min-h-[200px] flex items-center justify-center shadow-inner relative overflow-hidden">
                        {/* Decorative blueprint pattern */}
                        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />

                        {/* Floating visual box (Square edges) */}
                        <div className="bg-white border border-gray-200/80 rounded-none p-4 shadow-md w-60 relative z-10 flex flex-col gap-3.5 transform -rotate-1 group-hover:rotate-0 transition-transform duration-500">
                            {/* Badge & name */}
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-none bg-emerald-50 text-[#3FAF47] flex items-center justify-center">
                                    <Leaf className="w-4 h-4" />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <div className="w-24 h-3.5 bg-gray-200 rounded-none" />
                                    <div className="w-16 h-2 bg-gray-100 rounded-none" />
                                </div>
                            </div>

                            {/* Status progress bar */}
                            <div className="flex flex-col gap-1.5 mt-1">
                                <div className="flex justify-between items-center text-[9px] font-bold text-gray-400 tracking-wider">
                                    <span>RECOVERY RATE</span>
                                    <span>78%</span>
                                </div>
                                <div className="w-full h-2 bg-gray-100 rounded-none overflow-hidden">
                                    <div className="h-full bg-[#3FAF47] rounded-none w-[78%] transition-all duration-1000 ease-out" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </section>

            {/* Three steps to health Section */}
            <section className="mt-16 mb-20">
                <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-4 tracking-tight uppercase tracking-widest text-xs">
                    Three steps to health
                </h2>
                <p className="text-center text-gray-500 mb-12 max-w-lg mx-auto text-sm leading-relaxed uppercase tracking-wider">
                    Follow our simple three-step process to instantly diagnose leaf problems and retrieve customized AI advisory plans.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Step 1 */}
                    <div 
                        onClick={() => onSwitchTab('Scan')}
                        className="relative text-center group border border-transparent hover:border-gray-200 p-6 transition-all hover:bg-white hover:shadow-md cursor-pointer rounded-none"
                    >
                        <div className="w-16 h-16 mx-auto bg-[#3FAF47] shadow-md text-white flex items-center justify-center font-black text-2xl mb-6 rounded-none group-hover:-translate-y-2 group-hover:scale-110 transition-transform duration-300">
                            1
                        </div>
                        <div className="flex justify-center text-gray-400 group-hover:text-[#3FAF47] transition-colors mb-3">
                            <Camera className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2 uppercase tracking-wide">1. Capture</h3>
                        <p className="text-gray-500 text-sm leading-relaxed">
                            Scan your crop leaves with your camera or upload an image.
                        </p>
                    </div>

                    {/* Step 2 */}
                    <div 
                        onClick={() => onSwitchTab('Scan')}
                        className="relative text-center group border border-transparent hover:border-gray-200 p-6 transition-all hover:bg-white hover:shadow-md cursor-pointer rounded-none"
                    >
                        {/* Connecting Line (left side) */}
                        <div className="hidden md:block absolute top-14 -left-12 w-24 border-t-2 border-dashed border-gray-305 group-hover:border-[#3FAF47] transition-colors pointer-events-none"></div>

                        <div className="w-16 h-16 mx-auto bg-[#3FAF47] shadow-md text-white flex items-center justify-center font-black text-2xl mb-6 rounded-none group-hover:-translate-y-2 group-hover:scale-110 transition-transform duration-300">
                            2
                        </div>
                        <div className="flex justify-center text-gray-400 group-hover:text-[#3FAF47] transition-colors mb-3">
                            <Sparkles className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2 uppercase tracking-wide">2. Analyze</h3>
                        <p className="text-gray-500 text-sm leading-relaxed">
                            Gemma AI processes the symptoms and references textbook datasets.
                        </p>
                    </div>

                    {/* Step 3 */}
                    <div 
                        onClick={() => onSwitchTab('History')}
                        className="relative text-center group border border-transparent hover:border-gray-200 p-6 transition-all hover:bg-white hover:shadow-md cursor-pointer rounded-none"
                    >
                        {/* Connecting Line (left side) */}
                        <div className="hidden md:block absolute top-14 -left-12 w-24 border-t-2 border-dashed border-gray-305 group-hover:border-[#3FAF47] transition-colors pointer-events-none"></div>

                        <div className="w-16 h-16 mx-auto bg-[#3FAF47] shadow-md text-white flex items-center justify-center font-black text-2xl mb-6 rounded-none group-hover:-translate-y-2 group-hover:scale-110 transition-transform duration-300">
                            3
                        </div>
                        <div className="flex justify-center text-gray-400 group-hover:text-[#3FAF47] transition-colors mb-3">
                            <Zap className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2 uppercase tracking-wide">3. Resolve</h3>
                        <p className="text-gray-500 text-sm leading-relaxed">
                            Deploy target treatments and monitor your recovery progress.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}
