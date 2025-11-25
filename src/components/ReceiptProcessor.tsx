import { useState, useEffect } from 'react';
import Tesseract from 'tesseract.js';
import { Loader2, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

interface ReceiptProcessorProps {
    image: File;
    onProcessingComplete: (text: string) => void;
}

export function ReceiptProcessor({ image, onProcessingComplete }: ReceiptProcessorProps) {
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState<'initializing' | 'recognizing' | 'completed' | 'error'>('initializing');
    const [errorMessage, setErrorMessage] = useState<string>('');

    useEffect(() => {
        let worker: Tesseract.Worker | null = null;
        let isMounted = true;

        const processImage = async () => {
            try {
                setStatus('initializing');
                setErrorMessage('');

                // Create worker with logger
                worker = await Tesseract.createWorker('eng', 1, {
                    logger: (m) => {
                        if (isMounted && m.status === 'recognizing text') {
                            setStatus('recognizing');
                            setProgress(m.progress);
                        }
                    },
                    errorHandler: (err) => {
                        console.error('Tesseract Error:', err);
                        if (isMounted) {
                            setErrorMessage('OCR Engine Error: ' + err.message);
                            setStatus('error');
                        }
                    }
                });

                if (!isMounted) return;

                // Perform recognition
                const { data: { text } } = await worker.recognize(image);

                if (isMounted) {
                    setStatus('completed');
                    onProcessingComplete(text);
                }

                await worker.terminate();
            } catch (error: any) {
                console.error('OCR Processing Error:', error);
                if (isMounted) {
                    setStatus('error');
                    setErrorMessage(error.message || 'Failed to process image');
                }
                if (worker) {
                    await worker.terminate();
                }
            }
        };

        processImage();

        return () => {
            isMounted = false;
            if (worker) {
                worker.terminate();
            }
        };
    }, [image, onProcessingComplete]);

    return (
        <div className="w-full max-w-md mx-auto p-6 bg-slate-900/50 rounded-xl border border-slate-800 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4">
                {status === 'initializing' && (
                    <>
                        <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                        <p className="text-slate-300">Initializing OCR engine...</p>
                    </>
                )}

                {status === 'recognizing' && (
                    <>
                        <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                            <motion.div
                                className="bg-indigo-500 h-2.5 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${progress * 100}%` }}
                            />
                        </div>
                        <p className="text-slate-300">Scanning receipt... {Math.round(progress * 100)}%</p>
                    </>
                )}

                {status === 'completed' && (
                    <>
                        <CheckCircle className="w-8 h-8 text-green-400" />
                        <p className="text-green-400">Scan complete!</p>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <AlertCircle className="w-8 h-8 text-red-400" />
                        <p className="text-red-400">Failed to process image.</p>
                        <p className="text-xs text-red-400/70 text-center">{errorMessage}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-2 flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-lg text-sm hover:bg-slate-700 transition-colors"
                        >
                            <RefreshCw className="w-3 h-3" /> Retry
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
