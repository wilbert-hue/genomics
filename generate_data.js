const fs = require('fs');
const path = require('path');

const years = [2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033];

const GLOBAL = 'Global';

// Geography hierarchy from market framework (Global → Region → Country/Sub-region)
const GEO_HIERARCHY = {
  'North America': ['U.S.', 'Canada'],
  Europe: [
    'Greece',
    'Germany',
    'France',
    'Italy',
    'U.K.',
    'Spain',
    'Netherlands',
    'Poland',
    'Turkey',
    'Rest of Europe',
  ],
  'Asia Pacific': [
    'China',
    'India',
    'Japan',
    'South Korea',
    'ASEAN',
    'Australia',
    'Rest of Asia Pacific',
  ],
  'Latin America': ['Brazil', 'Argentina', 'Mexico', 'Rest of Latin America'],
  'Middle East': [
    'Bahrain',
    'Kuwait',
    'Oman',
    'Qatar',
    'Saudi Arabia',
    'United Arab Emirates',
    'Rest of Middle East',
  ],
  Africa: ['North Africa', 'Central Africa', 'South Africa'],
};

const REGIONS = Object.keys(GEO_HIERARCHY);
const ALL_GEOGRAPHIES = [
  GLOBAL,
  ...REGIONS,
  ...REGIONS.flatMap((region) => GEO_HIERARCHY[region]),
];

// Regional share of global market
const regionShares = {
  'North America': 0.28,
  Europe: 0.24,
  'Asia Pacific': 0.3,
  'Latin America': 0.08,
  'Middle East': 0.06,
  Africa: 0.04,
};

// Child share within each region (sums to 1 per region)
const childShares = {
  'North America': { 'U.S.': 0.78, Canada: 0.22 },
  Europe: {
    Greece: 0.04,
    Germany: 0.14,
    France: 0.12,
    Italy: 0.1,
    'U.K.': 0.12,
    Spain: 0.08,
    Netherlands: 0.07,
    Poland: 0.08,
    Turkey: 0.07,
    'Rest of Europe': 0.18,
  },
  'Asia Pacific': {
    China: 0.32,
    India: 0.18,
    Japan: 0.14,
    'South Korea': 0.08,
    ASEAN: 0.1,
    Australia: 0.08,
    'Rest of Asia Pacific': 0.1,
  },
  'Latin America': {
    Brazil: 0.45,
    Argentina: 0.18,
    Mexico: 0.25,
    'Rest of Latin America': 0.12,
  },
  'Middle East': {
    Bahrain: 0.05,
    Kuwait: 0.08,
    Oman: 0.06,
    Qatar: 0.1,
    'Saudi Arabia': 0.28,
    'United Arab Emirates': 0.32,
    'Rest of Middle East': 0.11,
  },
  Africa: {
    'North Africa': 0.35,
    'Central Africa': 0.3,
    'South Africa': 0.35,
  },
};

// Segment definitions — order determines dropdown / quick-filter default (By Technology first)
const segmentTypes = {
  'By Technology': {
    depth: 'hierarchical',
    segments: {
      'Identity Credential and Carrier Technologies': {
        share: 0.28,
        children: {
          'Smart Card and Secure Element Technology': 0.26,
          'Mobile-based Identity Technology': 0.28,
          'PKI and Digital Certificate Technology': 0.24,
          'Verifiable Credential Technology': 0.22,
        },
      },
      'Cryptographic Security Technologies': {
        share: 0.18,
        children: {
          'Cryptographic Identity Infrastructure': 0.58,
          'Quantum-resistant Cryptography': 0.42,
        },
      },
      'Decentralized Identity Technologies': {
        share: 0.12,
        children: null,
      },
      'Biometric and Biological Identity Technologies': {
        share: 0.24,
        children: {
          'Physical and Behavioral Biometrics': 0.62,
          'Genomic and DNA-based Identity Technology': 0.38,
        },
      },
      'AI and Analytics Technologies': {
        share: 0.18,
        children: {
          'Artificial Intelligence and Machine Learning': 0.55,
          'Identity Analytics and Risk Scoring': 0.45,
        },
      },
    },
  },
  'By Identity Type': {
    depth: 'hierarchical',
    segments: {
      'Human Identity': {
        share: 0.78,
        children: {
          'Citizen Identity': 0.22,
          'Consumer and Financial Identity': 0.2,
          'Workforce and Employee Identity': 0.18,
          'Healthcare Patient Identity': 0.14,
          'Student and Academic Identity': 0.12,
          'Traveler and Border Identity': 0.14,
        },
      },
      'Non-Human Identity': {
        share: 0.22,
        children: {
          'Device and IoT Identity': 0.58,
          'Machine and Workload Identity': 0.42,
        },
      },
    },
  },
  'By Offering': {
    depth: 'three-level',
    segments: {
      Solutions: {
        share: 0.72,
        categories: {
          'Identity Governance and Lifecycle Solutions': {
            share: 0.16,
            children: {
              'Identity Governance and Administration (IGA)': 0.28,
              'Identity Lifecycle Management': 0.26,
              'Privileged Identity Management (PIM)': 0.24,
              'Consent and Privacy Management': 0.22,
            },
          },
          'Customer and Workforce Identity Solutions': {
            share: 0.14,
            children: {
              'Customer Identity and Access Management (CIAM)': 0.55,
              'Workforce Identity Management': 0.45,
            },
          },
          'Identity Verification and Credential Solutions': {
            share: 0.2,
            children: {
              'Identity Proofing Solutions': 0.14,
              'eKYC and Digital Onboarding Solutions': 0.16,
              'Document Verification Solutions': 0.12,
              'Digital Credential and Wallet Solutions': 0.15,
              'PKI and Digital Certificate Solutions': 0.14,
              'Digital Signature Solutions': 0.13,
              'Verifiable Credential Solutions': 0.16,
            },
          },
          'Authentication and Access Solutions': {
            share: 0.18,
            children: {
              'Multi-factor Authentication (MFA) Solutions': 0.22,
              'Passwordless Authentication Solutions': 0.2,
              'Biometric Authentication Solutions': 0.22,
              'Adaptive Authentication Solutions': 0.18,
              'Single Sign-on (SSO) Solutions': 0.18,
            },
          },
          'Fraud Detection, Risk and Analytics Solutions': {
            share: 0.12,
            children: {
              'Identity Fraud Detection Solutions': 0.52,
              'Identity Risk and Behavioral Analytics Solutions': 0.48,
            },
          },
          'Emerging and Decentralized Identity Solutions': {
            share: 0.2,
            children: {
              'Decentralized Identity (DID) and Self-sovereign Identity (SSI) Solutions': 0.22,
              'Blockchain-based Identity Solutions': 0.2,
              'Genomic and Biological Identity Solutions': 0.28,
              'Quantum-resistant Identity Security Solutions': 0.3,
            },
          },
        },
      },
      Services: {
        share: 0.28,
        children: {
          'Consulting Services': 0.2,
          'Integration and Deployment Services': 0.22,
          'Managed Services': 0.2,
          'Support and Maintenance Services': 0.14,
          'Identity Compliance and Audit Services': 0.12,
          'Training and Education Services': 0.12,
        },
      },
    },
  },
  'By Deployment Model': {
    depth: 'flat',
    segments: {
      'Cloud-based': 0.52,
      'On-premises': 0.28,
      'Hybrid (Cloud + On-premises)': 0.2,
    },
  },
  'By Organization Size': {
    depth: 'flat',
    segments: {
      'Large Enterprises': 0.58,
      'Small and Medium-sized Enterprises (SMEs)': 0.42,
    },
  },
  'By Application': {
    depth: 'hierarchical',
    segments: {
      'Government and Public Sector Applications': {
        share: 0.22,
        children: {
          'National Identity and ePassport Programs': 0.2,
          'Citizen Services and eGovernment': 0.18,
          'Border Control and Immigration Management': 0.18,
          'Digital Voting and Civic Participation': 0.12,
          'Law Enforcement and Criminal Justice Identification': 0.16,
          'Defense and National Security Identity Systems': 0.16,
        },
      },
      'Enterprise and Workforce Applications': {
        share: 0.2,
        children: {
          'Workforce Access Management': 0.22,
          'Remote Access Security': 0.2,
          'Enterprise Identity Governance': 0.2,
          'Privileged Access Management': 0.2,
          'Third-party and Vendor Access Management': 0.18,
        },
      },
      'Customer and Consumer Applications': {
        share: 0.24,
        children: {
          'Customer Onboarding and eKYC': 0.2,
          'Digital Payments and Banking Authentication': 0.2,
          'Fraud Prevention and Risk Management': 0.18,
          'Secure Digital Transactions': 0.14,
          'Telecom Subscriber Verification': 0.14,
          'Retail and eCommerce Identity Verification': 0.14,
        },
      },
      'Healthcare and Life Sciences Applications': {
        share: 0.14,
        children: {
          'Healthcare Patient Identity Management': 0.38,
          'Genomic and Precision Medicine Identity': 0.34,
          'Healthcare Record Access Verification': 0.28,
        },
      },
      'Travel, Education and Mobility Applications': {
        share: 0.2,
        children: {
          'Travel and Hospitality Identity Verification': 0.38,
          'Student and Academic Identity Management': 0.32,
          'Transportation and Smart Mobility Identity Systems': 0.3,
        },
      },
    },
  },
  'By End User': {
    depth: 'flat',
    segments: {
      'Government and Public Sector': 0.18,
      'Banking, Financial Services and Insurance (BFSI)': 0.2,
      'Healthcare and Life Sciences': 0.14,
      'IT and Telecom': 0.12,
      'Retail and eCommerce': 0.1,
      Education: 0.06,
      'Travel and Hospitality': 0.06,
      Manufacturing: 0.04,
      'Energy and Utilities': 0.03,
      'Transportation and Logistics': 0.03,
      'Media and Entertainment': 0.02,
      'Others (NGOs, Nonprofits, Professional and Legal Services, Research Institutions, etc.)': 0.02,
    },
  },
};

const globalBaseValue = 8200;
const regionGrowthRate = 0.115;
const volumePerMillionUSD = 1850;

let seed = 42;
function seededRandom() {
  seed = (seed * 16807 + 0) % 2147483647;
  return (seed - 1) / 2147483646;
}

function addNoise(value, noiseLevel = 0.03) {
  return value * (1 + (seededRandom() - 0.5) * 2 * noiseLevel);
}

function roundTo1(val) {
  return Math.round(val * 10) / 10;
}

function roundToInt(val) {
  return Math.round(val);
}

function generateTimeSeries(baseValue, growthRate, roundFn) {
  const series = {};
  for (let i = 0; i < years.length; i++) {
    const year = years[i];
    const rawValue = baseValue * Math.pow(1 + growthRate, i);
    series[year] = roundFn(addNoise(rawValue));
  }
  return series;
}

function generateFlatSegments(baseValue, segments, roundFn) {
  const result = {};
  for (const [name, share] of Object.entries(segments)) {
    const segGrowth = regionGrowthRate * (0.88 + seededRandom() * 0.24);
    const shareVariation = 1 + (seededRandom() - 0.5) * 0.08;
    const segBase = baseValue * share * shareVariation;
    result[name] = generateTimeSeries(segBase, segGrowth, roundFn);
  }
  return result;
}

function generateHierarchicalSegments(baseValue, segments, roundFn) {
  const result = {};
  for (const [parentName, config] of Object.entries(segments)) {
    const parentShare = config.share;
    const parentGrowth = regionGrowthRate * (0.9 + seededRandom() * 0.2);
    const parentBase = baseValue * parentShare * (1 + (seededRandom() - 0.5) * 0.06);
    const parentSeries = generateTimeSeries(parentBase, parentGrowth, roundFn);

    if (!config.children) {
      result[parentName] = parentSeries;
      continue;
    }

    result[parentName] = { ...parentSeries };
    for (const [childName, childShare] of Object.entries(config.children)) {
      const childGrowth = regionGrowthRate * (0.85 + seededRandom() * 0.28);
      const childBase = parentBase * childShare * (1 + (seededRandom() - 0.5) * 0.06);
      result[parentName][childName] = generateTimeSeries(childBase, childGrowth, roundFn);
    }
  }
  return result;
}

function generateThreeLevelSegments(baseValue, segments, roundFn) {
  const result = {};
  for (const [l1Name, l1Config] of Object.entries(segments)) {
    const l1Growth = regionGrowthRate * (0.9 + seededRandom() * 0.2);
    const l1Base = baseValue * l1Config.share * (1 + (seededRandom() - 0.5) * 0.06);
    const l1Series = generateTimeSeries(l1Base, l1Growth, roundFn);

    if (l1Config.categories) {
      result[l1Name] = { ...l1Series };
      for (const [l2Name, l2Config] of Object.entries(l1Config.categories)) {
        const l2Growth = regionGrowthRate * (0.88 + seededRandom() * 0.22);
        const l2Base = l1Base * l2Config.share * (1 + (seededRandom() - 0.5) * 0.06);
        const l2Series = generateTimeSeries(l2Base, l2Growth, roundFn);
        result[l1Name][l2Name] = { ...l2Series };
        for (const [l3Name, l3Share] of Object.entries(l2Config.children)) {
          const l3Growth = regionGrowthRate * (0.85 + seededRandom() * 0.28);
          const l3Base = l2Base * l3Share * (1 + (seededRandom() - 0.5) * 0.06);
          result[l1Name][l2Name][l3Name] = generateTimeSeries(l3Base, l3Growth, roundFn);
        }
      }
      continue;
    }

    if (l1Config.children) {
      result[l1Name] = { ...l1Series };
      for (const [childName, childShare] of Object.entries(l1Config.children)) {
        const childGrowth = regionGrowthRate * (0.85 + seededRandom() * 0.28);
        const childBase = l1Base * childShare * (1 + (seededRandom() - 0.5) * 0.06);
        result[l1Name][childName] = generateTimeSeries(childBase, childGrowth, roundFn);
      }
      continue;
    }

    result[l1Name] = l1Series;
  }
  return result;
}

function generateSegmentTypeData(baseValue, segmentConfig, roundFn) {
  if (segmentConfig.depth === 'three-level') {
    return generateThreeLevelSegments(baseValue, segmentConfig.segments, roundFn);
  }
  if (segmentConfig.depth === 'hierarchical') {
    return generateHierarchicalSegments(baseValue, segmentConfig.segments, roundFn);
  }
  return generateFlatSegments(baseValue, segmentConfig.segments, roundFn);
}

function generateGeographyData(geoBaseValue, isVolume) {
  const roundFn = isVolume ? roundToInt : roundTo1;
  const multiplier = isVolume ? volumePerMillionUSD : 1;
  const baseValue = geoBaseValue * multiplier;
  const geoData = {};

  for (const [segType, config] of Object.entries(segmentTypes)) {
    geoData[segType] = generateSegmentTypeData(baseValue, config, roundFn);
  }

  return geoData;
}

function buildGlobalByRegion(isVolume) {
  const roundFn = isVolume ? roundToInt : roundTo1;
  const multiplier = isVolume ? volumePerMillionUSD : 1;
  const byRegion = {};

  for (const [region, children] of Object.entries(GEO_HIERARCHY)) {
    const regionBase = globalBaseValue * regionShares[region] * multiplier;
    const regionGrowth = regionGrowthRate * (0.9 + seededRandom() * 0.2);
    const regionSeries = generateTimeSeries(regionBase, regionGrowth, roundFn);
    byRegion[region] = { ...regionSeries };

    const shares = childShares[region];
    for (const child of children) {
      const childBase = regionBase * shares[child] * multiplier;
      const childGrowth = regionGrowthRate * (0.92 + seededRandom() * 0.18);
      byRegion[region][child] = generateTimeSeries(childBase, childGrowth, roundFn);
    }
  }

  return byRegion;
}

function buildByCountryForRegion(region, regionBaseValue, isVolume) {
  const roundFn = isVolume ? roundToInt : roundTo1;
  const multiplier = isVolume ? volumePerMillionUSD : 1;
  const byCountry = {};
  const shares = childShares[region];
  const regionBase = regionBaseValue * multiplier;

  for (const child of GEO_HIERARCHY[region]) {
    const childBase = regionBase * shares[child] * multiplier;
    const childGrowth = regionGrowthRate * (0.92 + seededRandom() * 0.18);
    byCountry[child] = generateTimeSeries(childBase, childGrowth, roundFn);
  }

  return byCountry;
}

function generateData(isVolume) {
  const data = {};

  data[GLOBAL] = generateGeographyData(globalBaseValue, isVolume);
  data[GLOBAL]['By Region'] = buildGlobalByRegion(isVolume);

  for (const region of REGIONS) {
    const regionBase = globalBaseValue * regionShares[region];
    data[region] = generateGeographyData(regionBase, isVolume);
    data[region]['By Country'] = buildByCountryForRegion(region, regionBase, isVolume);

    for (const child of GEO_HIERARCHY[region]) {
      const childBase = regionBase * childShares[region][child];
      data[child] = generateGeographyData(childBase, isVolume);
    }
  }

  return data;
}

function buildEmptyStructure(node) {
  if (node.depth === 'three-level') {
    const result = {};
    for (const [l1Name, l1Config] of Object.entries(node.segments)) {
      if (l1Config.categories) {
        result[l1Name] = {};
        for (const l2Name of Object.keys(l1Config.categories)) {
          result[l1Name][l2Name] = {};
          for (const l3Name of Object.keys(l1Config.categories[l2Name].children)) {
            result[l1Name][l2Name][l3Name] = {};
          }
        }
      } else if (l1Config.children) {
        result[l1Name] = {};
        for (const childName of Object.keys(l1Config.children)) {
          result[l1Name][childName] = {};
        }
      } else {
        result[l1Name] = {};
      }
    }
    return result;
  }

  if (node.depth === 'hierarchical') {
    const result = {};
    for (const [parentName, config] of Object.entries(node.segments)) {
      if (!config.children) {
        result[parentName] = {};
      } else {
        result[parentName] = {};
        for (const childName of Object.keys(config.children)) {
          result[parentName][childName] = {};
        }
      }
    }
    return result;
  }

  const result = {};
  for (const segName of Object.keys(node.segments)) {
    result[segName] = {};
  }
  return result;
}

function buildGeographyStructure() {
  const structure = {};
  for (const [segType, config] of Object.entries(segmentTypes)) {
    structure[segType] = buildEmptyStructure(config);
  }
  return structure;
}

function buildSegmentationAnalysis() {
  const analysis = {};

  const globalStructure = buildGeographyStructure();
  globalStructure['By Region'] = {};
  for (const [region, children] of Object.entries(GEO_HIERARCHY)) {
    globalStructure['By Region'][region] = Object.fromEntries(
      children.map((child) => [child, {}])
    );
  }
  analysis[GLOBAL] = globalStructure;

  for (const region of REGIONS) {
    const regionStructure = buildGeographyStructure();
    regionStructure['By Country'] = Object.fromEntries(
      GEO_HIERARCHY[region].map((child) => [child, {}])
    );
    analysis[region] = regionStructure;

    for (const child of GEO_HIERARCHY[region]) {
      analysis[child] = buildGeographyStructure();
    }
  }

  return analysis;
}

seed = 42;
const valueData = generateData(false);
seed = 7777;
const volumeData = generateData(true);
const segmentationAnalysis = buildSegmentationAnalysis();

const outDir = path.join(__dirname, 'public', 'data');
fs.writeFileSync(path.join(outDir, 'value.json'), JSON.stringify(valueData, null, 2));
fs.writeFileSync(path.join(outDir, 'volume.json'), JSON.stringify(volumeData, null, 2));
fs.writeFileSync(path.join(outDir, 'segmentation_analysis.json'), JSON.stringify(segmentationAnalysis, null, 2));

console.log('Generated value.json, volume.json, and segmentation_analysis.json successfully');
console.log('Geographies:', Object.keys(valueData));
console.log('Segment types:', Object.keys(valueData[GLOBAL]).filter((k) => k !== 'By Region'));
console.log('Regions:', Object.keys(valueData[GLOBAL]['By Region']));
console.log(
  'Sample - Global By Region (North America):',
  JSON.stringify(valueData[GLOBAL]['By Region']['North America'], null, 2).slice(0, 400)
);
