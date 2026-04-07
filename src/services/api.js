import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";


const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

const MOCK_MEDICINES = [
  { _id: '1', name: 'Paracetamol 500mg', genericName: 'Acetaminophen', manufacturer: 'Cipla', mrp: 25, nppaCeiling: 18, composition: 'Paracetamol 500mg', category: 'painkiller', isScheduledH: false },
  { _id: '2', name: 'Azithromycin 500mg', genericName: 'Azithromycin', manufacturer: 'Sun Pharma', mrp: 180, nppaCeiling: 140, composition: 'Azithromycin 500mg', category: 'antibiotic', isScheduledH: true },
  { _id: '3', name: 'Metformin 500mg', genericName: 'Metformin HCL', manufacturer: 'Lupin', mrp: 45, nppaCeiling: 32, composition: 'Metformin HCL 500mg', category: 'antidiabetic', isScheduledH: true },
  { _id: '4', name: 'Atorvastatin 10mg', genericName: 'Atorvastatin', manufacturer: 'Torrent', mrp: 120, nppaCeiling: 89, composition: 'Atorvastatin 10mg', category: 'cardiac', isScheduledH: true },
  { _id: '5', name: 'Pantoprazole 40mg', genericName: 'Pantoprazole', manufacturer: 'Dr. Reddys', mrp: 95, nppaCeiling: 70, composition: 'Pantoprazole Sodium 40mg', category: 'antacid', isScheduledH: false },
  { _id: '6', name: 'Amoxicillin 500mg', genericName: 'Amoxicillin', manufacturer: 'Alkem', mrp: 85, nppaCeiling: 60, composition: 'Amoxicillin Trihydrate 500mg', category: 'antibiotic', isScheduledH: true },
  { _id: '7', name: 'Cetirizine 10mg', genericName: 'Cetirizine HCL', manufacturer: 'GSK', mrp: 35, nppaCeiling: 22, composition: 'Cetirizine HCL 10mg', category: 'other', isScheduledH: false },
  { _id: '8', name: 'Losartan 50mg', genericName: 'Losartan Potassium', manufacturer: 'Cipla', mrp: 210, nppaCeiling: 158, composition: 'Losartan Potassium 50mg', category: 'cardiac', isScheduledH: true },
  { _id: '9', name: 'Vitamin D3 60000 IU', genericName: 'Cholecalciferol', manufacturer: 'Abbott', mrp: 78, nppaCeiling: 52, composition: 'Cholecalciferol 60000 IU', category: 'vitamin', isScheduledH: false },
  { _id: '10', name: 'Ibuprofen 400mg', genericName: 'Ibuprofen', manufacturer: 'Mankind', mrp: 30, nppaCeiling: 20, composition: 'Ibuprofen 400mg', category: 'painkiller', isScheduledH: false },
];

const MOCK_PHARMACIES = [
  { _id: 'p1', name: 'Jan Aushadhi Kendra – Lajpat Nagar', address: '14, Ring Rd, Lajpat Nagar IV, New Delhi', location: { coordinates: [77.2373, 28.5651] }, phone: '011-24654321', rating: 4.7, isOpen: true, openHours: '8 AM – 10 PM', distanceMeters: 320, inventory: [{ medicineName: 'Paracetamol 500mg', cashPrice: 18, mrp: 25, inStock: true }, { medicineName: 'Metformin 500mg', cashPrice: 32, mrp: 45, inStock: true }] },
  { _id: 'p2', name: 'Apollo Pharmacy – South Ex', address: 'South Extension Part I, New Delhi', location: { coordinates: [77.2219, 28.5755] }, phone: '1860-500-0101', rating: 4.4, isOpen: true, openHours: '9 AM – 9 PM', distanceMeters: 510, inventory: [{ medicineName: 'Paracetamol 500mg', cashPrice: 24, mrp: 25, inStock: true }, { medicineName: 'Atorvastatin 10mg', cashPrice: 115, mrp: 120, inStock: true }] },
  { _id: 'p3', name: 'MedPlus – Defence Colony', address: 'Defence Colony Market, New Delhi', location: { coordinates: [77.2337, 28.5728] }, phone: '040-67006700', rating: 4.2, isOpen: false, openHours: '9 AM – 8 PM', distanceMeters: 740, inventory: [{ medicineName: 'Ibuprofen 400mg', cashPrice: 28, mrp: 30, inStock: true }] },
  { _id: 'p4', name: 'Netmeds Store – GK II', address: 'Greater Kailash II Market, New Delhi', location: { coordinates: [77.2455, 28.5494] }, phone: '1800-103-0304', rating: 4.5, isOpen: true, openHours: '10 AM – 9 PM', distanceMeters: 890, inventory: [{ medicineName: 'Vitamin D3 60000 IU', cashPrice: 68, mrp: 78, inStock: true }] },
  { _id: 'p5', name: 'Sahani Medical Store – Alaknanda', address: 'Alaknanda Shopping Complex, New Delhi', location: { coordinates: [77.2565, 28.5384] }, phone: '011-26044444', rating: 3.9, isOpen: true, openHours: '8 AM – 11 PM', distanceMeters: 1100, inventory: [{ medicineName: 'Amoxicillin 500mg', cashPrice: 75, mrp: 85, inStock: true }] },
];

// ──────────────────────────────────────
//  Helper to parse bill text for mock audit
// ──────────────────────────────────────

function mockAuditBillText(rawText) {
  const nppaPrices = {
    paracetamol: 18, azithromycin: 140, metformin: 32,
    atorvastatin: 89, pantoprazole: 70, amoxicillin: 60,
    ibuprofen: 20, cetirizine: 22,
  };

  const lines = rawText.split('\n').filter(l => l.trim());
  const items = [];
  let totalCharged = 0;
  let totalOvercharge = 0;

  const priceRegex = /([A-Za-z\s]+\d+\s*(?:mg|ml|iu|mcg|IU)?)\s*(?:x\s*(\d+))?\s*(?:Rs\.?|₹)\s*(\d+(?:\.\d{2})?)/i;

  lines.forEach(line => {
    const match = line.match(priceRegex);
    if (match) {
      const name = match[1].trim();
      const qty = parseInt(match[2] || '1');
      const chargedPrice = parseFloat(match[3]);
      totalCharged += chargedPrice;

      const key = Object.keys(nppaPrices).find(k => name.toLowerCase().includes(k));
      const nppaCeiling = key ? nppaPrices[key] * qty : null;

      let status = 'ok';
      let overchargeAmount = 0;
      let flagReason = null;

      if (nppaCeiling && chargedPrice > nppaCeiling) {
        status = 'overcharged';
        overchargeAmount = parseFloat((chargedPrice - nppaCeiling).toFixed(2));
        flagReason = `Charged ₹${chargedPrice} vs NPPA ceiling ₹${nppaCeiling}`;
        totalOvercharge += overchargeAmount;
      } else if (!nppaCeiling) {
        status = 'verify';
        flagReason = 'Not in NPPA database — verify MRP manually';
      }

      items.push({ name, quantity: qty, chargedPrice, nppaCeiling, status, overchargeAmount, flagReason });
    }
  });

  const auditResult = totalOvercharge > 0 ? 'overcharged' : items.length > 0 ? 'clean' : 'review_needed';
  return { items, totalCharged, totalOvercharge, potentialSavings: totalOvercharge, auditResult };
}

// ──────────────────────────────────────
//  API functions
// ──────────────────────────────────────

export async function searchMedicines(q) {
  try {
    const res = await api.get(`/medicines/search?q=${encodeURIComponent(q)}`);
    return res.data.data || [];
  } catch {
    return MOCK_MEDICINES.filter(m =>
      m.name.toLowerCase().includes(q.toLowerCase()) ||
      m.genericName.toLowerCase().includes(q.toLowerCase())
    );
  }
}

export async function searchPharmaciesNearby(lat, lng, radius = 1000, medicine = '') {
  try {
    const res = await api.get(`/pharmacies/nearby?lat=${lat}&lng=${lng}&radius=${radius}&medicine=${medicine}`);
    return res.data.data || [];
  } catch {
    let results = [...MOCK_PHARMACIES];
    if (medicine) {
      results = results.map(p => ({
        ...p,
        inventory: p.inventory.filter(i => i.medicineName.toLowerCase().includes(medicine.toLowerCase())),
      })).filter(p => p.inventory.length > 0);
    }
    return results.sort((a, b) => a.distanceMeters - b.distanceMeters);
  }
}

export async function auditBill(rawText) {
  try {
    const res = await api.post('/bills/audit', { rawText });
    return res.data;
  } catch {
    return { rawText, ...mockAuditBillText(rawText) };
  }
}

export async function getSavingsSummary() {
  try {
    const res = await api.get('/savings/summary');
    return res.data.data;
  } catch {
    return {
      totalSaved: 5200,
      totalBillsAudited: 23,
      overchargesFound: 7,
      genericSwitches: 12,
      badges: ['Bill Watchdog', 'Generic Hero', 'Smart Saver'],
      history: [
        { month: 'Jun', savings: 1200, genericSwitch: 3 },
        { month: 'Jul', savings: 2100, genericSwitch: 5 },
        { month: 'Aug', savings: 1800, genericSwitch: 4 },
        { month: 'Sep', savings: 3200, genericSwitch: 8 },
        { month: 'Oct', savings: 2700, genericSwitch: 7 },
        { month: 'Nov', savings: 4100, genericSwitch: 10 },
        { month: 'Dec', savings: 5200, genericSwitch: 12 },
      ],
    };
  }
}

export async function getLeaderboard() {
  try {
    const res = await api.get('/savings/leaderboard');
    return res.data.data || [];
  } catch {
    return [
      { rank: 1, city: 'Delhi', totalSaved: '₹52L', users: 14200 },
      { rank: 2, city: 'Mumbai', totalSaved: '₹48L', users: 12800 },
      { rank: 3, city: 'Bangalore', totalSaved: '₹31L', users: 8900 },
      { rank: 4, city: 'Hyderabad', totalSaved: '₹24L', users: 7100 },
      { rank: 5, city: 'Chennai', totalSaved: '₹19L', users: 5400 },
    ];
  }
}

export async function getGenericAlternatives(medicine) {
  try {
    const res = await api.get(`/savings/generic-alternatives?medicine=${encodeURIComponent(medicine)}`);
    return res.data.alternatives || [];
  } catch {
    return [
      { name: `${medicine} Generic (Cipla)`, mrp: 140, savings: 40, manufacturer: 'Cipla', rating: 4.5 },
      { name: `${medicine} Generic (Sun Pharma)`, mrp: 132, savings: 48, manufacturer: 'Sun Pharma', rating: 4.3 },
      { name: `${medicine} Generic (Lupin)`, mrp: 125, savings: 55, manufacturer: 'Lupin', rating: 4.1 },
    ];
  }
}

export default api;
