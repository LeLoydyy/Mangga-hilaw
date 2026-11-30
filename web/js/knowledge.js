// Recommendation component: what the app tells the user about each predicted class.
// Structure follows the AgriVision paper (Fig. 5): condition description, preventive measures,
// and tips and suggested actions (maintenance tips when healthy).
// Keys must match the class folders of each model (web/models/<task>/labels.json).
//
// Content is based on the references cited in the paper:
//   [BAFS] Bureau of Agriculture and Fisheries Standards (2025). Explanatory Manual on Good
//          Agricultural Practices for Mango, Annex II (pest identity, damage and management) and
//          Section III (harvesting, post-harvest).
//   [NHB]  National Horticulture Board (India). Mango diseases.
// Chemical products and doses are not given: use products registered in the Philippines and
// confirm with an agricultural specialist before applying any chemical treatment (paper, Scope
// and Limitations). Recommendations still need validation by qualified agricultural specialists.
//
// Each table goes through localize(): Filipino and Cebuano text is in js/lang/<code>.js, under
// the same names and keys. The variety notes are not translated (shown only on old scans).

import { localize } from './i18n.js';

export const SOURCES = localize('SOURCES', {
  BAFS: 'BAFS (2025). Explanatory Manual on Good Agricultural Practices for Mango, Dept. of Agriculture, Philippines.',
  NHB: 'National Horticulture Board (India). Mango diseases.',
  GENERAL: 'General mango extension guidance (not covered in the BAFS manual); confirm with your agriculturist.',
});

export const CHEMICAL_NOTE = localize('CHEMICAL_NOTE', 'Before applying any chemical treatment, confirm the product, dose and timing with your Municipal Agriculture Office or an agricultural specialist, and use only products registered in the Philippines.');

export const LEAF = localize('LEAF', {
  Healthy: {
    name: 'Healthy leaf',
    status: 'healthy',
    summary: 'No disease or pest signs detected. The leaf looks green, intact and free of spots, galls, cuts or coatings.',
    symptoms: [],
    prevention: [
      'Prune after harvest to remove dead and crowded branches so light and air reach the canopy.',
      'Collect and burn fallen leaves and trash under the tree to remove sources of disease.',
    ],
    tips: [
      'Keep checking new leaf flushes every week; most leaf diseases and pests attack young flushes.',
      'Fertilize and water the tree during dry periods to keep it vigorous.',
      'Continue regular monitoring and plant care.',
    ],
    sources: ['BAFS'],
  },
  Anthracnose: {
    name: 'Anthracnose',
    status: 'disease',
    cause: 'Fungus (Colletotrichum gloeosporioides)',
    summary: 'The most serious fungal disease of mango in the Philippines. It spreads in wet, humid weather and also attacks flowers (blossom blight) and fruit.',
    symptoms: [
      'Irregular brown spots on young leaves',
      'Mature leaves become distorted with "shot holes" of various shapes and sizes',
      'Blackened, withered flowers and brown to black sunken spots on fruit',
    ],
    prevention: [
      'Maintain good light penetration and air circulation in each tree through pruning.',
      'Collect and burn trash and fallen leaves to reduce sources of disease.',
      'Fertilize and irrigate trees to improve tree vigor.',
    ],
    actions: [
      'Prune and burn infected twigs together with fallen leaves.',
      'When new flushes come out on rainy days, protect them with a registered contact fungicide. BAFS advises not to use systemic fungicides on flushes.',
      'Protect flowers and developing fruits with a registered protectant fungicide as advised by your agriculturist.',
    ],
    sources: ['BAFS', 'NHB'],
  },
  'Bacterial Canker': {
    name: 'Bacterial black spot',
    status: 'disease',
    cause: 'Bacterium (Xanthomonas campestris pv. mangiferaeindicae), also called bacterial canker',
    summary: 'A bacterial disease of leaves, twigs and fruit, spread by rain splash, wind and wounds. Severe infection causes leaf drop and fruit drop.',
    symptoms: [
      'Minute water-soaked, irregular spots on the leaf',
      'Spots join into raised, dark, cankerous patches, often with a yellow halo',
      'Badly infected leaves turn yellow and drop; similar dark lesions on twigs and young fruit',
    ],
    prevention: [
      'Avoid wounding leaves, twigs and fruit; plant windbreaks in windy areas.',
      'Disinfect pruning tools between cuts so the bacteria are not carried from tree to tree.',
    ],
    actions: [
      'Cut out and burn infected twigs and badly spotted leaves.',
      'Monitor new symptoms; spraying (copper-based or antibiotic products) is used in some countries, so ask agricultural personnel which registered product to use.',
    ],
    sources: ['NHB'],
  },
  'Cutting Weevil': {
    name: 'Leaf-cutting weevil damage',
    status: 'pest',
    cause: 'Insect (Deporaus marginatus)',
    summary: 'Adult weevils lay eggs in tender young leaves and then cut them near the base. Young trees can lose most of their new growth.',
    symptoms: [
      'Young leaves cut cleanly across, as if by scissors',
      'Many cut leaves on the ground under the tree',
      'Damage appears on new, reddish or soft leaf flushes',
    ],
    prevention: [
      'Inspect trees closely whenever a new leaf flush starts.',
      'Keep the area under the canopy clean of fallen leaves and debris.',
    ],
    actions: [
      'Collect and destroy the fallen cut leaves; they carry the eggs and larvae.',
      'If damage is heavy, ask your agriculturist about insecticide timing during flushing.',
    ],
    sources: ['GENERAL'],
  },
  'Die Back': {
    name: 'Die back',
    status: 'disease',
    cause: 'Fungus (Lasiodiplodia theobromae)',
    summary: 'Twigs and branches dry out from the tip backwards, giving the tree a scorched look. The same fungus causes stem-end rot of fruit.',
    symptoms: [
      'Discoloration and darkening of the bark',
      'Leaves turn brown, margins roll upward, and they fall',
      'Twigs shrivel and die; yellowish-brown gum may ooze from branches',
    ],
    prevention: [
      'Remove and burn dead twigs, bark and other trash, which carry the fungus.',
      'Keep trees vigorous with proper fertilization and watering.',
    ],
    actions: [
      'Prune diseased twigs about 5 to 8 cm (2 to 3 inches) below the affected part.',
      'Cover the cut ends and spray the tree with a copper-based fungicide as advised by your agriculturist.',
    ],
    sources: ['NHB', 'BAFS'],
  },
  'Gall Midge': {
    name: 'Gall midge (cecid fly) damage',
    status: 'pest',
    cause: 'Insect: mango cecid fly / gall midge (Procontarinia spp.)',
    summary: 'Tiny yellow fly larvae develop inside young leaves, forming galls. The same pest makes round sunken spots on fruits.',
    symptoms: [
      'Many small raised, wart-like galls on the leaf',
      'Galls turn dark; leaves become distorted and may drop early',
    ],
    prevention: [
      'Remove weeds, underbrush, shrubs and small trees under the mango canopy, where adult flies stay.',
      'Bag fruits at about 40 days after flower induction (marble size) to protect them.',
    ],
    actions: [
      'Prune crowded branches and infested leaves, particularly flushes.',
      'Collect and properly dispose of infested fruits.',
      'Registered insecticides may be sprayed up to 55 days after flower induction; confirm with your agriculturist.',
    ],
    sources: ['BAFS'],
  },
  'Powdery Mildew': {
    name: 'Powdery mildew',
    status: 'disease',
    cause: 'Fungus (Oidium mangiferae)',
    summary: 'White powder-like fungal growth on leaves, flowers and young fruit. Rain or mist with cooler nights during flowering favors it, and it can cause premature fruit drop.',
    symptoms: [
      'White, powdery fungal growth on leaves, panicle stalks, flowers and young fruits',
      'Affected flowers and young fruits drop early',
    ],
    prevention: [
      'Prune to keep good airflow and light inside the canopy.',
      'Watch panicles closely during flowering, especially in cool, misty weather.',
    ],
    actions: [
      'Remove badly infected shoots and panicles.',
      'Sulfur-based fungicides are commonly used, starting at panicle emergence; seek guidance on the product and schedule.',
    ],
    sources: ['NHB'],
  },
  'Sooty Mould': {
    name: 'Sooty mold',
    status: 'disease',
    cause: 'Fungi growing on honeydew from leafhoppers, scale insects and mealybugs',
    summary: 'A black, velvety coating that grows on sugary honeydew left by sap-sucking insects. It blocks light from the leaf and lowers tree vigor and fruit value.',
    symptoms: [
      'Black, velvety coating on the leaf surface (and sometimes on fruit)',
      'Leafhoppers, scale insects, mealybugs or ants on the tree',
    ],
    prevention: [
      'Manage the honeydew-producing insects (leafhoppers, scale insects, mealybugs).',
      'Bag clean fruits with appropriate bagging materials.',
    ],
    actions: [
      'Prune affected branches and destroy them promptly.',
      'Control the insects causing the honeydew; this removes the mold\'s food source. Ask your agriculturist about registered insecticides if infestation is heavy.',
    ],
    sources: ['BAFS', 'NHB'],
  },
});

// Fruit diseases. Keys match web/models/fruit_disease/labels.json (MangoDHDS class folders).
export const FRUIT_DISEASE = localize('FRUIT_DISEASE', {
  Healthy: {
    name: 'Healthy fruit',
    status: 'healthy',
    summary: 'No disease signs detected on the skin. The fruit looks clean, without dark spots, cracks, scabs or rot.',
    symptoms: [],
    prevention: [
      'Bag fruits at 55 to 60 days after flower induction to protect them from pests and diseases.',
      'Keep the orchard clean and prune for light and airflow.',
    ],
    tips: [
      'Harvest at maturity (105 to 130 days after flower induction) between 9 AM and 3 PM, not in the rain, leaving about 2 cm of stalk on the fruit.',
      'Handle gently and avoid bruising during harvest and transport.',
      'Keep monitoring fruit development and check stored fruit every day or two.',
    ],
    sources: ['BAFS'],
  },
  Anthracnose: {
    name: 'Anthracnose',
    status: 'disease',
    cause: 'Fungus (Colletotrichum gloeosporioides)',
    summary: 'A major post-harvest problem and the most serious fungal disease of mango in the Philippines. Infection often starts on the tree in wet weather and shows as the fruit ripens.',
    symptoms: [
      'Brown to black sunken spots on the fruit skin',
      'Spots join into large black patches as the fruit ripens',
      'The flesh underneath rots (hard rot)',
    ],
    prevention: [
      'Maintain good light penetration and air circulation in each tree.',
      'Collect and burn trash to reduce sources of disease.',
      'Bag fruits using appropriate bagging materials.',
      'Protect flowers and developing fruits with a registered protectant fungicide as advised.',
    ],
    actions: [
      'Separate infected fruit from healthy fruit right away so the rot does not spread in storage.',
      'Use lightly affected fruit quickly; discard fruit with rotting flesh.',
      'Post-harvest hot water treatment of newly harvested fruit: dip in hot water of about 52 to 55 °C for about 10 minutes, then cool in running water and air-dry.',
    ],
    sources: ['BAFS', 'NHB'],
  },
  'Bacterial Canker': {
    name: 'Bacterial black spot',
    status: 'disease',
    cause: 'Bacterium (Xanthomonas campestris pv. mangiferaeindicae), also called bacterial canker',
    summary: 'A bacterial disease spread by rain splash, wind and wounds. Lesions on the fruit can burst and release a contagious gummy ooze; it causes fruit drop and storage rot.',
    symptoms: [
      'Water-soaked spots on the fruit that turn dark brown to black',
      'Raised, cracked lesions that may burst and ooze gum',
    ],
    prevention: [
      'Avoid wounding fruit; plant windbreaks in windy, rainy areas.',
      'Disinfect pruning tools and keep infected material out of the orchard.',
    ],
    actions: [
      'Remove and destroy infected fruit; do not leave it under the tree.',
      'Cut out infected twigs and leaves.',
      'Monitor symptoms and consult agricultural personnel about registered sprays.',
    ],
    sources: ['NHB'],
  },
  Scab: {
    name: 'Mango scab',
    status: 'disease',
    cause: 'Fungus (Elsinoë mangiferae)',
    summary: 'Infects young developing fruits, mainly in the rainy season. Scabbed fruits are misshapen and downgraded, but the flesh is usually not affected.',
    symptoms: [
      'Grayish-brown spots with a dark, irregular margin',
      'As spots enlarge, the skin cracks and becomes corky',
      'Misshapen fruit with an unsightly surface',
    ],
    prevention: [
      'Follow the same protection used against anthracnose.',
      'Prune after harvest to increase ventilation and reduce humidity inside the canopy.',
      'Collect and burn trash, and bag fruits.',
    ],
    actions: [
      'Sort scabbed fruit for local sale or processing.',
      'In scab-prone areas, registered fungicides are sprayed during the young fruit stage (about 35 to 50 days after flower induction); confirm with your agriculturist.',
    ],
    sources: ['BAFS'],
  },
  'Stem End Rot': {
    name: 'Stem-end rot',
    status: 'disease',
    cause: 'Fungi (mainly Lasiodiplodia theobromae, "Diplodia")',
    summary: 'A post-harvest soft rot that starts at the stalk (pedicel) end and spreads quickly in warm, moist conditions.',
    symptoms: [
      'Dark lesion around the stalk end after harvest',
      'The area spreads and turns dark brown to purplish black',
      'Tissue becomes watery and smells unpleasant (soft rot)',
    ],
    prevention: [
      'Harvest with about 1 to 2 cm of stalk attached; fruits without a stalk rot more often.',
      'Remove and burn dead twigs, bark and other trash on and under the tree.',
      'Handle fruits carefully to avoid wounds.',
    ],
    actions: [
      'Discard rotting fruit and keep it away from healthy fruit.',
      'Follow the anthracnose management practices, which also reduce stem-end rot.',
      'Post-harvest hot water treatment of newly harvested fruit helps (about 52 to 55 °C for about 10 minutes, then cool and air-dry).',
    ],
    sources: ['BAFS', 'NHB'],
  },
});

// Grades follow the Codex/UNECE mango standard classes used by the dataset's authors.
export const GRADE = localize('GRADE', {
  Extra_Class: {
    name: 'Extra Class',
    label: 'Excellent',
    status: 'healthy',
    summary: 'Superior quality. The skin is clean with no visible defects, bruises or disease spots. Suitable for export or premium market.',
  },
  Class_I: {
    name: 'Class I',
    label: 'Good',
    status: 'warn',
    summary: 'Good quality with slight defects in shape, color or small skin marks. Flesh is not affected. Suitable for regular market.',
  },
  Class_II: {
    name: 'Class II',
    label: 'Fair / Damaged',
    status: 'disease',
    summary: 'Visible skin defects: dark patches, bruises, scars or possible disease spots. Sell locally, process, or discard if rotting.',
  },
});

// Ripeness stages, in order from least to most ripe. Keys match web/models/ripeness/labels.json.
export const RIPENESS = localize('RIPENESS', {
  Unripe: { name: 'Unripe', local: 'Hilaw', summary: 'Deep green skin with no yellowing.' },
  Early_ripe: { name: 'Early ripe', local: 'Manibalang', summary: 'Mostly green with the first yellow tint.' },
  Partly_ripe: { name: 'Partly ripe', local: 'Halos hinog', summary: 'Yellow-green skin, starting to soften.' },
  Ripe: { name: 'Ripe', local: 'Hinog', summary: 'Mostly yellow skin, sweet and soft.' },
});

// Harvest readiness (paper: FR7 and Table V). The ripeness model sees skin colour only, so each
// colour stage is mapped to the paper's maturity categories using the BAFS maturity indices.
// A photo cannot separate an immature green fruit from a mature-green one, so green fruit gets a
// re-check interval. Approximate; finalize with agricultural specialists (paper, Table V note).
export const HARVEST = localize('HARVEST', {
  Unripe: {
    stage: 'Immature',
    when: 'Not yet ready',
    eta: 'Check again in about 3 days',
    message: 'Not yet ready for harvest; continue monitoring. Harvest when the shoulders are full and a yellow-green color appears near the stalk.',
    status: 'warn',
  },
  Early_ripe: {
    stage: 'Mature',
    when: 'Ready for harvest',
    eta: 'Now',
    message: 'Ready for harvest. This mature-green stage is the best time to pick for selling or transport: the fruit ripens in a few days and is less attractive to fruit flies.',
    status: 'healthy',
  },
  Partly_ripe: {
    stage: 'Mature (ripening)',
    when: 'Harvest now',
    eta: 'Now',
    message: 'Ready for harvest now; the fruit is already ripening and will be ripe in about 1 to 3 days.',
    status: 'healthy',
  },
  Ripe: {
    stage: 'Ripe',
    when: 'Harvest now',
    eta: 'Now',
    message: 'Harvest immediately: the fruit is ripe. Eat or sell within 2 to 3 days; ripe fruit attracts fruit flies and bruises easily.',
    status: 'warn',
  },
});

// BAFS maturity indices, shown with every harvest estimate.
export const MATURITY_CHECKS = localize('MATURITY_CHECKS', [
  'Shoulders flattened or expanded, and full cheeks.',
  'A powdery "bloom" on the skin.',
  'Yellow-green color near the stalk and yellowing pulp.',
  'In a 1% salt solution (100 g salt in 10 L of water), 70 to 75% of the fruits sink.',
  'Days after flower induction: 105 to 115 in season, 120 to 130 off season.',
]);

export const VARIETY = {
  'Anwar Ratool': 'Small, very sweet Pakistani mango with fiberless flesh.',
  'Chaunsa (Black)': 'Late-season Chaunsa with darker skin and rich aroma.',
  'Chaunsa (Summer Bahisht)': 'Large Chaunsa type, sweet and juicy.',
  'Chaunsa (White)': 'Pale-skinned Chaunsa with sweet, aromatic flesh.',
  Dosehri: 'Elongated, medium-sized variety with thin skin.',
  Fajri: 'Large, oval, late-season variety.',
  Langra: 'Green-skinned even when ripe; tangy-sweet flavor.',
  Sindhri: 'Large, long, bright-yellow variety from Sindh.',
};

export const STATUS_TEXT = localize('STATUS_TEXT', {
  healthy: 'Healthy',
  warn: 'Minor issues',
  disease: 'Disease',
  pest: 'Pest damage',
  unsure: 'Not sure',
});
