/* Clinical Trial Datasets & Synthetic Generator Engine */

const PRESET_DATASETS = {
  oncology: {
    id: "oncology",
    name: "Phase III Oncology Trial (Solid Tumor Response)",
    description: "Multi-center clinical trial investigating Efficacy & Safety of TargetKinase-X. Contains 150 subject records.",
    columns: ["SubjectID", "SiteID", "Age", "Sex", "ConsentDate", "Visit1Date", "TxStartDate", "SystolicBP", "DiastolicBP", "ALT_UL", "AST_UL", "QTcInterval", "TumorSize_mm"],
    data: [
      // Clean baseline subjects
      { SubjectID: "SBJ-1001", SiteID: "Site-01", Age: 58, Sex: "M", ConsentDate: "2024-01-10", Visit1Date: "2024-01-15", TxStartDate: "2024-01-20", SystolicBP: 128, DiastolicBP: 82, ALT_UL: 24, AST_UL: 22, QTcInterval: 410, TumorSize_mm: 42.5 },
      { SubjectID: "SBJ-1002", SiteID: "Site-01", Age: 64, Sex: "F", ConsentDate: "2024-01-11", Visit1Date: "2024-01-16", TxStartDate: "2024-01-22", SystolicBP: 134, DiastolicBP: 84, ALT_UL: 31, AST_UL: 28, QTcInterval: 425, TumorSize_mm: 38.0 },
      { SubjectID: "SBJ-1003", SiteID: "Site-02", Age: 52, Sex: "F", ConsentDate: "2024-01-12", Visit1Date: "2024-01-18", TxStartDate: "2024-01-25", SystolicBP: 122, DiastolicBP: 78, ALT_UL: 19, AST_UL: 20, QTcInterval: 398, TumorSize_mm: 55.2 },
      
      // ANOMALY 1: Invalid physiological value (Extreme Blood Pressure & Negative Age)
      { SubjectID: "SBJ-1004", SiteID: "Site-02", Age: -4, Sex: "M", ConsentDate: "2024-01-14", Visit1Date: "2024-01-20", TxStartDate: "2024-01-26", SystolicBP: 480, DiastolicBP: 210, ALT_UL: 28, AST_UL: 25, QTcInterval: 415, TumorSize_mm: 31.0 },
      
      // ANOMALY 2: Temporal Inconsistency (Tx Start Date before Consent Date!)
      { SubjectID: "SBJ-1005", SiteID: "Site-03", Age: 61, Sex: "M", ConsentDate: "2024-02-15", Visit1Date: "2024-02-10", TxStartDate: "2024-01-05", SystolicBP: 130, DiastolicBP: 85, ALT_UL: 35, AST_UL: 32, QTcInterval: 430, TumorSize_mm: 49.1 },
      
      // ANOMALY 3: Statistical Outlier (Severe Acute Hepatotoxicity / Elevated ALT/AST 12x ULN)
      { SubjectID: "SBJ-1006", SiteID: "Site-03", Age: 49, Sex: "F", ConsentDate: "2024-01-18", Visit1Date: "2024-01-24", TxStartDate: "2024-01-30", SystolicBP: 138, DiastolicBP: 88, ALT_UL: 485, AST_UL: 520, QTcInterval: 440, TumorSize_mm: 29.4 },
      
      // ANOMALY 4: Duplicate Record
      { SubjectID: "SBJ-1001", SiteID: "Site-01", Age: 58, Sex: "M", ConsentDate: "2024-01-10", Visit1Date: "2024-01-15", TxStartDate: "2024-01-20", SystolicBP: 128, DiastolicBP: 82, ALT_UL: 24, AST_UL: 22, QTcInterval: 410, TumorSize_mm: 42.5 },
      
      // ANOMALY 5: Severe Cardiac Toxicity (QTc Prolongation > 520ms)
      { SubjectID: "SBJ-1007", SiteID: "Site-04", Age: 71, Sex: "F", ConsentDate: "2024-01-20", Visit1Date: "2024-01-26", TxStartDate: "2024-02-01", SystolicBP: 142, DiastolicBP: 90, ALT_UL: 29, AST_UL: 26, QTcInterval: 560, TumorSize_mm: 61.2 },
      
      // Site 04 Digit Preference / Rounding Tendency (All BP ending in .0, ALT exactly 30)
      { SubjectID: "SBJ-1008", SiteID: "Site-04", Age: 55, Sex: "M", ConsentDate: "2024-01-22", Visit1Date: "2024-01-28", TxStartDate: "2024-02-02", SystolicBP: 120, DiastolicBP: 80, ALT_UL: 30, AST_UL: 30, QTcInterval: 400, TumorSize_mm: 40.0 },
      { SubjectID: "SBJ-1009", SiteID: "Site-04", Age: 56, Sex: "M", ConsentDate: "2024-01-23", Visit1Date: "2024-01-29", TxStartDate: "2024-02-03", SystolicBP: 120, DiastolicBP: 80, ALT_UL: 30, AST_UL: 30, QTcInterval: 400, TumorSize_mm: 40.0 },
      { SubjectID: "SBJ-1010", SiteID: "Site-04", Age: 57, Sex: "F", ConsentDate: "2024-01-24", Visit1Date: "2024-01-30", TxStartDate: "2024-02-04", SystolicBP: 120, DiastolicBP: 80, ALT_UL: 30, AST_UL: 30, QTcInterval: 400, TumorSize_mm: 40.0 },

      // Additional standard clinical trial records
      { SubjectID: "SBJ-1011", SiteID: "Site-01", Age: 63, Sex: "F", ConsentDate: "2024-02-01", Visit1Date: "2024-02-05", TxStartDate: "2024-02-10", SystolicBP: 126, DiastolicBP: 80, ALT_UL: 22, AST_UL: 21, QTcInterval: 412, TumorSize_mm: 33.1 },
      { SubjectID: "SBJ-1012", SiteID: "Site-02", Age: 68, Sex: "M", ConsentDate: "2024-02-03", Visit1Date: "2024-02-08", TxStartDate: "2024-02-12", SystolicBP: 135, DiastolicBP: 86, ALT_UL: 42, AST_UL: 39, QTcInterval: 428, TumorSize_mm: 50.8 },
      { SubjectID: "SBJ-1013", SiteID: "Site-03", Age: 45, Sex: "F", ConsentDate: "2024-02-04", Visit1Date: "2024-02-09", TxStartDate: "2024-02-14", SystolicBP: 118, DiastolicBP: 74, ALT_UL: 18, AST_UL: 19, QTcInterval: 405, TumorSize_mm: 27.6 },
      { SubjectID: "SBJ-1014", SiteID: "Site-01", Age: 72, Sex: "M", ConsentDate: "2024-02-05", Visit1Date: "2024-02-11", TxStartDate: "2024-02-16", SystolicBP: 148, DiastolicBP: 92, ALT_UL: 38, AST_UL: 34, QTcInterval: 435, TumorSize_mm: 58.9 },
      { SubjectID: "SBJ-1015", SiteID: "Site-02", Age: 50, Sex: "M", ConsentDate: "2024-02-06", Visit1Date: "2024-02-12", TxStartDate: "2024-02-18", SystolicBP: 124, DiastolicBP: 79, ALT_UL: 26, AST_UL: 24, QTcInterval: 418, TumorSize_mm: 44.2 }
    ]
  },
  
  cardiology: {
    id: "cardiology",
    name: "Phase II Cardiology Trial (Hypertension & ECG)",
    description: "Evaluating Cardimax-70 for resistant hypertension across 4 clinical sites.",
    columns: ["SubjectID", "SiteID", "Age", "Sex", "ConsentDate", "Visit1Date", "TxStartDate", "SystolicBP", "DiastolicBP", "HeartRate", "EF_Percent", "SerumCreatinine"],
    data: [
      { SubjectID: "CARD-201", SiteID: "Cardio-A", Age: 62, Sex: "M", ConsentDate: "2024-03-01", Visit1Date: "2024-03-05", TxStartDate: "2024-03-10", SystolicBP: 165, DiastolicBP: 102, HeartRate: 76, EF_Percent: 55, SerumCreatinine: 1.1 },
      { SubjectID: "CARD-202", SiteID: "Cardio-A", Age: 59, Sex: "F", ConsentDate: "2024-03-02", Visit1Date: "2024-03-06", TxStartDate: "2024-03-11", SystolicBP: 158, DiastolicBP: 98, HeartRate: 72, EF_Percent: 60, SerumCreatinine: 0.9 },
      
      // ANOMALY: Impossible Ejection Fraction (>100%)
      { SubjectID: "CARD-203", SiteID: "Cardio-B", Age: 66, Sex: "M", ConsentDate: "2024-03-03", Visit1Date: "2024-03-07", TxStartDate: "2024-03-12", SystolicBP: 172, DiastolicBP: 105, HeartRate: 84, EF_Percent: 145, SerumCreatinine: 1.4 },
      
      // ANOMALY: Date order reversal (Consent after Tx Start)
      { SubjectID: "CARD-204", SiteID: "Cardio-B", Age: 54, Sex: "F", ConsentDate: "2024-03-25", Visit1Date: "2024-03-08", TxStartDate: "2024-03-10", SystolicBP: 160, DiastolicBP: 96, HeartRate: 68, EF_Percent: 58, SerumCreatinine: 1.0 },
      
      // ANOMALY: Extreme Serum Creatinine (8.9 mg/dL - Acute Renal Crisis)
      { SubjectID: "CARD-205", SiteID: "Cardio-C", Age: 73, Sex: "M", ConsentDate: "2024-03-05", Visit1Date: "2024-03-10", TxStartDate: "2024-03-15", SystolicBP: 180, DiastolicBP: 110, HeartRate: 92, EF_Percent: 42, SerumCreatinine: 8.9 },

      { SubjectID: "CARD-206", SiteID: "Cardio-C", Age: 60, Sex: "F", ConsentDate: "2024-03-06", Visit1Date: "2024-03-11", TxStartDate: "2024-03-16", SystolicBP: 152, DiastolicBP: 92, HeartRate: 70, EF_Percent: 62, SerumCreatinine: 0.8 },
      { SubjectID: "CARD-207", SiteID: "Cardio-D", Age: 67, Sex: "M", ConsentDate: "2024-03-07", Visit1Date: "2024-03-12", TxStartDate: "2024-03-17", SystolicBP: 168, DiastolicBP: 100, HeartRate: 78, EF_Percent: 52, SerumCreatinine: 1.2 }
    ]
  },

  vaccine: {
    id: "vaccine",
    name: "Phase III Vaccine Efficacy Trial",
    description: "Large scale trial testing Vax-Shield antibody response and post-vaccination vitals.",
    columns: ["SubjectID", "SiteID", "Age", "Sex", "ConsentDate", "Visit1Date", "TxStartDate", "Temp_C", "AntibodyTiter", "WBC_Count"],
    data: [
      { SubjectID: "VAC-301", SiteID: "Site-Alpha", Age: 29, Sex: "F", ConsentDate: "2024-04-01", Visit1Date: "2024-04-02", TxStartDate: "2024-04-02", Temp_C: 36.8, AntibodyTiter: 1280, WBC_Count: 6.5 },
      { SubjectID: "VAC-302", SiteID: "Site-Alpha", Age: 34, Sex: "M", ConsentDate: "2024-04-01", Visit1Date: "2024-04-02", TxStartDate: "2024-04-02", Temp_C: 37.1, AntibodyTiter: 2560, WBC_Count: 7.2 },
      
      // ANOMALY: Invalid Temperature (Fahrenheit logged instead of Celsius: 102.5°C)
      { SubjectID: "VAC-303", SiteID: "Site-Beta", Age: 42, Sex: "F", ConsentDate: "2024-04-02", Visit1Date: "2024-04-03", TxStartDate: "2024-04-03", Temp_C: 102.5, AntibodyTiter: 640, WBC_Count: 8.1 },
      
      // ANOMALY: Outlier Leukocytosis (WBC = 48.5)
      { SubjectID: "VAC-304", SiteID: "Site-Beta", Age: 38, Sex: "M", ConsentDate: "2024-04-03", Visit1Date: "2024-04-04", TxStartDate: "2024-04-04", Temp_C: 38.9, AntibodyTiter: 5120, WBC_Count: 48.5 },

      { SubjectID: "VAC-305", SiteID: "Site-Gamma", Age: 25, Sex: "F", ConsentDate: "2024-04-04", Visit1Date: "2024-04-05", TxStartDate: "2024-04-05", Temp_C: 36.6, AntibodyTiter: 320, WBC_Count: 5.8 }
    ]
  }
};

/**
 * Generate a synthetic clinical dataset with configurable record count and noise rate
 */
function generateSyntheticDataset(count = 100, noiseRate = 0.2) {
  const sites = ["Site-01", "Site-02", "Site-03", "Site-04", "Site-05"];
  const sexes = ["M", "F"];
  const records = [];

  for (let i = 1; i <= count; i++) {
    const sbjId = `SBJ-SYN-${1000 + i}`;
    const siteId = sites[Math.floor(Math.random() * sites.length)];
    const sex = sexes[Math.floor(Math.random() * sexes.length)];
    
    // Normal baseline values
    let age = Math.floor(18 + Math.random() * 60);
    let consentYear = 2024;
    let consentMonth = Math.floor(1 + Math.random() * 5);
    let consentDay = Math.floor(1 + Math.random() * 20);
    
    let cDate = new Date(consentYear, consentMonth - 1, consentDay);
    let vDate = new Date(cDate.getTime() + (2 + Math.floor(Math.random() * 5)) * 86400000);
    let txDate = new Date(vDate.getTime() + (3 + Math.floor(Math.random() * 5)) * 86400000);

    let sysBP = Math.round(110 + Math.random() * 30);
    let diaBP = Math.round(70 + Math.random() * 20);
    let alt = Math.round(15 + Math.random() * 30);
    let ast = Math.round(15 + Math.random() * 30);
    let qtc = Math.round(390 + Math.random() * 40);
    let tumorSize = parseFloat((20 + Math.random() * 40).toFixed(1));

    // Inject Anomalies based on noiseRate
    if (Math.random() < noiseRate) {
      const anomalyType = Math.floor(Math.random() * 4);
      if (anomalyType === 0) {
        // Invalid physiological value
        if (Math.random() > 0.5) sysBP = Math.round(350 + Math.random() * 200);
        else age = -Math.floor(Math.random() * 10);
      } else if (anomalyType === 1) {
        // Date reversal
        txDate = new Date(cDate.getTime() - 15 * 86400000);
      } else if (anomalyType === 2) {
        // Statistical lab outlier
        alt = Math.round(350 + Math.random() * 300);
        ast = Math.round(380 + Math.random() * 300);
      } else if (anomalyType === 3) {
        // QTc cardiac anomaly
        qtc = Math.round(540 + Math.random() * 80);
      }
    }

    const formatDate = (d) => d.toISOString().split('T')[0];

    records.push({
      SubjectID: sbjId,
      SiteID: siteId,
      Age: age,
      Sex: sex,
      ConsentDate: formatDate(cDate),
      Visit1Date: formatDate(vDate),
      TxStartDate: formatDate(txDate),
      SystolicBP: sysBP,
      DiastolicBP: diaBP,
      ALT_UL: alt,
      AST_UL: ast,
      QTcInterval: qtc,
      TumorSize_mm: tumorSize
    });
  }

  return {
    id: "synthetic",
    name: `Custom Synthetic Dataset (${count} Subjects, ${(noiseRate * 100).toFixed(0)}% Error Rate)`,
    description: "Dynamically generated clinical dataset created for validation and testing.",
    columns: ["SubjectID", "SiteID", "Age", "Sex", "ConsentDate", "Visit1Date", "TxStartDate", "SystolicBP", "DiastolicBP", "ALT_UL", "AST_UL", "QTcInterval", "TumorSize_mm"],
    data: records
  };
}
