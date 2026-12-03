/**
 * AUTO CHECK RO — Sistem Multilingv (13 limbi, implicit Română)
 */

export const LANGUAGES = [
  { code: 'ro', label: 'Română' },
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
  { code: 'it', label: 'Italiano' },
  { code: 'hu', label: 'Magyar' },
  { code: 'pl', label: 'Polski' },
  { code: 'nl', label: 'Nederlands' },
  { code: 'pt', label: 'Português' },
  { code: 'bg', label: 'Български' },
  { code: 'uk', label: 'Українська' },
  { code: 'tr', label: 'Türkçe' }
];

const LANG_KEY = 'autocheckro_lang_v1';

const DICT = {
  ro: {
    nav_home: 'Acasă',
    nav_how: 'Cum funcționează',
    nav_about: 'Despre noi',
    nav_contact: 'Contact',
    nav_terms: 'Termeni',
    nav_cta: 'Verifică VIN',
    nav_other: 'Altă verificare',
    hero_badge: '100% Gratuit • Date Oficiale NHTSA & ISO 3779',
    hero_title_1: 'Verifică orice mașină după',
    hero_title_hl: 'seria VIN',
    hero_title_2: 'în câteva secunde.',
    hero_sub: 'Introdu seria de șasiu (17 caractere) pentru a genera un raport tehnic gratuit: marcă, model, an fabricație, motorizare, echipare, rechemări oficiale și analiză structurală VIN — fără abonamente și fără date inventate.',
    vin_placeholder: 'Introdu seria VIN (17 caractere)',
    vin_btn: 'VERIFICĂ MAȘINA',
    vin_hint: 'Introdu cele 17 caractere ale seriei de șasiu (VIN).',
    vin_examples_label: 'Exemple publice pentru testare API:',
    back_home: '← Înapoi la pagina principală',
    copy_link: 'Copiază link raport',
    download_pdf: 'Descarcă / Printează PDF',
    loading_badge: 'Se interoghează NHTSA API...',
    loading_title: 'Decodăm seria de șasiu VIN',
    loading_sub: 'Preluăm datele tehnice, fotografia de model și rechemările oficiale în timp real.',
    tab_overview: 'Prezentare generală',
    tab_photos: 'Fotografii',
    tab_theft: 'Furt',
    tab_odometer: 'Kilometraj',
    tab_legal: 'Statut legal & comercial',
    tab_damage: 'Daune & Rechemări',
    tab_specs: 'Specificații',
    tab_timeline: 'Cronologie',
    photo_badge: 'Fotografie ilustrativă pentru model • Nu reprezintă mașina individuală',
    photo_none: 'Nu există fotografie disponibilă pentru acest model',
    no_data: 'Nu există date disponibile',
    generated_at: 'Generat la',
    sec_theft: 'Furt',
    sec_odometer: 'Kilometraj',
    sec_legal: 'Statut financiar & legal',
    sec_damage: 'Daune & Rechemări',
    lbl_make: 'Marca mașinii',
    lbl_model: 'Modelul exact',
    lbl_gen: 'Generația / Varianta',
    lbl_year: 'Anul fabricației',
    lbl_engine: 'Motorizarea',
    lbl_disp: 'Capacitatea motorului',
    lbl_fuel: 'Combustibilul',
    lbl_power: 'Puterea motorului',
    lbl_body: 'Tipul caroseriei',
    lbl_trans: 'Cutia de viteze',
    lbl_color: 'Culoarea',
    lbl_origin: 'Țara de proveniență',
    diag_front: 'Față',
    diag_rear: 'Spate',
    diag_left: 'Partea stângă',
    diag_right: 'Partea dreaptă',
    source_lbl: 'Sursă',
    date_lbl: 'Dată interogare'
  },
  en: {
    nav_home: 'Home',
    nav_how: 'How it works',
    nav_about: 'About us',
    nav_contact: 'Contact',
    nav_terms: 'Terms',
    nav_cta: 'Check VIN',
    nav_other: 'New check',
    hero_badge: '100% Free • Official NHTSA & ISO 3779 Data',
    hero_title_1: 'Check any car by',
    hero_title_hl: 'VIN number',
    hero_title_2: 'in seconds.',
    hero_sub: 'Enter the 17-character chassis number to generate a free technical report: make, model, year, engine, trim, official recalls, and VIN structure analysis — no subscriptions, no fabricated data.',
    vin_placeholder: 'Enter VIN (17 characters)',
    vin_btn: 'CHECK VEHICLE',
    vin_hint: 'Enter the 17 characters of the Vehicle Identification Number (VIN).',
    vin_examples_label: 'Public examples for API testing:',
    back_home: '← Back to home',
    copy_link: 'Copy report link',
    download_pdf: 'Download / Print PDF',
    loading_badge: 'Querying NHTSA API...',
    loading_title: 'Decoding VIN number',
    loading_sub: 'Fetching technical specs, model photo, and official recalls in real time.',
    tab_overview: 'Overview',
    tab_photos: 'Photos',
    tab_theft: 'Theft',
    tab_odometer: 'Odometer',
    tab_legal: 'Financial & legal status',
    tab_damage: 'Damage & Recalls',
    tab_specs: 'Specs & equipment',
    tab_timeline: 'Timeline',
    photo_badge: 'Illustrative model photo • Does not represent this specific vehicle',
    photo_none: 'No photo available for this model',
    no_data: 'No data available',
    generated_at: 'Generated on',
    sec_theft: 'Theft',
    sec_odometer: 'Odometer',
    sec_legal: 'Financial & legal status',
    sec_damage: 'Damage & Recalls',
    lbl_make: 'Make',
    lbl_model: 'Exact model',
    lbl_gen: 'Generation / Variant',
    lbl_year: 'Model year',
    lbl_engine: 'Engine',
    lbl_disp: 'Engine displacement',
    lbl_fuel: 'Fuel type',
    lbl_power: 'Engine power',
    lbl_body: 'Body type',
    lbl_trans: 'Transmission',
    lbl_color: 'Color',
    lbl_origin: 'Country of origin',
    diag_front: 'Front',
    diag_rear: 'Rear',
    diag_left: 'Left side',
    diag_right: 'Right side',
    source_lbl: 'Source',
    date_lbl: 'Query date'
  },
  de: {
    nav_home: 'Startseite',
    nav_how: 'So funktioniert es',
    nav_about: 'Über uns',
    nav_contact: 'Kontakt',
    nav_terms: 'AGB',
    nav_cta: 'FIN prüfen',
    nav_other: 'Neue Prüfung',
    hero_badge: '100% Kostenlos • Offizielle NHTSA & ISO 3779 Daten',
    hero_title_1: 'Prüfe jedes Auto per',
    hero_title_hl: 'FIN / VIN',
    hero_title_2: 'in Sekunden.',
    hero_sub: 'Gib die 17-stellige Fahrgestellnummer ein, um einen kostenlosen technischen Bericht zu erstellen — ohne Abo und ohne erfundene Daten.',
    vin_placeholder: 'FIN eingeben (17 Zeichen)',
    vin_btn: 'FAHRZEUG PRÜFEN',
    vin_hint: 'Gib die 17 Zeichen der Fahrgestellnummer (FIN) ein.',
    vin_examples_label: 'Öffentliche Testbeispiele:',
    back_home: '← Zurück zur Startseite',
    copy_link: 'Berichtslink kopieren',
    download_pdf: 'PDF herunterladen / drucken',
    loading_badge: 'NHTSA API wird abgefragt...',
    loading_title: 'FIN wird entschlüsselt',
    loading_sub: 'Technische Daten und offizielle Rückrufe werden geladen.',
    tab_overview: 'Übersicht',
    tab_photos: 'Fotos',
    tab_theft: 'Diebstahl',
    tab_odometer: 'Kilometerstand',
    tab_legal: 'Rechtlicher Status',
    tab_damage: 'Schäden & Rückrufe',
    tab_specs: 'Technische Daten',
    tab_timeline: 'Verlauf',
    photo_badge: 'Modell-Beispielfoto • Zeigt nicht das geprüfte Einzelfahrzeug',
    photo_none: 'Kein Foto für dieses Modell verfügbar',
    no_data: 'Keine Daten verfügbar',
    generated_at: 'Erstellt am',
    sec_theft: 'Diebstahl',
    sec_odometer: 'Kilometerstand',
    sec_legal: 'Finanz- & Rechtsstatus',
    sec_damage: 'Schäden & Rückrufe',
    lbl_make: 'Marke',
    lbl_model: 'Modell',
    lbl_gen: 'Generation / Variante',
    lbl_year: 'Baujahr',
    lbl_engine: 'Motor',
    lbl_disp: 'Hubraum',
    lbl_fuel: 'Kraftstoff',
    lbl_power: 'Leistung',
    lbl_body: 'Karosserie',
    lbl_trans: 'Getriebe',
    lbl_color: 'Farbe',
    lbl_origin: 'Herkunftsland',
    diag_front: 'Front',
    diag_rear: 'Heck',
    diag_left: 'Linke Seite',
    diag_right: 'Rechte Seite',
    source_lbl: 'Quelle',
    date_lbl: 'Abfragedatum'
  },
  fr: {
    nav_home: 'Accueil',
    nav_how: 'Comment ça marche',
    nav_about: 'À propos',
    nav_contact: 'Contact',
    nav_terms: 'Conditions',
    nav_cta: 'Vérifier VIN',
    nav_other: 'Nouvelle vérification',
    hero_badge: '100% Gratuit • Données officielles NHTSA & ISO 3779',
    hero_title_1: 'Vérifiez toute voiture par',
    hero_title_hl: 'numéro VIN',
    hero_title_2: 'en quelques secondes.',
    hero_sub: 'Saisissez le numéro de châssis à 17 caractères pour générer un rapport technique gratuit — sans abonnement ni données inventées.',
    vin_placeholder: 'Saisir le VIN (17 caractères)',
    vin_btn: 'VÉRIFIER LE VÉHICULE',
    vin_hint: 'Saisissez les 17 caractères du numéro VIN.',
    vin_examples_label: 'Exemples publics pour test :',
    back_home: '← Retour à l’accueil',
    copy_link: 'Copier le lien',
    download_pdf: 'Télécharger / Imprimer PDF',
    loading_badge: 'Interrogation NHTSA API...',
    loading_title: 'Décodage du numéro VIN',
    loading_sub: 'Chargement des caractéristiques et rappels officiels.',
    tab_overview: 'Aperçu',
    tab_photos: 'Photos',
    tab_theft: 'Vol',
    tab_odometer: 'Kilométrage',
    tab_legal: 'Statut légal',
    tab_damage: 'Dommages & Rappels',
    tab_specs: 'Spécifications',
    tab_timeline: 'Chronologie',
    photo_badge: 'Photo illustrative du modèle • Ne représente pas ce véhicule',
    photo_none: 'Aucune photo disponible pour ce modèle',
    no_data: 'Aucune donnée disponible',
    generated_at: 'Généré le',
    sec_theft: 'Vol',
    sec_odometer: 'Kilométrage',
    sec_legal: 'Statut financier & légal',
    sec_damage: 'Dommages & Rappels',
    lbl_make: 'Marque',
    lbl_model: 'Modèle exact',
    lbl_gen: 'Génération / Variante',
    lbl_year: 'Année',
    lbl_engine: 'Moteur',
    lbl_disp: 'Cylindrée',
    lbl_fuel: 'Carburant',
    lbl_power: 'Puissance',
    lbl_body: 'Carrosserie',
    lbl_trans: 'Boîte de vitesses',
    lbl_color: 'Couleur',
    lbl_origin: 'Pays d’origine',
    diag_front: 'Avant',
    diag_rear: 'Arrière',
    diag_left: 'Côté gauche',
    diag_right: 'Côté droit',
    source_lbl: 'Source',
    date_lbl: 'Date de requête'
  },
  es: {
    nav_home: 'Inicio',
    nav_how: 'Cómo funciona',
    nav_about: 'Nosotros',
    nav_contact: 'Contacto',
    nav_terms: 'Términos',
    nav_cta: 'Verificar VIN',
    nav_other: 'Nueva consulta',
    hero_badge: '100% Gratis • Datos Oficiales NHTSA & ISO 3779',
    hero_title_1: 'Verifica cualquier coche por',
    hero_title_hl: 'número VIN',
    hero_title_2: 'en segundos.',
    vin_placeholder: 'Introduce el VIN (17 caracteres)',
    vin_btn: 'VERIFICAR VEHÍCULO',
    back_home: '← Volver al inicio',
    copy_link: 'Copiar enlace',
    download_pdf: 'Descargar / Imprimir PDF',
    tab_overview: 'Resumen',
    tab_photos: 'Fotos',
    tab_theft: 'Robo',
    tab_odometer: 'Kilometraje',
    tab_legal: 'Estado legal',
    tab_damage: 'Daños y Llamadas',
    tab_specs: 'Especificaciones',
    tab_timeline: 'Cronología',
    photo_badge: 'Foto ilustrativa del modelo • No representa este vehículo',
    photo_none: 'No hay foto disponible para este modelo',
    no_data: 'No hay datos disponibles',
    generated_at: 'Generado el',
    sec_theft: 'Robo',
    sec_odometer: 'Kilometraje',
    sec_legal: 'Estado financiero y legal',
    sec_damage: 'Daños y Llamadas',
    lbl_make: 'Marca',
    lbl_model: 'Modelo exacto',
    lbl_gen: 'Generación / Variante',
    lbl_year: 'Año',
    lbl_engine: 'Motor',
    lbl_disp: 'Cilindrada',
    lbl_fuel: 'Combustible',
    lbl_power: 'Potencia',
    lbl_body: 'Carrocería',
    lbl_trans: 'Transmisión',
    lbl_color: 'Color',
    lbl_origin: 'País de origen',
    diag_front: 'Frontal',
    diag_rear: 'Trasero',
    diag_left: 'Lado izquierdo',
    diag_right: 'Lado derecho',
    source_lbl: 'Fuente',
    date_lbl: 'Fecha de consulta'
  },
  it: {
    nav_home: 'Home',
    nav_how: 'Come funziona',
    nav_about: 'Chi siamo',
    nav_contact: 'Contatti',
    nav_terms: 'Termini',
    nav_cta: 'Verifica VIN',
    nav_other: 'Nuova verifica',
    vin_placeholder: 'Inserisci VIN (17 caratteri)',
    vin_btn: 'VERIFICA VEICOLO',
    back_home: '← Torna alla home',
    copy_link: 'Copia link',
    download_pdf: 'Scarica / Stampa PDF',
    tab_overview: 'Panoramica',
    tab_photos: 'Foto',
    tab_theft: 'Furto',
    tab_odometer: 'Chilometraggio',
    tab_legal: 'Stato legale',
    tab_damage: 'Danni & Richiami',
    tab_specs: 'Specifiche',
    tab_timeline: 'Cronologia',
    photo_badge: 'Foto illustrativa del modello • Non rappresenta questo veicolo',
    photo_none: 'Nessuna foto disponibile per questo modello',
    no_data: 'Nessun dato disponibile',
    generated_at: 'Generato il',
    sec_theft: 'Furto',
    sec_odometer: 'Chilometraggio',
    sec_legal: 'Stato finanziario e legale',
    sec_damage: 'Danni & Richiami',
    lbl_make: 'Marca',
    lbl_model: 'Modello esatto',
    lbl_gen: 'Generazione / Variante',
    lbl_year: 'Anno',
    lbl_engine: 'Motore',
    lbl_disp: 'Cilindrata',
    lbl_fuel: 'Carburante',
    lbl_power: 'Potenza',
    lbl_body: 'Carrozzeria',
    lbl_trans: 'Cambio',
    lbl_color: 'Colore',
    lbl_origin: 'Paese di origine',
    diag_front: 'Anteriore',
    diag_rear: 'Posteriore',
    diag_left: 'Lato sinistro',
    diag_right: 'Lato destro',
    source_lbl: 'Fonte',
    date_lbl: 'Data richiesta'
  },
  hu: {
    nav_home: 'Kezdőlap',
    nav_how: 'Hogyan működik',
    nav_about: 'Rólunk',
    nav_contact: 'Kapcsolat',
    nav_terms: 'Feltételek',
    nav_cta: 'VIN ellenőrzés',
    nav_other: 'Új ellenőrzés',
    vin_placeholder: 'Add meg a VIN számot (17 karakter)',
    vin_btn: 'JÁRMŰ ELLENŐRZÉSE',
    back_home: '← Vissza a főoldalra',
    copy_link: 'Link másolása',
    download_pdf: 'PDF letöltés / nyomtatás',
    tab_overview: 'Áttekintés',
    tab_photos: 'Fotók',
    tab_theft: 'Lopás',
    tab_odometer: 'Kilométeróra',
    tab_legal: 'Jogi státusz',
    tab_damage: 'Károk & Visszahívások',
    tab_specs: 'Műszaki adatok',
    tab_timeline: 'Idővonal',
    photo_badge: 'Illusztratív modellfotó • Nem az adott járművet ábrázolja',
    photo_none: 'Nincs elérhető fotó ehhez a modellhez',
    no_data: 'Nincs elérhető adat',
    generated_at: 'Készült',
    sec_theft: 'Lopás',
    sec_odometer: 'Kilométeróra',
    sec_legal: 'Pénzügyi és jogi státusz',
    sec_damage: 'Károk & Visszahívások',
    lbl_make: 'Márka',
    lbl_model: 'Pontos modell',
    lbl_gen: 'Generáció / Változat',
    lbl_year: 'Évjárat',
    lbl_engine: 'Motor',
    lbl_disp: 'Hengerűrtartalom',
    lbl_fuel: 'Üzemanyag',
    lbl_power: 'Teljesítmény',
    lbl_body: 'Karosszéria',
    lbl_trans: 'Sebességváltó',
    lbl_color: 'Szín',
    lbl_origin: 'Származási ország',
    diag_front: 'Eleje',
    diag_rear: 'Hátulja',
    diag_left: 'Bal oldal',
    diag_right: 'Jobb oldal',
    source_lbl: 'Forrás',
    date_lbl: 'Lekérdezés dátuma'
  },
  pl: {
    nav_home: 'Strona główna',
    nav_how: 'Jak to działa',
    nav_about: 'O nas',
    nav_contact: 'Kontakt',
    nav_terms: 'Regulamin',
    nav_cta: 'Sprawdź VIN',
    nav_other: 'Nowe sprawdzenie',
    vin_placeholder: 'Wpisz numer VIN (17 znaków)',
    vin_btn: 'SPRAWDŹ POJAZD',
    back_home: '← Powrót',
    copy_link: 'Kopiuj link',
    download_pdf: 'Pobierz / Drukuj PDF',
    tab_overview: 'Przegląd',
    tab_photos: 'Zdjęcia',
    tab_theft: 'Kradzież',
    tab_odometer: 'Przebieg',
    tab_legal: 'Status prawny',
    tab_damage: 'Szkody i Akcje',
    tab_specs: 'Specyfikacja',
    tab_timeline: 'Oś czasu',
    photo_badge: 'Zdjęcie poglądowe modelu • Nie przedstawia tego pojazdu',
    photo_none: 'Brak zdjęcia dla tego modelu',
    no_data: 'Brak dostępnych danych',
    generated_at: 'Wygenerowano',
    sec_theft: 'Kradzież',
    sec_odometer: 'Przebieg',
    sec_legal: 'Status prawny i finansowy',
    sec_damage: 'Szkody i Akcje',
    lbl_make: 'Marka',
    lbl_model: 'Dokładny model',
    lbl_gen: 'Generacja / Wariant',
    lbl_year: 'Rok produkcji',
    lbl_engine: 'Silnik',
    lbl_disp: 'Pojemność',
    lbl_fuel: 'Paliwo',
    lbl_power: 'Moc',
    lbl_body: 'Nadwozie',
    lbl_trans: 'Skrzynia biegów',
    lbl_color: 'Kolor',
    lbl_origin: 'Kraj pochodzenia',
    diag_front: 'Przód',
    diag_rear: 'Tył',
    diag_left: 'Lewa strona',
    diag_right: 'Prawa strona',
    source_lbl: 'Źródło',
    date_lbl: 'Data zapytania'
  },
  nl: {
    nav_home: 'Home', nav_how: 'Hoe het werkt', nav_about: 'Over ons', nav_contact: 'Contact', nav_terms: 'Voorwaarden',
    nav_cta: 'Check VIN', nav_other: 'Nieuwe check', vin_btn: 'VOERTUIG CHECKEN',
    tab_overview: 'Overzicht', tab_photos: 'Foto’s', tab_theft: 'Diefstal', tab_odometer: 'Kilometerstand',
    tab_legal: 'Juridische status', tab_damage: 'Schade & Terugroep', tab_specs: 'Specificaties', tab_timeline: 'Tijdlijn',
    no_data: 'Geen gegevens beschikbaar', sec_theft: 'Diefstal', sec_odometer: 'Kilometerstand', sec_legal: 'Juridische status', sec_damage: 'Schade & Terugroep'
  },
  pt: {
    nav_home: 'Início', nav_how: 'Como funciona', nav_about: 'Sobre', nav_contact: 'Contato', nav_terms: 'Termos',
    nav_cta: 'Verificar VIN', nav_other: 'Nova consulta', vin_btn: 'VERIFICAR VEÍCULO',
    tab_overview: 'Resumo', tab_photos: 'Fotos', tab_theft: 'Roubo', tab_odometer: 'Quilometragem',
    tab_legal: 'Estado legal', tab_damage: 'Danos e Recalls', tab_specs: 'Especificações', tab_timeline: 'Cronologia',
    no_data: 'Sem dados disponíveis', sec_theft: 'Roubo', sec_odometer: 'Quilometragem', sec_legal: 'Estado legal', sec_damage: 'Danos e Recalls'
  },
  bg: {
    nav_home: 'Начало', nav_how: 'Как работи', nav_about: 'За нас', nav_contact: 'Контакт', nav_terms: 'Условия',
    nav_cta: 'Провери VIN', nav_other: 'Нова проверка', vin_btn: 'ПРОВЕРИ АВТОМОБИЛА',
    tab_overview: 'Преглед', tab_photos: 'Снимки', tab_theft: 'Кражба', tab_odometer: 'Километраж',
    tab_legal: 'Правен статус', tab_damage: 'Щети и Сервизни акции', tab_specs: 'Спецификации', tab_timeline: 'Хронология',
    no_data: 'Няма налични данни', sec_theft: 'Кражба', sec_odometer: 'Километраж', sec_legal: 'Правен статус', sec_damage: 'Щети и Сервизни акции'
  },
  uk: {
    nav_home: 'Головна', nav_how: 'Як це працює', nav_about: 'Про нас', nav_contact: 'Контакти', nav_terms: 'Умови',
    nav_cta: 'Перевірити VIN', nav_other: 'Нова перевірка', vin_btn: 'ПЕРЕВІРИТИ АВТО',
    tab_overview: 'Огляд', tab_photos: 'Фото', tab_theft: 'Викрадення', tab_odometer: 'Пробіг',
    tab_legal: 'Юридичний статус', tab_damage: 'Пошкодження', tab_specs: 'Характеристики', tab_timeline: 'Хронологія',
    no_data: 'Немає доступних даних', sec_theft: 'Викрадення', sec_odometer: 'Пробіг', sec_legal: 'Юридичний статус', sec_damage: 'Пошкодження'
  },
  tr: {
    nav_home: 'Ana Sayfa', nav_how: 'Nasıl Çalışır', nav_about: 'Hakkımızda', nav_contact: 'İletişim', nav_terms: 'Koşullar',
    nav_cta: 'VIN Sorgula', nav_other: 'Yeni Sorgu', vin_btn: 'ARACI SORGULA',
    tab_overview: 'Genel Bakış', tab_photos: 'Fotoğraflar', tab_theft: 'Çalıntı', tab_odometer: 'Kilometre',
    tab_legal: 'Yasal Durum', tab_damage: 'Hasar & Geri Çağırma', tab_specs: 'Teknik Özellikler', tab_timeline: 'Zaman Çizelgesi',
    no_data: 'Veri mevcut değil', sec_theft: 'Çalıntı', sec_odometer: 'Kilometre', sec_legal: 'Yasal Durum', sec_damage: 'Hasar & Geri Çağırma'
  }
};

export function getCurrentLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && DICT[saved]) return saved;
  } catch {
    // ignore
  }
  return 'ro';
}

export function setCurrentLang(code) {
  const valid = DICT[code] ? code : 'ro';
  try {
    localStorage.setItem(LANG_KEY, valid);
  } catch {
    // ignore
  }
  document.documentElement.lang = valid;
  applyTranslations(valid);
  window.dispatchEvent(new CustomEvent('autocheck-lang-changed', { detail: { lang: valid } }));
}

export function t(key) {
  const lang = getCurrentLang();
  return DICT[lang]?.[key] || DICT.en?.[key] || DICT.ro?.[key] || key;
}

export function applyTranslations(lang = getCurrentLang()) {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const val = DICT[lang]?.[key] || DICT.en?.[key] || DICT.ro?.[key];
    if (val) el.textContent = val;
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    const val = DICT[lang]?.[key] || DICT.en?.[key] || DICT.ro?.[key];
    if (val) el.setAttribute('placeholder', val);
  });
}

export function mountLanguageSelector() {
  const headerInner = document.querySelector('.header-inner');
  if (!headerInner || document.getElementById('lang-selector')) return;

  const wrap = document.createElement('div');
  wrap.className = 'lang-picker-wrap';

  const select = document.createElement('select');
  select.id = 'lang-selector';
  select.className = 'lang-select';
  select.setAttribute('aria-label', 'Select language / Alege limba');

  const current = getCurrentLang();
  LANGUAGES.forEach((l) => {
    const opt = document.createElement('option');
    opt.value = l.code;
    opt.textContent = l.label;
    if (l.code === current) opt.selected = true;
    select.appendChild(opt);
  });

  select.addEventListener('change', (e) => {
    setCurrentLang(e.target.value);
  });

  wrap.appendChild(select);
  const menuBtn = document.getElementById('mobile-menu-btn');
  if (menuBtn) {
    headerInner.insertBefore(wrap, menuBtn);
  } else {
    headerInner.appendChild(wrap);
  }

  document.documentElement.lang = current;
  applyTranslations(current);
}
