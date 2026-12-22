# 🧾 AI 영수증 분석기 (Expense Receipts Analytics)

> **Google AI Studio · Gemini API**로 만든 무료 영수증 OCR & 지출 분석 웹앱
> 영수증 사진을 올리면 상호·날짜·품목·금액·카테고리를 자동으로 추출하고, 카테고리별·월별 지출을 차트로 보여줍니다.

**🔗 바로 사용하기:** https://djai32521.github.io/Expense_Receipts_Analytics/
**🧪 샘플 데이터로 체험:** https://djai32521.github.io/Expense_Receipts_Analytics/?demo

![AI 영수증 분석기 화면](docs/demo_ko.png)

## 주요 기능

| 기능 | 설명 |
|---|---|
| 📷 영수증 OCR | 이미지·PDF를 여러 장 한 번에 업로드 → Gemini가 구조화된 JSON으로 추출 |
| 🏷️ 자동 분류 | 식비·카페·마트·교통·쇼핑·의료·문화·생활·기타 9개 카테고리 (표에서 수정 가능) |
| 📊 지출 대시보드 | 총 지출, 건당 평균, 최다 카테고리, 카테고리 도넛 차트, 월별 막대 차트 |
| 💡 AI 인사이트 | 소비 패턴 요약, 이상 지출, 다음 달 절약 팁 3가지 |
| 💾 내보내기 | CSV(엑셀 한글 호환 BOM 포함) · JSON |
| 🌐 한국어 / English | 기본 한국어, 상단 버튼으로 전환 (`?lang=en`) |
| 🔒 개인정보 | 서버 없음. API 키와 데이터는 브라우저 localStorage에만 저장 |

## 사용 방법

1. [Google AI Studio](https://aistudio.google.com/apikey)에서 **Get API key** → 무료 API 키를 발급합니다.
2. 앱 오른쪽 위 **API 키** 버튼을 눌러 키를 붙여넣고 저장합니다. (기본 모델: `gemini-2.5-flash`)
3. 영수증 사진을 끌어다 놓거나 **영수증 선택**을 누릅니다.
4. 대시보드와 표에서 결과를 확인하고, 필요하면 카테고리를 수정합니다.
5. **인사이트 생성**으로 AI 소비 분석을, **CSV**로 가계부 파일을 받습니다.

## 핵심 코드 — Gemini 구조화 출력(Structured Output)

```js
const body = {
  contents: [{ role: "user", parts: [
    { inline_data: { mime_type: file.type, data: base64 } },
    { text: "이 영수증 이미지를 읽고 JSON으로 추출하세요." }
  ]}],
  generationConfig: {
    temperature: 0.1,
    responseMimeType: "application/json",
    responseSchema: {
      type: "OBJECT",
      properties: {
        merchant: { type: "STRING" },
        date:     { type: "STRING", description: "YYYY-MM-DD" },
        category: { type: "STRING", enum: ["food","cafe","grocery","transport","shopping","health","culture","living","etc"] },
        items:    { type: "ARRAY", items: { type: "OBJECT", properties: { name: {type:"STRING"}, qty: {type:"NUMBER"}, price: {type:"NUMBER"} } } },
        total:    { type: "NUMBER" },
        payment:  { type: "STRING" }
      },
      required: ["merchant", "date", "category", "total"]
    }
  }
};
const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`, {
  method: "POST",
  headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
  body: JSON.stringify(body)
});
```

## 로컬 실행

빌드 과정이 없는 순수 HTML/CSS/JS 앱입니다.

```bash
git clone https://github.com/djai32521/Expense_Receipts_Analytics.git
cd Expense_Receipts_Analytics
npx serve .        # 또는 python -m http.server 8080
```

## 파일 구조

```
index.html   화면 구조 + SEO 메타태그 + JSON-LD
app.js       Gemini 호출, 차트(SVG), 표, 내보내기, 샘플 데이터
i18n.js      한국어/영어 문구
styles.css   스타일 (반응형)
```

## 시리즈: Google AI Studio로 만드는 AI 앱 10선

1. **AI 영수증 분석기** ← 지금 보는 앱
2. ~ 10. 계속 공개 예정 (건강 · 교육 · 커리어 · 여행 · 생산성 · 법률 · 마케팅 · 홈가드닝 · 탄소)

## 라이선스

MIT

---

### English

**AI Receipt Analyzer** — a serverless web app built with Google AI Studio (Gemini API). Upload receipt photos; Gemini extracts merchant, date, items, total and category as structured JSON, and the dashboard charts your spending by category and month. Korean by default, English via the top-right toggle. Your API key and data never leave your browser except for calls to the Gemini API.
