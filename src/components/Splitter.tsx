import { useState, useEffect } from 'react';
import { type ReceiptItem } from '../lib/ocr-parser';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Calculator, RotateCcw, Plus, User } from 'lucide-react';
import { cn } from '../lib/utils';

interface SplitterProps {
    items: ReceiptItem[];
    onReset: () => void;
}

interface SplitGroup {
    id: string;
    name: string;
    items: ReceiptItem[];
    subtotal: number;
    tax: number;
    total: number;
}

export function Splitter({ items: initialItems, onReset }: SplitterProps) {
    const [remainingItems, setRemainingItems] = useState<ReceiptItem[]>(initialItems);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [splits, setSplits] = useState<SplitGroup[]>([]);
    const [currentName, setCurrentName] = useState('');
    const [taxRate, setTaxRate] = useState(4.712); // Default Hawaii tax

    // Update remaining items if initial items change (e.g. from parent)
    // But only if we haven't started splitting, to avoid overwriting state
    useEffect(() => {
        if (splits.length === 0 && remainingItems.length === 0 && initialItems.length > 0) {
            setRemainingItems(initialItems);
        }
    }, [initialItems]); // eslint-disable-line react-hooks/exhaustive-deps


    const toggleItem = (id: string) => {
        const newSelected = new Set(selectedIds);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedIds(newSelected);
    };

    const currentSubtotal = remainingItems
        .filter(item => selectedIds.has(item.id))
        .reduce((sum, item) => sum + item.price, 0);

    const currentTax = currentSubtotal * (taxRate / 100);
    const currentTotal = currentSubtotal + currentTax;

    const handleConfirmSplit = () => {
        if (selectedIds.size === 0) return;

        const selectedItems = remainingItems.filter(item => selectedIds.has(item.id));
        const newRemaining = remainingItems.filter(item => !selectedIds.has(item.id));

        const newSplit: SplitGroup = {
            id: crypto.randomUUID(),
            name: currentName || `Person ${splits.length + 1}`,
            items: selectedItems,
            subtotal: currentSubtotal,
            tax: currentTax,
            total: currentTotal,
        };

        setSplits([...splits, newSplit]);
        setRemainingItems(newRemaining);
        setSelectedIds(new Set());
        setCurrentName('');
    };

    const handleUndoSplit = (splitId: string) => {
        const splitToRemove = splits.find(s => s.id === splitId);
        if (!splitToRemove) return;

        setRemainingItems([...remainingItems, ...splitToRemove.items]);
        setSplits(splits.filter(s => s.id !== splitId));
    };

    return (
        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 h-full min-h-0 flex-1">
            {/* Left Column: Selection Area */}
            <div className="flex flex-col min-h-0">
                <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-4 backdrop-blur-sm flex flex-col h-full max-h-[calc(100vh-12rem)] lg:max-h-none">
                    <h2 className="text-xl font-semibold text-slate-200 mb-4 flex items-center gap-2 shrink-0">
                        <Calculator className="w-5 h-5 text-indigo-400" />
                        Select Items
                    </h2>

                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2 min-h-0">
                        {remainingItems.length === 0 && (
                            <div className="text-center text-slate-500 py-10">
                                <p>All items have been split!</p>
                            </div>
                        )}
                        {remainingItems.map((item) => {
                            const isSelected = selectedIds.has(item.id);
                            return (
                                <motion.button
                                    key={item.id}
                                    onClick={() => toggleItem(item.id)}
                                    whileTap={{ scale: 0.98 }}
                                    className={cn(
                                        "w-full flex items-center justify-between p-3 rounded-lg border transition-all shrink-0",
                                        isSelected
                                            ? "bg-indigo-500/20 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.3)]"
                                            : "bg-slate-800/50 border-transparent hover:bg-slate-800"
                                    )}
                                >
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className={cn(
                                            "w-5 h-5 rounded border flex items-center justify-center transition-colors shrink-0",
                                            isSelected ? "bg-indigo-500 border-indigo-500" : "border-slate-600"
                                        )}>
                                            {isSelected && <Check className="w-3 h-3 text-white" />}
                                        </div>
                                        <span className={cn("text-left truncate", isSelected ? "text-indigo-200" : "text-slate-300")}>
                                            {item.name}
                                        </span>
                                    </div>
                                    <span className={cn("font-mono shrink-0", isSelected ? "text-indigo-200" : "text-slate-400")}>
                                        ${item.price.toFixed(2)}
                                    </span>
                                </motion.button>
                            );
                        })}
                    </div>

                    {/* Current Selection Summary */}
                    <div className="mt-4 pt-4 border-t border-slate-800 space-y-4 shrink-0">
                        <div className="flex items-center gap-2 bg-slate-950/50 p-2 rounded-lg border border-slate-800">
                            <User className="w-4 h-4 text-slate-400 shrink-0" />
                            <input
                                type="text"
                                placeholder="Enter Name (Optional)"
                                value={currentName}
                                onChange={(e) => setCurrentName(e.target.value)}
                                className="bg-transparent border-none focus:outline-none text-slate-200 w-full placeholder:text-slate-600"
                            />
                        </div>

                        <div className="flex justify-between items-center text-slate-400 text-sm">
                            <span>Subtotal: ${currentSubtotal.toFixed(2)}</span>
                            <div className="flex items-center gap-2">
                                <span>Tax:</span>
                                <input
                                    type="number"
                                    value={taxRate}
                                    onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                                    className="w-12 bg-slate-950 border border-slate-700 rounded px-1 text-right focus:outline-none text-slate-300"
                                />
                                <span>%</span>
                            </div>
                        </div>

                        <div className="flex justify-between items-center">
                            <span className="text-lg font-bold text-white">Total</span>
                            <span className="text-2xl font-bold text-indigo-400">${currentTotal.toFixed(2)}</span>
                        </div>

                        <button
                            onClick={handleConfirmSplit}
                            disabled={selectedIds.size === 0}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed rounded-xl font-bold text-white transition-colors flex items-center justify-center gap-2"
                        >
                            <Plus className="w-5 h-5" />
                            Confirm Split
                        </button>
                    </div>
                </div>
            </div>

            {/* Right Column: Split History */}
            <div className="flex flex-col min-h-0">
                <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-4 backdrop-blur-sm flex flex-col h-full max-h-[calc(100vh-12rem)] lg:max-h-none">
                    <div className="flex justify-between items-center mb-4 shrink-0">
                        <h2 className="text-xl font-semibold text-slate-200">Split History</h2>
                        <button onClick={onReset} className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1">
                            <RotateCcw className="w-3 h-3" /> Reset All
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2 min-h-0">
                        {splits.length === 0 && (
                            <div className="text-center text-slate-500 py-10 border-2 border-dashed border-slate-800 rounded-xl">
                                <p>No splits yet.</p>
                                <p className="text-sm">Select items and click confirm to add one.</p>
                            </div>
                        )}
                        <AnimatePresence>
                            {splits.map((split) => (
                                <motion.div
                                    key={split.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 shrink-0"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-lg text-white">{split.name}</h3>
                                        <button
                                            onClick={() => handleUndoSplit(split.id)}
                                            className="p-1 text-slate-400 hover:text-red-400 transition-colors"
                                            title="Undo Split"
                                        >
                                            <RotateCcw className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className="space-y-1 mb-3">
                                        {split.items.map(item => (
                                            <div key={item.id} className="flex justify-between text-sm text-slate-400">
                                                <span className="truncate mr-2">{item.name}</span>
                                                <span className="font-mono">${item.price.toFixed(2)}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="pt-2 border-t border-slate-700 flex justify-between items-end">
                                        <div className="text-xs text-slate-500">
                                            Sub: ${split.subtotal.toFixed(2)} | Tax: ${split.tax.toFixed(2)}
                                        </div>
                                        <div className="text-xl font-bold text-emerald-400">
                                            ${split.total.toFixed(2)}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}
