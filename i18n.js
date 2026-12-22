// 한국어(기본) / English
window.I18N = {
  ko: {
    appName: "AI 영수증 분석기", tagline: "Google AI Studio · Gemini로 만든 지출 분석", apiKey: "API 키",
    heroTitle: "영수증 사진만 올리세요.<br><em>나머지는 Gemini가</em> 정리합니다.",
    heroSub: "상호·날짜·품목·금액·카테고리를 자동으로 추출하고, 카테고리별·월별 지출을 한눈에 보여줍니다. 데이터는 내 브라우저에만 저장됩니다.",
    dropTitle: "영수증 이미지를 끌어다 놓거나 클릭하세요", dropSub: "JPG · PNG · WEBP · PDF, 여러 장 동시 업로드 가능",
    pick: "영수증 선택", demo: "샘플 데이터로 체험", byCat: "카테고리별 지출", byMonth: "월별 지출",
    insight: "AI 지출 인사이트", genInsight: "인사이트 생성",
    insightEmpty: "영수증을 2장 이상 추가한 뒤 버튼을 누르면 Gemini가 소비 패턴과 절약 팁을 알려줍니다.",
    list: "영수증 목록", clear: "전체 삭제",
    foot: "API 키와 영수증 데이터는 이 브라우저(localStorage)에만 저장되며 Google Gemini API 외 어디에도 전송되지 않습니다.",
    keyTitle: "Gemini API 키 설정", keyHelp: "Google AI Studio(aistudio.google.com) → Get API key에서 무료로 발급받을 수 있습니다.",
    model: "모델", cancel: "취소", save: "저장",
    total: "총 지출", count: "영수증 수", avg: "건당 평균", top: "최다 지출 카테고리",
    date: "날짜", merchant: "상호", cat: "카테고리", items: "품목", amount: "금액", pay: "결제", all: "전체 카테고리",
    analyzing: "분석 중…", done: "완료", fail: "실패", needKey: "먼저 Gemini API 키를 설정하세요 (또는 샘플 데이터로 체험)",
    saved: "저장되었습니다", demoLoaded: "샘플 영수증 12장을 불러왔습니다", confirmClear: "모든 영수증을 삭제할까요?",
    noData: "아직 영수증이 없습니다", del: "삭제", need2: "영수증이 2장 이상 필요합니다", thinking: "Gemini가 분석하고 있습니다…",
    cats: { food: "식비", cafe: "카페", grocery: "마트·장보기", transport: "교통", shopping: "쇼핑", health: "의료·건강", culture: "문화·여가", living: "생활·공과금", etc: "기타" },
    lang: "Korean"
  },
  en: {
    appName: "AI Receipt Analyzer", tagline: "Expense analytics built with Google AI Studio · Gemini", apiKey: "API Key",
    heroTitle: "Just upload a receipt photo.<br><em>Gemini does</em> the rest.",
    heroSub: "Merchant, date, items, amount and category are extracted automatically, and spending is charted by category and month. Your data stays in your browser.",
    dropTitle: "Drop receipt images here or click", dropSub: "JPG · PNG · WEBP · PDF, multiple files at once",
    pick: "Choose receipts", demo: "Try with sample data", byCat: "Spending by category", byMonth: "Spending by month",
    insight: "AI spending insights", genInsight: "Generate insights",
    insightEmpty: "Add 2 or more receipts and press the button — Gemini will explain your spending patterns and saving tips.",
    list: "Receipts", clear: "Clear all",
    foot: "Your API key and receipt data are stored only in this browser (localStorage) and sent nowhere except the Google Gemini API.",
    keyTitle: "Gemini API key", keyHelp: "Get a free key at Google AI Studio (aistudio.google.com) → Get API key.",
    model: "Model", cancel: "Cancel", save: "Save",
    total: "Total spent", count: "Receipts", avg: "Average", top: "Top category",
    date: "Date", merchant: "Merchant", cat: "Category", items: "Items", amount: "Amount", pay: "Payment", all: "All categories",
    analyzing: "Analyzing…", done: "Done", fail: "Failed", needKey: "Set your Gemini API key first (or try sample data)",
    saved: "Saved", demoLoaded: "Loaded 12 sample receipts", confirmClear: "Delete all receipts?",
    noData: "No receipts yet", del: "Delete", need2: "At least 2 receipts are needed", thinking: "Gemini is analyzing…",
    cats: { food: "Dining", cafe: "Cafe", grocery: "Groceries", transport: "Transport", shopping: "Shopping", health: "Health", culture: "Leisure", living: "Living & bills", etc: "Other" },
    lang: "English"
  }
};
