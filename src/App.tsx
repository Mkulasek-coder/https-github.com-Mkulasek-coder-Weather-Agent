import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Cloud, CloudRain, Sun, Wind, Droplets, Search, Loader2, Thermometer } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { askAI } from "./services/geminiService";
import { WeatherData } from "./services/weatherService";

export default function App() {
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [aiResponse, setAiResponse] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim()) return;

    setLoading(true);
    setError(null);
    setWeather(null);
    setAiResponse("");

    try {
      const prompt = `What's the weather like in ${city}?`;
      const result = await askAI(prompt);
      
      setAiResponse(result.text || "I couldn't get a response from the AI.");
      if (result.data) {
        setWeather(result.data);
      }
    } catch (err: any) {
      console.error("Search error:", err);
      setError(err.message || "Failed to fetch weather. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (condition: string) => {
    const lower = condition.toLowerCase();
    if (lower.includes("sun")) return <Sun className="w-12 h-12 text-yellow-400" />;
    if (lower.includes("rain")) return <CloudRain className="w-12 h-12 text-blue-400" />;
    if (lower.includes("cloud")) return <Cloud className="w-12 h-12 text-gray-400" />;
    if (lower.includes("storm")) return <CloudRain className="w-12 h-12 text-purple-400" />;
    return <Sun className="w-12 h-12 text-yellow-400" />;
  };

  const isApiKeyMissing = !process.env.API_KEY || process.env.API_KEY === "MY_API_KEY";

  return (
    <div className="min-h-screen bg-[#f5f5f0] font-serif text-[#1a1a1a] p-4 md:p-8 flex flex-col items-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <header className="mb-12 text-center">
          <h1 className="text-5xl md:text-7xl font-light tracking-tight mb-4">
            Weather <span className="italic">Agent</span>
          </h1>
          <p className="text-sm uppercase tracking-widest opacity-60">
            AI-Powered Meteorological Insights
          </p>
        </header>
        
        {isApiKeyMissing && (
          <div className="mb-8 p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl text-sm text-center">
            <strong>API Key Missing:</strong> Please set your <code>API_KEY</code> in the Secrets panel to enable AI features.
          </div>
        )}

        <form onSubmit={handleSearch} className="relative mb-12">
          <div className="relative flex items-center">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter a city name..."
              className="w-full bg-white border border-[#1a1a1a]/10 rounded-full py-4 px-6 pr-16 text-lg focus:outline-none focus:ring-2 focus:ring-[#1a1a1a]/5 transition-all shadow-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="absolute right-2 p-3 bg-[#1a1a1a] text-white rounded-full hover:bg-[#333] transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
            </button>
          </div>
        </form>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-center mb-8"
            >
              {error}
            </motion.div>
          )}

          {weather && (
            <motion.div
              key="weather-card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[32px] p-8 shadow-xl shadow-black/5 border border-[#1a1a1a]/5 mb-8"
            >
              <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                <div className="text-center md:text-left">
                  <h2 className="text-3xl font-medium mb-1">{weather.city}</h2>
                  <p className="text-lg opacity-60 italic">{weather.condition}</p>
                  <div className="mt-4 flex items-center gap-2 justify-center md:justify-start">
                    <span className="text-6xl font-light">{weather.temperature}°</span>
                    <Thermometer className="w-8 h-8 opacity-20" />
                  </div>
                </div>
                <div className="flex flex-col items-center">
                  {getWeatherIcon(weather.condition)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-12 pt-8 border-t border-[#1a1a1a]/5">
                <div className="flex items-center gap-3 p-4 bg-[#f5f5f0] rounded-2xl">
                  <Droplets className="w-5 h-5 opacity-40" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider opacity-40 font-sans font-bold">Humidity</p>
                    <p className="text-lg font-medium">{weather.humidity}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-[#f5f5f0] rounded-2xl">
                  <Wind className="w-5 h-5 opacity-40" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider opacity-40 font-sans font-bold">Wind Speed</p>
                    <p className="text-lg font-medium">{weather.windSpeed} km/h</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {aiResponse && (
            <motion.div
              key="ai-response"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="prose prose-neutral max-w-none bg-white/50 backdrop-blur-sm rounded-[32px] p-8 border border-[#1a1a1a]/5"
            >
              <div className="text-[10px] uppercase tracking-[0.2em] opacity-40 font-sans font-bold mb-4">
                Agent Analysis
              </div>
              <div className="markdown-body text-lg leading-relaxed opacity-80">
                <ReactMarkdown>{aiResponse}</ReactMarkdown>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!weather && !aiResponse && !loading && (
          <div className="text-center opacity-30 mt-24">
            <Cloud className="w-16 h-16 mx-auto mb-4" />
            <p className="italic">Ask about any city to begin...</p>
          </div>
        )}
      </motion.div>

      <footer className="mt-auto pt-12 text-[10px] uppercase tracking-widest opacity-30">
        Powered by Gemini AI & Real-time Weather Data
      </footer>
    </div>
  );
}
