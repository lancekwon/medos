// MedOS Sample Data

const SAMPLE_EQUIPMENT = [
  {
    id: 'sample-1',
    name: 'IPL 레이저',
    purchaseYear: 2021,
    purchasePrice: 45000000,
    manufacturer: 'Lumenis',
    monthlyRevenue: 8500000,
    pricePerSession: 150000,
    frequency: 'high'
  },
  {
    id: 'sample-2',
    name: '초음파 리프팅 (HIFU)',
    purchaseYear: 2022,
    purchasePrice: 80000000,
    manufacturer: 'Ulthera',
    monthlyRevenue: 15000000,
    pricePerSession: 500000,
    frequency: 'normal'
  },
  {
    id: 'sample-3',
    name: '체외충격파 치료기',
    purchaseYear: 2019,
    purchasePrice: 35000000,
    manufacturer: 'Storz Medical',
    monthlyRevenue: 2000000,
    pricePerSession: 80000,
    frequency: 'low'
  },
  {
    id: 'sample-4',
    name: 'CO2 프랙셔널 레이저',
    purchaseYear: 2023,
    purchasePrice: 60000000,
    manufacturer: 'DEKA',
    monthlyRevenue: 12000000,
    pricePerSession: 300000,
    frequency: 'very_high'
  },
  {
    id: 'sample-5',
    name: '인바디 체성분 분석기',
    purchaseYear: 2020,
    purchasePrice: 8000000,
    manufacturer: 'InBody',
    monthlyRevenue: 500000,
    pricePerSession: 10000,
    frequency: 'very_low'
  }
];

function loadSampleData() {
  return SAMPLE_EQUIPMENT.map(e => ({ ...e }));
}
