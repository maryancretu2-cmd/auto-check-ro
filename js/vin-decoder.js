/**
 * AUTO CHECK RO — Motor de Decodare & Agregare Date Reale (100% Gratuit)
 * Surse integrate:
 *  1. NHTSA vPIC API (DecodeVinValuesExtended) — specificații tehnice, producător, țară asamblare
 *  2. NHTSA Recalls API — campanii oficiale de rechemare în service
 *  3. NHTSA ODI Complaints API — plângeri oficiale de siguranță (cu flag-uri accident/incendiu/răniri)
 *  4. NHTSA NCAP Safety Ratings API — evaluări 5 stele și imagine de referință model (dacă există)
 *  5. Standard ISO 3779 — analiză structurală WMI/VDS/VIS, țară WMI, cifră de control
 */

const VIN_TRANSLATIONS = {
  fuel: {
    'Gasoline': 'Benzină',
    'Diesel': 'Diesel (Motorină)',
    'Electric': 'Electric',
    'Flexible Fuel Vehicle (FFV)': 'Benzină / Etanol (Flex-Fuel)',
    'Plug-in Hybrid': 'Hibrid Plug-in (PHEV)',
    'Hybrid': 'Hibrid',
    'Compressed Natural Gas (CNG)': 'Gaz Natural Comprimat (CNG)',
    'Liquefied Petroleum Gas (LPG)': 'GPL (Gaz Petrolier Lichefiat)',
    'Hydrogen': 'Hidrogen'
  },
  drive: {
    'FWD/Front-Wheel Drive': 'Tracțiune față (FWD)',
    'RWD/Rear-Wheel Drive': 'Tracțiune spate (RWD)',
    'AWD/All-Wheel Drive': 'Tracțiune integrală (AWD)',
    '4WD/4-Wheel Drive/4x4': 'Tracțiune integrală 4x4 (4WD)',
    '4x2': 'Tracțiune pe o punte (4x2)'
  },
  body: {
    'Sedan/Saloon': 'Sedan / Berlină',
    'Hatchback/Liftback/Notchback': 'Hatchback / Liftback',
    'Sport Utility Vehicle (SUV)/Multi-Purpose Vehicle (MPV)': 'SUV / Crossover',
    'Wagon': 'Break / Combi',
    'Coupe': 'Coupe',
    'Convertible/Cabriolet': 'Cabriolet / Decapotabilă',
    'Pickup': 'Pickup',
    'Van': 'Autoutilitară / Van',
    'Cargo Van': 'Furgon marfă',
    'Minivan': 'Monovolum / Minivan'
  },
  transmission: {
    'Automatic': 'Automată',
    'Manual/Standard': 'Manuală',
    'Continuously Variable Transmission (CVT)': 'Automată CVT',
    'Dual-Clutch Transmission (DCT)': 'Automată cu dublu ambreiaj (DCT)',
    'Automated Manual Transmission (AMT)': 'Manuală robotizată (AMT)'
  },
  vehicleType: {
    'PASSENGER CAR': 'Autoturism',
    'MULTIPURPOSE PASSENGER VEHICLE (MPV)': 'Vehicul multifuncțional / SUV (MPV)',
    'TRUCK': 'Autoutilitară / Camionetă',
    'MOTORCYCLE': 'Motocicletă',
    'BUS': 'Autobuz / Microbuz',
    'TRAILER': 'Remorcă'
  }
};

const WMI_PREFIX_COUNTRIES = {
  UU: 'România (ex: Dacia / ARO)',
  WA: 'Germania', WB: 'Germania', WD: 'Germania', WF: 'Germania', WM: 'Germania', WP: 'Germania', WV: 'Germania',
  VF: 'Franța', VG: 'Franța', VR: 'Franța',
  VS: 'Spania', VV: 'Spania',
  ZA: 'Italia', ZB: 'Italia', ZC: 'Italia', ZD: 'Italia', ZF: 'Italia', ZP: 'Italia',
  SA: 'Marea Britanie', SB: 'Marea Britanie', SC: 'Marea Britanie', SD: 'Marea Britanie',
  SU: 'Polonia',
  TM: 'Cehia', TJ: 'Cehia',
  TR: 'Ungaria', TS: 'Ungaria',
  U5: 'Slovacia', U6: 'Slovacia',
  YS: 'Suedia', YV: 'Suedia',
  XL: 'Olanda',
  VA: 'Austria',
  NL: 'Turcia', NM: 'Turcia',
  J: 'Japonia',
  K: 'Coreea de Sud',
  L: 'China',
  '1': 'Statele Unite (SUA)', '4': 'Statele Unite (SUA)', '5': 'Statele Unite (SUA)',
  '2': 'Canada',
  '3': 'Mexic',
  '6': 'Australia',
  '9': 'Brazilia'
};

const YEAR_CODES = {
  A: [1980, 2010], B: [1981, 2011], C: [1982, 2012], D: [1983, 2013], E: [1984, 2014],
  F: [1985, 2015], G: [1986, 2016], H: [1987, 2017], J: [1988, 2018], K: [1989, 2019],
  L: [1990, 2020], M: [1991, 2021], N: [1992, 2022], P: [1993, 2023], R: [1994, 2024],
  S: [1995, 2025], T: [1996, 2026], V: [1997, 2027], W: [1998, 2028], X: [1999, 2029],
  Y: [2000, 2030],
  '1': [2001], '2': [2002], '3': [2003], '4': [2004], '5': [2005],
  '6': [2006], '7': [2007], '8': [2008], '9': [2009]
};

const TRANSLITERATION = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
  J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
  S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
  '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9
};

const WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];

export function sanitizeVin(raw) {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 17);
}

export function validateVin(raw) {
  const vin = sanitizeVin(raw);
  if (!vin) {
    return { valid: false, vin, message: 'Te rugăm să introduci seria de șasiu (VIN).' };
  }
  if (/[IOQ]/.test(vin)) {
    return {
      valid: false,
      vin,
      message: 'Seria VIN nu poate conține literele I, O sau Q (conform standardului ISO 3779).'
    };
  }
  if (vin.length !== 17) {
    return {
      valid: false,
      vin,
      message: `Seria VIN trebuie să aibă exact 17 caractere (ai introdus ${vin.length}).`
    };
  }
  return { valid: true, vin, message: 'Format VIN valid (17 caractere).' };
}

export function computeCheckDigit(vin) {
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const val = TRANSLITERATION[vin[i]];
    if (val === undefined) return null;
    sum += val * WEIGHTS[i];
  }
  const remainder = sum % 11;
  const expected = remainder === 10 ? 'X' : String(remainder);
  const actual = vin[8];
  return { expected, actual, matches: expected === actual };
}

export function parseVinStructure(vin) {
  const wmi = vin.slice(0, 3);
  const vds = vin.slice(3, 9);
  const vis = vin.slice(9, 17);
  const prefix2 = vin.slice(0, 2);
  const originCountryWmi = WMI_PREFIX_COUNTRIES[prefix2] || WMI_PREFIX_COUNTRIES[vin[0]] || 'Necunoscută (conform prefix WMI)';
  const yearChar = vin[9];
  const yearCandidates = YEAR_CODES[yearChar] || [];
  const checkDigit = computeCheckDigit(vin);

  return {
    wmi,
    vds,
    vis,
    originCountryWmi,
    yearChar,
    yearCandidates,
    plantChar: vin[10],
    serialNumber: vin.slice(11, 17),
    checkDigit
  };
}

function cleanValue(val) {
  if (val === null || val === undefined) return '';
  const trimmed = String(val).trim();
  if (!trimmed || trimmed === 'Not Applicable' || trimmed === 'null') return '';
  return trimmed;
}

function translateField(map, value) {
  const cleaned = cleanValue(value);
  if (!cleaned) return '';
  return map[cleaned] || cleaned;
}

export async function decodeVinFromNhtsa(vin) {
  const fetchedAt = new Date().toISOString();
  const url = `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/${encodeURIComponent(vin)}?format=json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Eroare de comunicare cu NHTSA vPIC API (HTTP ${response.status}).`);
  }
  const data = await response.json();
  const row = data?.Results?.[0];
  if (!row) {
    throw new Error('NHTSA vPIC API nu a returnat niciun rezultat pentru această serie VIN.');
  }

  const make = cleanValue(row.Make);
  const model = cleanValue(row.Model);
  const year = cleanValue(row.ModelYear);
  const trim = cleanValue(row.Trim);
  const trim2 = cleanValue(row.Trim2);
  const series = cleanValue(row.Series);
  const rawVehicleType = cleanValue(row.VehicleType);

  return {
    source: 'NHTSA vPIC API (vpic.nhtsa.dot.gov)',
    fetchedAt,
    raw: row,
    hasCoreMatch: Boolean(make || model || year),
    errorCode: cleanValue(row.ErrorCode),
    errorText: cleanValue(row.ErrorText),
    summary: {
      make,
      model,
      year,
      trim,
      trim2,
      series,
      rawVehicleType,
      vehicleType: translateField(VIN_TRANSLATIONS.vehicleType, row.VehicleType),
      manufacturer: cleanValue(row.Manufacturer)
    },
    engine: {
      displacementL: cleanValue(row.DisplacementL),
      displacementCC: cleanValue(row.DisplacementCC),
      cylinders: cleanValue(row.EngineCylinders),
      hp: cleanValue(row.EngineHP),
      kw: cleanValue(row.EngineKW),
      configuration: cleanValue(row.EngineConfiguration),
      model: cleanValue(row.EngineModel),
      turbo: cleanValue(row.Turbo),
      fuelPrimary: translateField(VIN_TRANSLATIONS.fuel, row.FuelTypePrimary),
      fuelSecondary: translateField(VIN_TRANSLATIONS.fuel, row.FuelTypeSecondary)
    },
    technical: {
      bodyClass: translateField(VIN_TRANSLATIONS.body, row.BodyClass),
      driveType: translateField(VIN_TRANSLATIONS.drive, row.DriveType),
      transmission: translateField(VIN_TRANSLATIONS.transmission, row.TransmissionStyle),
      transmissionSpeeds: cleanValue(row.TransmissionSpeeds),
      doors: cleanValue(row.Doors),
      seats: cleanValue(row.Seats),
      gvwr: cleanValue(row.GVWR),
      plantCountry: cleanValue(row.PlantCountry),
      plantCity: cleanValue(row.PlantCity),
      plantCompany: cleanValue(row.PlantCompanyName),
      busType: cleanValue(row.BusType),
      truckType: cleanValue(row.BodyCabType)
    },
    safety: {
      abs: cleanValue(row.ABS),
      esc: cleanValue(row.ESC),
      tpms: cleanValue(row.TPMS),
      airbagsFront: cleanValue(row.AirBagLocFront),
      airbagsSide: cleanValue(row.AirBagLocSide),
      airbagsCurtain: cleanValue(row.AirBagLocCurtain)
    }
  };
}

export async function fetchNhtsaRecalls(make, model, year) {
  const fetchedAt = new Date().toISOString();
  if (!make || !model || !year) {
    return {
      available: false,
      recalls: [],
      source: 'NHTSA Recalls API (api.nhtsa.gov)',
      fetchedAt,
      reason: 'Date insuficiente (marcă/model/an) pentru interogarea rechemărilor.'
    };
  }
  try {
    const url = `https://api.nhtsa.gov/recalls/recallsByVehicle?make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}&modelYear=${encodeURIComponent(year)}`;
    const response = await fetch(url);
    if (!response.ok) {
      return {
        available: false,
        recalls: [],
        source: 'NHTSA Recalls API (api.nhtsa.gov)',
        fetchedAt,
        reason: `Serviciul NHTSA Recalls a răspuns cu HTTP ${response.status}.`
      };
    }
    const data = await response.json();
    const recalls = Array.isArray(data?.results) ? data.results : [];
    return {
      available: true,
      recalls,
      source: 'NHTSA Recalls API (api.nhtsa.gov)',
      fetchedAt,
      reason: ''
    };
  } catch {
    return {
      available: false,
      recalls: [],
      source: 'NHTSA Recalls API (api.nhtsa.gov)',
      fetchedAt,
      reason: 'Conexiunea către NHTSA Recalls API nu a putut fi realizată.'
    };
  }
}

export async function fetchNhtsaComplaints(make, model, year) {
  const fetchedAt = new Date().toISOString();
  if (!make || !model || !year) {
    return {
      available: false,
      total: 0,
      crashes: 0,
      fires: 0,
      injuries: 0,
      items: [],
      source: 'NHTSA ODI Complaints API (api.nhtsa.gov)',
      fetchedAt,
      reason: 'Date insuficiente pentru interogarea plângerilor ODI.'
    };
  }
  try {
    const url = `https://api.nhtsa.gov/complaints/complaintsByVehicle?make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}&modelYear=${encodeURIComponent(year)}`;
    const response = await fetch(url);
    if (!response.ok) {
      return {
        available: false,
        total: 0,
        crashes: 0,
        fires: 0,
        injuries: 0,
        items: [],
        source: 'NHTSA ODI Complaints API (api.nhtsa.gov)',
        fetchedAt,
        reason: `Serviciul NHTSA Complaints a răspuns cu HTTP ${response.status}.`
      };
    }
    const data = await response.json();
    const items = Array.isArray(data?.results) ? data.results : [];
    let crashes = 0;
    let fires = 0;
    let injuries = 0;
    items.forEach((c) => {
      if (c.crash === true || c.crash === 'Yes') crashes++;
      if (c.fire === true || c.fire === 'Yes') fires++;
      if (Number(c.numberOfInjuries) > 0) injuries += Number(c.numberOfInjuries);
    });
    return {
      available: true,
      total: items.length,
      crashes,
      fires,
      injuries,
      items,
      source: 'NHTSA ODI Complaints API (api.nhtsa.gov)',
      fetchedAt,
      reason: ''
    };
  } catch {
    return {
      available: false,
      total: 0,
      crashes: 0,
      fires: 0,
      injuries: 0,
      items: [],
      source: 'NHTSA ODI Complaints API (api.nhtsa.gov)',
      fetchedAt,
      reason: 'Conexiunea către NHTSA Complaints API nu a putut fi realizată.'
    };
  }
}

export async function fetchNhtsaSafetyRatings(make, model, year) {
  const fetchedAt = new Date().toISOString();
  if (!make || !model || !year) {
    return { available: false, rating: null, source: 'NHTSA NCAP SafetyRatings API', fetchedAt };
  }
  try {
    const listUrl = `https://api.nhtsa.gov/SafetyRatings/modelyear/${encodeURIComponent(year)}/make/${encodeURIComponent(make)}/model/${encodeURIComponent(model)}?format=json`;
    const listRes = await fetch(listUrl);
    if (!listRes.ok) {
      return { available: false, rating: null, source: 'NHTSA NCAP SafetyRatings API', fetchedAt };
    }
    const listData = await listRes.json();
    const firstVehicle = listData?.Results?.[0];
    if (!firstVehicle?.VehicleId) {
      return { available: false, rating: null, source: 'NHTSA NCAP SafetyRatings API', fetchedAt };
    }

    const detailUrl = `https://api.nhtsa.gov/SafetyRatings/VehicleId/${encodeURIComponent(firstVehicle.VehicleId)}?format=json`;
    const detailRes = await fetch(detailUrl);
    if (!detailRes.ok) {
      return { available: false, rating: null, source: 'NHTSA NCAP SafetyRatings API', fetchedAt };
    }
    const detailData = await detailRes.json();
    const rating = detailData?.Results?.[0] || null;
    return {
      available: Boolean(rating),
      rating,
      source: 'NHTSA NCAP SafetyRatings API (api.nhtsa.gov)',
      fetchedAt
    };
  } catch {
    return { available: false, rating: null, source: 'NHTSA NCAP SafetyRatings API', fetchedAt };
  }
}

/**
 * Calculează scorul de risc și avertizările STRICT din date reale observate.
 * Nu penalizează cu date inventate; separă clar „Risc identificat în date reale” de „Acoperire date gratuite”.
 */
export function computeRealRiskAssessment({ structure, decoded, recallsResult, complaintsResult, safetyResult }) {
  const warnings = [];
  let riskPoints = 0;

  if (recallsResult.available && recallsResult.recalls.length > 0) {
    const count = recallsResult.recalls.length;
    riskPoints += Math.min(35, count * 12);
    warnings.push({
      severity: 'warning',
      title: `${count} ${count === 1 ? 'campanie oficială de rechemare' : 'campanii oficiale de rechemare'} (NHTSA Recalls)`,
      detail: 'Verifică la reprezentanță dacă intervențiile de siguranță au fost efectuate pentru acest șasiu.',
      source: recallsResult.source
    });
  }

  if (complaintsResult.available && complaintsResult.total > 0) {
    if (complaintsResult.fires > 0) {
      riskPoints += 20;
      warnings.push({
        severity: 'danger',
        title: `${complaintsResult.fires} incidente cu incendiu raportate pentru acest model/an în SUA`,
        detail: `Din ${complaintsResult.total} plângeri oficiale NHTSA ODI pentru ${decoded.summary.make} ${decoded.summary.model} (${decoded.summary.year}).`,
        source: complaintsResult.source
      });
    }
    if (complaintsResult.crashes > 0) {
      riskPoints += 15;
      warnings.push({
        severity: 'warning',
        title: `${complaintsResult.crashes} accidente asociate în plângerile NHTSA ODI (model/an)`,
        detail: 'Aceste date reflectă statistici pentru model/an, nu neapărat acest VIN individual.',
        source: complaintsResult.source
      });
    }
  }

  if (structure.checkDigit && !structure.checkDigit.matches && decoded.technical.plantCountry === 'UNITED STATES (USA)') {
    riskPoints += 20;
    warnings.push({
      severity: 'warning',
      title: 'Cifra de control VIN (poziția 9) nu corespunde standardului nord-american',
      detail: `Caracter în VIN: ${structure.checkDigit.actual}, așteptat: ${structure.checkDigit.expected}. Verifică atent seria ștanțată pe caroserie.`,
      source: 'Calcul ISO 3779'
    });
  }

  if (!decoded.hasCoreMatch) {
    warnings.push({
      severity: 'info',
      title: 'Date limitate în baza NHTSA (vehicul probabil destinat pieței europene/asiatice)',
      detail: 'NHTSA acoperă complet vehiculele omologate în America de Nord. Pentru mașini din România/UE, verifică și RAROM.',
      source: decoded.source
    });
  }

  // Always add honest missing-registry reminder
  warnings.push({
    severity: 'neutral',
    title: 'Kilometraj, daune individuale, taxi și furt: fără acces API gratuit',
    detail: 'Nicio bază publică gratuită nu oferă aceste registre prin API. Consultă secțiunile dedicate din raport pentru linkuri oficiale gratuite (RAROM, Poliția Română).',
    source: 'Transparență AUTO CHECK RO'
  });

  const clampedRisk = Math.min(100, riskPoints);
  let riskLabel = 'Scăzut (în datele publice disponibile)';
  let riskClass = 'badge-success';
  if (clampedRisk >= 45) {
    riskLabel = 'Ridicat (atenție la rechemări/incidente model)';
    riskClass = 'badge-danger';
  } else if (clampedRisk >= 15) {
    riskLabel = 'Moderat (verificări suplimentare recomandate)';
    riskClass = 'badge-warning';
  }

  // Data coverage across the 12 modules
  let availableModules = 2; // Country of origin (WMI) + Structural History/ISO3779 always available
  if (decoded.hasCoreMatch) availableModules += 1; // Full tech specs
  if (recallsResult.available) availableModules += 1; // Recalls
  if (complaintsResult.available) availableModules += 1; // Model complaints
  if (safetyResult.available && safetyResult.rating?.VehiclePicture) availableModules += 1; // Reference photo

  return {
    riskScore: clampedRisk,
    riskLabel,
    riskClass,
    availableModules,
    totalModules: 12,
    warnings
  };
}


/**
 * Caută o fotografie reprezentativă pentru modelul identificat (NHTSA NCAP sau Wikimedia Commons).
 * Verifică potrivirea mărcii în titlu pentru a nu afișa niciodată imagini aleatorii.
 */
export async function fetchRepresentativeModelPhoto(make, model, year, series, ncapPictureUrl) {
  if (ncapPictureUrl) {
    return {
      available: true,
      url: ncapPictureUrl,
      source: 'NHTSA NCAP SafetyRatings (fotografie ilustrativă pentru model/an)',
      isIllustrative: true
    };
  }

  if (!make || !model) {
    return { available: false, url: '', source: '', isIllustrative: true };
  }

  const queries = [];
  if (series) queries.push(`${make} ${series} ${model}`);
  queries.push(`${make} ${model}`);

  for (const q of queries) {
    try {
      const apiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=1&prop=pageimages&pithumbsize=960&format=json&origin=*`;
      const res = await fetch(apiUrl);
      if (!res.ok) continue;
      const data = await res.json();
      const pages = Object.values(data?.query?.pages || {});
      const page = pages[0];
      const imgUrl = page?.thumbnail?.source;
      const title = String(page?.title || '').toLowerCase();
      if (imgUrl && title.includes(make.toLowerCase())) {
        return {
          available: true,
          url: imgUrl,
          source: `Wikimedia Commons / Wikipedia („${page.title}” — fotografie ilustrativă pentru model)`,
          isIllustrative: true
        };
      }
    } catch {
      // Continuăm la următorul query dacă există
    }
  }

  return { available: false, url: '', source: '', isIllustrative: true };
}


/**
 * Analizează citirile reale ale odometrului (dacă sunt disponibile dintr-o sursă conectată).
 * Nu inventează niciodată citiri; când lista este goală, raportează hasData: false.
 * @param {Array<{date: string, year?: number|string, km: number, source?: string}>} rawRecords
 */
export function analyzeOdometerRecords(rawRecords = []) {
  const valid = (Array.isArray(rawRecords) ? rawRecords : [])
    .filter((r) => r && typeof r.km === 'number' && !Number.isNaN(r.km) && r.km >= 0)
    .map((r) => ({
      date: r.date || String(r.year || ''),
      year: r.year || (r.date ? String(r.date).slice(0, 4) : 'N/A'),
      km: Math.round(r.km),
      source: r.source || 'Sursă externă'
    }))
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));

  if (!valid.length) {
    return {
      hasData: false,
      records: [],
      latestRecordedKm: null,
      latestRecordedDate: null,
      discrepancyDetected: false,
      firstDiscrepancy: null
    };
  }

  let firstDiscrepancy = null;
  const enriched = valid.map((rec, idx) => {
    if (idx === 0) {
      return { ...rec, diffFromPrev: null, isRollback: false };
    }
    const prev = valid[idx - 1];
    const diff = rec.km - prev.km;
    const isRollback = diff < 0;
    if (isRollback && !firstDiscrepancy) {
      firstDiscrepancy = {
        year: rec.year,
        date: rec.date,
        beforeKm: prev.km,
        afterKm: rec.km,
        differenceKm: prev.km - rec.km,
        source: rec.source
      };
    }
    return { ...rec, diffFromPrev: diff, isRollback };
  });

  const latest = enriched[enriched.length - 1];
  return {
    hasData: true,
    records: enriched,
    latestRecordedKm: latest.km,
    latestRecordedDate: latest.date,
    discrepancyDetected: Boolean(firstDiscrepancy),
    firstDiscrepancy
  };
}
