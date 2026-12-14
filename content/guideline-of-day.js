/*
 * Guideline of the day (feature 33, docs/guideline-of-the-day.md): the guidelines the daily pick
 * comes from: every guideline, the medicines included (GD-22, GD-37). The owner leaves one out
 * by deleting or commenting out its line (8.4 item 19). Each line is a guideline id, then its number and title.
 * Content, not code (style rule 8). Depends on nothing.
 */
export const guidelineOfDayIds = [
  // General Treatment Principles
  'cpg-1-1', // 1.1 Authority to Practise and Practice Levels
  'cpg-1-2', // 1.2 General Principles
  'cpg-1-3', // 1.3 Providing Treatment that Differs from that Authorised in these CPGs
  'cpg-1-4', // 1.4 Patient Capacity
  'cpg-1-5', // 1.5 Informed Consent
  'cpg-1-6', // 1.6 Treatment and Referral Decisions
  'cpg-1-24', // 1.24 Treatment and/or Transport Without Informed Consent
  'cpg-1-7', // 1.7 Documentation
  'cpg-1-8', // 1.8 Human Factors and Teamwork
  'cpg-1-9', // 1.9 Handover
  'cpg-1-10', // 1.10 Status Codes
  'cpg-1-11', // 1.11 Initial Management of a Major Incident
  'cpg-1-12', // 1.12 Requesting a Helicopter
  'cpg-1-13', // 1.13 Advance Directives and Advance Care Plans
  'cpg-1-14', // 1.14 Care During the Last Days of Life
  'cpg-1-15', // 1.15 Verification of Death
  'cpg-1-16', // 1.16 Oxygen Administration
  'cpg-1-17', // 1.17 Vital Signs
  'cpg-1-18', // 1.18 Analgesia for Acute Pain
  'cpg-1-19', // 1.19 Acute Exacerbations of Chronic Pain
  'cpg-1-20', // 1.20 Vulnerable Persons
  'cpg-10-5', // 10.5 Psychological Wellness
  'cpg-1-22', // 1.22 Fit to Sit
  'cpg-1-23', // 1.23 Radio Notification to Hospital
  'cpg-1-25', // 1.25 Hot Debrief (STOPP 10)
  'cpg-1-26', // 1.26 Early Warning Score
  'cpg-1-27', // 1.27 Procedural Dissociation
  // Respiratory
  'cpg-2-1', // 2.1 Exacerbation of Asthma
  'cpg-2-2', // 2.2 Exacerbation of Chronic Obstructive Pulmonary Disease (COPD)
  'cpg-2-3', // 2.3 Foreign Body Airway Obstruction
  'cpg-2-5', // 2.5 Non-Invasive Ventilation (NIV)
  'cpg-2-6', // 2.6 Stridor
  'cpg-2-7', // 2.7 Croup
  'cpg-2-8', // 2.8 Patients with Tracheostomy or Previous Laryngectomy
  'cpg-2-9', // 2.9 Bronchiolitis
  // Cardiac
  'cpg-3-2', // 3.2 Myocardial Ischaemia
  'cpg-3-3', // 3.3 The Diagnosis of STEMI
  'cpg-3-16', // 3.16 STEMI: Primary PCI Pathway
  'cpg-3-4', // 3.4 STEMI: Fibrinolysis Pathway
  'cpg-3-5', // 3.5 Inter-hospital Transfer of Patients with STEMI
  'cpg-3-6', // 3.6 Cardiogenic Pulmonary Oedema
  'cpg-3-7', // 3.7 Cardiovascular Compromise Associated with Dysrhythmia
  'cpg-3-8', // 3.8 Ventricular Tachycardia
  'cpg-3-9', // 3.9 Supraventricular Tachycardia
  'cpg-3-10', // 3.10 Atrial Fibrillation
  'cpg-3-19', // 3.19 Atrial Flutter
  'cpg-3-11', // 3.11 Cardioversion Action List
  'cpg-3-12', // 3.12 Bradycardia
  'cpg-3-13', // 3.13 Cardiogenic Shock
  'cpg-3-14', // 3.14 Cardiac Arrest
  'cpg-3-15', // 3.15 Treatment following ROSC
  'cpg-3-18', // 3.18 Inter-hospital Transfer for Aortic Dissection
  // Trauma
  'cpg-4-22', // 4.22 Cardiac Arrest Secondary to Trauma
  'cpg-4-2', // 4.2 Major Trauma Triage and Transport
  'cpg-4-4', // 4.4 Burns
  'cpg-4-5', // 4.5 Crush Injury
  'cpg-4-23', // 4.23 Bleeding following Trauma
  'cpg-4-9', // 4.9 Concussion and Minor Head Injury
  'cpg-4-10', // 4.10 Severe Traumatic Brain Injury
  'cpg-4-11', // 4.11 Limb and/or Soft Tissue Injuries
  'cpg-4-12', // 4.12 Patella Dislocation
  'cpg-4-13', // 4.13 Shoulder Dislocation
  'cpg-4-14', // 4.14 Digit Dislocation
  'cpg-4-15', // 4.15 Other Dislocations
  'cpg-4-16', // 4.16 Spinal Cord Injury
  'cpg-4-17', // 4.17 Cervical Spine Immobilisation
  'cpg-4-18', // 4.18 Tension Pneumothorax
  'cpg-4-19', // 4.19 Amputation
  'cpg-4-20', // 4.20 Eye Injuries
  'cpg-4-21', // 4.21 Wounds
  // Metabolic / Poisoning
  'cpg-5-2', // 5.2 Hyperglycaemia
  'cpg-5-3', // 5.3 Hypoglycaemia
  'cpg-5-4', // 5.4 Poisoning from Gases
  'cpg-5-5', // 5.5 Poisoning from Medicines
  'cpg-5-6', // 5.6 Poisoning from Recreational Drugs
  'cpg-5-7', // 5.7 Poisoning from Miscellaneous Causes
  'cpg-3-17', // 3.17 Hyperkalaemia
  // Infection
  'cpg-6-2', // 6.2 Bacterial Sepsis
  'cpg-6-3', // 6.3 Meningococcal Septicaemia
  'cpg-6-4', // 6.4 Cellulitis
  'cpg-6-6', // 6.6 Viral Respiratory Illness
  'cpg-6-7', // 6.7 Urinary Tract Infection
  'cpg-6-8', // 6.8 Sore Throat
  'cpg-6-10', // 6.10 Fever
  'cpg-6-9', // 6.9 Infectious Disease Precautions
  // Neurological
  'cpg-5-8', // 5.8 Seizures
  'cpg-5-1', // 5.1 Acute Behavioural Disturbance
  'cpg-12-6', // 12.6 Stroke
  'cpg-12-7', // 12.7 TIA (Transient Ischaemic Attack)
  'cpg-12-8', // 12.8 Inter-hospital Transfer for SCR (Stroke Clot Retrieval)
  'cpg-13-6', // 13.6 Headache
  'cpg-13-9', // 13.9 Vertigo
  // Paediatrics
  'cpg-7-1', // 7.1 Special Considerations in Young Children
  'cpg-7-2', // 7.2 Paediatric Equipment and Drug Doses
  'cpg-7-3', // 7.3 Newborn Resuscitation
  // Pregnancy and Birth
  'cpg-8-3', // 8.3 General Principles in Pregnancy
  'cpg-8-5', // 8.5 Vaginal Bleeding in Early Pregnancy
  'cpg-8-4', // 8.4 Eclampsia
  'cpg-8-1', // 8.1 Antepartum Haemorrhage
  'cpg-8-6', // 8.6 Normal Birth
  'cpg-8-7', // 8.7 Birth Emergency Action Lists
  'cpg-8-2', // 8.2 Postpartum Haemorrhage
  'cpg-8-8', // 8.8 Pregnancy Related Transport Checklist
  // Intubation and Ventilation
  'cpg-9-2', // 9.2 Airway Backup Checklist
  'cpg-9-3', // 9.3 RSI (Rapid Sequence Intubation)
  'cpg-9-4', // 9.4 RSI Checklist
  'cpg-9-6', // 9.6 Post Intubation
  'cpg-9-7', // 9.7 Mechanical Ventilation
  // Mental Health
  'cpg-10-1', // 10.1 Mental Health Conditions
  'cpg-10-2', // 10.2 Assessing Mental Status
  'cpg-10-3', // 10.3 Attempted Suicide
  'cpg-10-4', // 10.4 Non-suicidal Self-harm
  'cpg-10-6', // 10.6 Thoughts of Suicide
  // Environmental
  'cpg-11-1', // 11.1 Drowning
  'cpg-11-2', // 11.2 SCUBA Diving Emergencies
  'cpg-11-3', // 11.3 Hyperthermia
  'cpg-11-4', // 11.4 Hypothermia
  // Miscellaneous
  'cpg-12-12', // 12.12 Anaphylaxis
  'cpg-12-4', // 12.4 Minor Allergy
  'cpg-12-15', // 12.15 Non-traumatic Bleeding
  'cpg-12-14', // 12.14 Bleeding following Tonsillectomy
  'cpg-12-3', // 12.3 Epistaxis
  'cpg-12-5', // 12.5 Nausea and/or Vomiting
  'cpg-13-3', // 13.3 Falls
  'cpg-13-7', // 13.7 Non-traumatic Lumbar Back Pain
  'cpg-12-13', // 12.13 Hypovolaemia from Fluid Loss
  'cpg-12-1', // 12.1 Autonomic Dysreflexia
  'cpg-12-2', // 12.2 Blocked Urinary Catheter
  'cpg-12-11', // 12.11 Patients with Existing Vascular Access
  'cpg-12-9', // 12.9 Special Considerations in the Elderly
  'cpg-12-10', // 12.10 Obesity
  'cpg-12-16', // 12.16 Adrenal Insufficiency
  'cpg-13-2', // 13.2 Abdominal Pain
  'cpg-13-8', // 13.8 Transient Loss of Consciousness
  // Medicines
  'cpg-14-1', // 14.1 Medicines
  'cpg-14-2', // 14.2 Adenosine
  'cpg-14-3', // 14.3 Adrenaline
  'cpg-14-4', // 14.4 Amiodarone
  'cpg-14-6', // 14.6 Aspirin
  'cpg-14-7', // 14.7 Atropine
  'cpg-14-8', // 14.8 Calcium Chloride
  'cpg-14-49', // 14.49 Cefazolin
  'cpg-14-9', // 14.9 Ceftriaxone
  'cpg-14-10', // 14.10 Clopidogrel
  'cpg-14-11', // 14.11 Droperidol
  'cpg-14-12', // 14.12 Enoxaparin
  'cpg-14-13', // 14.13 Fentanyl
  'cpg-14-15', // 14.15 Glucagon
  'cpg-14-16', // 14.16 Glucose Gel
  'cpg-14-50', // 14.50 GTN (Glyceryl Trinitrate) IV
  'cpg-14-17', // 14.17 GTN (Glyceryl Trinitrate) Spray
  'cpg-14-20', // 14.20 Hydrocortisone
  'cpg-14-21', // 14.21 Ibuprofen
  'cpg-14-22', // 14.22 Ipratropium
  'cpg-14-23', // 14.23 Ketamine
  'cpg-14-24', // 14.24 Labetalol
  'cpg-14-51', // 14.51 Levetiracetam
  'cpg-14-25', // 14.25 Lignocaine 1%
  'cpg-14-26', // 14.26 Loratadine
  'cpg-14-27', // 14.27 Magnesium Sulphate
  'cpg-14-28', // 14.28 Metaraminol
  'cpg-14-29', // 14.29 Methoxyflurane
  'cpg-14-52', // 14.52 Metoprolol Tartrate
  'cpg-14-31', // 14.31 Midazolam
  'cpg-14-32', // 14.32 Morphine
  'cpg-14-33', // 14.33 Naloxone
  'cpg-14-34', // 14.34 Olanzapine
  'cpg-14-35', // 14.35 Ondansetron
  'cpg-14-36', // 14.36 Oxytocin
  'cpg-14-37', // 14.37 Paracetamol
  'cpg-14-38', // 14.38 Prednisone and Prednisolone
  'cpg-14-40', // 14.40 Rocuronium
  'cpg-14-41', // 14.41 Ropivacaine 0.75%
  'cpg-14-42', // 14.42 Salbutamol
  'cpg-14-43', // 14.43 Sodium Bicarbonate 8.4%
  'cpg-14-44', // 14.44 Suxamethonium
  'cpg-14-45', // 14.45 Tenecteplase
  'cpg-14-53', // 14.53 Ticagrelor
  'cpg-14-46', // 14.46 Tramadol
  'cpg-14-47', // 14.47 Tranexamic Acid
];
