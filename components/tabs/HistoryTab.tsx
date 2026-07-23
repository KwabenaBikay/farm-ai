"use client";
import React, { useState, useEffect } from 'react';
import { Search, Trash2, Calendar, AlertTriangle, CheckCircle2, History, HelpCircle, Activity } from 'lucide-react';
import { ScanResult } from '@/types';
import { 
    LineChart, 
    Line, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    Legend, 
    ResponsiveContainer 
} from 'recharts';

export default function HistoryTab() {
    const [history, setHistory] = useState<ScanResult[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isMounted, setIsMounted] = useState(false);
    const [showClearConfirm, setShowClearConfirm] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        const savedHistory = localStorage.getItem('farmai_history');
        if (savedHistory) {
            try {
                setHistory(JSON.parse(savedHistory));
            } catch (err) {
                console.error(err);
            }
        }
    }, []);

    const deleteItem = (id: string) => {
        const updated = history.filter(item => item.id !== id);
        setHistory(updated);
        localStorage.setItem('farmai_history', JSON.stringify(updated));
    };

    const clearAllHistory = () => {
        setHistory([]);
        localStorage.setItem('farmai_history', JSON.stringify([]));
        setShowClearConfirm(false);
    };

    // Filter scans
    const filteredHistory = history.filter(item => 
        item.crop_detected.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.possible_disease.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Prepare chart data for last 30 days
    const getChartData = () => {
        const data = [];
        const today = new Date();
        
        // Generate entries for the last 30 days
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD
            const label = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

            // Filter scans on this specific date
            const scansOnDate = history.filter(item => {
                const itemDateStr = new Date(item.timestamp).toISOString().split('T')[0];
                return itemDateStr === dateStr;
            });

            const healthy = scansOnDate.filter(s => s.status === 'healthy').length;
            const diseased = scansOnDate.filter(s => s.status === 'diseased').length;

            data.push({
                name: label,
                Healthy: healthy,
                Diseased: diseased,
            });
        }
        return data;
    };

    const chartData = getChartData();

    return (
        <div className="space-y-6">
            <header className="border-b border-stone-100 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold text-stone-800 tracking-tight">Scan History & Trends</h2>
                    <p className="text-stone-500 mt-1">Review past crop scans, check diagnostic patterns, and view farm health curves.</p>
                </div>
            </header>
 
            {/* Trends Section */}
            {history.length > 0 && (
                <section className="bg-white border border-gray-200 p-6 shadow-sm rounded-none space-y-4">
                    <h3 className="text-sm font-bold text-stone-850 flex items-center gap-2 uppercase tracking-widest">
                        <Activity className="w-5 h-5 text-emerald-600" />
                        Crop Health Trends (Last 30 Days)
                    </h3>
                    <div className="h-80 w-full pt-4">
                        {isMounted ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                                    <XAxis 
                                        dataKey="name" 
                                        tick={{ fill: '#78716c', fontSize: 11 }} 
                                        axisLine={false} 
                                        tickLine={false} 
                                    />
                                    <YAxis 
                                        allowDecimals={false} 
                                        tick={{ fill: '#78716c', fontSize: 11 }} 
                                        axisLine={false} 
                                        tickLine={false} 
                                    />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#ffffff', borderRadius: '0px', border: '1px solid #e7e5e4', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} 
                                        labelStyle={{ fontWeight: 'bold', color: '#1c1917' }} 
                                    />
                                    <Legend iconType="square" wrapperStyle={{ fontSize: '11px', paddingTop: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 'bold' }} />
                                    <Line 
                                        type="monotone" 
                                        dataKey="Healthy" 
                                        stroke="#3FAF47" 
                                        strokeWidth={3} 
                                        activeDot={{ r: 6, strokeWidth: 0 }} 
                                        dot={{ strokeWidth: 1 }}
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="Diseased" 
                                        stroke="#D9381E" 
                                        strokeWidth={3} 
                                        activeDot={{ r: 6, strokeWidth: 0 }}
                                        dot={{ strokeWidth: 1 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full w-full flex items-center justify-center text-stone-400 text-xs font-bold uppercase tracking-widest">
                                Loading interactive trend charts...
                            </div>
                        )}
                    </div>
                </section>
            )}
 
            {/* List & Search Section */}
            <div className="space-y-4">
                {history.length > 0 && (
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 relative">
                        <div className="relative w-full max-w-md">
                            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                                <Search className="w-4 h-4" />
                            </span>
                            <input
                                type="text"
                                placeholder="Filter past scans by crop type or disease name..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-none border border-gray-200 bg-white px-4 py-3 focus:outline-none focus:border-[#3FAF47] text-stone-850 font-medium text-sm transition-all shadow-sm"
                            />
                        </div>
                        
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setShowClearConfirm(!showClearConfirm)}
                                className="flex items-center gap-2 text-red-500 font-bold uppercase tracking-widest text-xs hover:bg-red-50 px-3 py-2 transition-colors border border-transparent hover:border-red-200 rounded-none cursor-pointer"
                            >
                                <Trash2 size={16} /> Clear All
                            </button>
                            
                            {/* Confirmation Popover */}
                            {showClearConfirm && (
                                <div className="absolute top-full right-0 mt-2 w-64 bg-white border border-gray-200 shadow-xl p-4 z-20 rounded-none">
                                    <h4 className="font-bold text-gray-900 mb-2">Clear All History?</h4>
                                    <p className="text-sm text-gray-600 mb-4">This action cannot be undone. All your past scan records will be permanently deleted.</p>
                                    <div className="flex gap-2 justify-end">
                                        <button
                                            type="button"
                                            onClick={() => setShowClearConfirm(false)}
                                            className="px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors uppercase tracking-wider rounded-none cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={clearAllHistory}
                                            className="px-3 py-1.5 text-xs font-bold text-white bg-red-500 hover:bg-red-600 transition-colors uppercase tracking-wider rounded-none cursor-pointer"
                                        >
                                            Yes, Delete All
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
 
                {filteredHistory.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredHistory.map((item) => (
                            <div 
                                key={item.id} 
                                className={`bg-white rounded-none border border-gray-200 shadow-sm overflow-hidden flex flex-col justify-between group border-l-4 transition-colors duration-250 ${
                                    item.status === 'healthy' 
                                    ? 'border-l-[#3FAF47] hover:bg-[#F0F8F1]' 
                                    : 'border-l-[#D9381E] hover:bg-[#FDEDEA]'
                                }`}
                            >
                                <div className="p-4 space-y-4">
                                    <div className="relative">
                                        <img 
                                            src={item.imageThumbnail} 
                                            alt={item.crop_detected} 
                                            className="w-full h-40 object-cover rounded-none border border-stone-100 shadow-inner"
                                            onError={(e) => {
                                                // Fallback if image fails to render (corrupted/incomplete base64)
                                                (e.target as HTMLImageElement).src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='none' stroke='%23d6d3d1' stroke-width='2'><rect x='3' y='3' width='18' height='18' rx='0'/><circle cx='8.5' cy='8.5' r='1.5'/><polyline points='21 15 16 10 5 21'/></svg>";
                                            }}
                                        />
                                        <span className={`absolute top-3 right-3 text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-none shadow-sm ${
                                            item.status === 'healthy' 
                                            ? 'bg-[#3FAF47] text-white' 
                                            : 'bg-[#D9381E] text-white'
                                        }`}>
                                            {item.status}
                                        </span>
                                    </div>
 
                                    <div className="space-y-1">
                                        <h4 className="font-extrabold text-stone-850 text-base uppercase tracking-wider">{item.crop_detected}</h4>
                                        <p className="text-stone-550 text-xs font-bold flex items-center gap-1.5">
                                            {item.status === 'healthy' ? (
                                                <CheckCircle2 className="w-3.5 h-3.5 text-[#3FAF47]" />
                                            ) : (
                                                <AlertTriangle className="w-3.5 h-3.5 text-[#D9381E]" />
                                            )}
                                            {item.possible_disease === "None detected" ? "Healthy Crop Leaf" : item.possible_disease}
                                        </p>
                                    </div>
                                </div>
 
                                <div className="p-4 bg-stone-50/50 border-t border-stone-100/80 flex items-center justify-between">
                                    <span className="text-[10px] text-stone-400 font-bold uppercase tracking-widest flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                    <button
                                        onClick={() => deleteItem(item.id)}
                                        className="p-2 text-stone-450 hover:text-red-650 hover:bg-red-50/60 rounded-none transition-colors cursor-pointer"
                                        title="Delete scan"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-none border border-stone-150 p-12 text-center max-w-md mx-auto">
                        {history.length === 0 ? (
                            <>
                                <History className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                                <h3 className="text-lg font-bold text-stone-700">No scans yet</h3>
                                <p className="text-stone-500 text-sm mt-1">
                                    Your scan history will appear here. Go to the Scan tab to run your first crop disease diagnosis!
                                </p>
                            </>
                        ) : (
                            <>
                                <HelpCircle className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                                <h3 className="text-lg font-bold text-stone-700">No results match filters</h3>
                                <p className="text-stone-500 text-sm mt-1">
                                    Try adjusting your search query. You can filter by crop type or disease name.
                                </p>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
