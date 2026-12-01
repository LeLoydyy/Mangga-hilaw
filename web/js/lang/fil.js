// Filipino (Tagalog) language pack.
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
    'Mango Health Monitor': 'Monitor ng Kalusugan ng Mangga',
    'AgriVision home': 'Unang pahina ng AgriVision',
    'About AgriVision': 'Tungkol sa AgriVision',
    Back: 'Bumalik',
    Main: 'Pangunahing nabigasyon',
    Home: 'Home',
    'Start a scan': 'Magsimula ng scan',
    History: 'History',
    Datasets: 'Datasets',
    Language: 'Wika',

    // general
    'Loading…': 'Naglo-load…',
    'Something went wrong: {msg}': 'Nagkaroon ng problema: {msg}',
    'Go home': 'Pumunta sa Home',
    'Scan not found.': 'Hindi makita ang scan.',
    leaf: 'dahon',
    fruit: 'bunga',
    Leaf: 'Dahon',
    Fruit: 'Bunga',
    Leaves: 'Mga dahon',
    Fruits: 'Mga bunga',
    All: 'Lahat',
    'Mango leaf': 'Dahon ng mangga',
    'Mango fruit': 'Bunga ng mangga',
    Healthy: 'Malusog',
    'Scan again': 'Mag-scan muli',
    Delete: 'Burahin',
    'All scan types are now available offline.': 'Magagamit na ang lahat ng uri ng scan kahit walang internet.',

    // home
    "Check your mango's health in seconds": 'Alamin ang kalusugan ng inyong mangga sa loob ng ilang segundo',
    'Photograph a mango leaf or fruit. The AI runs on your phone, even offline.':
      'Kuhanan ng larawan ang dahon o bunga ng mangga. Gumagana ang AI sa inyong telepono, kahit walang internet.',
    'Scan a leaf': 'I-scan ang dahon',
    'Scan a fruit': 'I-scan ang bunga',
    'Monitoring summary': 'Buod ng pagbabantay',
    'Total scans': 'Kabuuang scan',
    'With issues': 'May problema',
    'Recent scans': 'Mga huling scan',
    'See all': 'Tingnan lahat',
    'No scans yet. Take your first photo of a mango leaf or fruit to start monitoring.':
      'Wala pang scan. Kuhanan ng larawan ang isang dahon o bunga ng mangga upang magsimulang magbantay.',
    'Start scanning': 'Magsimulang mag-scan',
    'Tips for accurate results': 'Mga tip para sa tamang resulta',
    'Photograph <b>one</b> leaf or fruit, filling most of the frame.':
      'Kuhanan ang <b>isang</b> dahon o bunga, na sumasakop sa halos buong frame.',
    'Use a <b>plain, light background</b> (paper, table). The models were trained this way.':
      'Gumamit ng <b>payak at maliwanag na background</b> (papel, mesa). Ganito sinanay ang mga model.',
    'Use daylight; avoid blur, shadows and flash glare.': 'Gumamit ng liwanag ng araw; iwasan ang malabo, anino at silaw ng flash.',

    // scan selection and scanner
    'What do you want to scan?': 'Ano ang gusto ninyong i-scan?',
    'Choose fruit or leaf, then photograph one fruit or one leaf.':
      'Piliin kung bunga o dahon, saka kuhanan ng larawan ang isang bunga o isang dahon.',
    'Healthy or diseased, possible disease, and harvest readiness':
      'Malusog o may sakit, posibleng sakit, at kung handa nang anihin',
    'Healthy or diseased, and the possible disease or pest': 'Malusog o may sakit, at ang posibleng sakit o peste',
    'Scan mode': 'Uri ng scan',
    'Live camera preview': 'Live na view ng camera',
    'Tap the white button to open your camera, or pick a photo from the Gallery.':
      'Pindutin ang puting button upang buksan ang camera, o pumili ng larawan mula sa Gallery.',
    'Loading AI model…': 'Nilo-load ang AI model…',
    Gallery: 'Gallery',
    'Choose a photo from the gallery': 'Pumili ng larawan mula sa gallery',
    'Take photo': 'Kumuha ng larawan',
    'Take photo with the camera': 'Kumuha ng larawan gamit ang camera',
    'Detects: Anthracnose, Bacterial black spot, Cutting weevil, Die back, Gall midge, Powdery mildew, Sooty mold, or Healthy.':
      'Natutukoy: Anthracnose, Bacterial black spot, Cutting weevil, Die back, Gall midge, Powdery mildew, Sooty mold, o Malusog.',
    'Detects: Anthracnose, Bacterial black spot, Scab, Stem-end rot, or Healthy. Also estimates harvest readiness from the maturity stage and grades quality.':
      'Natutukoy: Anthracnose, Bacterial black spot, Scab, Stem-end rot, o Malusog. Tinatantiya rin kung handa nang anihin batay sa yugto ng pagkahinog, at binibigyan ng grado ang kalidad.',
    'Could not load the AI model: {msg}': 'Hindi ma-load ang AI model: {msg}',
    'Camera permission was denied. Allow camera access in your browser settings, or use Gallery.':
      'Hindi pinayagan ang paggamit ng camera. Payagan ang camera sa settings ng inyong browser, o gamitin ang Gallery.',
    'The camera is not available on this device. Use Gallery to pick a photo.':
      'Walang magagamit na camera sa device na ito. Gamitin ang Gallery upang pumili ng larawan.',
    'Camera permission denied. You can still use Gallery.': 'Hindi pinayagan ang camera. Maaari pa ring gamitin ang Gallery.',
    'Camera unavailable: {msg}': 'Hindi magamit ang camera: {msg}',
    'Camera is not ready yet.': 'Hindi pa handa ang camera.',
    'Analyzing…': 'Sinusuri…',
    'Analysis failed: {msg}': 'Hindi natapos ang pagsusuri: {msg}',

    // "is this a mango?" check
    'This looks like a mango fruit': 'Mukhang bunga ng mangga ito',
    'This looks like a mango leaf': 'Mukhang dahon ng mangga ito',
    "This doesn't look like a mango leaf": 'Mukhang hindi ito dahon ng mangga',
    "This doesn't look like a mango fruit": 'Mukhang hindi ito bunga ng mangga',
    'The AI is {p} sure this photo shows a mango fruit, but you are in leaf mode.':
      '{p} ang katiyakan ng AI na bunga ng mangga ang nasa larawan, pero pagsusuri ng dahon ang napili ninyo.',
    'The AI is {p} sure this photo shows a mango leaf, but you are in fruit mode.':
      '{p} ang katiyakan ng AI na dahon ng mangga ang nasa larawan, pero pagsusuri ng bunga ang napili ninyo.',
    'The AI is {p} sure this is not a mango leaf or fruit. Photograph one mango leaf on a plain, light background.':
      '{p} ang katiyakan ng AI na hindi ito dahon o bunga ng mangga. Kuhanan ang isang dahon ng mangga sa payak at maliwanag na background.',
    'The AI is {p} sure this is not a mango leaf or fruit. Photograph one mango fruit on a plain, light background.':
      '{p} ang katiyakan ng AI na hindi ito dahon o bunga ng mangga. Kuhanan ang isang bunga ng mangga sa payak at maliwanag na background.',
    'Analyze as fruit': 'Suriin bilang bunga',
    'Analyze as leaf': 'Suriin bilang dahon',
    'Could not confirm a mango': 'Hindi matiyak kung mangga ito',
    'Take a clear photo of one mango fruit or leaf and try again.': 'Kumuha ng malinaw na larawan ng isang bunga o dahon ng mangga at subukang muli.',
    Retake: 'Kumuha muli',

    // result
    Confidence: 'Kumpiyansa',
    'Leaf scan': 'Scan ng dahon',
    'Fruit scan': 'Scan ng bunga',
    'analyzed in {s} s on this device': 'nasuri sa loob ng {s} s sa device na ito',
    "Confidence is the model's own score, not a guarantee.": 'Ang kumpiyansa ay sariling iskor ng model, hindi garantiya.',
    'Scanned mango {what}': 'Na-scan na {what} ng mangga',
    'Photograph one {what} on a plain, light background.': 'Kuhanan ang isang {what} sa payak at maliwanag na background.',
    'Move closer and use good daylight; avoid blur and shadows.':
      'Lumapit pa at gumamit ng magandang liwanag ng araw; iwasan ang malabo at may anino.',
    'Condition description': 'Paglalarawan ng kalagayan',
    'Cause:': 'Sanhi:',
    'Signs to look for': 'Mga palatandaang dapat hanapin',
    'View recommendations': 'Tingnan ang mga rekomendasyon',
    'Where the AI looked': 'Saan tumingin ang AI',
    'Heatmap of the areas of the photo that influenced the result':
      'Heatmap ng mga bahagi ng larawan na nakaimpluwensya sa resulta',
    Less: 'Mas kaunti',
    'More influence': 'Mas malaking impluwensya',
    'Red areas influenced the result the most. They should be on the spots, damage or skin of the {what}.':
      'Ang mga pulang bahagi ang may pinakamalaking impluwensya sa resulta. Dapat ay nasa mga batik, pinsala o balat ng {what} ang mga ito.',
    'If the red is mostly on the background, the AI may be judging the surface instead of the {what}: retake the photo on a plain surface and trust this result less.':
      'Kung nasa background ang karamihan ng pula, maaaring ang ibabaw ang tinitingnan ng AI sa halip na ang {what}: kumuha muli ng larawan sa payak na ibabaw at huwag masyadong umasa sa resultang ito.',
    'Top predictions': 'Mga nangungunang hula',
    'Additional leaf health check': 'Karagdagang pagsusuri sa kalusugan ng dahon',
    'Expanded fruit disease check': 'Pinalawak na pagsusuri sa sakit ng prutas',
    'Diseased': 'May sakit',
    'This additional model still needs independent field testing.': 'Kailangan pa ng hiwalay na pagsusuri sa bukid para sa karagdagang modelong ito.',
    'Quality grade scores': 'Mga iskor ng grado ng kalidad',
    'Closest variety match': 'Pinakamalapit na variety',
    'The variety model only knows 8 Pakistani varieties from the dataset. Local varieties such as Carabao or Pico are not in the training data, so treat this as a closest look-alike, not an identification.':
      'Walong (8) variety mula Pakistan lamang ang alam ng variety model. Wala sa training data ang mga lokal na variety gaya ng Carabao o Pico, kaya ituring itong pinakakahawig lamang, hindi tiyak na pagkakakilanlan.',
    'Quality grade': 'Grado ng kalidad',
    'Based on visible skin quality (Codex mango classes), not on taste or ripeness.':
      'Batay sa nakikitang kalidad ng balat (mga klase ng Codex para sa mangga), hindi sa lasa o pagkahinog.',

    // harvest readiness
    'Harvest readiness': 'Kahandaan sa pag-aani',
    'Harvest guidance unavailable': 'Walang gabay sa pag-aani',
    'Fruit health is uncertain. Inspect the fruit before making a harvest decision.': 'Hindi tiyak ang kondisyon ng prutas. Suriin ito bago magpasya kung aanihin.',
    'The additional model could not run. Scan again to retry.': 'Hindi gumana ang karagdagang modelo. Mag-scan muli upang subukan ulit.',
    'Possible disease or decay. Inspect the fruit before making a harvest decision.': 'Posibleng may sakit o bulok ang prutas. Suriin ito bago magpasya kung aanihin.',
    'The ripeness estimate is too uncertain for harvest guidance. Try a clearer photo.': 'Hindi sapat ang katiyakan sa tantiyang pagkahinog para magbigay ng gabay sa pag-aani. Subukan ang mas malinaw na larawan.',
    'Estimated time until harvest': 'Tantiyang panahon bago anihin',
    'Maturity stage: <b>{stage}</b> · skin colour {name}, {p}': 'Yugto ng gulang: <b>{stage}</b> · kulay ng balat {name}, {p}',
    'Maturity stages from unripe to ripe': 'Mga yugto ng pagkahinog mula hilaw hanggang hinog',
    'How to confirm the fruit is mature (BAFS)': 'Paano matitiyak na nasa gulang na ang bunga (BAFS)',
    'Approximate: judged from skin colour only. Variety, weather and orchard practices also affect maturity. To be validated by agricultural specialists.':
      'Tantiya lamang: batay sa kulay ng balat. Nakaaapekto rin sa gulang ng bunga ang variety, panahon at paraan ng pag-aalaga sa taniman. Kailangan pang patunayan ng mga agricultural specialist.',

    // recommendations
    'Recommendations for this {what}': 'Mga rekomendasyon para sa {what} na ito',
    'Photograph one {what} filling most of the frame, on a plain, light background, in daylight.':
      'Kuhanan ang isang {what} na sumasakop sa halos buong frame, sa payak at maliwanag na background, sa liwanag ng araw.',
    'If the problem looks serious or spreads, show the {what} to your Municipal Agriculture Office or an agricultural technician.':
      'Kung mukhang malubha o kumakalat ang problema, ipakita ang {what} sa inyong Municipal Agriculture Office o sa isang agricultural technician.',
    'Maintenance tips': 'Mga tip sa pag-aalaga',
    'Preventive measures': 'Mga hakbang pang-iwas',
    'Tips and suggested actions': 'Mga tip at mungkahing gawin',
    Harvest: 'Pag-aani',
    Sources: 'Mga sanggunian',
    'These recommendations are for information only, may not cover every situation, and should be confirmed with agricultural specialists. AgriVision is a supplementary decision-support tool, not a replacement for professional diagnosis.':
      'Ang mga rekomendasyong ito ay para sa impormasyon lamang, maaaring hindi saklaw ang lahat ng sitwasyon, at dapat kumpirmahin sa mga agricultural specialist. Ang AgriVision ay pantulong na kasangkapan sa pagpapasya, hindi kapalit ng propesyonal na pagsusuri.',
    'Back to result': 'Bumalik sa resulta',
    'This translation is a draft and has not yet been checked by a native speaker. If anything is unclear, read it in English.':
      'Draft pa lamang ang saling ito at hindi pa nasusuri ng katutubong nagsasalita ng wika. Kung may hindi malinaw, basahin ito sa Ingles.',
    'Show in English': 'Ipakita sa Ingles',

    // history
    'Scan history': 'History ng scan',
    'Clear all': 'Burahin lahat',
    'Filter scans': 'Salain ang mga scan',
    'Search scans by result': 'Maghanap ng scan ayon sa resulta',
    'Search results, e.g. Anthracnose': 'Maghanap ng resulta, hal. Anthracnose',
    'No scans match your search.': 'Walang scan na tugma sa hinahanap.',
    'No scans yet.': 'Wala pang scan.',
    'No leaf scans yet.': 'Wala pang scan ng dahon.',
    'No fruit scans yet.': 'Wala pang scan ng bunga.',
    'History is stored only on this device.': 'Sa device na ito lamang nakatago ang history.',
    'Delete this scan?': 'Burahin ang scan na ito?',
    'Scan deleted': 'Nabura ang scan',
    'Delete all scan history on this device?': 'Burahin ang lahat ng history ng scan sa device na ito?',
    'History cleared': 'Nabura ang history',

    // datasets
    'could not load dataset information (HTTP {status})': 'hindi ma-load ang impormasyon ng dataset (HTTP {status})',
    'Datasets & models': 'Datasets at mga model',
    'Every model is trained on a mango photo dataset and evaluated on a held-out test set it never saw during training. Augmented copies and near-duplicate photos are kept in the same split to avoid inflated scores.':
      'Bawat model ay sinanay sa isang dataset ng mga larawan ng mangga at sinubok sa hiwalay na test set na hindi nito nakita habang sinasanay. Pinagsasama sa iisang hati ang mga augmented na kopya at halos magkaparehong larawan upang hindi lumobo ang iskor.',
    'Filter datasets': 'Salain ang datasets',
    'No datasets in this category.': 'Walang dataset sa kategoryang ito.',
    'Shooting sessions per class: {sessions} over {days} day(s). Test photos come from the same sessions as training photos, so test accuracy is optimistic for photos taken elsewhere.':
      'Mga sesyon ng pagkuha ng larawan bawat klase: {sessions} sa loob ng {days} araw. Galing sa parehong sesyon ang mga test photo at training photo, kaya maaaring mas mataas ang test accuracy kaysa sa mga larawang kinuha sa ibang lugar.',
    'Mango check': 'Pagsuri kung mangga',
    'Not used in scans: it only knows 8 Pakistani varieties, not Philippine ones.':
      'Hindi ginagamit sa scan: 8 variety mula Pakistan lang ang alam nito, hindi ang mga variety sa Pilipinas.',
    'Source not recorded': 'Walang naitalang pinagmulan',
    'Test accuracy': 'Test accuracy',
    'Macro F1': 'Macro F1',
    'Test images': 'Mga test image',
    'Model not trained yet.': 'Hindi pa nasasanay ang model.',
    'Images per class ({n} total)': 'Larawan bawat klase ({n} lahat)',
    'Data quality checks': 'Pagsusuri sa kalidad ng datos',
    'Unique source photos: {n} ({copies} augmented copies)': 'Natatanging orihinal na larawan: {n} ({copies} augmented na kopya)',
    'Corrupt files: {n}': 'Sirang file: {n}',
    'Exact duplicates: {n} sets ({cross} across classes)': 'Eksaktong duplicate: {n} set ({cross} sa magkaibang klase)',
    'Near-duplicate pairs: {n} ({cross} across classes)': 'Halos magkaparehong pares: {n} ({cross} sa magkaibang klase)',
    'Common image sizes: {sizes}': 'Karaniwang laki ng larawan: {sizes}',
    'Model & evaluation': 'Model at pagsusuri',
    '{arch}, input {size}×{size}': '{arch}, input {size}×{size}',
    'Split (train/val/test): {train} / {val} / {test}, seed {seed}': 'Hati (train/val/test): {train} / {val} / {test}, seed {seed}',
    'Trained {date}': 'Sinanay noong {date}',
    Class: 'Klase',
    Precision: 'Precision',
    Recall: 'Recall',
    'Where the model looks (Grad-CAM) on held-out test photos. Red = most influence on the prediction.':
      'Kung saan tumitingin ang model (Grad-CAM) sa mga hiwalay na test photo. Pula = pinakamalaking impluwensya sa hula.',
    'Grad-CAM heatmaps for {title}': 'Grad-CAM heatmap para sa {title}',
    'Tap to open full size.': 'Pindutin upang buksan nang buong laki.',
    'Confusion matrix (rows = actual, columns = predicted)': 'Confusion matrix (hanay = totoong klase, kolum = hula)',

    // about
    'AgriVision: Mango Fruit and Leaf Health Monitoring System': 'AgriVision: Mango Fruit and Leaf Health Monitoring System',
    'A mobile application that lets you scan a mango fruit or leaf and uses AI-based image classification to tell whether it is healthy or diseased. When a disease is detected it shows the possible disease with tips, preventive measures and suggested treatment actions; when healthy, maintenance tips. For fruits it also estimates harvest readiness.':
      'Isang mobile application na nagpapahintulot sa inyong i-scan ang bunga o dahon ng mangga at gumagamit ng AI-based image classification upang malaman kung ito ay malusog o may sakit. Kapag may nakitang sakit, ipinapakita nito ang posibleng sakit kasama ang mga tip, hakbang pang-iwas at mungkahing lunas; kapag malusog, mga tip sa pag-aalaga. Para sa bunga, tinatantiya rin nito kung handa na itong anihin.',
    'For anyone who takes care of mango trees: farmers, growers, home gardeners and students.':
      'Para sa sinumang nag-aalaga ng puno ng mangga: mga magsasaka, nagtatanim, nag-aalaga sa bakuran at mga estudyante.',
    'How it works': 'Paano ito gumagana',
    '<b>Input:</b> a photo of a mango fruit or leaf, captured with the camera or chosen from the gallery.':
      '<b>Input:</b> larawan ng bunga o dahon ng mangga, kinuhanan gamit ang camera o pinili mula sa gallery.',
    '<b>Image preprocessing:</b> the photo is resized and normalized on your phone.':
      '<b>Paghahanda ng larawan:</b> pinapaliit at inaayos (normalize) ang larawan sa inyong telepono.',
    '<b>AI classification:</b> MobileNetV3 models (ONNX Runtime Web) check that it is a mango, then predict the health condition and, for fruits, the maturity stage. Photos never leave your phone.':
      '<b>Pag-uuri ng AI:</b> sinusuri ng mga MobileNetV3 model (ONNX Runtime Web) kung mangga ito, saka hinuhulaan ang kalagayan ng kalusugan at, para sa bunga, ang yugto ng pagkahinog. Hindi umaalis sa inyong telepono ang mga larawan.',
    '<b>Recommendation component:</b> the result is matched with condition information, preventive measures, tips and suggested actions (based on BAFS and NHB guidance), and the maturity stage with a harvest estimate.':
      '<b>Bahagi ng rekomendasyon:</b> itinutugma ang resulta sa impormasyon tungkol sa kalagayan, mga hakbang pang-iwas, mga tip at mungkahing gawin (batay sa gabay ng BAFS at NHB), at sa yugto ng pagkahinog kasama ang tantiya ng anihan.',
    '<b>Output:</b> the possible condition, its description, recommendations and, for fruits, harvest readiness. Scans are kept in your on-device history.':
      '<b>Output:</b> ang posibleng kalagayan, ang paglalarawan nito, mga rekomendasyon at, para sa bunga, kung handa na itong anihin. Nakatago ang mga scan sa history sa inyong device.',
    Limitations: 'Mga limitasyon',
    'Leaf images in the training set are single leaves on plain backgrounds; photos of whole trees are not supported.':
      'Ang mga larawan ng dahon sa training set ay iisang dahon sa payak na background; hindi suportado ang larawan ng buong puno.',
    'Supports mango fruits and leaves only. Fruit: Anthracnose, Bacterial black spot, Scab, Stem-end rot. Leaf: Anthracnose, Bacterial black spot, Cutting weevil, Die back, Gall midge, Powdery mildew, Sooty mold. Other problems may be shown as the closest of these.':
      'Bunga at dahon ng mangga lamang ang suportado. Bunga: Anthracnose, Bacterial black spot, Scab, Stem-end rot. Dahon: Anthracnose, Bacterial black spot, Cutting weevil, Die back, Gall midge, Powdery mildew, Sooty mold. Ang ibang problema ay maaaring ipakita bilang pinakamalapit sa mga ito.',
    'Fruit photos in the training sets are single fruits on plain backgrounds, mostly from India and Pakistan.':
      'Ang mga larawan ng bunga sa training set ay iisang bunga sa payak na background, karamihan mula sa India at Pakistan.',
    'Variety is not identified: the only variety dataset has 8 Pakistani varieties, not Carabao, Pico or other local ones.':
      'Hindi natutukoy ang variety: ang tanging variety dataset ay may 8 variety mula Pakistan, hindi Carabao, Pico o iba pang lokal na variety.',
    'Ripeness is judged from skin colour only. Varieties that stay green when ripe can be rated less ripe than they are.':
      'Batay lamang sa kulay ng balat ang pagkahinog. Ang mga variety na nananatiling berde kahit hinog ay maaaring masabing mas hilaw kaysa sa totoo.',
    'Accuracy can be affected by lighting, camera quality, image orientation and clarity.':
      'Maaaring maapektuhan ang katumpakan ng liwanag, kalidad ng camera, direksyon ng larawan at linaw nito.',
    'The harvest estimate is approximate: variety, weather and orchard practices also affect maturity.':
      'Tantiya lamang ang panahon ng anihan: nakaaapekto rin ang variety, panahon at paraan ng pag-aalaga sa taniman.',
    'No laboratory, soil or chemical testing is done. Recommendations are for information only and should be confirmed with agricultural specialists before chemical treatments are applied.':
      'Walang ginagawang pagsusuri sa laboratoryo, lupa o kemikal. Ang mga rekomendasyon ay para sa impormasyon lamang at dapat kumpirmahin sa mga agricultural specialist bago gumamit ng kemikal.',
    'AgriVision gives a preliminary assessment and does not replace professional diagnosis by agricultural specialists.':
      'Nagbibigay ang AgriVision ng paunang pagsusuri at hindi nito pinapalitan ang propesyonal na pagsusuri ng mga agricultural specialist.',
    'The app is shown in {language}.': 'Nakapakita ang app sa {language}.',
    'Change language': 'Palitan ang wika',

    // language screen
    'Draft translation': 'Draft na salin',
    'Choose the language for the app. Disease names stay in English, as used by agricultural offices.':
      'Piliin ang wika ng app. Mananatili sa Ingles ang mga pangalan ng sakit, gaya ng ginagamit ng mga tanggapan ng agrikultura.',
    'The Filipino and Cebuano translations are drafts and have not yet been checked by native speakers. Recommendations about chemicals, doses and timing should always be confirmed with your Municipal Agriculture Office.':
      'Draft pa lamang ang mga salin sa Filipino at Cebuano at hindi pa nasusuri ng mga katutubong nagsasalita nito. Ang mga rekomendasyon tungkol sa kemikal, dami at oras ng paggamit ay dapat laging kumpirmahin sa inyong Municipal Agriculture Office.',

    // model download, in-app browsers
    'Downloading AI models… {p} (first time only)':
      'Dina-download ang mga AI model… {p} (sa unang beses lamang)',
    'Getting the AI ready…':
      'Inihahanda ang AI…',
    'You opened AgriVision inside Messenger or Facebook, so the AI may download again every time and scans are slower. Tap the menu (⋯) and choose "Open in browser" (Chrome).':
      'Binuksan mo ang AgriVision sa loob ng Messenger o Facebook, kaya maaaring mag-download muli ang AI tuwing bubuksan at mas mabagal ang pag-scan. I-tap ang menu (⋯) at piliin ang "Open in browser" (Chrome).',
    // compact result screen, datasets note
    'Likely {name}': 'Malamang na {name}',
    'Possibly {name}': 'Maaaring {name}',
    'High confidence': 'Mataas ang kumpiyansa',
    'Medium confidence': 'Katamtaman ang kumpiyansa',
    'About': 'Tungkol',
    'Confirm this result first': 'Kumpirmahin muna ang resultang ito',
    'The AI is not very sure about this result. Retake the photo, and confirm with an agricultural technician before using any chemical.':
      'Hindi gaanong tiyak ang AI sa resultang ito. Kumuha muli ng larawan, at kumpirmahin sa isang agricultural technician bago gumamit ng anumang kemikal.',
    'How to get a surer result': 'Paano makakuha ng mas tiyak na resulta',
    'Retake photo': 'Kumuha muli ng larawan',
    'Place the leaf inside the frame, on plain paper':
      'Ilagay ang dahon sa loob ng frame, sa ibabaw ng payak na papel',
    'Place the mango inside the frame, on plain paper':
      'Ilagay ang mangga sa loob ng frame, sa ibabaw ng payak na papel',
    'Enlarge photo': 'Palakihin ang larawan',
    'Low confidence': 'Mababa ang kumpiyansa',
    'Measured on photos from the same dataset, not on your own photos. Expect lower accuracy in the field.':
      'Sinukat gamit ang mga larawan mula sa parehong dataset, hindi sa sarili mong mga larawan. Asahan ang mas mababang katumpakan sa bukid.',
  },

  knowledge: {
    SOURCES: {
      BAFS: 'BAFS (2025). Explanatory Manual on Good Agricultural Practices for Mango, Dept. of Agriculture, Philippines.',
      NHB: 'National Horticulture Board (India). Mango diseases.',
      GENERAL: 'Pangkalahatang gabay sa pag-aalaga ng mangga (wala sa BAFS manual); kumpirmahin sa inyong agriculturist.',
    },

    CHEMICAL_NOTE: 'Bago gumamit ng anumang kemikal, kumpirmahin muna ang produkto, dami (dose) at oras ng paggamit sa inyong Municipal Agriculture Office o sa isang agricultural specialist, at gumamit lamang ng mga produktong rehistrado sa Pilipinas.',

    LEAF: {
      Healthy: {
        name: 'Malusog na dahon',
        summary: 'Walang nakitang palatandaan ng sakit o peste. Berde, buo, at walang batik, bukol (gall), hiwa o balot ang dahon.',
        prevention: [
          'Pungusin ang puno pagkatapos ng anihan upang maalis ang patay at siksik na sanga, para makapasok ang liwanag at hangin sa loob ng puno.',
          'Ipunin at sunugin ang mga nalaglag na dahon at kalat sa ilalim ng puno upang maalis ang pinagmumulan ng sakit.',
        ],
        tips: [
          'Suriin linggu-linggo ang mga bagong usbong na dahon; karamihan sa mga sakit at peste ng dahon ay umaatake sa mga batang usbong.',
          'Lagyan ng pataba at diligan ang puno tuwing tagtuyot upang manatili itong malusog at malakas.',
          'Ipagpatuloy ang regular na pagmamasid at pag-aalaga sa puno.',
        ],
      },
      Anthracnose: {
        name: 'Anthracnose',
        cause: 'Fungus (Colletotrichum gloeosporioides)',
        summary: 'Ang pinakamabigat na sakit na dulot ng fungus sa mangga sa Pilipinas. Kumakalat ito kapag basa at maalinsangan ang panahon, at inaatake rin nito ang bulaklak (blossom blight) at bunga.',
        symptoms: [
          'Hindi pantay na kayumangging batik sa mga batang dahon',
          'Ang mga gulang na dahon ay nababaluktot at nagkakaroon ng mga butas ("shot holes") na iba-iba ang hugis at laki',
          'Nangingitim at nalalantang bulaklak, at kayumanggi hanggang itim na lubog na batik sa bunga',
        ],
        prevention: [
          'Panatilihing nakakapasok ang liwanag at umiikot ang hangin sa bawat puno sa pamamagitan ng pagpupungos.',
          'Ipunin at sunugin ang mga kalat at nalaglag na dahon upang mabawasan ang pinagmumulan ng sakit.',
          'Lagyan ng pataba at patubigan ang mga puno upang lumakas ang mga ito.',
        ],
        actions: [
          'Pungusin at sunugin ang mga sangang may sakit kasama ang mga nalaglag na dahon.',
          'Kapag lumabas ang mga bagong usbong sa tag-ulan, protektahan ang mga ito ng rehistradong contact fungicide. Ayon sa BAFS, huwag gumamit ng systemic fungicide sa mga usbong.',
          'Protektahan ang mga bulaklak at lumalaking bunga ng rehistradong protectant fungicide ayon sa payo ng inyong agriculturist.',
        ],
      },
      'Bacterial Canker': {
        name: 'Bacterial black spot',
        cause: 'Bacteria (Xanthomonas campestris pv. mangiferaeindicae), tinatawag ding bacterial canker',
        summary: 'Sakit na dulot ng bacteria sa dahon, sanga at bunga, na kumakalat sa pamamagitan ng talsik ng ulan, hangin at sugat. Kapag malala, nalalagas ang mga dahon at bunga.',
        symptoms: [
          'Maliliit, mukhang basa (water-soaked) at hindi pantay na batik sa dahon',
          'Nagsasama-sama ang mga batik at nagiging nakaumbok at maitim na sugat (canker), madalas may dilaw na gilid',
          'Ang mga dahong malubha ang tama ay naninilaw at nalalagas; may katulad na maitim na sugat sa mga sanga at batang bunga',
        ],
        prevention: [
          'Iwasang masugatan ang dahon, sanga at bunga; magtanim ng windbreak (panangga sa hangin) sa mahahanging lugar.',
          'Linisin (i-disinfect) ang mga gamit sa pagpupungos sa bawat hiwa upang hindi madala ang bacteria mula sa isang puno patungo sa iba.',
        ],
        actions: [
          'Putulin at sunugin ang mga sangang may sakit at ang mga dahong maraming batik.',
          'Bantayan ang mga bagong sintomas; sa ibang bansa ay nag-iispray ng produktong may copper o antibiotic, kaya magtanong sa mga agricultural personnel kung anong rehistradong produkto ang gagamitin.',
        ],
      },
      'Cutting Weevil': {
        name: 'Pinsala ng leaf-cutting weevil',
        cause: 'Insekto (Deporaus marginatus)',
        summary: 'Nangingitlog ang mga adult na weevil sa malalambot at batang dahon, saka pinuputol ang mga ito malapit sa puno ng dahon. Ang mga batang puno ay maaaring mawalan ng halos lahat ng bagong usbong.',
        symptoms: [
          'Mga batang dahon na malinis na naputol, na parang ginupit ng gunting',
          'Maraming naputol na dahon sa lupa sa ilalim ng puno',
          'Lumalabas ang pinsala sa mga bago, mapula-pula o malalambot na usbong',
        ],
        prevention: [
          'Masusing suriin ang mga puno tuwing magsisimula ang bagong pag-usbong ng dahon.',
          'Panatilihing malinis ang ilalim ng puno, walang nalaglag na dahon at kalat.',
        ],
        actions: [
          'Ipunin at sirain ang mga nalaglag na naputol na dahon; nasa mga ito ang mga itlog at uod (larva).',
          'Kung malala ang pinsala, magtanong sa inyong agriculturist tungkol sa tamang oras ng pag-spray ng insecticide habang umuusbong ang puno.',
        ],
      },
      'Die Back': {
        name: 'Die back',
        cause: 'Fungus (Lasiodiplodia theobromae)',
        summary: 'Natutuyo ang mga sanga mula sa dulo papasok, kaya mukhang napaso ang puno. Ang parehong fungus ang sanhi ng stem-end rot ng bunga.',
        symptoms: [
          'Pagbabago ng kulay at pangingitim ng balat ng sanga',
          'Nagiging kayumanggi ang mga dahon, kumukulot pataas ang gilid, at nalalagas',
          'Nangungulubot at namamatay ang mga sanga; maaaring may lumabas na madilaw-kayumangging dagta (gum) sa mga sanga',
        ],
        prevention: [
          'Alisin at sunugin ang mga patay na sanga, balat ng kahoy at iba pang kalat na pinamumugaran ng fungus.',
          'Panatilihing malusog ang mga puno sa tamang pagpapataba at pagdidilig.',
        ],
        actions: [
          'Pungusin ang mga may sakit na sanga mga 5 hanggang 8 cm (2 hanggang 3 pulgada) sa ibaba ng bahaging apektado.',
          'Takpan ang mga pinutulang dulo at i-spray ang puno ng fungicide na may copper ayon sa payo ng inyong agriculturist.',
        ],
      },
      'Gall Midge': {
        name: 'Pinsala ng gall midge (cecid fly o "kurikong")',
        cause: 'Insekto: mango cecid fly / gall midge (Procontarinia spp.)',
        summary: 'Ang maliliit at madilaw na uod ng langaw ay lumalaki sa loob ng mga batang dahon at bumubuo ng mga bukol (gall). Ang parehong peste ang gumagawa ng bilog at lubog na batik sa bunga.',
        symptoms: [
          'Maraming maliliit at nakaumbok na bukol (gall) sa dahon',
          'Nangingitim ang mga bukol; nababaluktot ang mga dahon at maaaring maagang malagas',
        ],
        prevention: [
          'Alisin ang mga damo, mababang halaman, palumpong at maliliit na puno sa ilalim ng mangga, kung saan namamalagi ang mga adult na langaw.',
          'Balutin ang mga bunga mga 40 araw pagkatapos ng flower induction (kasinlaki ng holen) upang maprotektahan ang mga ito.',
        ],
        actions: [
          'Pungusin ang mga siksik na sanga at ang mga dahong may peste, lalo na ang mga usbong.',
          'Ipunin at itapon nang maayos ang mga bungang may peste.',
          'Maaaring mag-spray ng rehistradong insecticide hanggang 55 araw pagkatapos ng flower induction; kumpirmahin sa inyong agriculturist.',
        ],
      },
      'Powdery Mildew': {
        name: 'Powdery mildew',
        cause: 'Fungus (Oidium mangiferae)',
        summary: 'Puting tila-pulbos na fungus sa dahon, bulaklak at batang bunga. Lumalala ito kapag may ulan o ambon at mas malamig ang gabi habang namumulaklak, at maaaring maging sanhi ng maagang pagkalaglag ng bunga.',
        symptoms: [
          'Puti at tila-pulbos na fungus sa dahon, tangkay ng bulaklak (panicle), bulaklak at batang bunga',
          'Maagang nalalaglag ang mga apektadong bulaklak at batang bunga',
        ],
        prevention: [
          'Pungusin ang puno upang maayos ang daloy ng hangin at liwanag sa loob nito.',
          'Bantayang mabuti ang mga bulaklak (panicle) habang namumulaklak, lalo na kapag malamig at maambon ang panahon.',
        ],
        actions: [
          'Alisin ang mga usbong at bulaklak na malala ang tama.',
          'Karaniwang ginagamit ang fungicide na may sulfur, simula sa paglabas ng bulaklak (panicle); magpagabay tungkol sa produkto at iskedyul.',
        ],
      },
      'Sooty Mould': {
        name: 'Sooty mold',
        cause: 'Fungi na tumutubo sa honeydew (matamis na dumi) ng leafhopper, scale insect at mealybug',
        summary: 'Itim at tila-pelus na balot na tumutubo sa matamis na honeydew na iniiwan ng mga insektong sumisipsip ng dagta. Hinaharangan nito ang liwanag sa dahon, pinahihina ang puno at ibinababa ang halaga ng bunga.',
        symptoms: [
          'Itim at tila-pelus na balot sa ibabaw ng dahon (at minsan sa bunga)',
          'May leafhopper, scale insect, mealybug o langgam sa puno',
        ],
        prevention: [
          'Kontrolin ang mga insektong gumagawa ng honeydew (leafhopper, scale insect, mealybug).',
          'Balutin ang malilinis na bunga gamit ang angkop na pambalot.',
        ],
        actions: [
          'Pungusin ang mga apektadong sanga at sirain agad ang mga ito.',
          'Kontrolin ang mga insektong pinanggagalingan ng honeydew; mawawala ang pagkain ng amag. Magtanong sa inyong agriculturist tungkol sa rehistradong insecticide kung marami ang insekto.',
        ],
      },
    },

    FRUIT_DISEASE: {
      Healthy: {
        name: 'Malusog na bunga',
        summary: 'Walang nakitang palatandaan ng sakit sa balat. Malinis ang bunga at walang maitim na batik, bitak, langib (scab) o bulok.',
        prevention: [
          'Balutin ang mga bunga 55 hanggang 60 araw pagkatapos ng flower induction upang maprotektahan sa peste at sakit.',
          'Panatilihing malinis ang taniman at pungusin ang mga puno para sa liwanag at hangin.',
        ],
        tips: [
          'Mag-ani kapag nasa tamang gulang na (105 hanggang 130 araw pagkatapos ng flower induction) mula 9 AM hanggang 3 PM, hindi habang umuulan, at mag-iwan ng mga 2 cm na tangkay sa bunga.',
          'Hawakan nang maingat at iwasang mabugbog ang bunga habang nag-aani at nagbibiyahe.',
          'Ipagpatuloy ang pagmamasid sa paglaki ng bunga at suriin ang mga nakaimbak na bunga araw-araw o tuwing ikalawang araw.',
        ],
      },
      Anthracnose: {
        name: 'Anthracnose',
        cause: 'Fungus (Colletotrichum gloeosporioides)',
        summary: 'Isang pangunahing problema pagkatapos ng anihan at ang pinakamabigat na sakit na dulot ng fungus sa mangga sa Pilipinas. Kadalasang nagsisimula ang impeksyon sa puno kapag maulan, at lumalabas habang nahihinog ang bunga.',
        symptoms: [
          'Kayumanggi hanggang itim na lubog na batik sa balat ng bunga',
          'Nagsasama-sama ang mga batik at nagiging malalaking itim na patse habang nahihinog ang bunga',
          'Nabubulok ang laman sa ilalim (hard rot)',
        ],
        prevention: [
          'Panatilihing nakakapasok ang liwanag at umiikot ang hangin sa bawat puno.',
          'Ipunin at sunugin ang mga kalat upang mabawasan ang pinagmumulan ng sakit.',
          'Balutin ang mga bunga gamit ang angkop na pambalot.',
          'Protektahan ang mga bulaklak at lumalaking bunga ng rehistradong protectant fungicide ayon sa payo.',
        ],
        actions: [
          'Ihiwalay agad ang may sakit na bunga sa malulusog upang hindi kumalat ang bulok sa imbakan.',
          'Gamitin agad ang mga bungang bahagya lang ang tama; itapon ang mga bungang bulok na ang laman.',
          'Hot water treatment pagkatapos ng anihan: ilubog ang bagong aning bunga sa mainit na tubig na mga 52 hanggang 55 °C nang mga 10 minuto, saka palamigin sa umaagos na tubig at patuyuin sa hangin.',
        ],
      },
      'Bacterial Canker': {
        name: 'Bacterial black spot',
        cause: 'Bacteria (Xanthomonas campestris pv. mangiferaeindicae), tinatawag ding bacterial canker',
        summary: 'Sakit na dulot ng bacteria na kumakalat sa talsik ng ulan, hangin at sugat. Ang mga sugat sa bunga ay maaaring pumutok at maglabas ng nakahahawang malagkit na dagta; nagiging sanhi ito ng pagkalaglag ng bunga at pagkabulok sa imbakan.',
        symptoms: [
          'Mukhang basang batik sa bunga na nagiging maitim na kayumanggi hanggang itim',
          'Nakaumbok at may bitak na sugat na maaaring pumutok at maglabas ng dagta',
        ],
        prevention: [
          'Iwasang masugatan ang bunga; magtanim ng windbreak sa mahangin at maulang lugar.',
          'Linisin (i-disinfect) ang mga gamit sa pagpupungos at huwag iwan sa taniman ang mga bahagi ng halamang may sakit.',
        ],
        actions: [
          'Alisin at sirain ang mga bungang may sakit; huwag iwan sa ilalim ng puno.',
          'Putulin ang mga sanga at dahong may sakit.',
          'Bantayan ang mga sintomas at magtanong sa mga agricultural personnel tungkol sa rehistradong spray.',
        ],
      },
      Scab: {
        name: 'Mango scab',
        cause: 'Fungus (Elsinoë mangiferae)',
        summary: 'Inaatake ang mga batang lumalaking bunga, lalo na sa tag-ulan. Ang mga bungang may scab ay pangit ang hugis at bumababa ang grado, pero kadalasan ay hindi apektado ang laman.',
        symptoms: [
          'Kulay abo-kayumangging batik na may maitim at hindi pantay na gilid',
          'Habang lumalaki ang mga batik, nagkakabitak ang balat at nagiging magaspang (corky)',
          'Pangit ang hugis ng bunga at magaspang ang balat',
        ],
        prevention: [
          'Sundin ang parehong proteksyong ginagamit laban sa anthracnose.',
          'Pungusin pagkatapos ng anihan upang lumuwag ang hangin at bumaba ang halumigmig sa loob ng puno.',
          'Ipunin at sunugin ang mga kalat, at balutin ang mga bunga.',
        ],
        actions: [
          'Ihiwalay ang mga bungang may scab para sa lokal na pagbebenta o pagpoproseso.',
          'Sa mga lugar na madalas magka-scab, nag-iispray ng rehistradong fungicide habang bata pa ang bunga (mga 35 hanggang 50 araw pagkatapos ng flower induction); kumpirmahin sa inyong agriculturist.',
        ],
      },
      'Stem End Rot': {
        name: 'Stem-end rot',
        cause: 'Fungi (pangunahin ang Lasiodiplodia theobromae, "Diplodia")',
        summary: 'Malambot na pagkabulok pagkatapos ng anihan na nagsisimula sa dulo ng tangkay (pedicel) at mabilis kumalat kapag mainit at mamasa-masa.',
        symptoms: [
          'Maitim na sugat sa paligid ng dulo ng tangkay pagkatapos ng anihan',
          'Lumalawak ang bahaging ito at nagiging maitim na kayumanggi hanggang lila-itim',
          'Nagiging matubig ang laman at may masamang amoy (soft rot)',
        ],
        prevention: [
          'Mag-ani nang may mga 1 hanggang 2 cm na tangkay na nakakabit; mas madalas mabulok ang bungang walang tangkay.',
          'Alisin at sunugin ang mga patay na sanga, balat ng kahoy at iba pang kalat sa puno at sa ilalim nito.',
          'Hawakan nang maingat ang mga bunga upang hindi masugatan.',
        ],
        actions: [
          'Itapon ang mga bulok na bunga at ilayo sa malulusog na bunga.',
          'Sundin ang mga paraan laban sa anthracnose, na nakababawas din ng stem-end rot.',
          'Nakatutulong ang hot water treatment sa bagong aning bunga (mga 52 hanggang 55 °C nang mga 10 minuto, saka palamigin at patuyuin sa hangin).',
        ],
      },
    },

    GRADE: {
      Extra_Class: {
        name: 'Extra Class',
        label: 'Napakahusay',
        summary: 'Pinakamataas na kalidad. Malinis ang balat at walang nakikitang depekto, pasa o batik ng sakit. Angkop para sa export o premium na merkado.',
      },
      Class_I: {
        name: 'Class I',
        label: 'Mahusay',
        summary: 'Magandang kalidad na may kaunting depekto sa hugis, kulay o maliliit na marka sa balat. Hindi apektado ang laman. Angkop para sa karaniwang merkado.',
      },
      Class_II: {
        name: 'Class II',
        label: 'Katamtaman / May pinsala',
        summary: 'May nakikitang depekto sa balat: maitim na patse, pasa, peklat o posibleng batik ng sakit. Ibenta sa lokal na pamilihan, iproseso, o itapon kung nabubulok.',
      },
    },

    RIPENESS: {
      Unripe: { name: 'Hilaw', local: 'Hilaw', summary: 'Matingkad na berde ang balat at walang pagdilaw.' },
      Early_ripe: { name: 'Manibalang', local: 'Manibalang', summary: 'Halos berde pa na may unang bahid ng dilaw.' },
      Partly_ripe: { name: 'Halos hinog', local: 'Halos hinog', summary: 'Dilaw-berde ang balat at nagsisimulang lumambot.' },
      Ripe: { name: 'Hinog', local: 'Hinog', summary: 'Halos dilaw na ang balat, matamis at malambot.' },
    },

    HARVEST: {
      Unripe: {
        stage: 'Hindi pa sapat ang gulang',
        when: 'Hindi pa handa',
        eta: 'Suriin muli pagkalipas ng mga 3 araw',
        message: 'Hindi pa handa para anihin; ipagpatuloy ang pagbabantay. Anihin kapag puno na ang "balikat" ng bunga at may lumalabas na dilaw-berdeng kulay malapit sa tangkay.',
      },
      Early_ripe: {
        stage: 'Sapat na ang gulang',
        when: 'Handa nang anihin',
        eta: 'Ngayon',
        message: 'Handa nang anihin. Ang yugtong ito (mature green) ang pinakamainam na panahon ng pag-ani para sa pagbebenta o pagbibiyahe: mahihinog ang bunga sa loob ng ilang araw at hindi gaanong nilalapitan ng fruit fly.',
      },
      Partly_ripe: {
        stage: 'Sapat na ang gulang (nahihinog na)',
        when: 'Anihin na ngayon',
        eta: 'Ngayon',
        message: 'Handa nang anihin ngayon; nahihinog na ang bunga at magiging hinog sa loob ng mga 1 hanggang 3 araw.',
      },
      Ripe: {
        stage: 'Hinog',
        when: 'Anihin na ngayon',
        eta: 'Ngayon',
        message: 'Anihin agad: hinog na ang bunga. Kainin o ibenta sa loob ng 2 hanggang 3 araw; nilalapitan ng fruit fly ang hinog na bunga at madali itong mabugbog.',
      },
    },

    MATURITY_CHECKS: [
      'Patag o lumapad ang "balikat" ng bunga, at puno ang pisngi.',
      'May tila-pulbos na "bloom" sa balat.',
      'Dilaw-berdeng kulay malapit sa tangkay at naninilaw na laman.',
      'Sa 1% na tubig-alat (100 g na asin sa 10 L na tubig), 70 hanggang 75% ng mga bunga ang lumulubog.',
      'Araw pagkatapos ng flower induction: 105 hanggang 115 kapag in season, 120 hanggang 130 kapag off season.',
    ],

    STATUS_TEXT: {
      healthy: 'Malusog',
      warn: 'May kaunting problema',
      disease: 'May sakit',
      pest: 'Pinsala ng peste',
      unsure: 'Hindi tiyak',
    },
  },
};
