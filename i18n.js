/* ==========================================================================
   Math Writer: translations.
   Every entry is  key: [English, বাংলা, हिन्दी, Español, Français, Deutsch].
   Anything missing falls back to English.  {n}, {k}, {L} are placeholders.
   ========================================================================== */
const LANGS = [
  ['en', 'English'], ['bn', 'বাংলা'], ['hi', 'हिन्दी'],
  ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch']
];

const I18N_TABLE = {
  // ---- header / toolbar ----
  by:            ['by', 'নির্মাতা:', 'द्वारा', 'por', 'par', 'von'],
  saved:         ['Saved', 'সংরক্ষিত', 'सहेजा गया', 'Guardado', 'Enregistré', 'Gespeichert'],
  'save.failed': ['Not saved: use Export', 'সংরক্ষণ হয়নি: এক্সপোর্ট করুন', 'सहेजा नहीं गया: एक्सपोर्ट करें', 'No guardado: usa Exportar', 'Non enregistré : exportez', 'Nicht gespeichert: exportieren'],
  guide:         ['Help', 'সাহায্য', 'सहायता', 'Ayuda', 'Aide', 'Hilfe'],
  theme:         ['Toggle dark mode', 'ডার্ক মোড পরিবর্তন করুন', 'डार्क मोड बदलें', 'Cambiar modo oscuro', 'Basculer le mode sombre', 'Dunkelmodus umschalten'],
  gh:            ['View the source on GitHub', 'GitHub-এ সোর্স দেখুন', 'GitHub पर सोर्स देखें', 'Ver el código en GitHub', 'Voir le code source sur GitHub', 'Quellcode auf GitHub ansehen'],
  lang:          ['Language', 'ভাষা', 'भाषा', 'Idioma', 'Langue', 'Sprache'],
  toolbar:       ['Editor toolbar', 'এডিটর টুলবার', 'एडिटर टूलबार', 'Barra de herramientas', "Barre d'outils", 'Editor-Werkzeugleiste'],
  numbering:     ['Numbering style', 'নম্বরের ধরন', 'क्रमांकन शैली', 'Estilo de numeración', 'Style de numérotation', 'Nummerierung'],
  'num.none':    ['No numbers', 'নম্বর ছাড়া', 'बिना क्रमांक', 'Sin números', 'Sans numéros', 'Keine Nummern'],
  'add.question':['Question', 'প্রশ্ন', 'प्रश्न', 'Pregunta', 'Question', 'Frage'],
  'add.mcq':     ['MCQ', 'MCQ', 'MCQ', 'Opción múltiple', 'QCM', 'Multiple Choice'],
  'add.notes':   ['Notes', 'নোট', 'नोट्स', 'Notas', 'Notes', 'Notizen'],
  'add.notes.tip':['Free writing like a book page: headings, paragraphs with math, no number', 'বইয়ের পাতার মতো মুক্ত লেখা: শিরোনাম, গণিতসহ অনুচ্ছেদ, নম্বর ছাড়া', 'किताब के पन्ने जैसा खुला लेखन: शीर्षक, गणित वाले अनुच्छेद, बिना क्रमांक', 'Escritura libre como una página de libro: títulos y párrafos con matemáticas, sin número', 'Écriture libre comme une page de manuel : titres et paragraphes avec maths, sans numéro', 'Freies Schreiben wie eine Buchseite: Überschriften und Absätze mit Mathe, ohne Nummer'],
  undo:          ['Undo', 'পূর্বাবস্থায়', 'पूर्ववत करें', 'Deshacer', 'Annuler', 'Rückgängig'],
  redo:          ['Redo', 'আবার করুন', 'फिर से करें', 'Rehacer', 'Rétablir', 'Wiederholen'],
  export:        ['Export', 'এক্সপোর্ট', 'एक्सपोर्ट', 'Exportar', 'Exporter', 'Exportieren'],
  'export.tip':  ['Download this document as a .json file', 'এই ডকুমেন্ট .json ফাইল হিসেবে ডাউনলোড করুন', 'इस दस्तावेज़ को .json फ़ाइल के रूप में डाउनलोड करें', 'Descargar este documento como archivo .json', 'Télécharger ce document en fichier .json', 'Dieses Dokument als .json-Datei herunterladen'],
  import:        ['Import', 'ইমপোর্ট', 'इम्पोर्ट', 'Importar', 'Importer', 'Importieren'],
  'import.tip':  ['Load a document from a .json file', '.json ফাইল থেকে ডকুমেন্ট লোড করুন', '.json फ़ाइल से दस्तावेज़ लोड करें', 'Cargar un documento desde un archivo .json', 'Charger un document depuis un fichier .json', 'Dokument aus einer .json-Datei laden'],
  clear:         ['Clear', 'মুছুন', 'साफ़ करें', 'Borrar todo', 'Tout effacer', 'Alles löschen'],
  printmode:     ['What to print', 'কী প্রিন্ট হবে', 'क्या प्रिंट करना है', 'Qué imprimir', 'Que imprimer', 'Was drucken'],
  'pm.paper':    ['Question paper', 'প্রশ্নপত্র', 'प्रश्न-पत्र', 'Hoja de preguntas', 'Sujet', 'Aufgabenblatt'],
  'pm.answers':  ['With answers marked', 'উত্তরসহ', 'उत्तर चिह्नित सहित', 'Con respuestas marcadas', 'Avec réponses marquées', 'Mit markierten Antworten'],
  'pm.key':      ['Answer key only', 'শুধু উত্তরমালা', 'केवल उत्तर-कुंजी', 'Solo clave de respuestas', 'Corrigé seul', 'Nur Lösungsschlüssel'],
  preview:       ['Preview', 'প্রিভিউ', 'पूर्वावलोकन', 'Vista previa', 'Aperçu', 'Vorschau'],
  'preview.tip': ['See how the PDF will look', 'PDF কেমন দেখাবে তা দেখুন', 'देखें कि PDF कैसा दिखेगा', 'Ver cómo quedará el PDF', 'Voir le rendu du PDF', 'So sieht das PDF aus'],
  pdf:           ['Save as PDF', 'PDF হিসেবে সংরক্ষণ', 'PDF के रूप में सहेजें', 'Guardar como PDF', 'Enregistrer en PDF', 'Als PDF speichern'],
  'pdf.tip':     ['In the print dialog choose "Save as PDF" and turn OFF "Headers and footers"', 'প্রিন্ট ডায়ালগে "Save as PDF" বেছে নিন এবং "Headers and footers" বন্ধ করুন', 'प्रिंट डायलॉग में "Save as PDF" चुनें और "Headers and footers" बंद करें', 'En el diálogo de impresión elige «Guardar como PDF» y desactiva «Encabezados y pies de página»', "Dans la fenêtre d'impression, choisissez « Enregistrer au format PDF » et désactivez « En-têtes et pieds de page »", 'Im Druckdialog „Als PDF speichern“ wählen und „Kopf- und Fußzeilen“ ausschalten'],
  shortcuts:     ['Shortcuts', 'শর্টকাট', 'शॉर्टकट', 'Atajos', 'Raccourcis', 'Tastenkürzel'],

  // ---- document ----
  'doc.title.ph':['Document title', 'ডকুমেন্টের শিরোনাম', 'दस्तावेज़ का शीर्षक', 'Título del documento', 'Titre du document', 'Titel des Dokuments'],
  'doc.sub.ph':  ['Subtitle / name / date (optional)', 'উপশিরোনাম / নাম / তারিখ (ঐচ্ছিক)', 'उपशीर्षक / नाम / तारीख (वैकल्पिक)', 'Subtítulo / nombre / fecha (opcional)', 'Sous-titre / nom / date (facultatif)', 'Untertitel / Name / Datum (optional)'],
  'total.marks': ['Total marks:', 'মোট নম্বর:', 'कुल अंक:', 'Puntuación total:', 'Total des points :', 'Gesamtpunkte:'],
  'empty.title': ['No questions yet', 'এখনও কোনো প্রশ্ন নেই', 'अभी कोई प्रश्न नहीं', 'Aún no hay preguntas', 'Pas encore de questions', 'Noch keine Fragen'],
  'empty.text':  ['Add a question, a multiple-choice question, or a notes block for free writing.', 'একটি প্রশ্ন, বহুনির্বাচনি প্রশ্ন বা মুক্ত লেখার জন্য নোট ব্লক যোগ করুন।', 'एक प्रश्न, बहुविकल्पीय प्रश्न या खुले लेखन के लिए नोट्स ब्लॉक जोड़ें।', 'Añade una pregunta, una de opción múltiple o un bloque de notas para escribir libremente.', 'Ajoutez une question, un QCM ou un bloc de notes pour écrire librement.', 'Füge eine Frage, eine Multiple-Choice-Frage oder einen Notizblock zum freien Schreiben hinzu.'],
  'key.title':   ['Answer Key', 'উত্তরমালা', 'उत्तर-कुंजी', 'Clave de respuestas', 'Corrigé', 'Lösungsschlüssel'],
  'key.none':    ['No MCQ answers have been marked yet.', 'এখনও কোনো MCQ-এর উত্তর চিহ্নিত করা হয়নি।', 'अभी तक किसी MCQ का उत्तर चिह्नित नहीं किया गया है।', 'Aún no se ha marcado ninguna respuesta.', "Aucune réponse de QCM n'a encore été marquée.", 'Es wurden noch keine MC-Antworten markiert.'],
  'marks.one':   ['[{n} mark]', '[{n} নম্বর]', '[{n} अंक]', '[{n} punto]', '[{n} point]', '[{n} Punkt]'],
  'marks.other': ['[{n} marks]', '[{n} নম্বর]', '[{n} अंक]', '[{n} puntos]', '[{n} points]', '[{n} Punkte]'],
  'confirm.clear':['Are you sure you want to clear the entire document?', 'আপনি কি পুরো ডকুমেন্ট মুছে ফেলতে চান?', 'क्या आप पूरा दस्तावेज़ साफ़ करना चाहते हैं?', '¿Seguro que quieres borrar todo el documento?', 'Voulez-vous vraiment effacer tout le document ?', 'Möchtest du das gesamte Dokument wirklich löschen?'],
  'err.json':    ['Invalid JSON file format.', 'অবৈধ JSON ফাইল ফরম্যাট।', 'अमान्य JSON फ़ाइल प्रारूप।', 'Formato de archivo JSON no válido.', 'Format de fichier JSON invalide.', 'Ungültiges JSON-Dateiformat.'],

  'al.right': ["Right", "ডানে", "दाएँ", "Derecha", "Droite", "Rechts"],
  'fmt.b': ["Bold", "বোল্ড", "बोल्ड", "Negrita", "Gras", "Fett"],
  'fmt.i': ["Italic", "ইটালিক", "इटैलिक", "Cursiva", "Italique", "Kursiv"],
  'fmt.u': ["Underline", "আন্ডারলাইন", "रेखांकित", "Subrayado", "Souligné", "Unterstrichen"],
  'fmt.s': ["Strikethrough", "কাটা দাগ", "काटा हुआ", "Tachado", "Barré", "Durchgestrichen"],
  'fmt.h': ["Highlight", "হাইলাইট", "हाइलाइट", "Resaltar", "Surligner", "Markieren"],
  'fmt.sup': ["Superscript", "সুপারস্ক্রিপ্ট", "सुपरस्क्रिप्ट", "Superíndice", "Exposant", "Hochgestellt"],
  'fmt.sub': ["Subscript", "সাবস্ক্রিপ্ট", "सबस्क्रिप्ट", "Subíndice", "Indice", "Tiefgestellt"],
  'fmt.list': ["Bulleted list", "বুলেট তালিকা", "बुलेट सूची", "Lista con viñetas", "Liste à puces", "Aufzählung"],
  'fmt.num': ["Numbered list", "নম্বর তালিকা", "क्रमांकित सूची", "Lista numerada", "Liste numérotée", "Nummerierte Liste"],
  'fmt.color': ["Text colour", "লেখার রং", "पाठ का रंग", "Color del texto", "Couleur du texte", "Textfarbe"],
  'fmt.clear': ["Clear formatting", "ফরম্যাটিং মুছুন", "फ़ॉर्मेटिंग हटाएँ", "Borrar formato", "Effacer la mise en forme", "Formatierung entfernen"],

  // ---- preview ----
  'pv.title':    ['PDF preview', 'PDF প্রিভিউ', 'PDF पूर्वावलोकन', 'Vista previa del PDF', 'Aperçu du PDF', 'PDF-Vorschau'],
  'pv.zoomout':  ['Zoom out', 'ছোট করুন', 'छोटा करें', 'Alejar', 'Zoom arrière', 'Verkleinern'],
  'pv.zoomin':   ['Zoom in', 'বড় করুন', 'बड़ा करें', 'Acercar', 'Zoom avant', 'Vergrößern'],
  'pv.fit':      ['Fit to width', 'প্রস্থে ফিট করুন', 'चौड़ाई में फिट करें', 'Ajustar al ancho', 'Ajuster à la largeur', 'An Breite anpassen'],
  'pv.close':    ['Close (Esc)', 'বন্ধ করুন (Esc)', 'बंद करें (Esc)', 'Cerrar (Esc)', 'Fermer (Échap)', 'Schließen (Esc)'],
  'pv.note':     ["Page breaks here are an estimate. The final PDF is made by your browser's print dialog (A4 shown).", 'এখানে পৃষ্ঠার বিভাজন আনুমানিক। চূড়ান্ত PDF আপনার ব্রাউজারের প্রিন্ট ডায়ালগ থেকে তৈরি হয় (A4 দেখানো হয়েছে)।', 'यहाँ पेज ब्रेक अनुमानित हैं। अंतिम PDF आपके ब्राउज़र के प्रिंट डायलॉग से बनती है (A4 दिखाया गया)।', 'Los saltos de página son aproximados. El PDF final lo genera el diálogo de impresión del navegador (se muestra A4).', "Les sauts de page sont estimés. Le PDF final est créé par la fenêtre d'impression du navigateur (A4 affiché).", 'Seitenumbrüche sind hier nur geschätzt. Das fertige PDF erzeugt der Druckdialog deines Browsers (A4 angezeigt).'],
  'pv.building': ['Building preview…', 'প্রিভিউ তৈরি হচ্ছে…', 'पूर्वावलोकन बन रहा है…', 'Creando vista previa…', "Création de l'aperçu…", 'Vorschau wird erstellt…'],
  'pv.pages.one':['{n} page', '{n}টি পৃষ্ঠা', '{n} पृष्ठ', '{n} página', '{n} page', '{n} Seite'],
  'pv.pages.other':['{n} pages', '{n}টি পৃষ্ঠা', '{n} पृष्ठ', '{n} páginas', '{n} pages', '{n} Seiten'],
  'pv.pagelabel':['Page {k} of {n}', 'পৃষ্ঠা {k} / {n}', 'पृष्ठ {k} / {n}', 'Página {k} de {n}', 'Page {k} sur {n}', 'Seite {k} von {n}'],

  // ---- question blocks ----
  'blk.drag':    ['Drag to reorder', 'টেনে সাজান', 'खींचकर क्रम बदलें', 'Arrastra para reordenar', 'Glisser pour réordonner', 'Zum Sortieren ziehen'],
  'blk.marks':   ['Marks', 'নম্বর', 'अंक', 'Puntos', 'Points', 'Punkte'],
  'blk.up':      ['Move up', 'উপরে নিন', 'ऊपर ले जाएँ', 'Subir', 'Monter', 'Nach oben'],
  'blk.down':    ['Move down', 'নিচে নিন', 'नीचे ले जाएँ', 'Bajar', 'Descendre', 'Nach unten'],
  'blk.dup':     ['Duplicate', 'ডুপ্লিকেট', 'डुप्लिकेट', 'Duplicar', 'Dupliquer', 'Duplizieren'],
  'blk.del':     ['Delete', 'মুছুন', 'हटाएँ', 'Eliminar', 'Supprimer', 'Löschen'],
  sym:           ['Math symbols', 'গণিতের চিহ্ন', 'गणित के चिह्न', 'Símbolos matemáticos', 'Symboles mathématiques', 'Mathe-Symbole'],
  'pal.basics':  ['Basic', 'মৌলিক', 'बुनियादी', 'Básico', 'Base', 'Grundlagen'],
  'pal.greek':   ['Greek', 'গ্রিক', 'ग्रीक', 'Griego', 'Grec', 'Griechisch'],
  'pal.calculus':['Calculus', 'ক্যালকুলাস', 'कलन', 'Cálculo', 'Analyse', 'Analysis'],
  'pal.sets':    ['Sets', 'সেট', 'समुच्चय', 'Conjuntos', 'Ensembles', 'Mengen'],
  'pal.matrices':['Matrices', 'ম্যাট্রিক্স', 'आव्यूह', 'Matrices', 'Matrices', 'Matrizen'],
  'pal.geometry':['Geometry', 'জ্যামিতি', 'ज्यामिति', 'Geometría', 'Géométrie', 'Geometrie'],
  'part.text':   ['Text', 'লেখা', 'पाठ', 'Texto', 'Texte', 'Text'],
  'part.math':   ['Equation', 'সমীকরণ', 'समीकरण', 'Ecuación', 'Équation', 'Gleichung'],
  'part.remove': ['Remove', 'সরান', 'हटाएँ', 'Quitar', 'Retirer', 'Entfernen'],
  'ts.title':    ['Text style', 'লেখার ধরন', 'पाठ शैली', 'Estilo de texto', 'Style du texte', 'Textstil'],
  'ts.p':        ['Paragraph', 'অনুচ্ছেদ', 'अनुच्छेद', 'Párrafo', 'Paragraphe', 'Absatz'],
  'ts.h1':       ['Heading', 'শিরোনাম', 'शीर्षक', 'Título', 'Titre', 'Überschrift'],
  'ts.h2':       ['Subheading', 'উপশিরোনাম', 'उपशीर्षक', 'Subtítulo', 'Sous-titre', 'Unterüberschrift'],
  'ts.remark':   ['Remark (italic)', 'মন্তব্য (ইটালিক)', 'टिप्पणी (इटैलिक)', 'Observación (cursiva)', 'Remarque (italique)', 'Bemerkung (kursiv)'],
  'al.title':    ['Alignment', 'সারিবদ্ধতা', 'संरेखण', 'Alineación', 'Alignement', 'Ausrichtung'],
  'al.left':     ['Left', 'বামে', 'बाएँ', 'Izquierda', 'Gauche', 'Links'],
  'al.center':   ['Centered', 'মাঝে', 'केंद्र', 'Centrado', 'Centré', 'Zentriert'],
  'al.justify':  ['Justified', 'জাস্টিফাইড', 'जस्टिफाइड', 'Justificado', 'Justifié', 'Blocksatz'],
  'text.ph':     ['Write here. Put math inside a sentence like $x^2 + 1$. Use **bold** and *italic*.', 'এখানে লিখুন। বাক্যের মধ্যে গণিত লিখতে $x^2 + 1$ ব্যবহার করুন। **বোল্ড** ও *ইটালিক* ব্যবহার করা যায়।', 'यहाँ लिखें। वाक्य के बीच गणित के लिए $x^2 + 1$ लिखें। **बोल्ड** और *इटैलिक* भी चलेंगे।', 'Escribe aquí. Pon matemáticas dentro de una frase así: $x^2 + 1$. Usa **negrita** y *cursiva*.', 'Écrivez ici. Mettez des maths dans une phrase comme $x^2 + 1$. Utilisez **gras** et *italique*.', 'Hier schreiben. Mathe im Satz: $x^2 + 1$. Nutze **fett** und *kursiv*.'],
  'lay.title':   ['How the lines line up', 'লাইনগুলো কীভাবে সাজবে', 'पंक्तियाँ कैसे संरेखित हों', 'Cómo se alinean las líneas', 'Alignement des lignes', 'Ausrichtung der Zeilen'],
  'lay.align':   ['Align at =', '= চিহ্নে সারিবদ্ধ', '= पर संरेखित', 'Alinear en =', 'Aligner sur =', 'Am = ausrichten'],
  'lay.left':    ['Left-aligned', 'বামে সারিবদ্ধ', 'बाएँ संरेखित', 'Alineado a la izquierda', 'Aligné à gauche', 'Linksbündig'],
  'eq.addline':  ['Add line', 'লাইন যোগ করুন', 'पंक्ति जोड़ें', 'Añadir línea', 'Ajouter une ligne', 'Zeile hinzufügen'],
  'eq.hint':     ['Press Enter for a new line', 'নতুন লাইনের জন্য Enter চাপুন', 'नई पंक्ति के लिए Enter दबाएँ', 'Pulsa Enter para una línea nueva', 'Appuyez sur Entrée pour une nouvelle ligne', 'Enter für eine neue Zeile'],
  'eq.delline':  ['Remove this line', 'এই লাইন সরান', 'यह पंक्ति हटाएँ', 'Quitar esta línea', 'Supprimer cette ligne', 'Diese Zeile entfernen'],
  'chip.text.tip':['Add a paragraph of text', 'লেখার অনুচ্ছেদ যোগ করুন', 'पाठ का अनुच्छेद जोड़ें', 'Añadir un párrafo de texto', 'Ajouter un paragraphe de texte', 'Textabsatz hinzufügen'],
  'chip.math.tip':['Add an equation (can have several lines)', 'সমীকরণ যোগ করুন (একাধিক লাইন হতে পারে)', 'समीकरण जोड़ें (कई पंक्तियाँ हो सकती हैं)', 'Añadir una ecuación (puede tener varias líneas)', 'Ajouter une équation (plusieurs lignes possibles)', 'Gleichung hinzufügen (mehrzeilig möglich)'],
  'chip.image':  ['Image', 'ছবি', 'चित्र', 'Imagen', 'Image', 'Bild'],
  'chip.image.tip':['Add an image', 'ছবি যোগ করুন', 'चित्र जोड़ें', 'Añadir una imagen', 'Ajouter une image', 'Bild hinzufügen'],
  'chip.graph':  ['Graph', 'গ্রাফ', 'ग्राफ़', 'Gráfico', 'Graphique', 'Graph'],
  'chip.graph.tip':['Plot a function or draw vectors / geometry', 'ফাংশন প্লট করুন বা ভেক্টর/জ্যামিতি আঁকুন', 'फ़ंक्शन प्लॉट करें या सदिश/ज्यामिति बनाएँ', 'Dibuja una función, vectores o geometría', 'Tracez une fonction, des vecteurs ou de la géométrie', 'Funktion zeichnen oder Vektoren/Geometrie'],
  'img.alt':     ['Diagram', 'চিত্র', 'आरेख', 'Diagrama', 'Schéma', 'Diagramm'],
  'img.caption': ['Add a caption (optional)', 'ক্যাপশন যোগ করুন (ঐচ্ছিক)', 'कैप्शन जोड़ें (वैकल्पिक)', 'Añade un pie (opcional)', 'Ajouter une légende (facultatif)', 'Beschriftung hinzufügen (optional)'],
  'mcq.opt':     ['Option {L}', 'বিকল্প {L}', 'विकल्प {L}', 'Opción {L}', 'Option {L}', 'Option {L}'],
  'mcq.correct': ['Mark as correct', 'সঠিক হিসেবে চিহ্নিত করুন', 'सही के रूप में चिह्नित करें', 'Marcar como correcta', 'Marquer comme correcte', 'Als richtig markieren'],
  'cue.base':    ['✓ correct', '✓ সঠিক', '✓ सही', '✓ correcta', '✓ correcte', '✓ richtig'],
  'cue.paper':   ['✓ correct · not shown in PDF', '✓ সঠিক · PDF-এ দেখাবে না', '✓ सही · PDF में नहीं दिखेगा', '✓ correcta · no aparece en el PDF', '✓ correcte · absent du PDF', '✓ richtig · nicht im PDF'],
  'cue.answers': ['✓ correct · marked in PDF', '✓ সঠিক · PDF-এ চিহ্নিত', '✓ सही · PDF में चिह्नित', '✓ correcta · marcada en el PDF', '✓ correcte · marquée dans le PDF', '✓ richtig · im PDF markiert'],
  'cue.key':     ['✓ correct · in answer key', '✓ সঠিক · উত্তরমালায়', '✓ सही · उत्तर-कुंजी में', '✓ correcta · en la clave', '✓ correcte · dans le corrigé', '✓ richtig · im Lösungsschlüssel'],

  // ---- graph editor ----
  'plot.head':   ['Graph / diagram', 'গ্রাফ / চিত্র', 'ग्राफ़ / आरेख', 'Gráfico / diagrama', 'Graphique / schéma', 'Graph / Diagramm'],
  'plot.zin':    ['Zoom in (or pinch the graph)', 'বড় করুন (বা গ্রাফে পিঞ্চ করুন)', 'ज़ूम इन (या ग्राफ़ पर पिंच करें)', 'Acercar (o pellizca el gráfico)', 'Zoom avant (ou pincez le graphique)', 'Vergrößern (oder Graph zusammenziehen)'],
  'plot.zout':   ['Zoom out (or pinch the graph)', 'ছোট করুন (বা গ্রাফে পিঞ্চ করুন)', 'ज़ूम आउट (या ग्राफ़ पर पिंच करें)', 'Alejar (o pellizca el gráfico)', 'Zoom arrière (ou pincez le graphique)', 'Verkleinern (oder Graph zusammenziehen)'],
  'plot.reset.tip':['Reset view (drag the graph to move it)', 'ভিউ রিসেট করুন (গ্রাফ টেনে সরান)', 'व्यू रीसेट करें (ग्राफ़ को खींचकर हिलाएँ)', 'Restablecer vista (arrastra el gráfico para moverlo)', 'Réinitialiser la vue (faites glisser le graphique pour le déplacer)', 'Ansicht zurücksetzen (Graph ziehen zum Verschieben)'],
  'plot.reset':  ['Reset', 'রিসেট', 'रीसेट', 'Restablecer', 'Réinitialiser', 'Zurücksetzen'],
  'plot.hide':   ['Hide editor', 'এডিটর লুকান', 'एडिटर छिपाएँ', 'Ocultar editor', "Masquer l'éditeur", 'Editor ausblenden'],
  'plot.show':   ['Show editor', 'এডিটর দেখান', 'एडिटर दिखाएँ', 'Mostrar editor', "Afficher l'éditeur", 'Editor einblenden'],
  'plot.remove': ['Remove graph', 'গ্রাফ সরান', 'ग्राफ़ हटाएँ', 'Quitar gráfico', 'Supprimer le graphique', 'Graph entfernen'],
  'plot.to':     ['to', 'থেকে', 'से', 'a', 'à', 'bis'],
  'plot.grid':   ['Grid', 'গ্রিড', 'ग्रिड', 'Cuadrícula', 'Grille', 'Raster'],
  'plot.equal':  ['1:1 scale', '১:১ স্কেল', '1:1 स्केल', 'Escala 1:1', 'Échelle 1:1', 'Maßstab 1:1'],
  'plot.equal.tip':['Same unit length on both axes, so circles stay round', 'দুই অক্ষে একই একক, তাই বৃত্ত গোলই থাকে', 'दोनों अक्षों पर समान इकाई, इसलिए वृत्त गोल रहते हैं', 'Misma unidad en ambos ejes, así los círculos se ven redondos', 'Même unité sur les deux axes : les cercles restent ronds', 'Gleiche Einheit auf beiden Achsen, Kreise bleiben rund'],
  'plot.size':   ['Size', 'আকার', 'आकार', 'Tamaño', 'Taille', 'Größe'],
  'plot.small':  ['Small', 'ছোট', 'छोटा', 'Pequeño', 'Petit', 'Klein'],
  'plot.medium': ['Medium', 'মাঝারি', 'मध्यम', 'Mediano', 'Moyen', 'Mittel'],
  'plot.large':  ['Large', 'বড়', 'बड़ा', 'Grande', 'Grand', 'Groß'],
  'plot.add':    ['Add:', 'যোগ করুন:', 'जोड़ें:', 'Añadir:', 'Ajouter :', 'Hinzufügen:'],
  'plot.ph':     ['One item per line, e.g.  y = sin(x)', 'প্রতি লাইনে একটি করে, যেমন  y = sin(x)', 'प्रति पंक्ति एक, जैसे  y = sin(x)', 'Un elemento por línea, p. ej.  y = sin(x)', 'Un élément par ligne, par ex.  y = sin(x)', 'Ein Element pro Zeile, z. B.  y = sin(x)'],
  'plot.help':   ['Syntax help', 'সিনট্যাক্স সাহায্য', 'सिंटैक्स सहायता', 'Ayuda de sintaxis', 'Aide sur la syntaxe', 'Syntaxhilfe'],
  'tpl.Point':   ['Point', 'বিন্দু', 'बिंदु', 'Punto', 'Point', 'Punkt'],
  'tpl.Vector':  ['Vector', 'ভেক্টর', 'सदिश', 'Vector', 'Vecteur', 'Vektor'],
  'tpl.Segment': ['Segment', 'রেখাংশ', 'रेखाखंड', 'Segmento', 'Segment', 'Strecke'],
  'tpl.Polygon': ['Polygon', 'বহুভুজ', 'बहुभुज', 'Polígono', 'Polygone', 'Vieleck'],
  'tpl.Circle':  ['Circle', 'বৃত্ত', 'वृत्त', 'Círculo', 'Cercle', 'Kreis'],
  'tpl.Shade area':['Shade area', 'এলাকা ছায়া দিন', 'क्षेत्र छायांकित करें', 'Sombrear área', "Colorier l'aire", 'Fläche schraffieren'],
  'tpl.Text':    ['Text', 'লেখা', 'पाठ', 'Texto', 'Texte', 'Text'],
  'help.fn':     ['function (x^2, 2x+1, sqrt(x), abs(x), ln(x), pi, e ...)', 'ফাংশন (x^2, 2x+1, sqrt(x), abs(x), ln(x), pi, e ...)', 'फ़ंक्शन (x^2, 2x+1, sqrt(x), abs(x), ln(x), pi, e ...)', 'función (x^2, 2x+1, sqrt(x), abs(x), ln(x), pi, e ...)', 'fonction (x^2, 2x+1, sqrt(x), abs(x), ln(x), pi, e ...)', 'Funktion (x^2, 2x+1, sqrt(x), abs(x), ln(x), pi, e ...)'],
  'help.vline':  ['vertical line', 'খাড়া রেখা', 'ऊर्ध्वाधर रेखा', 'recta vertical', 'droite verticale', 'senkrechte Gerade'],
  'help.point':  ['labelled point', 'নামসহ বিন্দু', 'नाम वाला बिंदु', 'punto con etiqueta', 'point avec étiquette', 'beschrifteter Punkt'],
  'help.vec':    ['vector (one point = drawn from the origin)', 'ভেক্টর (একটি বিন্দু দিলে মূলবিন্দু থেকে আঁকা হয়)', 'सदिश (एक बिंदु हो तो मूलबिंदु से खिंचता है)', 'vector (con un punto, parte del origen)', "vecteur (un seul point : tracé depuis l'origine)", 'Vektor (ein Punkt = vom Ursprung aus)'],
  'help.line':   ['segment (3+ points = polyline)', 'রেখাংশ (৩+ বিন্দু = ভাঙা রেখা)', 'रेखाखंड (3+ बिंदु = टूटी रेखा)', 'segmento (3+ puntos = poligonal)', 'segment (3+ points = ligne brisée)', 'Strecke (3+ Punkte = Linienzug)'],
  'help.poly':   ['polygon / triangle', 'বহুভুজ / ত্রিভুজ', 'बहुभुज / त्रिभुज', 'polígono / triángulo', 'polygone / triangle', 'Vieleck / Dreieck'],
  'help.circle': ['circle with radius 3', 'ব্যাসার্ধ ৩ এর বৃত্ত', 'त्रिज्या 3 वाला वृत्त', 'círculo de radio 3', 'cercle de rayon 3', 'Kreis mit Radius 3'],
  'help.shade':  ['shade the area under a curve from 0 to 3', '০ থেকে ৩ পর্যন্ত বক্ররেখার নিচের অংশে ছায়া দিন', '0 से 3 तक वक्र के नीचे का क्षेत्र छायांकित करें', 'sombrear el área bajo una curva de 0 a 3', "colorier l'aire sous une courbe de 0 à 3", 'Fläche unter der Kurve von 0 bis 3 schraffieren'],
  'help.text':   ['text label', 'লেখা লেবেল', 'पाठ लेबल', 'etiqueta de texto', 'étiquette de texte', 'Textbeschriftung'],
  'help.comment':['ignored', 'উপেক্ষিত', 'अनदेखा', 'ignorado', 'ignoré', 'ignoriert'],
  'help.tip':    ['Tip: circles look like ovals unless "1:1 scale" is ticked.', 'টিপ: "১:১ স্কেল" টিক না দিলে বৃত্ত ডিম্বাকার দেখাতে পারে।', 'सुझाव: "1:1 स्केल" चुने बिना वृत्त अंडाकार दिख सकते हैं।', 'Consejo: los círculos se ven ovalados salvo que marques «Escala 1:1».', 'Astuce : les cercles paraissent ovales si « Échelle 1:1 » n\'est pas cochée.', 'Tipp: Kreise wirken oval, solange „Maßstab 1:1“ nicht aktiviert ist.'],
  'help.opts':   ['Options after a "|":', '"|" এর পরে অপশন:', '"|" के बाद विकल्प:', 'Opciones tras «|»:', 'Options après « | » :', 'Optionen nach „|“:'],
  'help.labels': ['names polygon corners A, B, C', 'বহুভুজের কোণের নাম A, B, C', 'बहुभुज के कोनों के नाम A, B, C', 'nombra los vértices A, B, C', 'nomme les sommets A, B, C', 'benennt die Ecken A, B, C'],
  'help.example':['Example', 'উদাহরণ', 'उदाहरण', 'Ejemplo', 'Exemple', 'Beispiel'],

  // ---- keyboard shortcuts dialog ----
  'sc.title':    ['Keyboard shortcuts', 'কিবোর্ড শর্টকাট', 'कीबोर्ड शॉर्टकट', 'Atajos de teclado', 'Raccourcis clavier', 'Tastenkürzel'],
  'sc.g.general':['General', 'সাধারণ', 'सामान्य', 'General', 'Général', 'Allgemein'],
  'sc.g.blocks': ['Questions & blocks', 'প্রশ্ন ও ব্লক', 'प्रश्न और ब्लॉक', 'Preguntas y bloques', 'Questions et blocs', 'Fragen & Blöcke'],
  'sc.g.writing':['Writing', 'লেখা', 'लेखन', 'Escritura', 'Écriture', 'Schreiben'],
  'sc.undoany':  ['Undo / redo (also while typing)', 'পূর্বাবস্থা / আবার (লেখার সময়ও)', 'पूर्ववत / फिर से (टाइप करते समय भी)', 'Deshacer / rehacer (también al escribir)', 'Annuler / rétablir (même en écrivant)', 'Rückgängig / Wiederholen (auch beim Tippen)'],
  'sc.preview':  ['Open / close the PDF preview', 'PDF প্রিভিউ খুলুন / বন্ধ করুন', 'PDF पूर्वावलोकन खोलें / बंद करें', 'Abrir / cerrar la vista previa', "Ouvrir / fermer l'aperçu", 'PDF-Vorschau öffnen / schließen'],
  'sc.dark':     ['Toggle dark mode', 'ডার্ক মোড পরিবর্তন', 'डार्क मोड बदलें', 'Cambiar modo oscuro', 'Basculer le mode sombre', 'Dunkelmodus umschalten'],
  'sc.help':     ['Show this list', 'এই তালিকা দেখান', 'यह सूची दिखाएँ', 'Mostrar esta lista', 'Afficher cette liste', 'Diese Liste anzeigen'],
  'sc.esc':      ['Close a dialog', 'ডায়ালগ বন্ধ করুন', 'डायलॉग बंद करें', 'Cerrar un cuadro de diálogo', 'Fermer une boîte de dialogue', 'Dialog schließen'],
  'sc.addq':     ['Add a question below', 'নিচে নতুন প্রশ্ন যোগ করুন', 'नीचे प्रश्न जोड़ें', 'Añadir una pregunta debajo', 'Ajouter une question dessous', 'Frage darunter hinzufügen'],
  'sc.addmcq':   ['Add an MCQ below', 'নিচে MCQ যোগ করুন', 'नीचे MCQ जोड़ें', 'Añadir una de opción múltiple debajo', 'Ajouter un QCM dessous', 'Multiple-Choice-Frage darunter hinzufügen'],
  'sc.addnote':  ['Add a notes block below', 'নিচে নোট ব্লক যোগ করুন', 'नीचे नोट्स ब्लॉक जोड़ें', 'Añadir un bloque de notas debajo', 'Ajouter un bloc de notes dessous', 'Notizblock darunter hinzufügen'],
  'sc.dup':      ['Duplicate this block', 'এই ব্লক ডুপ্লিকেট করুন', 'यह ब्लॉक डुप्लिकेट करें', 'Duplicar este bloque', 'Dupliquer ce bloc', 'Diesen Block duplizieren'],
  'sc.del':      ['Delete this block', 'এই ব্লক মুছুন', 'यह ब्लॉक हटाएँ', 'Eliminar este bloque', 'Supprimer ce bloc', 'Diesen Block löschen'],
  'sc.move':     ['Move this block up / down', 'এই ব্লক উপরে / নিচে নিন', 'यह ब्लॉक ऊपर / नीचे ले जाएँ', 'Subir / bajar este bloque', 'Monter / descendre ce bloc', 'Diesen Block nach oben / unten'],
  'sc.addtext':  ['Add a text paragraph', 'লেখার অনুচ্ছেদ যোগ করুন', 'पाठ अनुच्छेद जोड़ें', 'Añadir un párrafo de texto', 'Ajouter un paragraphe', 'Textabsatz hinzufügen'],
  'sc.addeq':    ['Add an equation', 'সমীকরণ যোগ করুন', 'समीकरण जोड़ें', 'Añadir una ecuación', 'Ajouter une équation', 'Gleichung hinzufügen'],
  'sc.newline':  ['New equation line', 'সমীকরণের নতুন লাইন', 'समीकरण की नई पंक्ति', 'Nueva línea de ecuación', "Nouvelle ligne d'équation", 'Neue Gleichungszeile'],
  'sc.delline':  ['Remove an empty equation line', 'ফাঁকা সমীকরণ লাইন সরান', 'खाली समीकरण पंक्ति हटाएँ', 'Quitar una línea vacía', 'Supprimer une ligne vide', 'Leere Zeile entfernen'],
  'sc.nav':      ['Move between lines and fields', 'লাইন ও ঘরের মধ্যে যান', 'पंक्तियों और खानों के बीच जाएँ', 'Moverse entre líneas y campos', 'Passer d\'une ligne / d\'un champ à l\'autre', 'Zwischen Zeilen und Feldern wechseln'],
  'sc.optnext':  ['Next answer option (MCQ)', 'পরের বিকল্প (MCQ)', 'अगला विकल्प (MCQ)', 'Siguiente opción (MCQ)', 'Option suivante (QCM)', 'Nächste Option (MC)'],
  'sc.note':     ['While typing, Ctrl+Z undoes your typing. Use Alt+Z to undo bigger changes like deleting a block.', 'লেখার সময় Ctrl+Z শুধু টাইপ ফিরিয়ে আনে। ব্লক মোছার মতো বড় পরিবর্তন ফেরাতে Alt+Z ব্যবহার করুন।', 'टाइप करते समय Ctrl+Z केवल आपका टाइप किया हुआ वापस लेता है। ब्लॉक हटाने जैसे बड़े बदलाव वापस लेने के लिए Alt+Z का उपयोग करें।', 'Al escribir, Ctrl+Z deshace lo que has tecleado. Usa Alt+Z para cambios mayores, como eliminar un bloque.', 'En écrivant, Ctrl+Z annule votre saisie. Utilisez Alt+Z pour les changements plus importants, comme supprimer un bloc.', 'Beim Tippen macht Strg+Z deine Eingabe rückgängig. Für größere Änderungen, etwa einen gelöschten Block, nutze Alt+Z.']
};

// ---------- engine ----------
const LANG_KEY = 'mathwriter_lang';
let currentLang = 'en';

function detectLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && LANGS.some(l => l[0] === saved)) return saved;
  } catch (e) {}
  const prefs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
  for (const p of prefs) {
    const code = String(p).toLowerCase().slice(0, 2);
    if (LANGS.some(l => l[0] === code)) return code;
  }
  return 'en';
}

// t('mcq.opt', { L: 'A' })
function t(key, params) {
  const row = I18N_TABLE[key];
  const idx = LANGS.findIndex(l => l[0] === currentLang);
  let s = row ? (row[idx] || row[0]) : key;
  if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? params[k] : m));
  return s;
}

// ---------- numbers and list letters in the chosen language ----------
const DIGITS = { bn: '০১২৩৪৫৬৭৮৯', hi: '०१२३४५६७८९' };
const ALPHABETS = { bn: 'কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহ', hi: 'कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह' };

// 12.5 -> ১২.৫ in Bangla, १२.५ in Hindi, unchanged elsewhere
function localNum(n) {
  const d = DIGITS[currentLang];
  return d ? String(n).replace(/[0-9]/g, (c) => d[c]) : String(n);
}

// Fills every element marked with data-i18n (text), data-i18n-title, data-i18n-ph, data-i18n-aria
function applyI18n(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  root.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  root.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
}

function setLang(code) {
  if (!LANGS.some(l => l[0] === code)) code = 'en';
  currentLang = code;
  try { localStorage.setItem(LANG_KEY, code); } catch (e) {}
  document.documentElement.lang = code;
  // texts shown by CSS (the "✓ correct" hint next to MCQ answers)
  const root = document.documentElement.style;
  [['--cue-base', 'cue.base'], ['--cue-paper', 'cue.paper'], ['--cue-answers', 'cue.answers'], ['--cue-key', 'cue.key']]
    .forEach(([v, k]) => root.setProperty(v, JSON.stringify(t(k))));
  applyI18n(document);
}

currentLang = detectLang();
