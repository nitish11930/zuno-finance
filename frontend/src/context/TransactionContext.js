import React, { createContext, useContext, useState } from 'react';

const TransactionContext = createContext();

// ─── Hinglish Smart Parser ────────────────────────────────────────────────────
function parseHinglishText(text) {
  const lower = text.toLowerCase().trim();

  // 1. Detect type
  const saleKeywords = ['becha', 'beci', 'sell', 'sold', 'diya', 'sale', 'bikri', 'nikala'];
  const purchaseKeywords = ['kharida', 'kharidi', 'bought', 'buy', 'liya', 'purchase', 'mangaya', 'aya'];
  const creditKeywords = ['udhar', 'baaki', 'jama', 'due', 'credit'];
  const advanceKeywords = ['advance', 'pehle', 'agrim'];
  
  const isSale = saleKeywords.some(k => lower.includes(k));
  const isPurchase = purchaseKeywords.some(k => lower.includes(k));
  const isCredit = creditKeywords.some(k => lower.includes(k));
  const isAdvance = advanceKeywords.some(k => lower.includes(k));
  
  let type = 'SALE'; // default SALE
  if (isCredit) type = 'UDHAR';
  else if (isAdvance) type = 'ADVANCE';
  else if (isPurchase) type = 'PURCHASE';

  // 2. Extract amount — look for digits optionally followed by rupee words
  // Patterns: "200", "₹200", "200 rs", "200 rupees", "200 rupay", "200 ka"
  let amount = null;
  const amountMatch = lower.match(
    /₹\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:rs|rupees?|rupay|₹|rupe)/
  );
  if (amountMatch) {
    amount = parseFloat(amountMatch[1] || amountMatch[2]);
  } else {
    // Fallback: any standalone number that isn't units
    const numMatch = lower.match(/\b(\d+(?:\.\d+)?)\b/);
    if (numMatch) amount = parseFloat(numMatch[1]);
  }

  // 3. Extract units — look for quantity words
  let units = '1';
  const unitPatterns = [
    { regex: /(\d+)\s*(?:packet|pack|pkt)/i, suffix: 'packets' },
    { regex: /(\d+)\s*(?:kilo|kg|kilogram)/i, suffix: 'kg' },
    { regex: /(\d+)\s*(?:liter|litre|ltr|lt)/i, suffix: 'L' },
    { regex: /(\d+)\s*(?:dozen|dozens)/i, suffix: 'doz' },
    { regex: /(\d+)\s*(?:piece|pcs|pc)/i, suffix: 'pcs' },
    { regex: /(\d+)\s*(?:bottle|bottles|btl)/i, suffix: 'btl' },
  ];
  for (const up of unitPatterns) {
    const m = lower.match(up.regex);
    if (m) {
      units = `${m[1]} ${up.suffix}`;
      break;
    }
  }

  // 4. Extract item name — known Hinglish items map
  const itemMap = {
    'milk': 'Doodh (Milk)',
    'doodh': 'Doodh (Milk)',
    'chai': 'Chai Patti (Tea)',
    'tea': 'Chai Patti (Tea)',
    'chaipatti': 'Chai Patti (Tea)',
    'atta': 'Atta (Flour)',
    'flour': 'Atta (Flour)',
    'maida': 'Maida (Fine Flour)',
    'chini': 'Chini (Sugar)',
    'sugar': 'Chini (Sugar)',
    'tel': 'Tel (Oil)',
    'oil': 'Tel (Oil)',
    'namak': 'Namak (Salt)',
    'salt': 'Namak (Salt)',
    'sabun': 'Sabun (Soap)',
    'soap': 'Sabun (Soap)',
    'rice': 'Chawal (Rice)',
    'chawal': 'Chawal (Rice)',
    'dal': 'Dal',
    'bread': 'Bread',
    'biscuit': 'Biscuit',
    'paneer': 'Paneer',
    'ghee': 'Ghee',
    'cola': 'Cold Drink',
    'pepsi': 'Cold Drink (Pepsi)',
    'coke': 'Cold Drink (Coke)',
    'juice': 'Juice',
    'masala': 'Masala',
    'aloo': 'Aloo (Potato)',
    'potato': 'Aloo (Potato)',
    'onion': 'Pyaaz (Onion)',
    'pyaaz': 'Pyaaz (Onion)',
    'tomato': 'Tamatar (Tomato)',
    'tamatar': 'Tamatar (Tomato)',
  };

  let itemTitle = null;
  const words = lower.split(/\s+/);
  for (const word of words) {
    const clean = word.replace(/[^a-z]/g, '');
    if (itemMap[clean]) {
      itemTitle = itemMap[clean];
      break;
    }
  }

  // If no known item found, capitalize the first meaningful word
  if (!itemTitle) {
    const stopWords = new Set([
      ...saleKeywords, ...purchaseKeywords,
      'rs', 'rupees', 'rupay', 'ka', 'me', 'mein', 'hai', 'the', 'a', 'an',
      'aaj', 'kal', 'abhi', 'do', 'teen', 'char',
    ]);
    const meaningful = words.filter(w => {
      const c = w.replace(/[^a-z]/g, '');
      return c.length > 1 && !stopWords.has(c) && !/^\d+$/.test(c);
    });
    itemTitle = meaningful.length > 0
      ? meaningful[0].charAt(0).toUpperCase() + meaningful[0].slice(1)
      : 'Item';
  }

  // 5. Detect entity
  let entity = 'MANUAL';
  if (lower.includes('supplier') || lower.includes('supplier')) entity = 'SUPPLIER';
  if (lower.includes('customer') || lower.includes('grahak')) entity = 'CUSTOMER';
  if (lower.includes('walk') || lower.includes('walkin')) entity = 'WALK-IN';

  return {
    itemTitle,
    units,
    type,
    entity,
    amount: amount !== null ? `₹${Math.round(amount)}` : '₹—',
    promptText: `"${text}"`,
    verified: true,
  };
}

// ─────────────────────────────────────────────────────────────────────────────

export const TransactionProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([
    {
      id: '1',
      itemTitle: 'Doodh (Milk)',
      units: '10 packets',
      type: 'SALE',
      entity: 'WALK-IN',
      amount: '₹200',
      time: '13:30',
      promptText: '"10 packet doodh becha"',
      verified: true,
    },
    {
      id: '2',
      itemTitle: 'Chai Patti (Tea)',
      units: '1',
      type: 'PURCHASE',
      entity: 'SUPPLIER ALPHA',
      amount: '₹150',
      time: '14:45',
      promptText: '"Supplier se chai patti kharidi"',
      verified: true,
    },
    {
      id: '3',
      itemTitle: 'Atta (Flour)',
      units: '5 kg',
      type: 'PURCHASE',
      entity: 'SUPPLIER',
      amount: '₹175',
      time: '09:20',
      promptText: '"5 kilo atta kharida"',
      verified: false,
    },
  ]);

  const addTransaction = (text) => {
    if (!text.trim()) return;

    const parsed = parseHinglishText(text);

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const newTx = {
      id: Date.now().toString(),
      ...parsed,
      time: timeStr,
    };

    setTransactions(prev => [newTx, ...prev]);
  };

  return (
    <TransactionContext.Provider value={{ transactions, addTransaction }}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => useContext(TransactionContext);
