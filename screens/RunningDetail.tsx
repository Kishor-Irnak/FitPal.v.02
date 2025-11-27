
import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Pause, Play, StopCircle, MapPin, Footprints, Flame, Timer, AlertTriangle } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { User, RunData } from '../types';

interface RunningDetailProps {
  user: User;
  onFinish: (data: RunData) => void;
  onBack: () => void;
}

export const RunningDetail: React.FC<RunningDetailProps> = ({ user, onFinish, onBack }) => {
  // State
  const [isTracking, setIsTracking] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0); // Seconds
  const [distance, setDistance] = useState(0); // KM
  const [steps, setSteps] = useState(0);
  const [calories, setCalories] = useState(0);
  const [speed, setSpeed] = useState(0); // km/h
  const [path, setPath] = useState<{lat: number, lng: number}[]>([]);
  const [speedHistory, setSpeedHistory] = useState<{time: string, speed: number}[]>([]);
  const [gpsError, setGpsError] = useState<string | null>(null);
  
  // Refs for intervals and watchIds
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const geoWatchRef = useRef<number | null>(null);
  const lastPosRef = useRef<{lat: number, lng: number, time: number} | null>(null);

  // Formatting helpers
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Haversine Formula to calculate distance between two points in KM
  const getDistanceFromLatLonInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat1)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
  };

  const deg2rad = (deg: number) => deg * (Math.PI / 180);

  // Calculate Stride Length (Estimate)
  // Male: Height * 0.415, Female: Height * 0.413
  const strideLengthMeters = (user.height * (user.gender === 'Male' ? 0.415 : 0.413)) / 100;

  const toggleTracking = () => {
    if (isTracking) {
      // Pause
      setIsTracking(false);
      if (timerRef.current) clearInterval(timerRef.current);
      if (geoWatchRef.current !== null) navigator.geolocation.clearWatch(geoWatchRef.current);
    } else {
      // Start
      setIsTracking(true);
      setGpsError(null); // Reset error when starting
    }
  };

  const handleFinish = () => {
    // Stop everything
    if (timerRef.current) clearInterval(timerRef.current);
    if (geoWatchRef.current !== null) navigator.geolocation.clearWatch(geoWatchRef.current);

    const runData: RunData = {
        id: Math.random().toString(36).substr(2, 9),
        startTime: Date.now() - (elapsedTime * 1000),
        distance,
        steps,
        calories,
        duration: elapsedTime,
        path,
        speedHistory
    };
    onFinish(runData);
  };

  // Timer Effect
  useEffect(() => {
    if (isTracking) {
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTracking]);

  // Geolocation Effect with Retry Logic
  useEffect(() => {
    if (!isTracking) return;
    
    if (!('geolocation' in navigator)) {
        setGpsError("Geolocation is not supported by your browser.");
        return;
    }

    const startWatching = (enableHighAccuracy: boolean) => {
        const options = {
            enableHighAccuracy: enableHighAccuracy,
            timeout: 20000, // Increased timeout to 20s
            maximumAge: 2000 // Accept positions up to 2s old
        };

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                setGpsError(null); // Clear error on success

                const { latitude, longitude } = position.coords;
                const currentTime = Date.now();

                if (lastPosRef.current) {
                    const dist = getDistanceFromLatLonInKm(
                        lastPosRef.current.lat,
                        lastPosRef.current.lng,
                        latitude,
                        longitude
                    );

                    // Only count movement if dist > 0.004 meters to avoid GPS drift noise
                    if (dist > 0.004) {
                        setDistance((prev) => prev + dist);
                        setPath((prev) => [...prev, { lat: latitude, lng: longitude }]);

                        // Step Calculation
                        const estimatedSteps = Math.floor((dist * 1000) / strideLengthMeters);
                        setSteps((prev) => prev + estimatedSteps);

                        // Calorie Calculation (~1.036 kcal/kg/km)
                        const burnt = dist * user.weight * 1.036; 
                        setCalories((prev) => prev + burnt);

                        // Speed Calculation (km/h)
                        const timeDiffHours = (currentTime - lastPosRef.current.time) / 1000 / 3600;
                        const currentSpeed = dist / timeDiffHours;
                        
                        // Valid speed check (< 45km/h)
                        const validSpeed = (!isNaN(currentSpeed) && currentSpeed < 45) ? currentSpeed : 0;
                        setSpeed(validSpeed);
                        
                        setSpeedHistory(prev => [
                            ...prev, 
                            { time: formatTime(elapsedTime), speed: validSpeed }
                        ].slice(-20));
                    }
                } else {
                    // First point
                    setPath([{ lat: latitude, lng: longitude }]);
                }

                lastPosRef.current = { lat: latitude, lng: longitude, time: currentTime };
            },
            (error) => {
                // Fallback Logic:
                // If High Accuracy was on, and we got Unavailable (2) or Timeout (3), try Low Accuracy
                if (enableHighAccuracy && (error.code === 2 || error.code === 3)) {
                    navigator.geolocation.clearWatch(watchId);
                    geoWatchRef.current = startWatching(false); // Restart with low accuracy
                    return;
                }

                let msg = "GPS Signal Lost";
                switch(error.code) {
                    case 1: 
                        msg = "Location Permission Denied."; 
                        break;
                    case 2: 
                        msg = "Location Unavailable. Try moving outdoors."; 
                        break;
                    case 3: 
                        msg = "GPS Timeout. Signal weak."; 
                        break;
                    default:
                        msg = "GPS Error.";
                }
                setGpsError(msg);
            },
            options
        );
        return watchId;
    };

    geoWatchRef.current = startWatching(true);

    return () => {
      if (geoWatchRef.current !== null) navigator.geolocation.clearWatch(geoWatchRef.current);
    };
  }, [isTracking, user.weight, user.height, user.gender]); // Dependencies

  return (
    <div className="h-full w-full flex flex-col bg-black text-white relative overflow-hidden">
      {/* Dynamic Map Background Placeholder */}
      <div className="absolute inset-0 opacity-30 bg-[url('https://api.mapbox.com/styles/v1/mapbox/dark-v10/static/-122.4241,37.78,14.25,0,0/300x200?access_token=Pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJjbGZ5N2Z5MHgwMDBqM3FueDZ5ZWR5d3p4In0.1')] bg-cover bg-center blur-sm"></div>
      
      <div className="relative z-10 w-full max-w-5xl mx-auto h-full flex flex-col">
        {/* Header */}
        <div className="px-6 pt-6 flex justify-between items-center">
            <button onClick={onBack} className="p-2 bg-surface/80 backdrop-blur rounded-full hover:bg-white/10 transition-colors">
                <ChevronLeft size={20}/>
            </button>
            <div className="bg-primary/20 px-3 py-1 rounded-full border border-primary/30">
                <span className="text-primary text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${isTracking ? 'bg-primary animate-pulse' : 'bg-gray-500'}`}></span>
                    {isTracking ? 'Live Tracking' : 'Paused'}
                </span>
            </div>
            <div className="w-10"></div> 
        </div>

        {/* GPS Error Alert */}
        {gpsError && (
            <div className="mx-6 mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-xl flex items-center gap-2 text-red-200 text-xs animate-pulse justify-center">
                <AlertTriangle size={16} />
                <span>{gpsError}</span>
            </div>
        )}

        {/* Main Timer */}
        <div className="flex flex-col items-center justify-center mt-8 mb-8 flex-shrink-0">
            <h1 className="text-7xl font-bold font-mono tracking-tight">{formatTime(elapsedTime)}</h1>
            <p className="text-textMuted text-sm mt-1">Duration</p>
        </div>

        {/* Live Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-6 mb-6">
            <div className="bg-surface/80 backdrop-blur-md p-4 rounded-3xl border border-white/10">
                <div className="flex items-center gap-2 mb-2 text-textMuted">
                    <MapPin size={16} className="text-blue-400"/>
                    <span className="text-xs uppercase font-bold">Distance</span>
                </div>
                <p className="text-2xl font-bold">{distance.toFixed(2)} <span className="text-sm font-normal text-gray-400">km</span></p>
            </div>
            <div className="bg-surface/80 backdrop-blur-md p-4 rounded-3xl border border-white/10">
                <div className="flex items-center gap-2 mb-2 text-textMuted">
                    <Footprints size={16} className="text-primary"/>
                    <span className="text-xs uppercase font-bold">Steps</span>
                </div>
                <p className="text-2xl font-bold">{steps.toLocaleString()}</p>
            </div>
            <div className="bg-surface/80 backdrop-blur-md p-4 rounded-3xl border border-white/10">
                <div className="flex items-center gap-2 mb-2 text-textMuted">
                    <Flame size={16} className="text-orange-500" fill="currentColor"/>
                    <span className="text-xs uppercase font-bold">Calories</span>
                </div>
                <p className="text-2xl font-bold">{calories.toFixed(0)} <span className="text-sm font-normal text-gray-400">kcal</span></p>
            </div>
            <div className="bg-surface/80 backdrop-blur-md p-4 rounded-3xl border border-white/10">
                <div className="flex items-center gap-2 mb-2 text-textMuted">
                    <Timer size={16} className="text-purple-400"/>
                    <span className="text-xs uppercase font-bold">Speed</span>
                </div>
                <p className="text-2xl font-bold">{speed.toFixed(1)} <span className="text-sm font-normal text-gray-400">km/h</span></p>
            </div>
        </div>

        {/* Live Chart */}
        <div className="flex-1 px-6 min-h-[150px] mb-6">
            <div className="w-full h-full bg-surface/80 backdrop-blur-md rounded-3xl p-4 border border-white/10">
                <p className="text-xs text-textMuted mb-2">Speed Trend</p>
                <ResponsiveContainer width="100%" height="80%">
                    <LineChart data={speedHistory}>
                        <Line 
                            type="monotone" 
                            dataKey="speed" 
                            stroke="#D0FD3E" 
                            strokeWidth={3} 
                            dot={false}
                            isAnimationActive={false} 
                        />
                        <XAxis dataKey="time" hide />
                        <Tooltip contentStyle={{backgroundColor: '#333', border: 'none', fontSize: '12px'}} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Controls */}
        <div className="p-6 mt-auto pb-12 flex items-center justify-center gap-6">
            {isTracking ? (
                <button 
                    onClick={toggleTracking}
                    className="w-20 h-20 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform text-black"
                >
                    <Pause size={32} fill="currentColor" />
                </button>
            ) : (
                <button 
                    onClick={toggleTracking}
                    className="w-20 h-20 bg-primary rounded-full flex items-center justify-center shadow-glow hover:scale-105 transition-transform text-black"
                >
                    <Play size={32} fill="currentColor" className="ml-1" />
                </button>
            )}
            
            {/* Stop Button - only shows if time > 0 */}
            {elapsedTime > 0 && !isTracking && (
                <button 
                    onClick={handleFinish}
                    className="w-16 h-16 bg-surfaceLight border border-white/10 rounded-full flex items-center justify-center hover:bg-danger hover:border-danger transition-colors"
                >
                    <StopCircle size={28} className="text-white" />
                </button>
            )}
        </div>
      </div>
    </div>
  );
};
