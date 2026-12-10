أدوات قراءة الفحوص (2.07) — تُحمَّل عند الطلب فقط في «زنها Pro» (src/lab207.js)، وتعمل كلها على جهاز الأخصائي.
- tesseract.js 7.0.0 (tesseract.min.js, worker.min.js) — Apache-2.0 — https://github.com/naptha/tesseract.js
- tesseract.js-core 6.1.2 (tesseract-core-simd-lstm.wasm.js, tesseract-core-lstm.wasm.js) — Apache-2.0 (Tesseract OCR)
- eng.traineddata.gz (tessdata 4.0.0_best_int عبر @tesseract.js-data/eng) — Apache-2.0 — https://github.com/tesseract-ocr/tessdata
- pdf.js 3.11.174 (pdf.min.js, pdf.worker.min.js) — Apache-2.0 — https://github.com/mozilla/pdf.js
- livekit-client 2.26.3 (livekit-client.umd.js) — Apache-2.0 — https://github.com/livekit/client-sdk-js — 2.62: صوت Nutrition Coffee عبر LiveKit Cloud، يُحمَّل فقط لما الخادم يكون مضبوط عليه (src/nc_voice.js)
- @stream-io/video-client 1.68.1 (stream-video.min.js، مجمّع بـ esbuild كـ window.NcStream) — رخصة Stream (LICENSE-stream-video-client.txt) — 2.65: صوت Nutrition Coffee عبر Stream، يُحمَّل بس لما الطاولة تكون على Stream
- @daily-co/daily-js 0.95.0 (daily.js) + daily/call-machine-object-bundle.js (من c.daily.co لنفس الإصدار، متخزّن عندنا مع avoidEval) — BSD-2-Clause — 2.65: صوت Nutrition Coffee عبر Daily
- @sapphi-red/web-noise-suppressor 0.4.2 (rnnoise-worklet.js + rnnoise.wasm + rnnoise_simd.wasm) — MIT (LICENSE-web-noise-suppressor.txt) — 2.66: تنقية صوت المايك الخارج في نيوترشن كوفي
