import { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Upload, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';

interface ImageUploaderProps {
    onImageSelect: (file: File) => void;
}

export function ImageUploader({ onImageSelect }: ImageUploaderProps) {
    const [mode, setMode] = useState<'upload' | 'camera'>('upload');
    const [preview, setPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const webcamRef = useRef<Webcam>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            processFile(file);
        }
    };

    const processFile = (file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
        onImageSelect(file);
    };

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (imageSrc) {
            setPreview(imageSrc);
            // Convert base64 to file
            fetch(imageSrc)
                .then(res => res.blob())
                .then(blob => {
                    const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" });
                    onImageSelect(file);
                });
        }
    }, [webcamRef, onImageSelect]);

    const clearImage = () => {
        setPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const videoConstraints = {
        facingMode: "environment"
    };

    return (
        <div className="w-full max-w-md mx-auto space-y-4">
            <div className="flex justify-center gap-4 mb-4">
                <button
                    onClick={() => setMode('upload')}
                    className={cn(
                        "px-4 py-2 rounded-full text-sm font-medium transition-colors",
                        mode === 'upload' ? "bg-indigo-500 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                    )}
                >
                    Upload File
                </button>
                <button
                    onClick={() => setMode('camera')}
                    className={cn(
                        "px-4 py-2 rounded-full text-sm font-medium transition-colors",
                        mode === 'camera' ? "bg-indigo-500 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                    )}
                >
                    Use Camera
                </button>
            </div>

            <AnimatePresence mode="wait">
                {!preview ? (
                    mode === 'upload' ? (
                        <motion.div
                            key="upload-dropzone"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center gap-4 bg-slate-900/50 hover:bg-slate-900/80 transition-colors cursor-pointer group h-[300px]"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <div className="p-4 rounded-full bg-indigo-500/10 group-hover:bg-indigo-500/20 transition-colors">
                                <Upload className="w-8 h-8 text-indigo-400" />
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-medium text-slate-200">Upload Receipt</p>
                                <p className="text-sm text-slate-400">Tap to select from gallery</p>
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="camera-view"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="relative rounded-xl overflow-hidden bg-black h-[400px]"
                        >
                            <Webcam
                                audio={false}
                                ref={webcamRef}
                                screenshotFormat="image/jpeg"
                                videoConstraints={videoConstraints}
                                className="w-full h-full object-cover"
                            />
                            <button
                                onClick={capture}
                                className="absolute bottom-4 left-1/2 -translate-x-1/2 p-4 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white hover:bg-white/30 transition-colors"
                            >
                                <div className="w-4 h-4 rounded-full bg-white" />
                            </button>
                        </motion.div>
                    )
                ) : (
                    <motion.div
                        key="preview"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="relative rounded-xl overflow-hidden shadow-2xl"
                    >
                        <img src={preview} alt="Receipt Preview" className="w-full h-auto object-cover" />
                        <div className="absolute top-2 right-2 flex gap-2">
                            <button
                                onClick={clearImage}
                                className="p-2 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm transition-colors"
                            >
                                <RefreshCw className="w-5 h-5" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
