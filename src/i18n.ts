import type {SupportedLang} from './types';

export const LANG_META: Record<
  SupportedLang,
  {
    label: string;
    short: string;
    dir: 'rtl' | 'ltr';
    scriptHint: string;
  }
> = {
  ckb: {
    label: 'کوردی سۆرانی',
    short: 'کوردی',
    dir: 'rtl',
    scriptHint: 'RTL',
  },
  ar: {
    label: 'العربية',
    short: 'عربي',
    dir: 'rtl',
    scriptHint: 'RTL',
  },
  en: {
    label: 'English',
    short: 'EN',
    dir: 'ltr',
    scriptHint: 'LTR',
  },
};

export interface Dictionary {
  appName: string;
  heroTitle: string;
  heroSubtitle: string;
  youtubeLabel: string;
  youtubePlaceholder: string;
  paste: string;
  clear: string;
  durationLabel: string;
  durationAuto: string;
  durationCustom: string;
  minutesUnit: string;
  minutesInputPrompt: string;
  detectedDuration: string;
  segmentPlan: string;
  spokenLangLabel: string;
  langAuto: string;
  translateToLabel: string;
  includeTimestamps: string;
  startTranscribe: string;
  stop: string;
  transcribing: string;
  progressTitle: string;
  processingSegment: string;
  completedAll: string;
  stoppedEarly: string;
  segmentDone: string;
  segmentRunning: string;
  segmentQueued: string;
  segmentSkipped: string;
  segmentError: string;
  editorTitle: string;
  compareAll: string;
  tabsView: string;
  translateActiveBtn: string;
  translating: string;
  copy: string;
  copied: string;
  download: string;
  downloadAll: string;
  downloaded: string;
  saveDraft: string;
  draftSaved: string;
  history: string;
  historyTitle: string;
  historyEmpty: string;
  openDraft: string;
  deleteDraft: string;
  clearText: string;
  wordsLabel: string;
  charsLabel: string;
  placeholderCkb: string;
  placeholderAr: string;
  placeholderEn: string;
  errInvalidUrl: string;
  errEmptyText: string;
  errOffline: string;
  installApp: string;
  installTitle: string;
  installBannerDesc: string;
  installNow: string;
  installGuideTitle: string;
  installAndroidStep1: string;
  installAndroidStep2: string;
  installIosStep1: string;
  installIosStep2: string;
  close: string;
  offlineBanner: string;
  lightTheme: string;
  darkTheme: string;
  publicVideoNote: string;
  resetAll: string;
  videoPreviewFallback: string;
  downloadProjectZip: string;
}

export const DICTIONARIES: Record<SupportedLang, Dictionary> = {
  ckb: {
    appName: 'یوسف کوردی',
    heroTitle: 'نووسینەوە و وەرگێڕانی ڤیدیۆی یوتیوب',
    heroSubtitle:
      'بەستەرێکی گشتی یوتیوب دابنێ تا قسەکان بە کوردی سۆرانی، عەرەبی یان ئینگلیزی بنووسرێنەوە و وەربگێڕدرێن.',
    youtubeLabel: 'بەستەری یوتیوب',
    youtubePlaceholder: 'https://www.youtube.com/watch?v=...',
    paste: 'لکاندن',
    clear: 'پاککردنەوە',
    durationLabel: 'ماوەی ڤیدیۆ (بە پارچەی ١٠ خولەکی)',
    durationAuto: 'خۆکار',
    durationCustom: 'دیاریکراو',
    minutesUnit: 'خولەک',
    minutesInputPrompt: 'ماوە بە خولەک (١ تا ٦٠):',
    detectedDuration: 'ماوەی دۆزراوە: {m} خولەک',
    segmentPlan: '{n} پارچەی ١٠ خولەکی',
    spokenLangLabel: 'زمانی قسەکردن',
    langAuto: 'دۆزینەوەی خۆکار',
    translateToLabel: 'وەرگێڕانی هاوکات بۆ',
    includeTimestamps: 'دانانی کات [MM:SS]',
    startTranscribe: 'دەستپێکردنی نووسینەوە',
    stop: 'وەستاندن',
    transcribing: 'خەریکی نووسینەوەیە...',
    progressTitle: 'بەرەوپێشچوونی پارچەکان',
    processingSegment: 'پارچەی {i} لە {n} ({range})...',
    completedAll: 'تەواو بوو. هەموو پارچەکان پێکەوە گرێدران.',
    stoppedEarly: 'پرۆسەکە وەستێنرا. دەقی پارچە تەواوبووەکان پارێزرا.',
    segmentDone: 'تەواو',
    segmentRunning: 'کارکردن',
    segmentQueued: 'چاوەڕێ',
    segmentSkipped: 'تێپەڕ',
    segmentError: 'هەڵە',
    editorTitle: 'دەق و دەستکاریکردن',
    compareAll: 'هەرسێکیان پێکەوە',
    tabsView: 'تابەکان',
    translateActiveBtn: 'وەرگێڕانی ئەم دەقە بۆ ٢ زمانەکەی تر',
    translating: 'خەریکی وەرگێڕانە...',
    copy: 'کۆپی',
    copied: 'کۆپی کرا',
    download: 'داگرتن',
    downloadAll: 'داگرتنی هەمووی',
    downloaded: 'فایلەکە داگیرا',
    saveDraft: 'پاشەکەوت',
    draftSaved: 'لە مێژوودا پاشەکەوت کرا',
    history: 'مێژوو',
    historyTitle: 'نووسینە پاشەکەوتکراوەکان',
    historyEmpty: 'هێشتا هیچ دەقێک پاشەکەوت نەکراوە.',
    openDraft: 'کردنەوە',
    deleteDraft: 'سڕینەوە',
    clearText: 'سڕینەوەی ئەم زمانە',
    wordsLabel: 'وشە',
    charsLabel: 'پیت',
    placeholderCkb: 'دەقی کوردی سۆرانی لێرە دەردەکەوێت، یان دەتوانیت خۆت بینووسیت و دەستکاری بکەیت...',
    placeholderAr: 'النص العربي سيظهر هنا، أو يمكنك الكتابة والتعديل مباشرة...',
    placeholderEn: 'English transcript or translation appears here, or type and edit freely...',
    errInvalidUrl: 'تکایە بەستەرێکی دروستی گشتی یوتیوب بنووسە.',
    errEmptyText: 'هیچ دەقێک نییە بۆ ئەم کردارە.',
    errOffline: 'ئینتەرنێت پچڕاوە. تکایە پەیوەندی بپشکنە و دووبارە هەوڵبدە.',
    installApp: 'دامەزراندن',
    installTitle: 'زیادکردن بۆ شاشەی مۆبایل',
    installBannerDesc: 'یوسف کوردی وەک بەرنامەیەک لەسەر شاشەی سەرەکی دایمەزرێنە.',
    installNow: 'دامەزراندن',
    installGuideTitle: 'دامەزراندن لەسەر شاشەی سەرەکی',
    installAndroidStep1: 'لە Chrome بۆ ئەندرۆید، پەنجە بنێ بە مێنووی (⋮) لە سەرەوە.',
    installAndroidStep2: '«Install app» یان «Add to Home screen» هەڵبژێرە.',
    installIosStep1: 'لە Safari پەنجە بنێ بە دوگمەی Share.',
    installIosStep2: 'بڕۆ خوارەوە و «Add to Home Screen» هەڵبژێرە.',
    close: 'داخستن',
    offlineBanner: 'دۆخی بێ ئینتەرنێت — دەتوانیت دەقەکانت دەستکاری و پاشەکەوت بکەیت.',
    lightTheme: 'ڕووناک',
    darkTheme: 'تاریک',
    publicVideoNote: 'تەنها ڤیدیۆ گشتییەکانی یوتیوب تا ٦٠ خولەک پشتگیری دەکرێن.',
    resetAll: 'سڕینەوەی هەرسێ زمان',
    videoPreviewFallback: 'ڤیدیۆی یوتیوب',
    downloadProjectZip: 'داگرتنی فایلی پرۆژە (.zip)',
  },
  ar: {
    appName: 'یوسف کوردی',
    heroTitle: 'تفريغ وترجمة فيديوهات يوتيوب',
    heroSubtitle:
      'ألصق رابط يوتيوب عام لتفريغ الصوت إلى الكردية السورانية أو العربية أو الإنجليزية مع الترجمة الفورية.',
    youtubeLabel: 'رابط يوتيوب',
    youtubePlaceholder: 'https://www.youtube.com/watch?v=...',
    paste: 'لصق',
    clear: 'مسح',
    durationLabel: 'مدة الفيديو (مقاطع ١٠ دقائق)',
    durationAuto: 'تلقائي',
    durationCustom: 'مخصص',
    minutesUnit: 'دقيقة',
    minutesInputPrompt: 'المدة بالدقائق (١ إلى ٦٠):',
    detectedDuration: 'المدة المكتشفة: {m} دقيقة',
    segmentPlan: '{n} مقاطع من ١٠ دقائق',
    spokenLangLabel: 'اللغة المنطوقة',
    langAuto: 'كشف تلقائي',
    translateToLabel: 'ترجمة متزامنة إلى',
    includeTimestamps: 'إدراج التوقيت [MM:SS]',
    startTranscribe: 'بدء التفريغ النصي',
    stop: 'إيقاف',
    transcribing: 'جاري التفريغ...',
    progressTitle: 'تقدم المقاطع',
    processingSegment: 'المقطع {i} من {n} ({range})...',
    completedAll: 'اكتمل التنفيذ. تم دمج جميع المقاطع بنجاح.',
    stoppedEarly: 'تم الإيقاف. تم الاحتفاظ بنتائج المقاطع المكتملة.',
    segmentDone: 'تم',
    segmentRunning: 'يعمل',
    segmentQueued: 'منتظر',
    segmentSkipped: 'تجاوز',
    segmentError: 'خطأ',
    editorTitle: 'النص والتحرير',
    compareAll: 'عرض الكل معاً',
    tabsView: 'التبويبات',
    translateActiveBtn: 'ترجمة هذا النص إلى اللغتين الأخريين',
    translating: 'جاري الترجمة...',
    copy: 'نسخ',
    copied: 'تم النسخ',
    download: 'تنزيل',
    downloadAll: 'تنزيل الكل',
    downloaded: 'تم تنزيل الملف',
    saveDraft: 'حفظ',
    draftSaved: 'تم الحفظ في السجل',
    history: 'السجل',
    historyTitle: 'النصوص المحفوظة',
    historyEmpty: 'لا توجد مسودات محفوظة بعد.',
    openDraft: 'فتح',
    deleteDraft: 'حذف',
    clearText: 'مسح هذه اللغة',
    wordsLabel: 'كلمة',
    charsLabel: 'حرف',
    placeholderCkb: 'دەقی کوردی سۆرانی لێرە دەردەکەوێت، یان دەتوانیت خۆت بینووسیت و دەستکاری بکەیت...',
    placeholderAr: 'سيظهر النص العربي هنا، أو يمكنك الكتابة والتعديل مباشرة...',
    placeholderEn: 'English transcript or translation appears here, or type and edit freely...',
    errInvalidUrl: 'يرجى إدخال رابط يوتيوب عام وصحيح.',
    errEmptyText: 'لا يوجد نص لتنفيذ هذا الإجراء.',
    errOffline: 'لا يوجد اتصال بالإنترنت. تحقق من الشبكة وحاول مجدداً.',
    installApp: 'تثبيت',
    installTitle: 'إضافة إلى الشاشة الرئيسية',
    installBannerDesc: 'ثبّت یوسف کوردی كتطبيق للوصول السريع من جوالك.',
    installNow: 'تثبيت',
    installGuideTitle: 'طريقة التثبيت على الشاشة الرئيسية',
    installAndroidStep1: 'في Chrome لأندرويد، اضغط على القائمة (⋮) أعلى الشاشة.',
    installAndroidStep2: 'اختر «Install app» أو «الإضافة إلى الشاشة الرئيسية».',
    installIosStep1: 'في Safari اضغط على زر المشاركة (Share).',
    installIosStep2: 'مرر للأسفل واختر «إضافة إلى الشاشة الرئيسية».',
    close: 'إغلاق',
    offlineBanner: 'وضع عدم الاتصال — يمكنك تحرير وحفظ نصوصك محلياً.',
    lightTheme: 'فاتح',
    darkTheme: 'داكن',
    publicVideoNote: 'يدعم فقط فيديوهات يوتيوب العامة حتى ٦٠ دقيقة.',
    resetAll: 'مسح اللغات الثلاث',
    videoPreviewFallback: 'فيديو يوتيوب',
    downloadProjectZip: 'تنزيل ملف المشروع (.zip)',
  },
  en: {
    appName: 'یوسف کوردی',
    heroTitle: 'YouTube Speech Transcription & Translation',
    heroSubtitle:
      'Paste any public YouTube link to transcribe speech in Kurdish Sorani, Arabic, or English and translate into the other two.',
    youtubeLabel: 'YouTube Link',
    youtubePlaceholder: 'https://www.youtube.com/watch?v=...',
    paste: 'Paste',
    clear: 'Clear',
    durationLabel: 'Video Duration (10-minute segments)',
    durationAuto: 'Auto-stop',
    durationCustom: 'Custom',
    minutesUnit: 'min',
    minutesInputPrompt: 'Duration in minutes (1 to 60):',
    detectedDuration: 'Detected length: {m} min',
    segmentPlan: '{n} × 10-min segments',
    spokenLangLabel: 'Spoken Language',
    langAuto: 'Auto-detect',
    translateToLabel: 'Also translate into',
    includeTimestamps: 'Include [MM:SS] timestamps',
    startTranscribe: 'Start Transcription',
    stop: 'Stop',
    transcribing: 'Transcribing...',
    progressTitle: 'Segment Progress',
    processingSegment: 'Segment {i} of {n} ({range})...',
    completedAll: 'Completed. All segments have been joined.',
    stoppedEarly: 'Stopped. Completed segments were kept.',
    segmentDone: 'Done',
    segmentRunning: 'Running',
    segmentQueued: 'Queued',
    segmentSkipped: 'Skipped',
    segmentError: 'Error',
    editorTitle: 'Text & Editor',
    compareAll: 'Compare All 3',
    tabsView: 'Tabs View',
    translateActiveBtn: 'Translate this text to the other 2 languages',
    translating: 'Translating...',
    copy: 'Copy',
    copied: 'Copied to clipboard',
    download: 'Download',
    downloadAll: 'Download All',
    downloaded: 'File downloaded',
    saveDraft: 'Save',
    draftSaved: 'Saved to history',
    history: 'History',
    historyTitle: 'Saved Transcripts',
    historyEmpty: 'No saved transcripts yet.',
    openDraft: 'Open',
    deleteDraft: 'Delete',
    clearText: 'Clear this language',
    wordsLabel: 'words',
    charsLabel: 'chars',
    placeholderCkb: 'دەقی کوردی سۆرانی لێرە دەردەکەوێت، یان دەتوانیت خۆت بینووسیت و دەستکاری بکەیت...',
    placeholderAr: 'النص العربي سيظهر هنا، أو يمكنك الكتابة والتعديل مباشرة...',
    placeholderEn: 'English transcript or translation appears here, or type and edit freely...',
    errInvalidUrl: 'Please enter a valid public YouTube URL.',
    errEmptyText: 'There is no text to process.',
    errOffline: 'You are offline. Reconnect to transcribe or translate.',
    installApp: 'Install',
    installTitle: 'Add to Home Screen',
    installBannerDesc: 'Install یوسف کوردی on Android for fast, full-screen access.',
    installNow: 'Install',
    installGuideTitle: 'Install on Home Screen',
    installAndroidStep1: 'In Chrome for Android, tap the menu icon (⋮) at the top.',
    installAndroidStep2: 'Choose “Install app” or “Add to Home screen”.',
    installIosStep1: 'In Safari, tap the Share button.',
    installIosStep2: 'Scroll down and choose “Add to Home Screen”.',
    close: 'Close',
    offlineBanner: 'Offline mode — you can still type, edit, and save drafts locally.',
    lightTheme: 'Light',
    darkTheme: 'Dark',
    publicVideoNote: 'Supports public YouTube videos up to 60 minutes.',
    resetAll: 'Clear all 3 languages',
    videoPreviewFallback: 'YouTube Video',
    downloadProjectZip: 'Download Project (.zip)',
  },
};

export function formatMessage(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, String(value)),
    template
  );
}
