/*
 * useVitalLens - React hook for camera-based rPPG vital signs detection
 * Integrates VitalLens.js for real-time heart rate, respiratory rate, and HRV
 * from facial video using remote photoplethysmography (rPPG)
 * Includes camera device enumeration and selection
 */

import { useCallback, useEffect, useRef, useState } from "react";

export interface VitalSigns {
  heartRate: number | null;
  heartRateConfidence: number;
  respiratoryRate: number | null;
  respiratoryRateConfidence: number;
  hrvSdnn: number | null;
  hrvRmssd: number | null;
  ppgWaveform: number[];
  respiratoryWaveform: number[];
}

export interface CameraDevice {
  deviceId: string;
  label: string;
}

export interface VitalLensState {
  isConnected: boolean;
  isCalibrating: boolean;
  faceDetected: boolean;
  error: string | null;
  vitals: VitalSigns;
  elapsedSeconds: number;
  availableCameras: CameraDevice[];
  selectedCameraId: string;
}

const DEFAULT_VITALS: VitalSigns = {
  heartRate: null,
  heartRateConfidence: 0,
  respiratoryRate: null,
  respiratoryRateConfidence: 0,
  hrvSdnn: null,
  hrvRmssd: null,
  ppgWaveform: [],
  respiratoryWaveform: [],
};

const API_KEY_STORAGE = "breathflow_vitallens_api_key";
const METHOD_STORAGE = "breathflow_vitallens_method";
const CAMERA_STORAGE = "breathflow_selected_camera";

// Pre-configured VitalLens API key for full cloud-based rPPG detection
const DEFAULT_API_KEY = "EfZT1OFpEcoyyS0SuNRf5sVkxNgzRCR3mBBEmsK3";

export function getStoredApiKey(): string {
  return localStorage.getItem(API_KEY_STORAGE) || DEFAULT_API_KEY;
}

export function setStoredApiKey(key: string): void {
  localStorage.setItem(API_KEY_STORAGE, key);
}

export function getStoredMethod(): string {
  return localStorage.getItem(METHOD_STORAGE) || "vitallens";
}

export function setStoredMethod(method: string): void {
  localStorage.setItem(METHOD_STORAGE, method);
}

export function getStoredCamera(): string {
  return localStorage.getItem(CAMERA_STORAGE) || "";
}

export function setStoredCamera(deviceId: string): void {
  localStorage.setItem(CAMERA_STORAGE, deviceId);
}

/**
 * Enumerate available video input devices.
 * Requires a brief getUserMedia call first to trigger permission prompt,
 * then enumerates devices with their labels.
 */
export async function enumerateCameras(): Promise<CameraDevice[]> {
  try {
    // Request temporary access to trigger permission prompt (needed for labels)
    const tempStream = await navigator.mediaDevices.getUserMedia({ video: true });
    tempStream.getTracks().forEach(t => t.stop());

    const devices = await navigator.mediaDevices.enumerateDevices();
    const cameras = devices
      .filter(d => d.kind === "videoinput")
      .map((d, index) => ({
        deviceId: d.deviceId,
        label: d.label || `Camera ${index + 1}`,
      }));

    return cameras;
  } catch {
    return [];
  }
}

export function useVitalLens(videoRef: React.RefObject<HTMLVideoElement | null>) {
  const [state, setState] = useState<VitalLensState>({
    isConnected: false,
    isCalibrating: false,
    faceDetected: false,
    error: null,
    vitals: DEFAULT_VITALS,
    elapsedSeconds: 0,
    availableCameras: [],
    selectedCameraId: getStoredCamera(),
  });

  const vlRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  // Enumerate cameras on mount
  const refreshCameras = useCallback(async () => {
    const cameras = await enumerateCameras();
    setState(prev => {
      // If no camera is selected yet, or the stored camera is no longer available,
      // default to the first camera (usually front-facing on mobile)
      let selectedId = prev.selectedCameraId;
      if (!selectedId || !cameras.find(c => c.deviceId === selectedId)) {
        selectedId = cameras.length > 0 ? cameras[0].deviceId : "";
      }
      return { ...prev, availableCameras: cameras, selectedCameraId: selectedId };
    });
    return cameras;
  }, []);

  const selectCamera = useCallback((deviceId: string) => {
    setStoredCamera(deviceId);
    setState(prev => ({ ...prev, selectedCameraId: deviceId }));
  }, []);

  const start = useCallback(async (cameraDeviceId?: string) => {
    const apiKey = getStoredApiKey();
    const method = getStoredMethod();

    // Validate: API key required for 'vitallens' method
    if (method.startsWith("vitallens") && !apiKey) {
      setState(prev => ({ ...prev, error: "API key required for VitalLens cloud method. Use Settings to add your key, or switch to local (POS) method." }));
      return;
    }

    setState(prev => ({
      ...prev,
      isConnected: false,
      isCalibrating: true,
      faceDetected: false,
      error: null,
      vitals: DEFAULT_VITALS,
      elapsedSeconds: 0,
    }));

    try {
      // Dynamically import VitalLens from CDN
      const cdnUrl = "https://cdn.jsdelivr.net/npm/vitallens/dist/vitallens.browser.js";
      // @ts-ignore - dynamic CDN import
      const module = await import(/* @vite-ignore */ cdnUrl);
      const VitalLens = module.VitalLens || module.default;

      const options: any = { method };
      if (method.startsWith("vitallens") && apiKey) {
        options.apiKey = apiKey;
      }
      options.waveformMode = "windowed";
      options.fDetFs = 1.0;

      const vl = new VitalLens(options);
      vlRef.current = vl;

      // Determine which camera to use
      const targetCameraId = cameraDeviceId || state.selectedCameraId;
      const videoConstraints: MediaTrackConstraints = {
        width: { ideal: 640 },
        height: { ideal: 480 },
        frameRate: { ideal: 30 },
      };

      if (targetCameraId) {
        // Use the specific device ID
        videoConstraints.deviceId = { exact: targetCameraId };
      } else {
        // Fallback to front-facing camera
        videoConstraints.facingMode = "user";
      }

      // Get camera stream
      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
      });
      streamRef.current = stream;

      // Update the selected camera to match what we actually got
      const activeTrack = stream.getVideoTracks()[0];
      if (activeTrack) {
        const settings = activeTrack.getSettings();
        if (settings.deviceId) {
          setStoredCamera(settings.deviceId);
          setState(prev => ({ ...prev, selectedCameraId: settings.deviceId! }));
        }
      }

      // Attach video element
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      await vl.setVideoStream(stream, videoRef.current);

      // Listen for vitals
      vl.addEventListener("vitals", (result: any) => {
        const vs = result.vital_signs || {};
        setState(prev => ({
          ...prev,
          isCalibrating: false,
          isConnected: true,
          vitals: {
            heartRate: vs.heart_rate?.value ?? prev.vitals.heartRate,
            heartRateConfidence: vs.heart_rate?.confidence ?? 0,
            respiratoryRate: vs.respiratory_rate?.value ?? prev.vitals.respiratoryRate,
            respiratoryRateConfidence: vs.respiratory_rate?.confidence ?? 0,
            hrvSdnn: vs.hrv_sdnn?.value ?? prev.vitals.hrvSdnn,
            hrvRmssd: vs.hrv_rmssd?.value ?? prev.vitals.hrvRmssd,
            ppgWaveform: vs.ppg_waveform?.data ?? prev.vitals.ppgWaveform,
            respiratoryWaveform: vs.respiratory_waveform?.data ?? prev.vitals.respiratoryWaveform,
          },
        }));
      });

      // Listen for face detection
      vl.addEventListener("faceDetected", () => {
        setState(prev => ({ ...prev, faceDetected: true }));
      });

      // Listen for stream reset
      vl.addEventListener("streamReset", (event: any) => {
        console.warn("VitalLens stream reset:", event?.message);
        setState(prev => ({
          ...prev,
          isCalibrating: true,
          error: "Connection unstable, reconnecting...",
        }));
      });

      // Start processing
      vl.startVideoStream();

      // Start elapsed timer
      startTimeRef.current = Date.now();
      timerRef.current = setInterval(() => {
        setState(prev => ({
          ...prev,
          elapsedSeconds: Math.floor((Date.now() - startTimeRef.current) / 1000),
        }));
      }, 1000);

      setState(prev => ({ ...prev, isConnected: true, isCalibrating: true }));
    } catch (err: any) {
      console.error("VitalLens init error:", err);
      let errorMsg = "Failed to start camera.";
      if (err.name === "NotAllowedError") {
        errorMsg = "Camera access denied. Please allow camera permissions.";
      } else if (err.name === "NotFoundError") {
        errorMsg = "No camera found on this device.";
      } else if (err.name === "OverconstrainedError") {
        errorMsg = "Selected camera is not available. Try a different camera.";
      } else if (err.message) {
        errorMsg = err.message;
      }
      setState(prev => ({ ...prev, isCalibrating: false, error: errorMsg }));
    }
  }, [videoRef, state.selectedCameraId]);

  const stop = useCallback(() => {
    if (vlRef.current) {
      try {
        vlRef.current.stopVideoStream();
        vlRef.current.close();
      } catch { /* cleanup */ }
      vlRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState(prev => ({
      ...prev,
      isConnected: false,
      isCalibrating: false,
      faceDetected: false,
      error: null,
      vitals: DEFAULT_VITALS,
      elapsedSeconds: 0,
    }));
  }, [videoRef]);

  const pause = useCallback(() => {
    if (vlRef.current) {
      try { vlRef.current.pauseVideoStream(); } catch { /* */ }
    }
  }, []);

  const resume = useCallback(() => {
    if (vlRef.current) {
      try { vlRef.current.startVideoStream(); } catch { /* */ }
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (vlRef.current) {
        try {
          vlRef.current.stopVideoStream();
          vlRef.current.close();
        } catch { /* */ }
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  return { ...state, start, stop, pause, resume, refreshCameras, selectCamera };
}
