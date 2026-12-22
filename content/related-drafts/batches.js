/*
 * The drafting batches of feature 35 (docs/related-guidelines.md, "Batch drafting", RL-AW), in
 * review order, for the editor page's Related lists section. Batch 0 holds the agreed worked
 * examples, which still need a reviewed list in the app. Medicine pages are
 * batches 16 to 20; 14.1 Medicines, the chapter's introduction, has no list (RL-BP).
 * Each: { batch, name, guidelines: [guideline id, ...] }.
 */
const ids = (...numbers) => numbers.map((number) => `cpg-${number.replace('.', '-')}`);

export const relatedBatches = [
  {
    batch: 0,
    name: 'worked examples',
    guidelines: ids('3.8', '3.14', '2.1', '4.4', '5.5', '1.18', '14.33'),
  },
  {
    batch: 1,
    name: 'dysrhythmias',
    guidelines: ids('3.7', '3.9', '3.10', '3.19', '3.11', '3.12', '3.15', '3.17'),
  },
  {
    batch: 2,
    name: 'chest pain and shock',
    guidelines: ids('3.2', '3.3', '3.16', '3.4', '3.5', '3.6', '3.13', '3.18'),
  },
  {
    batch: 3,
    name: 'breathing and allergy',
    guidelines: ids('2.2', '2.3', '2.5', '2.6', '2.7', '2.8', '2.9', '12.12', '12.4'),
  },
  {
    batch: 4,
    name: 'major trauma',
    guidelines: ids('4.22', '4.2', '4.5', '4.23', '4.9', '4.10', '4.16', '4.17', '4.18'),
  },
  {
    batch: 5,
    name: 'poisoning, metabolic and behaviour',
    guidelines: ids('5.2', '5.3', '5.4', '5.6', '5.7', '5.1', '5.8', '12.16'),
  },
  {
    batch: 6,
    name: 'limbs, wounds and pain',
    guidelines: ids('4.11', '4.12', '4.13', '4.14', '4.15', '4.19', '4.20', '4.21', '1.19'),
  },
  {
    batch: 7,
    name: 'airway, oxygen and dissociation',
    guidelines: ids('9.2', '9.3', '9.4', '9.6', '9.7', '1.16', '1.27'),
  },
  {
    batch: 8,
    name: 'infection',
    guidelines: ids('6.2', '6.3', '6.4', '6.6', '6.7', '6.8', '6.10', '6.9'),
  },
  {
    batch: 9,
    name: 'neurology',
    guidelines: ids('12.6', '12.7', '12.8', '13.6', '13.9', '13.8', '12.1'),
  },
  {
    batch: 10,
    name: 'birth and pregnancy',
    guidelines: ids('8.1', '8.2', '8.3', '8.4', '8.5', '8.6', '8.7', '8.8', '7.3'),
  },
  {
    batch: 11,
    name: 'environment, bleeding and fluid loss',
    guidelines: ids('11.1', '11.2', '11.3', '11.4', '12.15', '12.14', '12.3', '12.13'),
  },
  {
    batch: 12,
    name: 'mental health and consent',
    guidelines: ids('10.1', '10.2', '10.3', '10.4', '10.5', '10.6', '1.4', '1.5', '1.24'),
  },
  {
    batch: 13,
    name: 'other presentations and patient groups',
    guidelines: ids('12.5', '13.2', '13.7', '13.3', '12.2', '12.11', '12.9', '12.10', '7.1', '7.2'),
  },
  {
    batch: 14,
    name: 'end of life and assessment',
    guidelines: ids('1.13', '1.14', '1.15', '1.17', '1.26', '1.10', '1.20'),
  },
  {
    batch: 15,
    name: 'chapter 1 general and operational',
    guidelines: ids(
      '1.1',
      '1.2',
      '1.3',
      '1.6',
      '1.7',
      '1.8',
      '1.9',
      '1.11',
      '1.12',
      '1.22',
      '1.23',
      '1.25',
    ),
  },
  { batch: 16, name: 'medicine pages', guidelines: [] },
  { batch: 17, name: 'medicine pages', guidelines: [] },
  { batch: 18, name: 'medicine pages', guidelines: [] },
  { batch: 19, name: 'medicine pages', guidelines: [] },
  { batch: 20, name: 'medicine pages', guidelines: [] },
  {
    batch: 16,
    name: 'heart medicines',
    guidelines: ids(
      '14.2',
      '14.4',
      '14.52',
      '14.7',
      '14.6',
      '14.17',
      '14.50',
      '14.10',
      '14.12',
      '14.45',
      '14.53',
      '14.24',
    ),
  },
  {
    batch: 17,
    name: 'shock, breathing and allergy medicines',
    guidelines: ids('14.3', '14.28', '14.42', '14.22', '14.27', '14.20', '14.38', '14.26'),
  },
  {
    batch: 18,
    name: 'pain, nausea and behaviour medicines',
    guidelines: ids(
      '14.13',
      '14.32',
      '14.46',
      '14.29',
      '14.37',
      '14.21',
      '14.23',
      '14.25',
      '14.41',
      '14.11',
      '14.34',
      '14.35',
    ),
  },
  {
    batch: 19,
    name: 'airway, seizure and metabolic medicines',
    guidelines: ids('14.31', '14.51', '14.40', '14.44', '14.8', '14.43', '14.15', '14.16'),
  },
  {
    batch: 20,
    name: 'infection, bleeding and birth medicines',
    guidelines: ids('14.49', '14.9', '14.47', '14.36'),
  },
];
