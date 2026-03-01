/*
 * CameraBiofeedback - Real-time camera-based vital signs display
 * Design: Frosted glass overlay with live vitals, waveform, and coherence indicator
 * Uses VitalLens.js rPPG for contactless breath & heart rate detection
 * Includes camera device selector for front/back camera on mobile or specific webcam on desktop
 */

import { useRef, useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  CameraOff,
  Heart,
  Wind,
  Activity,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  Settings2,
  RefreshCw,
} from "lucide-react";
import {
  useVitalLens,
  getStoredApiKey,
  setStoredApiKey,
  getStoredMethod,
  setStoredMethod,
  getStoredCamera,
  setStoredCamera,
  enumerateCameras,
  type CameraDevice,
} from "@/hooks/useVitalLens";

interface CameraBiofeedbackProps {
  isSessionActive: boolean;
  isPaused: boolean;
  targetBpm: number;
  stateColor: string;
}

function MiniWaveform({ data, color, height = 40 }: { data: number[]; color: string; height?: number }) {
  if (!data || data.length < 4) return null;

  const width = 200;
  const points = data.slice(-80);
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;

  const pathData = points
    .map((val, i) => {
      const x = (i / (points.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 4) - 2;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg width={width} height={height} className="opacity-70">
      <path d={pathData} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CoherenceIndicator({ measuredRR, targetBpm, color }: { measuredRR: number | null; targetBpm: number; color: string }) {
  if (!measuredRR) return null;

  const diff = Math.abs(measuredRR - targetBpm);
  const maxDiff = targetBpm * 0.5;
  const coherence = Math.max(0, Math.min(1, 1 - diff / maxDiff));
  const percentage = Math.round(coherence * 100);

  const getLabel = () => {
    if (coherence > 0.85) return "Excellent";
    if (coherence > 0.65) return "Good";
    if (coherence > 0.4) return "Developing";
    return "Adjusting";
  };

  const getCoherenceColor = () => {
    if (coherence > 0.85) return color;
    if (coherence > 0.65) return "#d4a82d";
    return "#e05a3a";
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Coherence</div>
      <div className="relative w-16 h-16">
        <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
          <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" className="text-white/5" strokeWidth="3" />
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke={getCoherenceColor()}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${coherence * 94.2} 94.2`}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-xs font-semibold" style={{ color: getCoherenceColor() }}>
            {percentage}%
          </span>
        </div>
      </div>
      <div className="text-[10px] font-medium" style={{ color: getCoherenceColor() }}>
        {getLabel()}
      </div>
    </div>
  );
}

export default function CameraBiofeedback({ isSessionActive, isPaused, targetBpm, stateColor }: CameraBiofeedbackProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const vl = useVitalLens(videoRef);
  const [isExpanded, setIsExpanded] = useState(true);
  const [showVideo, setShowVideo] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(getStoredApiKey());
  const [methodInput, setMethodInput] = useState(getStoredMethod());
  const [cameraInput, setCameraInput] = useState(getStoredCamera());
  const [settingsCameras, setSettingsCameras] = useState<CameraDevice[]>([]);
  const [isLoadingCameras, setIsLoadingCameras] = useState(false);

  // Load cameras when settings modal opens
  useEffect(() => {
    if (showSettings) {
      loadCameras();
    }
  }, [showSettings]);

  const loadCameras = async () => {
    setIsLoadingCameras(true);
    try {
      const cameras = await enumerateCameras();
      setSettingsCameras(cameras);
      // If no camera is selected yet, default to first one
      if (!cameraInput && cameras.length > 0) {
        setCameraInput(cameras[0].deviceId);
      }
    } catch {
      setSettingsCameras([]);
    }
    setIsLoadingCameras(false);
  };

  // Pause/resume with session
  useEffect(() => {
    if (vl.isConnected) {
      if (isPaused) vl.pause();
      else vl.resume();
    }
  }, [isPaused, vl.isConnected]);

  const handleToggleCamera = () => {
    if (vl.isConnected || vl.isCalibrating) {
      vl.stop();
    } else {
      vl.start();
    }
  };

  const handleSaveSettings = () => {
    setStoredApiKey(apiKeyInput);
    setStoredMethod(methodInput);
    setStoredCamera(cameraInput);
    vl.selectCamera(cameraInput);
    setShowSettings(false);
    // If camera is currently running, restart with new settings
    if (vl.isConnected || vl.isCalibrating) {
      vl.stop();
      setTimeout(() => vl.start(cameraInput), 300);
    }
  };

  const hasApiKey = !!getStoredApiKey();
  const isUsingLocal = getStoredMethod() === "pos" || getStoredMethod() === "chrom" || getStoredMethod() === "g";

  // Calibration status text
  const getStatusText = () => {
    if (vl.error) return vl.error;
    if (vl.isCalibrating) {
      if (vl.elapsedSeconds < 5) return "Looking for face...";
      if (vl.elapsedSeconds < 10) return "Face detected, calibrating heart rate...";
      if (vl.elapsedSeconds < 15) return "Measuring respiratory rate...";
      return "Refining measurements...";
    }
    if (vl.isConnected) return "Monitoring active";
    return "Camera off";
  };

  // Get friendly camera name
  const getActiveCameraName = () => {
    const cameras = vl.availableCameras;
    const selected = vl.selectedCameraId;
    if (!selected || cameras.length === 0) return null;
    const cam = cameras.find(c => c.deviceId === selected);
    if (!cam) return null;
    // Shorten long labels
    const label = cam.label;
    if (label.length > 25) return label.substring(0, 22) + "...";
    return label;
  };

  // Memoize waveform data to avoid unnecessary re-renders
  const ppgData = useMemo(() => vl.vitals.ppgWaveform, [vl.vitals.ppgWaveform]);
  const respData = useMemo(() => vl.vitals.respiratoryWaveform, [vl.vitals.respiratoryWaveform]);

  return (
    <div className="w-full max-w-sm mx-auto">
      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowSettings(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel rounded-2xl p-6 w-full max-w-sm max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-display text-lg text-foreground mb-4">Camera Biofeedback Settings</h3>

              <div className="space-y-4">
                {/* Camera Device Selector */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs text-muted-foreground uppercase tracking-wider">
                      Camera Device
                    </label>
                    <button
                      onClick={loadCameras}
                      disabled={isLoadingCameras}
                      className="flex items-center gap-1 text-[10px] text-calm hover:text-calm/80 transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3 h-3 ${isLoadingCameras ? "animate-spin" : ""}`} />
                      Refresh
                    </button>
                  </div>
                  {isLoadingCameras ? (
                    <div className="flex items-center gap-2 py-3 px-3 bg-white/5 rounded-lg">
                      <Loader2 className="w-3.5 h-3.5 text-calm animate-spin" />
                      <span className="text-xs text-muted-foreground">Detecting cameras...</span>
                    </div>
                  ) : settingsCameras.length > 0 ? (
                    <select
                      value={cameraInput}
                      onChange={(e) => setCameraInput(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-calm"
                    >
                      {settingsCameras.map((cam) => (
                        <option key={cam.deviceId} value={cam.deviceId}>
                          {cam.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="py-3 px-3 bg-white/5 rounded-lg">
                      <p className="text-xs text-muted-foreground">
                        No cameras detected. Click Refresh after granting camera permission.
                      </p>
                    </div>
                  )}
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {settingsCameras.length > 1
                      ? `${settingsCameras.length} cameras found — select front, back, or external webcam`
                      : settingsCameras.length === 1
                      ? "1 camera detected"
                      : "Grant camera permission to see available devices"}
                  </p>
                </div>

                {/* Detection Method */}
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-1.5">
                    Detection Method
                  </label>
                  <select
                    value={methodInput}
                    onChange={(e) => setMethodInput(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-calm"
                  >
                    <option value="vitallens">VitalLens Cloud (Best accuracy)</option>
                    <option value="pos">POS - Local (Free, HR only)</option>
                    <option value="chrom">CHROM - Local (Free, HR only)</option>
                    <option value="g">G - Local (Free, HR only)</option>
                  </select>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {methodInput.startsWith("vitallens")
                      ? "Cloud processing: HR, Respiratory Rate, HRV. Requires API key."
                      : "Local processing: Heart Rate only. No API key needed."}
                  </p>
                </div>

                {/* API Key */}
                {methodInput.startsWith("vitallens") && (
                  <div>
                    <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-1.5">
                      VitalLens API Key
                    </label>
                    <input
                      type="password"
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      placeholder="Enter your API key..."
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-calm"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {apiKeyInput ? "API key configured" : "Get a free key at "}
                      {!apiKeyInput && (
                        <a
                          href="https://www.rouast.com/api/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-calm underline"
                        >
                          rouast.com/api
                        </a>
                      )}
                      {!apiKeyInput && " — free tier includes ~40 scans/month."}
                    </p>
                  </div>
                )}

                {/* Privacy indicator */}
                <div className="flex items-center gap-2 p-3 rounded-lg bg-white/3 border border-white/5">
                  <div className={`w-2 h-2 rounded-full ${methodInput.startsWith("vitallens") ? "bg-focus" : "bg-calm"}`} />
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    {methodInput.startsWith("vitallens")
                      ? "Cloud mode: face region pixels are sent to VitalLens API for processing. No personal data or session info is transmitted."
                      : "Local mode: all processing happens on your device. No data leaves the browser."}
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setShowSettings(false)}
                    className="flex-1 px-4 py-2 rounded-lg glass-panel text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveSettings}
                    className="flex-1 px-4 py-2 rounded-lg bg-calm/20 text-calm text-sm font-medium hover:bg-calm/30 transition-colors"
                  >
                    Save
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Panel */}
      <motion.div
        layout
        className="glass-panel rounded-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${vl.isConnected ? "bg-calm animate-pulse" : vl.isCalibrating ? "bg-focus animate-pulse" : "bg-muted-foreground/30"}`} />
            <span className="text-xs font-medium text-foreground">Camera Biofeedback</span>
            {isUsingLocal && (
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-calm/15 text-calm">LOCAL</span>
            )}
            {!isUsingLocal && hasApiKey && (
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-focus/15 text-focus">CLOUD</span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowSettings(true)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
              title="Settings"
            >
              <Settings2 className="w-3.5 h-3.5" />
            </button>
            {vl.isConnected && (
              <button
                onClick={() => setShowVideo(!showVideo)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
                title={showVideo ? "Hide video" : "Show video"}
              >
                {showVideo ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            )}
            <button
              onClick={handleToggleCamera}
              className={`p-1.5 rounded-lg transition-colors ${
                vl.isConnected || vl.isCalibrating
                  ? "text-calm hover:text-red-400 hover:bg-red-500/10"
                  : "text-muted-foreground hover:text-calm hover:bg-calm/10"
              }`}
              title={vl.isConnected ? "Stop camera" : "Start camera"}
            >
              {vl.isConnected || vl.isCalibrating ? <CameraOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
            >
              {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Not connected state */}
              {!vl.isConnected && !vl.isCalibrating && (
                <div className="px-4 py-6 text-center">
                  {vl.error ? (
                    <div className="flex flex-col items-center gap-2">
                      <AlertCircle className="w-8 h-8 text-tense/70" />
                      <p className="text-xs text-tense/80">{vl.error}</p>
                      <button
                        onClick={() => setShowSettings(true)}
                        className="text-xs text-calm underline mt-1"
                      >
                        Open Settings
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                        <Camera className="w-6 h-6 text-muted-foreground/50" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">
                          Enable camera for real-time biofeedback
                        </p>
                        <p className="text-[10px] text-muted-foreground/60">
                          Measures heart rate, respiratory rate & HRV from your face
                        </p>
                      </div>
                      <button
                        onClick={handleToggleCamera}
                        className="flex items-center gap-2 px-4 py-2 rounded-full bg-calm/15 text-calm text-xs font-medium hover:bg-calm/25 transition-colors"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        Start Camera
                      </button>
                      <p className="text-[10px] text-muted-foreground/50 mt-1">
                        {hasApiKey ? "VitalLens Cloud ready — full HR, RR & HRV" : "Tap settings to configure detection method"}
                      </p>
                      {getActiveCameraName() && (
                        <p className="text-[10px] text-muted-foreground/40">
                          Using: {getActiveCameraName()}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Calibrating state */}
              {vl.isCalibrating && !vl.isConnected && (
                <div className="px-4 py-6">
                  <div className="relative rounded-xl overflow-hidden mb-3 bg-black/40 aspect-video">
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      className="w-full h-full object-cover mirror"
                      style={{ transform: "scaleX(-1)" }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="w-6 h-6 text-calm animate-spin" />
                        <p className="text-xs text-white/80">{getStatusText()}</p>
                        <p className="text-[10px] text-white/50">{vl.elapsedSeconds}s elapsed</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Connected - showing vitals */}
              {vl.isConnected && (
                <div className="px-4 py-3">
                  {/* Video feed (toggleable) */}
                  <AnimatePresence>
                    {showVideo && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="relative rounded-xl overflow-hidden mb-3 bg-black/40"
                      >
                        <video
                          ref={videoRef}
                          autoPlay
                          muted
                          playsInline
                          className="w-full aspect-video object-cover"
                          style={{ transform: "scaleX(-1)" }}
                        />
                        {/* Face detection indicator */}
                        <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/50 rounded-full px-2 py-0.5">
                          <div className={`w-1.5 h-1.5 rounded-full ${vl.faceDetected ? "bg-calm" : "bg-tense animate-pulse"}`} />
                          <span className="text-[9px] text-white/70">
                            {vl.faceDetected ? "Face detected" : "No face"}
                          </span>
                        </div>
                        {/* Status */}
                        <div className="absolute bottom-2 right-2 bg-black/50 rounded-full px-2 py-0.5">
                          <span className="text-[9px] text-white/60 font-mono">{vl.elapsedSeconds}s</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Hidden video element when video display is off */}
                  {!showVideo && (
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      className="hidden"
                    />
                  )}

                  {/* Vital Signs Grid */}
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    {/* Heart Rate */}
                    <div className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white/3">
                      <Heart className="w-3.5 h-3.5 text-red-400/70" />
                      <div className="font-mono text-lg font-semibold text-foreground leading-none">
                        {vl.vitals.heartRate ? Math.round(vl.vitals.heartRate) : "--"}
                      </div>
                      <div className="text-[9px] text-muted-foreground uppercase tracking-wider">BPM</div>
                      {vl.vitals.heartRateConfidence > 0 && (
                        <div className="w-full h-0.5 rounded-full bg-white/5 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-red-400/50 transition-all duration-500"
                            style={{ width: `${vl.vitals.heartRateConfidence * 100}%` }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Respiratory Rate */}
                    <div className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white/3">
                      <Wind className="w-3.5 h-3.5" style={{ color: stateColor, opacity: 0.7 }} />
                      <div className="font-mono text-lg font-semibold text-foreground leading-none">
                        {vl.vitals.respiratoryRate ? vl.vitals.respiratoryRate.toFixed(1) : "--"}
                      </div>
                      <div className="text-[9px] text-muted-foreground uppercase tracking-wider">Breaths</div>
                      {vl.vitals.respiratoryRate && (
                        <div className="text-[9px] font-mono" style={{ color: stateColor }}>
                          Target: {targetBpm}
                        </div>
                      )}
                    </div>

                    {/* HRV */}
                    <div className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white/3">
                      <Activity className="w-3.5 h-3.5 text-purple-400/70" />
                      <div className="font-mono text-lg font-semibold text-foreground leading-none">
                        {vl.vitals.hrvSdnn ? Math.round(vl.vitals.hrvSdnn) : "--"}
                      </div>
                      <div className="text-[9px] text-muted-foreground uppercase tracking-wider">HRV ms</div>
                      {vl.vitals.hrvRmssd && (
                        <div className="text-[9px] font-mono text-purple-400/60">
                          RMSSD: {Math.round(vl.vitals.hrvRmssd)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Coherence + Waveforms */}
                  <div className="flex items-start gap-3">
                    {/* Coherence Ring */}
                    <CoherenceIndicator
                      measuredRR={vl.vitals.respiratoryRate}
                      targetBpm={targetBpm}
                      color={stateColor}
                    />

                    {/* Waveforms */}
                    <div className="flex-1 flex flex-col gap-2">
                      {ppgData.length > 4 && (
                        <div>
                          <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">PPG Signal</div>
                          <MiniWaveform data={ppgData} color="#f87171" height={28} />
                        </div>
                      )}
                      {respData.length > 4 && (
                        <div>
                          <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">Respiratory</div>
                          <MiniWaveform data={respData} color={stateColor} height={28} />
                        </div>
                      )}
                      {ppgData.length <= 4 && respData.length <= 4 && (
                        <div className="text-[10px] text-muted-foreground/50 py-2">
                          Waveforms will appear after calibration...
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
