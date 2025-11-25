import { useState } from 'react';
import { type ReceiptItem } from '../lib/ocr-parser';
import { Plus, Trash2, Edit2, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';

interface ItemizerProps {
    items: ReceiptItem[];
    onItemsChange: (items: ReceiptItem[]) => void;
    onNext: () => void;
}

export function Itemizer({ items, onItemsChange, onNext }: ItemizerProps) {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editPrice, setEditPrice] = useState('');

    const handleAdd = () => {
        const newItem: ReceiptItem = {
            id: crypto.randomUUID(),
            name: 'New Item',
            price: 0,
        };
        onItemsChange([...items, newItem]);
        startEditing(newItem);
    };

    const handleDelete = (id: string) => {
        onItemsChange(items.filter(i => i.id !== id));
    };

    const startEditing = (item: ReceiptItem) => {
        setEditingId(item.id);
        setEditName(item.name);
        setEditPrice(item.price.toString());
    };

    const saveEdit = () => {
        if (editingId) {
            onItemsChange(items.map(i =>
                i.id === editingId
                    ? { ...i, name: editName, price: parseFloat(editPrice) || 0 }
                    : i
            ));
            setEditingId(null);
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
    };

    const total = items.reduce((sum, item) => sum + item.price, 0);

    return (
        <div className="w-full max-w-md mx-auto flex flex-col h-full min-h-0 gap-4">
            <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-4 backdrop-blur-sm flex flex-col flex-1 min-h-0">
                <div className="flex justify-between items-center mb-4 shrink-0">
                    <h2 className="text-xl font-semibold text-slate-200">Review Items</h2>
                    <button
                        onClick={handleAdd}
                        className="p-2 rounded-full bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                </div>

                <div className="space-y-2 flex-1 overflow-y-auto pr-2 custom-scrollbar min-h-0">
                    <AnimatePresence initial={false}>
                        {items.map((item) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className={cn(
                                    "flex items-center gap-3 p-3 rounded-lg transition-colors shrink-0",
                                    editingId === item.id ? "bg-slate-800" : "hover:bg-slate-800/50"
                                )}
                            >
                                {editingId === item.id ? (
                                    <>
                                        <input
                                            value={editName}
                                            onChange={(e) => setEditName(e.target.value)}
                                            className="flex-1 bg-transparent border-b border-indigo-500 focus:outline-none text-slate-200"
                                            autoFocus
                                        />
                                        <input
                                            type="number"
                                            value={editPrice}
                                            onChange={(e) => setEditPrice(e.target.value)}
                                            className="w-20 bg-transparent border-b border-indigo-500 focus:outline-none text-right text-slate-200"
                                            step="0.01"
                                        />
                                        <button onClick={saveEdit} className="text-green-400 hover:text-green-300">
                                            <Check className="w-4 h-4" />
                                        </button>
                                        <button onClick={cancelEdit} className="text-slate-400 hover:text-slate-300">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <span className="flex-1 text-slate-300 truncate">{item.name}</span>
                                        <span className="text-slate-200 font-mono">${item.price.toFixed(2)}</span>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => startEditing(item)} className="p-1 text-slate-400 hover:text-indigo-400">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(item.id)} className="p-1 text-slate-400 hover:text-red-400">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </>
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center shrink-0">
                    <span className="text-slate-400">Total</span>
                    <span className="text-xl font-bold text-indigo-400">${total.toFixed(2)}</span>
                </div>
            </div>

            <button
                onClick={onNext}
                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-cyan-600 rounded-xl font-bold text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 transform hover:-translate-y-0.5 transition-all shrink-0"
            >
                Start Splitting
            </button>
        </div>
    );
}
