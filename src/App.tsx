import React, { useState, useEffect } from "react";
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { MapPin, Search, Navigation, ExternalLink, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface LocationInfo {
  name: string;
  address: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  mapsUrl: string;
}

export default function App() {
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState("https://maps.app.goo.gl/Vby53xixF9wUrp1Y6");

  const resolveLocation = async (targetUrl: string) => {
    setLoading(true);
    setError(null);
    try {
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `What is the exact location for this Google Maps link: ${targetUrl}? Please provide the name and address.`,
        config: {
          tools: [{ googleSearch: {} }, { googleMaps: {} }],
        },
      });

      const text = response.text;
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      
      let mapsUrl = targetUrl;
      if (groundingChunks) {
        const mapsChunk = groundingChunks.find(chunk => chunk.maps?.uri);
        if (mapsChunk?.maps?.uri) {
          mapsUrl = mapsChunk.maps.uri;
        }
      }

      // Extracting some info from text if possible, or just using the URL
      setLocation({
        name: "Identified Location",
        address: text || "Location from provided link",
        mapsUrl: mapsUrl
      });
    } catch (err) {
      console.error(err);
      setError("Failed to resolve location. Please check the URL.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    resolveLocation(url);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-red-50 to-blue-50 font-sans text-[#1A1A1A]">
      {/* Header */}
      <header className="p-8 border-b border-[#1A1A1A]/10 flex flex-col md:flex-row justify-between items-center gap-6 bg-white/50 backdrop-blur-md sticky top-0 z-10">
        <div>
          <h1 className="text-3xl font-light tracking-tight font-serif">Location Finder</h1>
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-50 mt-1 italic">Precise Mapping Service</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste Google Maps URL"
              className="w-full pl-10 pr-4 py-3 bg-white border border-[#1A1A1A]/10 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20 transition-all shadow-sm"
            />
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 opacity-30" />
          </div>
          <button
            onClick={() => resolveLocation(url)}
            disabled={loading}
            className="w-full sm:w-auto px-8 py-3 bg-[#5A5A40] text-white rounded-2xl text-sm font-medium hover:bg-[#4A4A30] transition-all disabled:opacity-50 shadow-md active:scale-95 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Locating..." : "Pin Location"}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-12">
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-6 bg-red-50 border border-red-100 text-red-600 rounded-3xl mb-12 text-center text-sm font-medium"
            >
              {error}
            </motion.div>
          )}

          {location && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-12"
            >
              {/* Info Side */}
              <div className="lg:col-span-4 space-y-8">
                <div className="bg-white p-10 rounded-[40px] shadow-sm border border-[#1A1A1A]/5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#5A5A40]/5 rounded-full -mr-16 -mt-16 blur-3xl opacity-50" />
                  
                  <div className="w-14 h-14 bg-[#5A5A40]/10 rounded-3xl flex items-center justify-center mb-8">
                    <MapPin className="w-7 h-7 text-[#5A5A40]" />
                  </div>
                  
                  <h2 className="text-3xl font-serif font-medium mb-4 leading-tight">{location.name}</h2>
                  <div className="text-[#1A1A1A]/60 leading-relaxed mb-10 text-lg italic font-serif">
                    {location.address}
                  </div>
                  
                  <div className="space-y-4">
                    <a
                      href={location.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-5 bg-[#F5F5F0] rounded-3xl hover:bg-[#EBEBE0] transition-all group border border-transparent hover:border-[#5A5A40]/20"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center shadow-sm">
                          <ExternalLink className="w-4 h-4 text-[#5A5A40]" />
                        </div>
                        <span className="text-sm font-semibold tracking-wide uppercase">View on Google Maps</span>
                      </div>
                    </a>
                  </div>
                </div>

                <div className="bg-[#1A1A1A] text-white p-10 rounded-[40px] shadow-2xl relative group overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#5A5A40]/20 to-transparent opacity-50" />
                  <Navigation className="w-10 h-10 mb-6 opacity-30 group-hover:opacity-100 transition-opacity duration-500" />
                  <h3 className="text-2xl font-serif font-light mb-4 relative z-10">Precise Location Data</h3>
                  <p className="text-sm opacity-60 leading-relaxed font-light relative z-10">
                    Our system has analyzed the provided link to extract the most accurate geographic information. 
                    Use the interactive map to explore the surrounding area or navigate directly to the destination.
                  </p>
                </div>
              </div>

              {/* Map Side */}
              <div className="lg:col-span-8 h-[700px] bg-white rounded-[48px] overflow-hidden shadow-xl border border-[#1A1A1A]/5 relative group">
                {loading ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/90 backdrop-blur-md z-20">
                    <div className="flex flex-col items-center gap-6">
                      <div className="w-12 h-12 border-3 border-[#5A5A40] border-t-transparent rounded-full animate-spin" />
                      <div className="text-center">
                        <p className="text-lg font-serif italic text-[#5A5A40]">Synchronizing Coordinates</p>
                        <p className="text-[10px] uppercase tracking-widest opacity-40 mt-2">Updating map view...</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <iframe
                    title="Location Map"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                    src={`https://www.google.com/maps/embed/v1/place?key=${process.env.GOOGLE_MAPS_API_KEY || ''}&q=${encodeURIComponent(location.address)}`}
                    className="grayscale-[0.2] hover:grayscale-0 transition-all duration-700"
                  ></iframe>
                )}
                
                {!process.env.GOOGLE_MAPS_API_KEY && !loading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#F5F5F0]/95 p-12 text-center z-10">
                    <div className="max-w-md">
                      <div className="w-20 h-20 bg-white rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-sm border border-[#1A1A1A]/5">
                        <MapPin className="w-10 h-10 opacity-20" />
                      </div>
                      <h3 className="text-2xl font-serif font-medium mb-4">Interactive Map Preview</h3>
                      <p className="text-sm opacity-50 mb-10 leading-relaxed">
                        To enable the interactive embedded map, please provide a Google Maps API Key in the settings.
                        The system is currently using the location address for identification.
                      </p>
                      <div className="h-px w-20 bg-[#1A1A1A]/10 mx-auto" />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="p-12 text-center border-t border-[#1A1A1A]/5 mt-20">
        <div className="text-[10px] uppercase tracking-[0.4em] opacity-20 font-medium">
          &copy; 2026 Mapping Intelligence &bull; Precise Location Services &bull; Global Data
        </div>
      </footer>
    </div>
  );
}
