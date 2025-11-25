
import { useState } from 'react';
import { Layout } from './components/Layout';
import { ImageUploader } from './components/ImageUploader';
import { ReceiptProcessor } from './components/ReceiptProcessor';
import { Itemizer } from './components/Itemizer';
import { Splitter } from './components/Splitter';
import { parseReceiptText, type ReceiptItem } from './lib/ocr-parser';
import { motion, AnimatePresence } from 'framer-motion';

type Step = 'upload' | 'process' | 'edit' | 'split';

function App() {
  const [step, setStep] = useState<Step>('upload');
  const [image, setImage] = useState<File | null>(null);
  const [items, setItems] = useState<ReceiptItem[]>([]);

  const handleImageSelect = (file: File) => {
    setImage(file);
    setStep('process');
  };

  const handleProcessingComplete = (text: string) => {
    const parsedItems = parseReceiptText(text);
    setItems(parsedItems);
    // Add a small delay for the success animation
    setTimeout(() => setStep('edit'), 1000);
  };

  const handleReset = () => {
    setImage(null);
    setItems([]);
    setStep('upload');
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6 md:gap-10 items-center w-full flex-1">
        <div className="text-center space-y-3 mt-4 md:mt-0">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent tracking-tight">
            Receipt Splitter
          </h1>
          <p className="text-slate-400 text-lg">
            {step === 'upload' && "Snap a photo to start splitting costs"}
            {step === 'process' && "Reading your receipt..."}
            {step === 'edit' && "Verify and edit items"}
            {step === 'split' && "Select your items"}
          </p>
        </div>

        <div className="w-full flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {step === 'upload' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <ImageUploader onImageSelect={handleImageSelect} />
              </motion.div>
            )}

            {step === 'process' && image && (
              <motion.div
                key="process"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <ReceiptProcessor
                  image={image}
                  onProcessingComplete={handleProcessingComplete}
                />
              </motion.div>
            )}

            {step === 'edit' && (
              <motion.div
                key="edit"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Itemizer
                  items={items}
                  onItemsChange={setItems}
                  onNext={() => setStep('split')}
                />
              </motion.div>
            )}

            {step === 'split' && (
              <motion.div
                key="split"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Splitter
                  items={items}
                  onReset={handleReset}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}

export default App;
