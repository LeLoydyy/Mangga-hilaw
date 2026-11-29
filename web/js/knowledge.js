// What the app tells the user about each predicted class.
// Keys must match the folder names in the datasets (web/models/<task>/labels.json).
// Management advice is intentionally general: chemical products and doses depend on local
// regulations, so users are pointed to their agricultural office for specifics.

export const LEAF = {
  Healthy: {
    name: 'Healthy leaf',
    status: 'healthy',
    summary: 'No disease signs detected. The leaf looks green, intact and free of spots or coatings.',
    symptoms: [],
    actions: [
      'Keep monitoring new flushes of leaves every week.',
      'Maintain good pruning so sunlight and air reach the canopy.',
      'Apply balanced fertilizer and water during dry periods.',
    ],
  },
  Anthracnose: {
    name: 'Anthracnose',
    status: 'disease',
    cause: 'Fungus (Colletotrichum gloeosporioides)',
    summary: 'The most common mango disease. It spreads in wet, humid weather and also attacks flowers and fruit.',
    symptoms: [
      'Dark brown to black irregular spots on leaves',
      'Spots merge into large dead patches; centers may fall out (shot holes)',
      'Blackened flowers and dark sunken spots on fruit',
    ],
    actions: [
      'Prune and burn infected twigs and leaves; clear fallen leaves under the tree.',
      'Open up the canopy to improve airflow and speed drying.',
      'Protect new flushes and flowers with a registered fungicide (e.g. copper-based) as advised by your agriculturist.',
    ],
  },
  'Bacterial Canker': {
    name: 'Bacterial canker',
    status: 'disease',
    cause: 'Bacterium (Xanthomonas citri pv. mangiferaeindicae)',
    summary: 'A bacterial disease spread by rain splash, wind and wounds. It can also crack and rot fruit.',
    symptoms: [
      'Small water-soaked spots that become raised, black and angular',
      'Lesions often have a yellow halo and crack open',
      'Black cankers on twigs and star-shaped cracks on fruit',
    ],
    actions: [
      'Cut out and destroy infected twigs; disinfect pruning tools between cuts.',
      'Plant windbreaks and avoid wounding the tree.',
      'Copper-based sprays are commonly recommended; confirm with your agricultural office.',
    ],
  },
  'Cutting Weevil': {
    name: 'Leaf-cutting weevil damage',
    status: 'pest',
    cause: 'Insect (Deporaus marginatus)',
    summary: 'Adult weevils lay eggs in tender young leaves and then cut them near the base. Young trees can lose most new growth.',
    symptoms: [
      'Young leaves cut cleanly across, as if by scissors',
      'Many cut leaves on the ground under the tree',
      'Damage appears on new, reddish/soft leaf flushes',
    ],
    actions: [
      'Collect and destroy fallen cut leaves. They carry the eggs and larvae.',
      'Inspect trees closely whenever a new leaf flush starts.',
      'Ask your agriculturist about insecticide timing if damage is heavy.',
    ],
  },
  'Die Back': {
    name: 'Die back',
    status: 'disease',
    cause: 'Fungus (Lasiodiplodia theobromae)',
    summary: 'Twigs dry out from the tip backwards. Stress, wounds and poor nutrition make trees more susceptible.',
    symptoms: [
      'Leaves turn brown, curl and dry from the tip of the twig downwards',
      'Dark discoloration inside the twig; bark may split',
      'Gum oozing from branches',
    ],
    actions: [
      'Prune infected twigs several centimetres below the visibly dead part.',
      'Seal large cuts with a copper-based paste.',
      'Improve tree vigor with proper fertilization and watering.',
    ],
  },
  'Gall Midge': {
    name: 'Gall midge damage',
    status: 'pest',
    cause: 'Insect (Procontarinia spp.)',
    summary: 'Tiny fly larvae feed inside the leaf, forming warty galls. Heavy infestation reduces leaf area and flowering.',
    symptoms: [
      'Many small raised, wart-like bumps on the leaf',
      'Galls turn dark; leaves become distorted and may drop early',
    ],
    actions: [
      'Remove and destroy heavily galled leaves.',
      'Cultivate the soil under the canopy to expose pupae.',
      'Ask your agriculturist about control during bud burst and new flushes.',
    ],
  },
  'Powdery Mildew': {
    name: 'Powdery mildew',
    status: 'disease',
    cause: 'Fungus (Oidium mangiferae)',
    summary: 'Favored by cool, dry nights with humid mornings. Most damaging at flowering, when it can destroy the fruit set.',
    symptoms: [
      'White to grey powdery growth on leaves, flowers and young fruit',
      'Affected leaves curl and become brownish',
      'Flowers and tiny fruit drop',
    ],
    actions: [
      'Remove badly infected shoots and panicles.',
      'Sulfur-based fungicides are commonly used at flowering; follow product labels.',
      'Avoid excessive nitrogen that produces soft, susceptible growth.',
    ],
  },
  'Sooty Mould': {
    name: 'Sooty mould',
    status: 'disease',
    cause: 'Fungi (Capnodium and others) growing on insect honeydew',
    summary: 'A black fungal coating that grows on sugary honeydew left by sap-sucking insects. It blocks sunlight from the leaf.',
    symptoms: [
      'Black, velvety or papery coating on the upper leaf surface',
      'The coating can often be rubbed or peeled off',
      'Presence of hoppers, mealybugs, scales or ants nearby',
    ],
    actions: [
      'Control the insects that produce honeydew. That is the root cause.',
      'Control ants that protect these insects.',
      'A starch-solution spray can dry and peel off the coating on small trees.',
    ],
  },
};

// Fruit diseases. Keys match web/models/fruit_disease/labels.json (MangoDHDS class folders).
export const FRUIT_DISEASE = {
  Healthy: {
    name: 'Healthy fruit',
    status: 'healthy',
    summary: 'No disease signs detected on the skin. The fruit looks clean, without dark spots, cracks, scabs or rot.',
    symptoms: [],
    actions: [
      'Handle gently and avoid bruising during harvest and transport.',
      'Store in a cool, shaded, well-ventilated place away from damaged fruit.',
      'Keep checking stored fruit every day or two; rot can start after harvest.',
    ],
  },
  Anthracnose: {
    name: 'Anthracnose',
    status: 'disease',
    cause: 'Fungus (Colletotrichum gloeosporioides)',
    summary: 'The most common disease of mango fruit. Infection often starts on the tree in wet weather and shows up as the fruit ripens.',
    symptoms: [
      'Round, dark brown to black spots on the skin that become sunken',
      'Spots join into large black patches; streaks running down the fruit ("tear stain")',
      'The flesh underneath softens and rots as the fruit ripens',
    ],
    actions: [
      'Separate infected fruit from healthy fruit right away so the rot does not spread in storage.',
      'Use lightly affected fruit quickly; discard fruit with soft, rotting flesh.',
      'Postharvest hot-water treatment of the remaining fruit helps; ask your agriculturist for the right temperature and time.',
      'On the tree: prune for airflow, remove infected twigs and fallen fruit, and protect flowers and young fruit with a registered fungicide as advised.',
    ],
  },
  'Bacterial Canker': {
    name: 'Bacterial canker (fruit)',
    status: 'disease',
    cause: 'Bacterium (Xanthomonas citri pv. mangiferaeindicae)',
    summary: 'Also called bacterial black spot. A bacterial disease spread by rain splash, wind and wounds. Infected fruit cracks, oozes and often drops or rots early.',
    symptoms: [
      'Small water-soaked spots that turn raised, dark and corky',
      'Star-shaped cracks in the skin, sometimes with gum oozing out',
      'Spots often follow the path of water running down the fruit',
    ],
    actions: [
      'Remove and destroy infected fruit; do not leave it under the tree.',
      'Cut out infected twigs and disinfect pruning tools between cuts.',
      'Avoid wounding the fruit; windbreaks reduce spread in windy, rainy weather.',
      'Copper-based sprays are commonly recommended; confirm product and timing with your agricultural office.',
    ],
  },
  Scab: {
    name: 'Mango scab',
    status: 'disease',
    cause: 'Fungus (Elsinoë mangiferae)',
    summary: 'Infects young fruit and leaves in humid weather. It is mostly a skin (cosmetic) problem, but badly scabbed fruit sells poorly.',
    symptoms: [
      'Grey to brown, rough, corky (scabby) spots on the skin',
      'Spots may join and the skin can crack',
      'Young fruit may be misshapen; the flesh is usually not affected',
    ],
    actions: [
      'Sort scabbed fruit for local sale or processing; the flesh is normally fine to eat.',
      'Prune to open the canopy and remove infected leaves and twigs.',
      'Protect young fruit during humid periods with a registered fungicide as advised by your agriculturist.',
    ],
  },
  'Stem End Rot': {
    name: 'Stem-end rot',
    status: 'disease',
    cause: 'Fungi (mainly Lasiodiplodia theobromae; others possible)',
    summary: 'A postharvest rot that starts where the fruit was attached to the stalk and spreads quickly once the fruit ripens.',
    symptoms: [
      'Dark brown to black, soft area starting around the stem end',
      'The dark area spreads in a ring or downward over the fruit within days',
      'Flesh underneath turns brown and watery',
    ],
    actions: [
      'Discard rotting fruit and keep it away from healthy fruit.',
      'Harvest with a short piece of stalk left on and avoid wounding the stem end.',
      'Cool the fruit soon after harvest; hot-water treatment can help (ask your agriculturist for the right settings).',
      'Prune dead twigs on the tree; the same fungus causes die back.',
    ],
  },
};

// Grades follow the Codex/UNECE mango standard classes used by the dataset's authors.
export const GRADE = {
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
    actions: ['Sort away from Extra Class fruit.', 'Check small spots over the next days; anthracnose can start as small dark marks.'],
  },
  Class_II: {
    name: 'Class II',
    label: 'Fair / Damaged',
    status: 'disease',
    summary: 'Visible skin defects: dark patches, bruises, scars or possible disease spots (e.g. anthracnose or stem-end rot). Sell locally, process, or discard if rotting.',
    actions: [
      'Separate from good fruit so rot does not spread in storage.',
      'Inspect the tree for anthracnose; protect fruit with pre-harvest care and gentle handling.',
      'Use for processing (puree, dried mango) if the flesh is still sound.',
    ],
  },
};

// Ripeness stages, in order from least to most ripe. Keys match web/models/ripeness/labels.json.
// The training photos are single mangoes on white paper; "Early ripe" and "Partly ripe"
// are a reading of the dataset's file-name codes (ER, PR). Ripening times are typical values
// at room temperature and vary with variety and weather.
export const RIPENESS = {
  Unripe: {
    name: 'Unripe',
    local: 'Hilaw',
    summary: 'Deep green skin with no yellowing. Firm and sour: good for green-mango dishes, pickles (burong mangga) and eating with bagoong.',
    advice: 'If you want ripe fruit, store at room temperature away from sunlight. Mature green mangoes usually ripen within about a week.',
  },
  Early_ripe: {
    name: 'Early ripe',
    local: 'Manibalang',
    summary: 'Mostly green with the first yellow tint. The fruit has started to ripen but is still firm and tart.',
    advice: 'Good stage for harvesting and transport to market: it handles bruising well and ripens in a few days.',
  },
  Partly_ripe: {
    name: 'Partly ripe',
    local: 'Halos hinog',
    summary: 'Yellow-green skin, softening. Sweetness is developing.',
    advice: 'Will be fully ripe in 1 to 3 days at room temperature. Sell or use soon, and handle gently.',
  },
  Ripe: {
    name: 'Ripe',
    local: 'Hinog',
    summary: 'Mostly yellow skin, sweet and soft. Ready to eat.',
    advice: 'Eat or sell within 2 to 3 days. Refrigerate to slow further ripening; over-ripe fruit bruises and rots quickly.',
  },
};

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

export const STATUS_TEXT = {
  healthy: 'Healthy',
  warn: 'Minor issues',
  disease: 'Disease',
  pest: 'Pest damage',
  unsure: 'Not sure',
};
