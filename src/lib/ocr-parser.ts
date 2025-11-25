export interface ReceiptItem {
    id: string;
    name: string;
    price: number;
}

export function parseReceiptText(text: string): ReceiptItem[] {
    const lines = text.split('\n');
    const items: ReceiptItem[] = [];

    // Regex to match lines that end with a price (e.g., "Item Name 12.99")
    // Supports various currency formats roughly
    const priceRegex = /(.+?)\s+[\$]?(\d+\.\d{2})\s*$/;

    lines.forEach((line) => {
        const trimmed = line.trim();
        const match = trimmed.match(priceRegex);

        if (match) {
            const name = match[1].trim();
            const price = parseFloat(match[2]);

            // Filter out common non-item lines (total, subtotal, tax, etc.) if needed
            // For now, we include everything and let the user filter/edit
            if (name.toLowerCase().includes('total') || name.toLowerCase().includes('tax')) {
                // Optional: mark as special or skip. For now, let's skip "Total" lines to avoid double counting
                // but keep "Tax" maybe?
                // Let's just return everything that looks like an item and let the user decide.
            }

            items.push({
                id: crypto.randomUUID(),
                name,
                price,
            });
        }
    });

    return items;
}
