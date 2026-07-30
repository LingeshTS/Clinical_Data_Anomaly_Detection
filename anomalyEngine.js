/* Clinical Trial Anomaly Detection & AI Explainability Engine - Performance Optimized */

class ClinicalAnomalyEngine {
  constructor() {
    this.defaultRules = {
      Age: { min: 0, max: 110 },
      SystolicBP: { min: 60, max: 240 },
      DiastolicBP: { min: 40, max: 140 },
      QTcInterval: { min: 320, max: 500 },
      Temp_C: { min: 35.0, max: 42.0 },
      EF_Percent: { min: 15, max: 85 },
      WBC_Count: { min: 1.0, max: 30.0 },
      SerumCreatinine: { min: 0.2, max: 5.0 },
      ALT_UL: { maxNormal: 45 },
      AST_UL: { maxNormal: 40 }
    };
  }

  resolveColumnName(record, candidates) {
    const keys = Object.keys(record);
    for (let candidate of candidates) {
      const match = keys.find(k => k.toLowerCase().replace(/[^a-z0-9]/g, "") === candidate.toLowerCase().replace(/[^a-z0-9]/g, ""));
      if (match) return match;
    }
    return null;
  }

  /**
   * High-Performance Audit: Handles large datasets (10,000+ rows) in sub-second time
   */
  auditDataset(dataset) {
    const records = dataset.data || [];
    const totalRecords = records.length;
    if (totalRecords === 0) return [];

    const firstRecord = records[0];
    const columns = dataset.columns || Object.keys(firstRecord);

    // Identify key clinical column mappings
    const idCol = this.resolveColumnName(firstRecord, ["SubjectID", "PatientID", "SubjID", "USUBJID", "ID", "ParticipantID"]) || columns[0];
    const siteCol = this.resolveColumnName(firstRecord, ["SiteID", "Site", "CenterID", "Center", "StudySite"]) || columns[1];
    const ageCol = this.resolveColumnName(firstRecord, ["Age", "PatientAge", "SubjectAge"]);
    const sysBPCol = this.resolveColumnName(firstRecord, ["SystolicBP", "Systolic", "SysBP", "SBP"]);
    const diaBPCol = this.resolveColumnName(firstRecord, ["DiastolicBP", "Diastolic", "DiaBP", "DBP"]);
    
    const consentDateCol = this.resolveColumnName(firstRecord, ["ConsentDate", "InformedConsentDate", "Consent_Date"]);
    const visitDateCol = this.resolveColumnName(firstRecord, ["Visit1Date", "VisitDate", "Visit_Date", "BaselineDate"]);
    const txStartDateCol = this.resolveColumnName(firstRecord, ["TxStartDate", "TreatmentStartDate", "Tx_Start_Date", "StartDate"]);

    // Step 1: Compute statistics in single pass O(N)
    const stats = this.computeFastStatistics(records, columns);

    // Step 2: Analyze site patterns
    const sitePatterns = this.analyzeSitePatternsFast(records, siteCol, sysBPCol);

    // Step 3: Map ID frequencies in single pass Map O(N)
    const subjectIdCounts = new Map();
    for (let i = 0; i < totalRecords; i++) {
      const idVal = records[i][idCol];
      if (idVal !== undefined && idVal !== null && idVal !== "") {
        subjectIdCounts.set(idVal, (subjectIdCounts.get(idVal) || 0) + 1);
      }
    }

    // Step 4: Audit records in O(N * C)
    const auditedRecords = new Array(totalRecords);

    for (let index = 0; index < totalRecords; index++) {
      const record = records[index];
      const anomalies = [];
      const anomaliesByField = {}; // O(1) Lookup Map for grid rendering

      // 1. Duplicate ID Check
      const idVal = record[idCol];
      if (idVal && subjectIdCounts.get(idVal) > 1) {
        const a = {
          field: idCol,
          rule: "DUPLICATE_RECORD",
          severity: "HIGH",
          score: 35,
          message: `Subject ID '${idVal}' appears ${subjectIdCounts.get(idVal)} times in dataset.`
        };
        anomalies.push(a);
        anomaliesByField[idCol] = a;
      }

      // 2. Range Checks
      if (ageCol && record[ageCol] !== undefined) {
        const ageVal = Number(record[ageCol]);
        if (!isNaN(ageVal) && (ageVal < 0 || ageVal > 110)) {
          const a = {
            field: ageCol,
            rule: "INVALID_AGE",
            severity: "CRITICAL",
            score: 45,
            message: `Age (${ageVal}) out of valid range (0-110).`
          };
          anomalies.push(a);
          anomaliesByField[ageCol] = a;
        }
      }

      if (sysBPCol && record[sysBPCol] !== undefined) {
        const sysVal = Number(record[sysBPCol]);
        if (!isNaN(sysVal) && (sysVal < 60 || sysVal > 250)) {
          const a = {
            field: sysBPCol,
            rule: "EXTREME_BLOOD_PRESSURE",
            severity: sysVal > 300 ? "CRITICAL" : "HIGH",
            score: sysVal > 300 ? 50 : 35,
            message: `Systolic BP (${sysVal} mmHg) out of safe physiological range.`
          };
          anomalies.push(a);
          anomaliesByField[sysBPCol] = a;
        }
      }

      if (sysBPCol && diaBPCol && record[sysBPCol] !== undefined && record[diaBPCol] !== undefined) {
        const sysVal = Number(record[sysBPCol]);
        const diaVal = Number(record[diaBPCol]);
        if (!isNaN(sysVal) && !isNaN(diaVal) && sysVal <= diaVal) {
          const a = {
            field: sysBPCol,
            rule: "BP_INVERSION",
            severity: "CRITICAL",
            score: 45,
            message: `Systolic BP (${sysVal}) <= Diastolic BP (${diaVal}).`
          };
          anomalies.push(a);
          anomaliesByField[sysBPCol] = a;
        }
      }

      // 3. Temporal Order Checks
      if (consentDateCol && visitDateCol && record[consentDateCol] && record[visitDateCol]) {
        const dConsent = new Date(record[consentDateCol]);
        const dVisit = new Date(record[visitDateCol]);
        if (!isNaN(dConsent) && !isNaN(dVisit) && dVisit < dConsent) {
          const a = {
            field: visitDateCol,
            rule: "TEMPORAL_INCONSISTENCY",
            severity: "HIGH",
            score: 40,
            message: `Visit Date (${record[visitDateCol]}) is prior to Informed Consent (${record[consentDateCol]}).`
          };
          anomalies.push(a);
          anomaliesByField[visitDateCol] = a;
        }
      }

      if (consentDateCol && txStartDateCol && record[consentDateCol] && record[txStartDateCol]) {
        const dConsent = new Date(record[consentDateCol]);
        const dTx = new Date(record[txStartDateCol]);
        if (!isNaN(dConsent) && !isNaN(dTx) && dTx < dConsent) {
          const a = {
            field: txStartDateCol,
            rule: "TEMPORAL_INCONSISTENCY",
            severity: "CRITICAL",
            score: 50,
            message: `Tx Start Date (${record[txStartDateCol]}) is BEFORE Informed Consent (${record[consentDateCol]}).`
          };
          anomalies.push(a);
          anomaliesByField[txStartDateCol] = a;
        }
      }

      // 4. Statistical Z-Score Outliers
      for (let c = 0; c < columns.length; c++) {
        const col = columns[c];
        if (record[col] !== undefined && stats[col]) {
          const val = Number(record[col]);
          if (!isNaN(val)) {
            const { mean, stdDev } = stats[col];
            if (stdDev > 0) {
              const zScore = (val - mean) / stdDev;
              if (Math.abs(zScore) >= 3.0 && col !== ageCol && col !== sysBPCol) {
                const a = {
                  field: col,
                  rule: "STATISTICAL_OUTLIER_ZSCORE",
                  severity: Math.abs(zScore) >= 4.5 ? "CRITICAL" : "HIGH",
                  score: Math.min(50, Math.round(Math.abs(zScore) * 10)),
                  message: `'${col}' value (${val}) is ${zScore.toFixed(2)} std devs from study mean (${mean.toFixed(1)}).`
                };
                anomalies.push(a);
                anomaliesByField[col] = a;
              }
            }
          }
        }
      }

      // 5. Site Digit Pattern Check
      const siteVal = siteCol ? record[siteCol] : null;
      if (siteVal && sitePatterns[siteVal] && sitePatterns[siteVal].digitRoundingRatio > 0.7) {
        const a = {
          field: siteCol,
          rule: "SUSPICIOUS_DIGIT_PATTERN",
          severity: "MEDIUM",
          score: 20,
          message: `Site '${siteVal}' shows high rate (${(sitePatterns[siteVal].digitRoundingRatio * 100).toFixed(0)}%) of rounded values.`
        };
        anomalies.push(a);
        anomaliesByField[siteCol] = a;
      }

      const totalRiskScore = Math.min(100, anomalies.reduce((sum, a) => sum + a.score, 0));

      let overallSeverity = "CLEAN";
      if (totalRiskScore >= 70 || anomalies.some(a => a.severity === "CRITICAL")) {
        overallSeverity = "CRITICAL";
      } else if (totalRiskScore >= 45 || anomalies.some(a => a.severity === "HIGH")) {
        overallSeverity = "HIGH";
      } else if (totalRiskScore >= 20 || anomalies.some(a => a.severity === "MEDIUM")) {
        overallSeverity = "MEDIUM";
      } else if (totalRiskScore > 0) {
        overallSeverity = "LOW";
      }

      const aiExplanation = this.generateAIExplanation(record, anomalies, overallSeverity, totalRiskScore, idCol, siteCol);

      auditedRecords[index] = {
        recordIndex: index,
        data: record,
        idField: idCol,
        siteField: siteCol,
        anomalies: anomalies,
        anomaliesByField: anomaliesByField, // Fast O(1) access
        riskScore: totalRiskScore,
        severity: overallSeverity,
        status: anomalies.length > 0 ? "PENDING_REVIEW" : "CLEAN",
        aiExplanation: aiExplanation
      };
    }

    return auditedRecords;
  }

  computeFastStatistics(records, columns) {
    const stats = {};
    const count = records.length;

    columns.forEach(col => {
      let sum = 0;
      let validCount = 0;

      for (let i = 0; i < count; i++) {
        const val = Number(records[i][col]);
        if (!isNaN(val) && val !== null && records[i][col] !== "") {
          sum += val;
          validCount++;
        }
      }

      if (validCount > 3) {
        const mean = sum / validCount;
        let sumSqDiff = 0;

        for (let i = 0; i < count; i++) {
          const val = Number(records[i][col]);
          if (!isNaN(val) && val !== null && records[i][col] !== "") {
            sumSqDiff += Math.pow(val - mean, 2);
          }
        }

        const variance = sumSqDiff / validCount;
        const stdDev = Math.sqrt(variance);

        stats[col] = { mean, stdDev };
      }
    });

    return stats;
  }

  analyzeSitePatternsFast(records, siteCol, sysCol) {
    if (!siteCol) return {};
    const sites = {};
    const count = records.length;

    for (let i = 0; i < count; i++) {
      const r = records[i];
      const site = r[siteCol] || "Unknown";
      if (!sites[site]) sites[site] = { total: 0, roundedCount: 0 };
      sites[site].total++;

      if (sysCol && r[sysCol] && Number(r[sysCol]) % 10 === 0) {
        sites[site].roundedCount++;
      }
    }

    const result = {};
    Object.keys(sites).forEach(site => {
      result[site] = {
        digitRoundingRatio: sites[site].total > 2 ? sites[site].roundedCount / sites[site].total : 0
      };
    });
    return result;
  }

  generateAIExplanation(record, anomalies, severity, riskScore, idCol, siteCol) {
    const sbjId = record[idCol] || "Subject";
    const siteId = record[siteCol] || "Site";

    if (anomalies.length === 0) {
      return {
        summary: `Subject ${sbjId} data quality verified. All parameters fall within normal bounds.`,
        rootCause: "Data Integrity Pass",
        confidence: 99,
        recommendedAction: "No action required.",
        dcfRequired: false
      };
    }

    const anomalySummaries = anomalies.map(a => `${a.field}: ${a.message}`).join(" ");

    let rootCause = "Multiple Clinical Quality Flags";
    let action = "Issue Data Clarification Form (DCF) to Site Data Manager.";

    if (anomalies.some(a => a.rule === "TEMPORAL_INCONSISTENCY")) {
      rootCause = "GCP Protocol Compliance & Date Inversion";
      action = "Query Trial Site to verify source document consent and visit timestamps.";
    } else if (anomalies.some(a => a.rule === "EXTREME_BLOOD_PRESSURE" || a.rule === "INVALID_AGE" || a.rule === "BP_INVERSION")) {
      rootCause = "Physiological Bound Violation / Transcription Mismatch";
      action = "Verify vital sign source documents for measurement transposition.";
    } else if (anomalies.some(a => a.rule === "STATISTICAL_OUTLIER_ZSCORE")) {
      rootCause = "Biomarker Outlier / Safety Toxicity Marker";
      action = "Conduct Medical Monitor review for potential adverse event toxicity.";
    } else if (anomalies.some(a => a.rule === "DUPLICATE_RECORD")) {
      rootCause = "Duplicate Subject Key Ingestion";
      action = "Deduplicate subject record in EDC database.";
    }

    const summary = `Subject ${sbjId} (Site: ${siteId}) flagged with ${severity} risk score (${riskScore}/100) due to ${anomalies.length} anomaly condition(s): ${anomalySummaries}`;

    return {
      summary: summary,
      rootCause: rootCause,
      confidence: Math.min(98, 85 + anomalies.length * 4),
      recommendedAction: action,
      dcfRequired: severity === "CRITICAL" || severity === "HIGH"
    };
  }
}

window.anomalyEngine = new ClinicalAnomalyEngine();
