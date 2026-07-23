"use client";
import React, { useState } from 'react';
import { Home as HomeIcon, Leaf, Search, History as HistoryIcon, BookOpen, User, CloudLightning, Sprout } from 'lucide-react';
import HomeTab from '@/components/tabs/HomeTab';
import ScanTab from '@/components/tabs/ScanTab';
import AdvisoryTab from '@/components/tabs/AdvisoryTab';
import HistoryTab from '@/components/tabs/HistoryTab';
import InfoTab from '@/components/tabs/InfoTab';
import ProfileTab from '@/components/tabs/ProfileTab';

type TabName = 'home' | 'Scan' | 'Advisory' | 'History' | 'Information' | 'Profile';

export default function DashboardPage() {
    const [activeTab, setActiveTab] = useState<TabName>('home');

    const renderActiveTab = () => {
        switch (activeTab) {
            case 'home':
                return <HomeTab onSwitchTab={(tab) => setActiveTab(tab as TabName)} />;
            case 'Scan':
                return <ScanTab />;
            case 'Advisory':
                return <AdvisoryTab onSwitchTab={(tab) => setActiveTab(tab as TabName)} />;
            case 'History':
                return <HistoryTab />;
            case 'Information':
                return <InfoTab />;
            case 'Profile':
                return <ProfileTab />;
            default:
                return <HomeTab onSwitchTab={(tab) => setActiveTab(tab as TabName)} />;
        }
    };

    const navigationItems = [
        { name: 'home' as TabName, icon: HomeIcon, label: 'Home' },
        { name: 'Scan' as TabName, icon: Leaf, label: 'Crop Scan' },
        { name: 'Advisory' as TabName, icon: CloudLightning, label: 'AI Advisory' },
        { name: 'History' as TabName, icon: HistoryIcon, label: 'History' },
        { name: 'Information' as TabName, icon: BookOpen, label: 'Library' },
        { name: 'Profile' as TabName, icon: User, label: 'Profile' },
    ];

    return (
        <div className="min-h-screen bg-stone-50/70 flex flex-col font-sans">
            {/* Top Navigation Header for Desktop */}
            <header className="bg-[#3FAF47] text-white border-b border-[#328C38] shadow-md sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-[#3FAF47] p-3 text-white border-2 border-white rounded-sm shadow-sm ring-1 ring-white/50">
                        <Leaf className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-white leading-none">
                            FarmAi
                        </h1>
                        <p className="text-[10px] text-green-100/80 font-bold uppercase tracking-widest mt-1">Smart Scan & Advisor</p>
                    </div>
                </div>
 
                {/* Desktop Tabs Navbar (White interior, green selection) */}
                <nav className="hidden md:flex items-center bg-white p-1.5 rounded-2xl border border-stone-250/20 shadow-inner">
                    {navigationItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.name;
                        return (
                            <button
                                key={item.name}
                                onClick={() => setActiveTab(item.name)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                                    isActive
                                    ? 'bg-[#3FAF47] text-white shadow-sm'
                                    : 'text-stone-600 hover:text-stone-800 hover:bg-stone-200/60'
                                }`}
                            >
                                <Icon className="w-4 h-4" />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>
            </header>
 
            {/* Main Application Container */}
            <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 md:py-10 pb-28 md:pb-10">
                <div className="bg-transparent rounded-none">
                    {renderActiveTab()}
                </div>
            </main>
 
            {/* Mobile Bottom Navigation Bar (White background, green active tabs) */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-stone-200 shadow-[0_-4px_16px_rgba(0,0,0,0.04)] px-4 py-2 flex justify-around">
                {navigationItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.name;
                    return (
                        <button
                            key={item.name}
                            onClick={() => setActiveTab(item.name)}
                            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-200 cursor-pointer ${
                                isActive
                                ? 'text-[#3FAF47] font-extrabold bg-[#3FAF47]/10'
                                : 'text-stone-400 font-semibold hover:text-stone-700'
                            }`}
                        >
                            <Icon className={`w-5 h-5 mb-1 ${isActive ? 'scale-110' : ''}`} />
                            <span className="text-[10px] tracking-tight">{item.label}</span>
                        </button>
                    );
                })}
            </nav>

            {/* Layout Footer */}
            <footer className="w-full bg-[#1e4622] text-white py-12 mt-auto border-t-[6px] border-[#3FAF47]">
                <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Left Column (Brand) */}
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-2.5">
                            <div className="bg-[#3FAF47] p-2 text-white border-2 border-white rounded-sm shadow-sm ring-1 ring-white/50">
                                <Leaf className="w-5 h-5" />
                            </div>
                            <span className="text-xl font-bold tracking-tight text-white">FarmAi</span>
                        </div>
                        <p className="text-xs text-green-100/70 leading-relaxed">
                            State-of-the-art agricultural AI helping growers diagnose plant issues, manage soil properties, and maximize harvest yields.
                        </p>
                        <div>
                            <span className="text-[10px] font-bold text-green-400 tracking-widest uppercase border border-green-700/60 px-2.5 py-1.5 bg-[#173a1a]">
                                BUILT WITH GEMINI AI
                            </span>
                        </div>
                    </div>

                    {/* Column 2 (App Features) */}
                    <div className="flex flex-col gap-3">
                        <h4 className="text-xs font-bold tracking-widest text-green-300 uppercase">Navigation</h4>
                        <ul className="flex flex-col gap-2 text-xs text-green-150">
                            <li><button onClick={() => setActiveTab('home')} className="hover:text-white hover:underline cursor-pointer">Home View</button></li>
                            <li><button onClick={() => setActiveTab('Scan')} className="hover:text-white hover:underline cursor-pointer">Crop Scanner</button></li>
                            <li><button onClick={() => setActiveTab('Advisory')} className="hover:text-white hover:underline cursor-pointer">AI Advisory</button></li>
                            <li><button onClick={() => setActiveTab('History')} className="hover:text-white hover:underline cursor-pointer">Scan History</button></li>
                        </ul>
                    </div>

                    {/* Column 3 (Resources) */}
                    <div className="flex flex-col gap-3">
                        <h4 className="text-xs font-bold tracking-widest text-green-300 uppercase">Resources</h4>
                        <ul className="flex flex-col gap-2 text-xs text-green-150">
                            <li><button onClick={() => setActiveTab('Information')} className="hover:text-white hover:underline cursor-pointer">Disease Library</button></li>
                            <li><button onClick={() => setActiveTab('Profile')} className="hover:text-white hover:underline cursor-pointer">Profile Settings</button></li>
                            <li><a href="https://gemini.google" target="_blank" rel="noreferrer" className="hover:text-white hover:underline">Gemma Model Info</a></li>
                        </ul>
                    </div>

                    {/* Column 4 (Contact & Legal) */}
                    <div className="flex flex-col gap-3">
                        <h4 className="text-xs font-bold tracking-widest text-green-300 uppercase">Support</h4>
                        <ul className="flex flex-col gap-2 text-xs text-green-150">
                            <li><span className="text-green-100/60 block">Iowa Agricultural Extension Support</span></li>
                            <li><span className="text-green-100/60 block">Nakuru Advisor Alliance</span></li>
                            <li><span className="text-green-100/60 block">Email: support@perfectfarm.ai</span></li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Copyright Bar */}
                <div className="max-w-6xl mx-auto px-6 border-t border-green-800/50 text-[10px] text-green-100/50 pt-6 mt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <span className="uppercase tracking-wider">© {new Date().getFullYear()} FarmAi. All rights reserved.</span>
                    <div className="flex gap-4">
                        <a href="#" className="hover:text-white hover:underline uppercase tracking-wider">Privacy Policy</a>
                        <a href="#" className="hover:text-white hover:underline uppercase tracking-wider">Terms of Service</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}