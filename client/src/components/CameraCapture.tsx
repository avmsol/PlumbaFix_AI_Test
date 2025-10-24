import { useRef, useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Upload, X, ImageIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface CameraCaptureProps {
  onImageCapture: (imageData: string) => void;
}

export function CameraCapture({ onImageCapture }: CameraCaptureProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Set video srcObject when stream changes and video element is available
  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      console.log("Video element srcObject set via useEffect");
    }
  }, [stream]);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      console.log("Requesting camera access...");
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      console.log("Camera access granted, stream:", mediaStream);
      console.log("Video tracks:", mediaStream.getVideoTracks());
      setIsCameraActive(true);
      setStream(mediaStream);
    } catch (err) {
      console.error("Camera error:", err);
      setError(`Unable to access camera: ${err instanceof Error ? err.message : 'Unknown error'}. Please allow camera permissions or use the upload option.`);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
      setIsCameraActive(false);
    }
  }, [stream]);

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL("image/jpeg", 0.85);
        setCapturedImage(imageData);
        stopCamera();
      }
    }
  }, [stopCamera]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageData = event.target?.result as string;
        setCapturedImage(imageData);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const retakePhoto = useCallback(() => {
    setCapturedImage(null);
    setError(null);
  }, []);

  const analyzePhoto = useCallback(() => {
    if (capturedImage) {
      onImageCapture(capturedImage);
      setCapturedImage(null);
    }
  }, [capturedImage, onImageCapture]);

  if (capturedImage) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col">
        <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
          <img
            src={capturedImage}
            alt="Captured plumbing issue"
            className="max-h-full max-w-full object-contain rounded-xl"
            data-testid="img-preview"
          />
        </div>
        <div className="p-6 bg-card border-t flex gap-4 justify-center min-h-24">
          <Button
            variant="outline"
            size="lg"
            onClick={retakePhoto}
            className="flex-1 max-w-40 min-h-12"
            data-testid="button-retake"
          >
            <X className="w-5 h-5 mr-2" />
            Retake
          </Button>
          <Button
            size="lg"
            onClick={analyzePhoto}
            className="flex-1 max-w-40 min-h-12"
            data-testid="button-analyze"
          >
            <Camera className="w-5 h-5 mr-2" />
            Analyze
          </Button>
        </div>
      </div>
    );
  }

  if (isCameraActive) {
    return (
      <div className="fixed inset-0 z-50 bg-black">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover"
          data-testid="video-camera"
        />
        <canvas ref={canvasRef} className="hidden" />
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 via-black/50 to-transparent backdrop-blur-sm min-h-32">
          <div className="flex items-center justify-center gap-6">
            <Button
              variant="outline"
              size="icon"
              onClick={stopCamera}
              className="min-w-12 min-h-12 w-12 h-12 rounded-full bg-background/20 backdrop-blur border-white/30 text-white hover:bg-background/30"
              data-testid="button-close-camera"
            >
              <X className="w-6 h-6" />
            </Button>
            <Button
              size="icon"
              onClick={capturePhoto}
              className="min-w-20 min-h-20 w-20 h-20 rounded-full bg-primary hover:bg-primary/90 shadow-lg"
              data-testid="button-capture"
            >
              <div className="w-16 h-16 rounded-full border-4 border-white" />
            </Button>
            <div className="min-w-12 min-h-12 w-12 h-12" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <Card className="p-4 bg-destructive/10 border-destructive/20">
          <p className="text-sm text-destructive" data-testid="text-error">
            {error}
          </p>
        </Card>
      )}
      
      <Card className="p-8 text-center space-y-6 hover-elevate">
        <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
          <Camera className="w-10 h-10 text-primary" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold" data-testid="text-welcome">
            Precision Plumbing with Every Click
          </h2>
          <p className="text-muted-foreground">
            Capture a photo of your plumbing issue and get instant AI-powered analysis
          </p>
        </div>
        <div className="flex flex-col gap-3 pt-4">
          <Button
            size="lg"
            onClick={startCamera}
            className="w-full min-h-12"
            data-testid="button-open-camera"
          >
            <Camera className="w-5 h-5 mr-2" />
            Open Camera
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => fileInputRef.current?.click()}
            className="w-full min-h-12"
            data-testid="button-upload"
          >
            <Upload className="w-5 h-5 mr-2" />
            Upload Photo
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            data-testid="input-file"
          />
        </div>
      </Card>

      <Card className="p-6 bg-muted/50 border-dashed">
        <div className="flex gap-4">
          <ImageIcon className="w-6 h-6 text-muted-foreground flex-shrink-0" />
          <div className="space-y-1">
            <h3 className="font-medium text-sm">Tips for Best Results</h3>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• Ensure good lighting on the problem area</li>
              <li>• Get close enough to show details clearly</li>
              <li>• Include surrounding context when helpful</li>
              <li>• Capture any visible damage or leaks</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
