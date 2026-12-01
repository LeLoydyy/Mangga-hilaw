// Cebuano (Bisaya) language pack.
//
// DRAFT: written without a native-speaker review. Before relying on it, have a native speaker and
// an agricultural technician check it (translations/review.csv lists every text side by side),
// then set `reviewed: true` so the app stops showing the draft notice.
//
// ui: interface text, keyed by the English text in the code; {placeholders} and <b> tags must stay.
// knowledge: recommendation content, same names and keys as js/knowledge.js. Disease names stay in
// English, as agricultural offices use them. Run `node tests/check_translations.mjs` after editing.

export default {
  reviewed: false,

  ui: {
    // header and navigation
    'Mango Health Monitor': 'Monitor sa Panglawas sa Mangga',
    'AgriVision home': 'Unang panid sa AgriVision',
    'About AgriVision': 'Mahitungod sa AgriVision',
    Back: 'Balik',
    Main: 'Panguna nga nabigasyon',
    Home: 'Home',
    'Start a scan': 'Sugdi ang scan',
    History: 'History',
    Datasets: 'Datasets',
    Language: 'Pinulongan',

    // general
    'Loading…': 'Nag-load…',
    'Something went wrong: {msg}': 'Adunay problema: {msg}',
    'Go home': 'Adto sa Home',
    'Scan not found.': 'Dili makita ang scan.',
    leaf: 'dahon',
    fruit: 'bunga',
    Leaf: 'Dahon',
    Fruit: 'Bunga',
    Leaves: 'Mga dahon',
    Fruits: 'Mga bunga',
    All: 'Tanan',
    'Mango leaf': 'Dahon sa mangga',
    'Mango fruit': 'Bunga sa mangga',
    Healthy: 'Himsog',
    'Scan again': 'Scan pag-usab',
    Delete: 'Papasa',
    'All scan types are now available offline.': 'Magamit na ang tanang klase sa scan bisan walay internet.',

    // home
    "Check your mango's health in seconds": 'Susiha ang panglawas sa inyong mangga sulod sa pipila ka segundo',
    'Photograph a mango leaf or fruit. The AI runs on your phone, even offline.':
      'Kuhai og litrato ang dahon o bunga sa mangga. Molihok ang AI sa inyong telepono, bisan walay internet.',
    'Scan a leaf': 'I-scan ang dahon',
    'Scan a fruit': 'I-scan ang bunga',
    'Monitoring summary': 'Katingbanan sa pagbantay',
    'Total scans': 'Tanang scan',
    'With issues': 'May problema',
    'Recent scans': 'Bag-ohay nga mga scan',
    'See all': 'Tan-awa tanan',
    'No scans yet. Take your first photo of a mango leaf or fruit to start monitoring.':
      'Wala pay scan. Kuhai og litrato ang usa ka dahon o bunga sa mangga aron magsugod sa pagbantay.',
    'Start scanning': 'Sugdi ang pag-scan',
    'Tips for accurate results': 'Mga tip para sa husto nga resulta',
    'Photograph <b>one</b> leaf or fruit, filling most of the frame.':
      'Kuhai og litrato ang <b>usa</b> ka dahon o bunga, nga mopuno sa kadaghanan sa frame.',
    'Use a <b>plain, light background</b> (paper, table). The models were trained this way.':
      'Gamit og <b>yano ug hayag nga background</b> (papel, lamesa). Ingon niini gibansay ang mga model.',
    'Use daylight; avoid blur, shadows and flash glare.': 'Gamita ang kahayag sa adlaw; likayi ang malabo, anino ug silaw sa flash.',

    // scan selection and scanner
    'What do you want to scan?': 'Unsa ang gusto ninyong i-scan?',
    'Choose fruit or leaf, then photograph one fruit or one leaf.':
      'Pilia kon bunga o dahon, dayon kuhai og litrato ang usa ka bunga o usa ka dahon.',
    'Healthy or diseased, possible disease, and harvest readiness':
      'Himsog o may sakit, posibleng sakit, ug kon andam na anihon',
    'Healthy or diseased, and the possible disease or pest': 'Himsog o may sakit, ug ang posibleng sakit o peste',
    'Scan mode': 'Klase sa scan',
    'Live camera preview': 'Live nga panan-aw sa camera',
    'Tap the white button to open your camera, or pick a photo from the Gallery.':
      'Pindota ang puti nga button aron maablihan ang camera, o pagpili og litrato gikan sa Gallery.',
    'Loading AI model…': 'Gi-load ang AI model…',
    Gallery: 'Gallery',
    'Choose a photo from the gallery': 'Pagpili og litrato gikan sa gallery',
    'Take photo': 'Kuha og litrato',
    'Take photo with the camera': 'Kuha og litrato gamit ang camera',
    'Detects: Anthracnose, Bacterial black spot, Cutting weevil, Die back, Gall midge, Powdery mildew, Sooty mold, or Healthy.':
      'Mailhan: Anthracnose, Bacterial black spot, Cutting weevil, Die back, Gall midge, Powdery mildew, Sooty mold, o Himsog.',
    'Detects: Anthracnose, Bacterial black spot, Scab, Stem-end rot, or Healthy. Also estimates harvest readiness from the maturity stage and grades quality.':
      'Mailhan: Anthracnose, Bacterial black spot, Scab, Stem-end rot, o Himsog. Banabanaon usab kon andam na anihon base sa yugto sa pagkahinog, ug hatagan og grado ang kalidad.',
    'Could not load the AI model: {msg}': 'Dili ma-load ang AI model: {msg}',
    'Camera permission was denied. Allow camera access in your browser settings, or use Gallery.':
      'Wala gitugotan ang paggamit sa camera. Tugoti ang camera sa settings sa inyong browser, o gamita ang Gallery.',
    'The camera is not available on this device. Use Gallery to pick a photo.':
      'Walay magamit nga camera niining device. Gamita ang Gallery aron makapili og litrato.',
    'Camera permission denied. You can still use Gallery.': 'Wala gitugotan ang camera. Mahimo gihapon gamiton ang Gallery.',
    'Camera unavailable: {msg}': 'Dili magamit ang camera: {msg}',
    'Camera is not ready yet.': 'Dili pa andam ang camera.',
    'Analyzing…': 'Gisusi…',
    'Analysis failed: {msg}': 'Wala nahuman ang pagsusi: {msg}',

    // "is this a mango?" check
    'This looks like a mango fruit': 'Morag bunga kini sa mangga',
    'This looks like a mango leaf': 'Morag dahon kini sa mangga',
    "This doesn't look like a mango leaf": 'Morag dili kini dahon sa mangga',
    "This doesn't look like a mango fruit": 'Morag dili kini bunga sa mangga',
    'The AI is {p} sure this photo shows a mango fruit, but you are in leaf mode.':
      '{p} ang kasiguroan sa AI nga bunga sa mangga ang anaa sa litrato, apan pagsusi sa dahon ang inyong gipili.',
    'The AI is {p} sure this photo shows a mango leaf, but you are in fruit mode.':
      '{p} ang kasiguroan sa AI nga dahon sa mangga ang anaa sa litrato, apan pagsusi sa bunga ang inyong gipili.',
    'The AI is {p} sure this is not a mango leaf or fruit. Photograph one mango leaf on a plain, light background.':
      '{p} ang kasiguroan sa AI nga dili kini dahon o bunga sa mangga. Kuhai og litrato ang usa ka dahon sa mangga sa yano ug hayag nga background.',
    'The AI is {p} sure this is not a mango leaf or fruit. Photograph one mango fruit on a plain, light background.':
      '{p} ang kasiguroan sa AI nga dili kini dahon o bunga sa mangga. Kuhai og litrato ang usa ka bunga sa mangga sa yano ug hayag nga background.',
    'Analyze as fruit': 'Susiha isip bunga',
    'Analyze as leaf': 'Susiha isip dahon',
    'Could not confirm a mango': 'Dili makumpirma kung mangga kini',
    'Take a clear photo of one mango fruit or leaf and try again.': 'Pagkuha og klarong litrato sa usa ka bunga o dahon sa mangga ug sulayi pag-usab.',
    Retake: 'Kuha pag-usab',

    // result
    Confidence: 'Kasiguroan',
    'Leaf scan': 'Scan sa dahon',
    'Fruit scan': 'Scan sa bunga',
    'analyzed in {s} s on this device': 'nasusi sulod sa {s} s niining device',
    "Confidence is the model's own score, not a guarantee.": 'Ang kasiguroan maoy kaugalingong iskor sa model, dili garantiya.',
    'Scanned mango {what}': 'Na-scan nga {what} sa mangga',
    'Photograph one {what} on a plain, light background.': 'Kuhai og litrato ang usa ka {what} sa yano ug hayag nga background.',
    'Move closer and use good daylight; avoid blur and shadows.':
      'Duol pa ug gamita ang maayong kahayag sa adlaw; likayi ang malabo ug may anino.',
    'Condition description': 'Paghulagway sa kahimtang',
    'Cause:': 'Hinungdan:',
    'Signs to look for': 'Mga timailhan nga pangitaon',
    'View recommendations': 'Tan-awa ang mga rekomendasyon',
    'Where the AI looked': 'Asa mitan-aw ang AI',
    'Heatmap of the areas of the photo that influenced the result':
      'Heatmap sa mga bahin sa litrato nga nakaapekto sa resulta',
    Less: 'Gamay',
    'More influence': 'Mas dakong epekto',
    'Red areas influenced the result the most. They should be on the spots, damage or skin of the {what}.':
      'Ang pula nga mga bahin ang labing nakaapekto sa resulta. Kinahanglan anaa kini sa mga tulbok, kadaot o panit sa {what}.',
    'If the red is mostly on the background, the AI may be judging the surface instead of the {what}: retake the photo on a plain surface and trust this result less.':
      'Kon ang kadaghanan sa pula anaa sa background, basin ang nawong sa gibutangan ang gitan-aw sa AI imbes ang {what}: kuhai pag-usab og litrato sa yano nga nawong ug ayaw kaayo saligi kining resulta.',
    'Top predictions': 'Mga nanguna nga tag-na',
    'Additional leaf health check': 'Dugang pagsusi sa panglawas sa dahon',
    'Expanded fruit disease check': 'Gipalapad nga pagsusi sa sakit sa prutas',
    'Diseased': 'Adunay sakit',
    'This additional model still needs independent field testing.': 'Kinahanglan pa og bulag nga pagsulay sa uma kining dugang nga modelo.',
    'Quality grade scores': 'Mga iskor sa grado sa kalidad',
    'Closest variety match': 'Labing duol nga variety',
    'The variety model only knows 8 Pakistani varieties from the dataset. Local varieties such as Carabao or Pico are not in the training data, so treat this as a closest look-alike, not an identification.':
      'Walo (8) ka variety gikan sa Pakistan ra ang nahibal-an sa variety model. Wala sa training data ang mga lokal nga variety sama sa Carabao o Pico, busa isipa kini nga labing susama lamang, dili siguradong pag-ila.',
    'Quality grade': 'Grado sa kalidad',
    'Based on visible skin quality (Codex mango classes), not on taste or ripeness.':
      'Base sa makitang kalidad sa panit (mga klase sa Codex para sa mangga), dili sa lami o pagkahinog.',

    // harvest readiness
    'Harvest readiness': 'Kaandam sa pag-ani',
    'Harvest guidance unavailable': 'Walay giya sa pag-ani',
    'Fruit health is uncertain. Inspect the fruit before making a harvest decision.': 'Dili sigurado ang kahimtang sa prutas. Susiha kini sa dili pa magdesisyon kon anihon.',
    'The additional model could not run. Scan again to retry.': 'Wala modagan ang dugang nga modelo. Pag-scan pag-usab aron mosulay pag-usab.',
    'Possible disease or decay. Inspect the fruit before making a harvest decision.': 'Posibleng adunay sakit o pagkadunot. Susiha ang prutas sa dili pa magdesisyon kon anihon kini.',
    'The ripeness estimate is too uncertain for harvest guidance. Try a clearer photo.': 'Dili igo ang kasigurohan sa banabana sa pagkahinog aron makahatag og giya sa pag-ani. Sulayi ang mas klarong litrato.',
    'Estimated time until harvest': 'Banabana nga panahon sa dili pa anihon',
    'Maturity stage: <b>{stage}</b> · skin colour {name}, {p}': 'Yugto sa edad: <b>{stage}</b> · kolor sa panit {name}, {p}',
    'Maturity stages from unripe to ripe': 'Mga yugto sa pagkahinog gikan hilaw hangtod hinog',
    'How to confirm the fruit is mature (BAFS)': 'Unsaon pagsiguro nga hustong edad na ang bunga (BAFS)',
    'Approximate: judged from skin colour only. Variety, weather and orchard practices also affect maturity. To be validated by agricultural specialists.':
      'Banabana lamang: base sa kolor sa panit. Makaapekto usab sa edad sa bunga ang variety, panahon ug pamaagi sa pag-atiman sa tanaman. Kinahanglan pa kining pamatud-an sa mga agricultural specialist.',

    // recommendations
    'Recommendations for this {what}': 'Mga rekomendasyon para niining {what}',
    'Photograph one {what} filling most of the frame, on a plain, light background, in daylight.':
      'Kuhai og litrato ang usa ka {what} nga mopuno sa kadaghanan sa frame, sa yano ug hayag nga background, sa kahayag sa adlaw.',
    'If the problem looks serious or spreads, show the {what} to your Municipal Agriculture Office or an agricultural technician.':
      'Kon morag grabe o mokaylap ang problema, ipakita ang {what} sa inyong Municipal Agriculture Office o sa usa ka agricultural technician.',
    'Maintenance tips': 'Mga tip sa pag-atiman',
    'Preventive measures': 'Mga lakang sa paglikay',
    'Tips and suggested actions': 'Mga tip ug gisugyot nga buhaton',
    Harvest: 'Pag-ani',
    Sources: 'Mga tinubdan',
    'These recommendations are for information only, may not cover every situation, and should be confirmed with agricultural specialists. AgriVision is a supplementary decision-support tool, not a replacement for professional diagnosis.':
      'Kini nga mga rekomendasyon para sa impormasyon lamang, mahimong dili masakop ang tanang sitwasyon, ug kinahanglan kumpirmahon sa mga agricultural specialist. Ang AgriVision usa ka pangtabang nga himan sa paghukom, dili puli sa propesyonal nga pagsusi.',
    'Back to result': 'Balik sa resulta',
    'This translation is a draft and has not yet been checked by a native speaker. If anything is unclear, read it in English.':
      'Draft pa lamang kini nga hubad ug wala pa masusi sa lumad nga mamumulong. Kon adunay dili klaro, basaha kini sa English.',
    'Show in English': 'Ipakita sa English',

    // history
    'Scan history': 'History sa scan',
    'Clear all': 'Papasa tanan',
    'Filter scans': 'Salaa ang mga scan',
    'Search scans by result': 'Pangitaa ang scan pinaagi sa resulta',
    'Search results, e.g. Anthracnose': 'Pangitaa ang resulta, pananglitan Anthracnose',
    'No scans match your search.': 'Walay scan nga mohaum sa inyong gipangita.',
    'No scans yet.': 'Wala pay scan.',
    'No leaf scans yet.': 'Wala pay scan sa dahon.',
    'No fruit scans yet.': 'Wala pay scan sa bunga.',
    'History is stored only on this device.': 'Niining device ra gitipigan ang history.',
    'Delete this scan?': 'Papason kining scan?',
    'Scan deleted': 'Napapas ang scan',
    'Delete all scan history on this device?': 'Papason ang tanang history sa scan niining device?',
    'History cleared': 'Napapas ang history',

    // datasets
    'could not load dataset information (HTTP {status})': 'dili ma-load ang impormasyon sa dataset (HTTP {status})',
    'Datasets & models': 'Datasets ug mga model',
    'Every model is trained on a mango photo dataset and evaluated on a held-out test set it never saw during training. Augmented copies and near-duplicate photos are kept in the same split to avoid inflated scores.':
      'Ang matag model gibansay sa usa ka dataset sa mga litrato sa mangga ug gisulayan sa lahi nga test set nga wala niini makita samtang gibansay. Gihiusa sa usa ka bahin ang mga augmented nga kopya ug hapit managsama nga mga litrato aron dili motaas sa sayop ang iskor.',
    'Filter datasets': 'Salaa ang datasets',
    'No datasets in this category.': 'Walay dataset niini nga kategorya.',
    'Shooting sessions per class: {sessions} over {days} day(s). Test photos come from the same sessions as training photos, so test accuracy is optimistic for photos taken elsewhere.':
      'Mga sesyon sa pagkuha og litrato matag klase: {sessions} sulod sa {days} ka adlaw. Gikan sa samang sesyon ang mga test photo ug training photo, busa mahimong mas taas ang test accuracy kaysa sa mga litrato nga gikuha sa laing lugar.',
    'Mango check': 'Pagsusi kon mangga',
    'Not used in scans: it only knows 8 Pakistani varieties, not Philippine ones.':
      'Dili gigamit sa scan: 8 ka variety gikan sa Pakistan ra ang nahibal-an niini, dili ang mga variety sa Pilipinas.',
    'Source not recorded': 'Walay natala nga tinubdan',
    'Test accuracy': 'Test accuracy',
    'Macro F1': 'Macro F1',
    'Test images': 'Mga test image',
    'Model not trained yet.': 'Wala pa nabansay ang model.',
    'Images per class ({n} total)': 'Litrato matag klase ({n} tanan)',
    'Data quality checks': 'Pagsusi sa kalidad sa datos',
    'Unique source photos: {n} ({copies} augmented copies)': 'Lahi-lahing orihinal nga litrato: {n} ({copies} ka augmented nga kopya)',
    'Corrupt files: {n}': 'Guba nga file: {n}',
    'Exact duplicates: {n} sets ({cross} across classes)': 'Eksaktong duplicate: {n} ka set ({cross} sa lahi nga klase)',
    'Near-duplicate pairs: {n} ({cross} across classes)': 'Hapit managsama nga pares: {n} ({cross} sa lahi nga klase)',
    'Common image sizes: {sizes}': 'Kasagarang gidak-on sa litrato: {sizes}',
    'Model & evaluation': 'Model ug pagsusi',
    '{arch}, input {size}×{size}': '{arch}, input {size}×{size}',
    'Split (train/val/test): {train} / {val} / {test}, seed {seed}': 'Bahin (train/val/test): {train} / {val} / {test}, seed {seed}',
    'Trained {date}': 'Gibansay niadtong {date}',
    Class: 'Klase',
    Precision: 'Precision',
    Recall: 'Recall',
    'Where the model looks (Grad-CAM) on held-out test photos. Red = most influence on the prediction.':
      'Asa motan-aw ang model (Grad-CAM) sa lahi nga mga test photo. Pula = labing dakong epekto sa tag-na.',
    'Grad-CAM heatmaps for {title}': 'Grad-CAM heatmap para sa {title}',
    'Tap to open full size.': 'Pindota aron maablihan sa tibuok gidak-on.',
    'Confusion matrix (rows = actual, columns = predicted)': 'Confusion matrix (laray = tinuod nga klase, kolum = tag-na)',

    // about
    'AgriVision: Mango Fruit and Leaf Health Monitoring System': 'AgriVision: Mango Fruit and Leaf Health Monitoring System',
    'A mobile application that lets you scan a mango fruit or leaf and uses AI-based image classification to tell whether it is healthy or diseased. When a disease is detected it shows the possible disease with tips, preventive measures and suggested treatment actions; when healthy, maintenance tips. For fruits it also estimates harvest readiness.':
      'Usa ka mobile application nga motugot kaninyo sa pag-scan sa bunga o dahon sa mangga ug mogamit og AI-based image classification aron mahibaloan kon himsog ba kini o may sakit. Kon adunay nakitang sakit, ipakita niini ang posibleng sakit uban ang mga tip, lakang sa paglikay ug gisugyot nga tambal; kon himsog, mga tip sa pag-atiman. Para sa bunga, banabanaon usab niini kon andam na ba anihon.',
    'For anyone who takes care of mango trees: farmers, growers, home gardeners and students.':
      'Para sa bisan kinsa nga nag-atiman og kahoy nga mangga: mga mag-uuma, nagtanom, nag-atiman sa nataran ug mga estudyante.',
    'How it works': 'Unsaon kini paglihok',
    '<b>Input:</b> a photo of a mango fruit or leaf, captured with the camera or chosen from the gallery.':
      '<b>Input:</b> litrato sa bunga o dahon sa mangga, gikuha gamit ang camera o gipili gikan sa gallery.',
    '<b>Image preprocessing:</b> the photo is resized and normalized on your phone.':
      '<b>Pag-andam sa litrato:</b> gamayon ug ayohon (normalize) ang litrato sa inyong telepono.',
    '<b>AI classification:</b> MobileNetV3 models (ONNX Runtime Web) check that it is a mango, then predict the health condition and, for fruits, the maturity stage. Photos never leave your phone.':
      '<b>Pagklasipikar sa AI:</b> susihon sa mga MobileNetV3 model (ONNX Runtime Web) kon mangga ba kini, dayon tagnaon ang kahimtang sa panglawas ug, para sa bunga, ang yugto sa pagkahinog. Dili mogawas sa inyong telepono ang mga litrato.',
    '<b>Recommendation component:</b> the result is matched with condition information, preventive measures, tips and suggested actions (based on BAFS and NHB guidance), and the maturity stage with a harvest estimate.':
      '<b>Bahin sa rekomendasyon:</b> itugma ang resulta sa impormasyon bahin sa kahimtang, mga lakang sa paglikay, mga tip ug gisugyot nga buhaton (base sa giya sa BAFS ug NHB), ug sa yugto sa pagkahinog uban ang banabana sa ani.',
    '<b>Output:</b> the possible condition, its description, recommendations and, for fruits, harvest readiness. Scans are kept in your on-device history.':
      '<b>Output:</b> ang posibleng kahimtang, ang paghulagway niini, mga rekomendasyon ug, para sa bunga, kon andam na ba anihon. Gitipigan ang mga scan sa history sa inyong device.',
    Limitations: 'Mga limitasyon',
    'Leaf images in the training set are single leaves on plain backgrounds; photos of whole trees are not supported.':
      'Ang mga litrato sa dahon sa training set usa ra ka dahon sa yano nga background; dili suportado ang litrato sa tibuok kahoy.',
    'Supports mango fruits and leaves only. Fruit: Anthracnose, Bacterial black spot, Scab, Stem-end rot. Leaf: Anthracnose, Bacterial black spot, Cutting weevil, Die back, Gall midge, Powdery mildew, Sooty mold. Other problems may be shown as the closest of these.':
      'Bunga ug dahon sa mangga lamang ang suportado. Bunga: Anthracnose, Bacterial black spot, Scab, Stem-end rot. Dahon: Anthracnose, Bacterial black spot, Cutting weevil, Die back, Gall midge, Powdery mildew, Sooty mold. Ang ubang problema mahimong ipakita isip labing duol niini.',
    'Fruit photos in the training sets are single fruits on plain backgrounds, mostly from India and Pakistan.':
      'Ang mga litrato sa bunga sa training set usa ra ka bunga sa yano nga background, kasagaran gikan sa India ug Pakistan.',
    'Variety is not identified: the only variety dataset has 8 Pakistani varieties, not Carabao, Pico or other local ones.':
      'Dili mailhan ang variety: ang bugtong variety dataset adunay 8 ka variety gikan sa Pakistan, dili Carabao, Pico o ubang lokal nga variety.',
    'Ripeness is judged from skin colour only. Varieties that stay green when ripe can be rated less ripe than they are.':
      'Base lamang sa kolor sa panit ang pagkahinog. Ang mga variety nga magpabilin nga lunhaw bisan hinog na mahimong isulti nga mas hilaw kaysa sa tinuod.',
    'Accuracy can be affected by lighting, camera quality, image orientation and clarity.':
      'Ang katukma mahimong maapektuhan sa kahayag, kalidad sa camera, direksyon sa litrato ug sa katin-aw niini.',
    'The harvest estimate is approximate: variety, weather and orchard practices also affect maturity.':
      'Banabana lamang ang panahon sa ani: makaapekto usab ang variety, panahon ug pamaagi sa pag-atiman sa tanaman.',
    'No laboratory, soil or chemical testing is done. Recommendations are for information only and should be confirmed with agricultural specialists before chemical treatments are applied.':
      'Walay pagsusi sa laboratoryo, yuta o kemikal. Ang mga rekomendasyon para sa impormasyon lamang ug kinahanglan kumpirmahon sa mga agricultural specialist sa dili pa mogamit og kemikal.',
    'AgriVision gives a preliminary assessment and does not replace professional diagnosis by agricultural specialists.':
      'Ang AgriVision naghatag og inisyal nga pagsusi ug dili kini puli sa propesyonal nga pagsusi sa mga agricultural specialist.',
    'The app is shown in {language}.': 'Gipakita ang app sa {language}.',
    'Change language': 'Usba ang pinulongan',

    // language screen
    'Draft translation': 'Draft nga hubad',
    'Choose the language for the app. Disease names stay in English, as used by agricultural offices.':
      'Pilia ang pinulongan sa app. Magpabilin sa English ang mga ngalan sa sakit, sama sa gigamit sa mga opisina sa agrikultura.',
    'The Filipino and Cebuano translations are drafts and have not yet been checked by native speakers. Recommendations about chemicals, doses and timing should always be confirmed with your Municipal Agriculture Office.':
      'Draft pa lamang ang mga hubad sa Filipino ug Cebuano ug wala pa masusi sa mga lumad nga mamumulong niini. Ang mga rekomendasyon bahin sa kemikal, gidaghanon ug panahon sa paggamit kinahanglan kanunay kumpirmahon sa inyong Municipal Agriculture Office.',

    // model download, in-app browsers
    'Downloading AI models… {p} (first time only)':
      'Nag-download sa mga AI model… {p} (sa unang higayon lamang)',
    'Getting the AI ready…':
      'Giandam ang AI…',
    'You opened AgriVision inside Messenger or Facebook, so the AI may download again every time and scans are slower. Tap the menu (⋯) and choose "Open in browser" (Chrome).':
      'Giablihan nimo ang AgriVision sulod sa Messenger o Facebook, busa mahimong mag-download pag-usab ang AI matag abli ug mas hinay ang pag-scan. I-tap ang menu (⋯) ug pilia ang "Open in browser" (Chrome).',
    // compact result screen, datasets note
    'Likely {name}': 'Lagmit {name}',
    'Possibly {name}': 'Basin {name}',
    'High confidence': 'Taas ang kasiguroan',
    'Medium confidence': 'Tunga-tunga ang kasiguroan',
    'About': 'Mahitungod',
    'Confirm this result first': 'Kumpirmaha una kining resulta',
    'The AI is not very sure about this result. Retake the photo, and confirm with an agricultural technician before using any chemical.':
      'Dili kaayo sigurado ang AI niining resulta. Kuhaa pag-usab ang hulagway, ug kumpirmaha sa usa ka agricultural technician sa dili pa mogamit og bisan unsang kemikal.',
    'How to get a surer result': 'Unsaon pagkuha og mas sigurado nga resulta',
    'Retake photo': 'Kuhaa pag-usab ang hulagway',
    'Place the leaf inside the frame, on plain paper':
      'Ibutang ang dahon sulod sa frame, ibabaw sa yano nga papel',
    'Place the mango inside the frame, on plain paper':
      'Ibutang ang mangga sulod sa frame, ibabaw sa yano nga papel',
    'Enlarge photo': 'Padak-a ang hulagway',
    'Low confidence': 'Ubos ang kasiguroan',
    'Measured on photos from the same dataset, not on your own photos. Expect lower accuracy in the field.':
      'Gisukod gamit ang mga hulagway gikan sa parehas nga dataset, dili sa imong kaugalingong mga hulagway. Paabota nga mas ubos ang katukma sa uma.',
  },

  knowledge: {
    SOURCES: {
      BAFS: 'BAFS (2025). Explanatory Manual on Good Agricultural Practices for Mango, Dept. of Agriculture, Philippines.',
      NHB: 'National Horticulture Board (India). Mango diseases.',
      GENERAL: 'Kinatibuk-ang giya sa pag-atiman sa mangga (wala sa BAFS manual); kumpirmaha sa inyong agriculturist.',
    },

    CHEMICAL_NOTE: 'Sa dili pa mogamit og bisan unsang kemikal, kumpirmaha una ang produkto, gidaghanon (dose) ug panahon sa paggamit sa inyong Municipal Agriculture Office o sa usa ka agricultural specialist, ug gamita lamang ang mga produkto nga rehistrado sa Pilipinas.',

    LEAF: {
      Healthy: {
        name: 'Himsog nga dahon',
        summary: 'Walay nakitang timailhan sa sakit o peste. Lunhaw, buo, ug walay tulbok, bukol (gall), samad o tabon ang dahon.',
        prevention: [
          'Pul-ongi ang kahoy human sa ani aron makuha ang patay ug dasok nga mga sanga ug makasulod ang kahayag ug hangin.',
          'Tigoma ug sunoga ang nangahulog nga dahon ug basura ilalom sa kahoy aron makuha ang tinubdan sa sakit.',
        ],
        tips: [
          'Susiha matag semana ang bag-ong turok nga mga dahon; kadaghanan sa sakit ug peste sa dahon moatake sa bag-ong turok.',
          'Abonohi ug bisbisi ang kahoy panahon sa ting-init aron magpabiling himsog ug kusgan.',
          'Padayona ang regular nga pagbantay ug pag-atiman sa kahoy.',
        ],
      },
      Anthracnose: {
        name: 'Anthracnose',
        cause: 'Fungus (Colletotrichum gloeosporioides)',
        summary: 'Ang labing grabe nga sakit sa mangga sa Pilipinas nga gikan sa fungus. Mokaylap kini kon basa ug alimuot ang panahon, ug moatake usab sa bulak (blossom blight) ug bunga.',
        symptoms: [
          'Dili patas nga kape nga mga tulbok sa batan-ong dahon',
          'Ang hamtong nga dahon mangiwi ug magkabuslot ("shot holes") nga lainlain ang porma ug gidak-on',
          'Nangitom ug nalaya nga mga bulak, ug kape hangtod itom nga lubog nga tulbok sa bunga',
        ],
        prevention: [
          'Siguroha nga makasulod ang kahayag ug molibot ang hangin sa matag kahoy pinaagi sa pagpul-ong.',
          'Tigoma ug sunoga ang basura ug nangahulog nga dahon aron makunhuran ang tinubdan sa sakit.',
          'Abonohi ug patubigi ang mga kahoy aron mokusog kini.',
        ],
        actions: [
          'Pul-ongi ug sunoga ang mga sanga nga may sakit uban sa nangahulog nga dahon.',
          'Kon mogawas ang bag-ong turok sa panahon sa ulan, panalipdi kini gamit ang rehistradong contact fungicide. Sumala sa BAFS, ayaw gamita ang systemic fungicide sa bag-ong turok.',
          'Panalipdi ang mga bulak ug nagdako nga bunga gamit ang rehistradong protectant fungicide sumala sa tambag sa inyong agriculturist.',
        ],
      },
      'Bacterial Canker': {
        name: 'Bacterial black spot',
        cause: 'Bacteria (Xanthomonas campestris pv. mangiferaeindicae), gitawag usab nga bacterial canker',
        summary: 'Sakit nga gikan sa bacteria sa dahon, sanga ug bunga, nga mokaylap pinaagi sa pisik sa ulan, hangin ug samad. Kon grabe, mangalarag ang mga dahon ug bunga.',
        symptoms: [
          'Gagmay, morag basa (water-soaked) ug dili patas nga mga tulbok sa dahon',
          'Ang mga tulbok magtapo ug mahimong buko-buko ug itom nga samad (canker), kasagaran adunay dalag nga ngilit',
          'Ang grabe nga apektadong dahon modalag ug mahulog; parehas nga itom nga samad sa mga sanga ug batan-ong bunga',
        ],
        prevention: [
          'Likayi nga masamaran ang dahon, sanga ug bunga; pagtanom og windbreak (panalipod sa hangin) sa mahanginon nga lugar.',
          'Limpyohi (disinfect) ang mga gamit sa pagpul-ong sa matag putol aron dili madala ang bacteria gikan sa usa ka kahoy ngadto sa lain.',
        ],
        actions: [
          'Putla ug sunoga ang mga sanga nga may sakit ug ang mga dahon nga daghang tulbok.',
          'Bantayi ang bag-ong sintomas; sa ubang nasod nag-ispray sila og produkto nga may copper o antibiotic, busa pangutana sa agricultural personnel kon unsang rehistradong produkto ang gamiton.',
        ],
      },
      'Cutting Weevil': {
        name: 'Kadaot sa leaf-cutting weevil',
        cause: 'Insekto (Deporaus marginatus)',
        summary: 'Ang hamtong nga mga weevil mangitlog sa humok ug batan-ong dahon, dayon putlon kini duol sa punoan sa dahon. Ang batan-ong kahoy mahimong mawad-an sa kadaghanan sa bag-ong turok.',
        symptoms: [
          'Batan-ong dahon nga limpyo ang pagkaputol, morag gigunting',
          'Daghang naputol nga dahon sa yuta ilalom sa kahoy',
          'Makita ang kadaot sa bag-o, mapula-pula o humok nga turok',
        ],
        prevention: [
          'Susiha pag-ayo ang mga kahoy matag sugod sa bag-ong pagturok sa dahon.',
          'Hinloi ang ilalom sa kahoy, walay nangahulog nga dahon ug basura.',
        ],
        actions: [
          'Tigoma ug gub-a ang nangahulog nga naputol nga dahon; anaa niini ang mga itlog ug ulod.',
          'Kon grabe ang kadaot, pangutana sa inyong agriculturist bahin sa husto nga panahon sa pag-ispray og insecticide samtang nagturok ang kahoy.',
        ],
      },
      'Die Back': {
        name: 'Die back',
        cause: 'Fungus (Lasiodiplodia theobromae)',
        summary: 'Mamala ang mga sanga gikan sa tumoy paingon sa sulod, mao nga morag nasunog ang kahoy. Ang samang fungus maoy hinungdan sa stem-end rot sa bunga.',
        symptoms: [
          'Pagbag-o sa kolor ug pag-itom sa panit sa sanga',
          'Mokape ang mga dahon, mokulot pataas ang ngilit, ug mangahulog',
          'Mangunot ug mamatay ang mga sanga; mahimong mogawas ang dalag-kape nga duga (gum) sa mga sanga',
        ],
        prevention: [
          'Kuhaa ug sunoga ang patay nga sanga, panit sa kahoy ug ubang basura nga gipuy-an sa fungus.',
          'Pabilina nga himsog ang mga kahoy pinaagi sa husto nga pag-abono ug pagbisbis.',
        ],
        actions: [
          'Pul-ongi ang sanga nga may sakit mga 5 hangtod 8 cm (2 hangtod 3 ka pulgada) ubos sa apektadong bahin.',
          'Tabuni ang mga tumoy nga giputlan ug ispreyi ang kahoy og fungicide nga may copper sumala sa tambag sa inyong agriculturist.',
        ],
      },
      'Gall Midge': {
        name: 'Kadaot sa gall midge (cecid fly)',
        cause: 'Insekto: mango cecid fly / gall midge (Procontarinia spp.)',
        summary: 'Ang gagmay ug dalag nga ulod sa langaw modako sulod sa batan-ong dahon ug maghimo og mga bukol (gall). Ang samang peste maghimo og lingin ug lubog nga tulbok sa bunga.',
        symptoms: [
          'Daghang gagmay ug buko-buko nga bukol (gall) sa dahon',
          'Mangitom ang mga bukol; mangiwi ang mga dahon ug mahimong sayo nga mangahulog',
        ],
        prevention: [
          'Kuhaa ang mga sagbot, gagmay nga tanom, kahoykahoy ug gagmay nga kahoy ilalom sa mangga, diin nagpuyo ang hamtong nga mga langaw.',
          'Putosa ang mga bunga mga 40 ka adlaw human sa flower induction (kasingdako sa holen) aron mapanalipdan.',
        ],
        actions: [
          'Pul-ongi ang dasok nga mga sanga ug ang mga dahon nga may peste, labi na ang bag-ong turok.',
          'Tigoma ug ilabay sa husto ang mga bunga nga may peste.',
          'Mahimong mag-ispray og rehistradong insecticide hangtod 55 ka adlaw human sa flower induction; kumpirmaha sa inyong agriculturist.',
        ],
      },
      'Powdery Mildew': {
        name: 'Powdery mildew',
        cause: 'Fungus (Oidium mangiferae)',
        summary: 'Puti nga morag pulbos nga fungus sa dahon, bulak ug batan-ong bunga. Mograbe kini kon adunay ulan o gabon ug mas bugnaw ang gabii samtang namulak, ug mahimong hinungdan sa sayo nga pagkahulog sa bunga.',
        symptoms: [
          'Puti ug morag pulbos nga fungus sa dahon, tangkay sa bulak (panicle), bulak ug batan-ong bunga',
          'Sayo nga mangahulog ang apektadong mga bulak ug batan-ong bunga',
        ],
        prevention: [
          'Pul-ongi ang kahoy aron maayo ang dagan sa hangin ug kahayag sa sulod niini.',
          'Bantayi pag-ayo ang mga bulak (panicle) samtang namulak, labi na kon bugnaw ug gabon ang panahon.',
        ],
        actions: [
          'Kuhaa ang mga turok ug bulak nga grabe ang apekto.',
          'Kasagaran gigamit ang fungicide nga may sulfur, sugod sa paggawas sa bulak (panicle); pangayo og tambag bahin sa produkto ug iskedyul.',
        ],
      },
      'Sooty Mould': {
        name: 'Sooty mold',
        cause: 'Fungi nga motubo sa honeydew (tam-is nga hugaw) sa leafhopper, scale insect ug mealybug',
        summary: 'Itom ug morag pelus nga tabon nga motubo sa tam-is nga honeydew nga gibilin sa mga insekto nga mosuyop sa duga. Babagan niini ang kahayag sa dahon, pahuyangon ang kahoy ug ipaubos ang bili sa bunga.',
        symptoms: [
          'Itom ug morag pelus nga tabon sa ibabaw sa dahon (usahay sa bunga)',
          'Adunay leafhopper, scale insect, mealybug o hulmigas sa kahoy',
        ],
        prevention: [
          'Kontrola ang mga insekto nga naghimo og honeydew (leafhopper, scale insect, mealybug).',
          'Putosa ang limpyo nga mga bunga gamit ang angay nga putos.',
        ],
        actions: [
          'Pul-ongi ang apektadong mga sanga ug gub-a dayon.',
          'Kontrola ang mga insekto nga tinubdan sa honeydew; mawala ang pagkaon sa agup-op. Pangutana sa inyong agriculturist bahin sa rehistradong insecticide kon daghan ang insekto.',
        ],
      },
    },

    FRUIT_DISEASE: {
      Healthy: {
        name: 'Himsog nga bunga',
        summary: 'Walay nakitang timailhan sa sakit sa panit. Limpyo ang bunga ug walay itom nga tulbok, liki, langib (scab) o dunot.',
        prevention: [
          'Putosa ang mga bunga 55 hangtod 60 ka adlaw human sa flower induction aron mapanalipdan sa peste ug sakit.',
          'Hinloi ang tanaman ug pul-ongi ang mga kahoy para sa kahayag ug hangin.',
        ],
        tips: [
          'Ani-a kon hustong edad na (105 hangtod 130 ka adlaw human sa flower induction) gikan 9 AM hangtod 3 PM, dili samtang nag-ulan, ug bilini og mga 2 cm nga tangkay sa bunga.',
          'Hinayhinay pagkupot ug likayi nga mabun-og ang bunga samtang nag-ani ug nagbiyahe.',
          'Padayona ang pagbantay sa pagdako sa bunga ug susiha ang gitipigang bunga matag adlaw o matag duha ka adlaw.',
        ],
      },
      Anthracnose: {
        name: 'Anthracnose',
        cause: 'Fungus (Colletotrichum gloeosporioides)',
        summary: 'Usa ka dakong problema human sa ani ug ang labing grabe nga sakit sa mangga sa Pilipinas nga gikan sa fungus. Kasagaran magsugod ang impeksyon sa kahoy kon ting-ulan, ug makita samtang mahinog ang bunga.',
        symptoms: [
          'Kape hangtod itom nga lubog nga tulbok sa panit sa bunga',
          'Magtapo ang mga tulbok ug mahimong dagkong itom nga patse samtang mahinog ang bunga',
          'Madunot ang unod sa ilalom (hard rot)',
        ],
        prevention: [
          'Siguroha nga makasulod ang kahayag ug molibot ang hangin sa matag kahoy.',
          'Tigoma ug sunoga ang basura aron makunhuran ang tinubdan sa sakit.',
          'Putosa ang mga bunga gamit ang angay nga putos.',
          'Panalipdi ang mga bulak ug nagdako nga bunga gamit ang rehistradong protectant fungicide sumala sa tambag.',
        ],
        actions: [
          'Ilain dayon ang bunga nga may sakit gikan sa himsog aron dili mokaylap ang dunot sa tipiganan.',
          'Gamita dayon ang mga bunga nga gamay ra ang apekto; ilabay ang mga bunga nga dunot na ang unod.',
          'Hot water treatment human sa ani: ituslob ang bag-ong naani nga bunga sa init nga tubig nga mga 52 hangtod 55 °C sulod sa mga 10 minutos, dayon pabugnawa sa nagdagayday nga tubig ug pauga sa hangin.',
        ],
      },
      'Bacterial Canker': {
        name: 'Bacterial black spot',
        cause: 'Bacteria (Xanthomonas campestris pv. mangiferaeindicae), gitawag usab nga bacterial canker',
        summary: 'Sakit nga gikan sa bacteria nga mokaylap pinaagi sa pisik sa ulan, hangin ug samad. Ang mga samad sa bunga mahimong mobuto ug mogawas ang makatakod nga pilit nga duga; hinungdan kini sa pagkahulog sa bunga ug pagkadunot sa tipiganan.',
        symptoms: [
          'Morag basa nga tulbok sa bunga nga mahimong itom-kape hangtod itom',
          'Buko-buko ug liki-liki nga samad nga mahimong mobuto ug mogawas ang duga',
        ],
        prevention: [
          'Likayi nga masamaran ang bunga; pagtanom og windbreak sa mahanginon ug maulanon nga lugar.',
          'Limpyohi (disinfect) ang mga gamit sa pagpul-ong ug ayaw ibilin sa tanaman ang mga bahin sa tanom nga may sakit.',
        ],
        actions: [
          'Kuhaa ug gub-a ang mga bunga nga may sakit; ayaw ibilin ilalom sa kahoy.',
          'Putla ang mga sanga ug dahon nga may sakit.',
          'Bantayi ang mga sintomas ug pangutana sa agricultural personnel bahin sa rehistradong ispray.',
        ],
      },
      Scab: {
        name: 'Mango scab',
        cause: 'Fungus (Elsinoë mangiferae)',
        summary: 'Moatake sa batan-ong nagdako nga bunga, labi na sa ting-ulan. Ang mga bunga nga may scab dili hapsay ang porma ug mous-os ang grado, apan kasagaran dili apektado ang unod.',
        symptoms: [
          'Abuhon-kape nga tulbok nga adunay itom ug dili patas nga ngilit',
          'Samtang modako ang mga tulbok, maliki ang panit ug mahimong gahi ug bagis (corky)',
          'Dili hapsay ang porma sa bunga ug bagis ang panit',
        ],
        prevention: [
          'Sunda ang samang panalipod nga gigamit batok sa anthracnose.',
          'Pul-ongi human sa ani aron molambo ang hangin ug mous-os ang kaumog sulod sa kahoy.',
          'Tigoma ug sunoga ang basura, ug putosa ang mga bunga.',
        ],
        actions: [
          'Ilain ang mga bunga nga may scab para ibaligya sa lokal o iproseso.',
          'Sa mga lugar nga kanunay ma-scab, mag-ispray og rehistradong fungicide samtang batan-on pa ang bunga (mga 35 hangtod 50 ka adlaw human sa flower induction); kumpirmaha sa inyong agriculturist.',
        ],
      },
      'Stem End Rot': {
        name: 'Stem-end rot',
        cause: 'Fungi (labi na ang Lasiodiplodia theobromae, "Diplodia")',
        summary: 'Humok nga pagkadunot human sa ani nga magsugod sa tumoy sa tangkay (pedicel) ug paspas mokaylap kon init ug umog.',
        symptoms: [
          'Itom nga samad palibot sa tumoy sa tangkay human sa ani',
          'Molapad kini nga bahin ug mahimong itom-kape hangtod lila-itom',
          'Mahimong tubigon ang unod ug baho (soft rot)',
        ],
        prevention: [
          'Ani-a nga adunay mga 1 hangtod 2 cm nga tangkay nga nakabit; mas kanunay madunot ang bunga nga walay tangkay.',
          'Kuhaa ug sunoga ang patay nga sanga, panit sa kahoy ug ubang basura sa kahoy ug ilalom niini.',
          'Hinayhinay pagkupot sa mga bunga aron dili masamaran.',
        ],
        actions: [
          'Ilabay ang dunot nga mga bunga ug ilayo sa himsog nga bunga.',
          'Sunda ang mga pamaagi batok sa anthracnose, nga makakunhod usab sa stem-end rot.',
          'Makatabang ang hot water treatment sa bag-ong naani nga bunga (mga 52 hangtod 55 °C sulod sa mga 10 minutos, dayon pabugnawa ug pauga sa hangin).',
        ],
      },
    },

    GRADE: {
      Extra_Class: {
        name: 'Extra Class',
        label: 'Labing maayo',
        summary: 'Labing taas nga kalidad. Limpyo ang panit ug walay makitang depekto, bun-og o tulbok sa sakit. Angay para sa export o premium nga merkado.',
      },
      Class_I: {
        name: 'Class I',
        label: 'Maayo',
        summary: 'Maayong kalidad nga adunay gamay nga depekto sa porma, kolor o gagmay nga marka sa panit. Dili apektado ang unod. Angay para sa regular nga merkado.',
      },
      Class_II: {
        name: 'Class II',
        label: 'Kasarangan / Nadaot',
        summary: 'Adunay makitang depekto sa panit: itom nga patse, bun-og, ulat o posibleng tulbok sa sakit. Ibaligya sa lokal, iproseso, o ilabay kon nadunot.',
      },
    },

    RIPENESS: {
      Unripe: { name: 'Hilaw', local: 'Hilaw', summary: 'Lawom nga lunhaw ang panit ug walay pagkadalag.' },
      Early_ripe: { name: 'Lagutmon', local: 'Lagutmon', summary: 'Kasagaran lunhaw pa nga adunay unang timaan sa dalag.' },
      Partly_ripe: { name: 'Hapit hinog', local: 'Hapit hinog', summary: 'Dalag-lunhaw ang panit ug nagsugod na sa paghumok.' },
      Ripe: { name: 'Hinog', local: 'Hinog', summary: 'Kasagaran dalag na ang panit, tam-is ug humok.' },
    },

    HARVEST: {
      Unripe: {
        stage: 'Dili pa hustong edad',
        when: 'Dili pa andam',
        eta: 'Susiha pag-usab human sa mga 3 ka adlaw',
        message: 'Dili pa andam anihon; padayon sa pagbantay. Ani-a kon puno na ang "abaga" sa bunga ug adunay dalag-lunhaw nga kolor duol sa tangkay.',
      },
      Early_ripe: {
        stage: 'Hustong edad na',
        when: 'Andam na anihon',
        eta: 'Karon',
        message: 'Andam na anihon. Kini nga yugto (mature green) ang labing maayong panahon sa pag-ani para ibaligya o ibiyahe: mahinog ang bunga sulod sa pipila ka adlaw ug dili kaayo duolon sa fruit fly.',
      },
      Partly_ripe: {
        stage: 'Hustong edad na (nahinog na)',
        when: 'Ani-a na karon',
        eta: 'Karon',
        message: 'Andam na anihon karon; nagsugod na sa pagkahinog ang bunga ug mahinog sulod sa mga 1 hangtod 3 ka adlaw.',
      },
      Ripe: {
        stage: 'Hinog',
        when: 'Ani-a na karon',
        eta: 'Karon',
        message: 'Ani-a dayon: hinog na ang bunga. Kan-a o ibaligya sulod sa 2 hangtod 3 ka adlaw; ang hinog nga bunga duolon sa fruit fly ug dali mabun-og.',
      },
    },

    MATURITY_CHECKS: [
      'Patag o milapad ang "abaga" sa bunga, ug puno ang aping.',
      'Adunay morag pulbos nga "bloom" sa panit.',
      'Dalag-lunhaw nga kolor duol sa tangkay ug nagdalag nga unod.',
      'Sa 1% nga tubig nga may asin (100 g nga asin sa 10 L nga tubig), 70 hangtod 75% sa mga bunga ang molunod.',
      'Adlaw human sa flower induction: 105 hangtod 115 kon in season, 120 hangtod 130 kon off season.',
    ],

    STATUS_TEXT: {
      healthy: 'Himsog',
      warn: 'Gamay nga problema',
      disease: 'May sakit',
      pest: 'Kadaot sa peste',
      unsure: 'Dili sigurado',
    },
  },
};
