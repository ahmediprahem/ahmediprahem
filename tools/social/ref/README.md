# النموذج المرجعي للرسم (HTML/SVG)

ده النموذج اللي اترسمت بيه صور المكتبة. **مش كود إنتاج.** الإنتاج المطلوب على Canvas جوه «زنها Pro».

- `render.js`: الباليتات الـ١٢، والخطوط، والتكوينات الـ٢٤ (`A.photo`, `A.poster`, `A.compare`, `A.recipe`, `A.checklist`, `A.qa`, `A.annot`, `A.steps`, `A.quote`, `A.stats`, `A.myth`, `A.grid`, `A.hands`, `A.service`, `A.swap`, `A.recap`, `A.plateGuide`, `A.announce`, `A.pollSpace`, `A.quizNext`, `A.storyTip`, `A.reelCover`, `A.reelType`, وشرائح الكاروسيل `A.tip`, `A.endSave`, `A.endBook`)، وكمان `renderFrame`.
- `ill.js`: ٣٧ رسمة أكل أصلية + ٣٢ أيقونة (SVG). حقها مملوك للمشروع.
- `data1.js`، `data2.js`، `data3.js`: محتوى الـ١٠٠ قالب.
- `page.html?id=Z002&f=0`: بيرسم إطار واحد. باراميترات إضافية: `sq=1` للمربع، و`long=1` لاسم العيادة الطويل، و`guide=reel` أو `guide=story`.
- `shoot.js`: بيصوّر كل الإطارات بـPlaywright، وبيكشف النص اللي بره الإطار. المسارات فيه مطلقة (`/home/claude/lib`)، فعدّلها.
- `fonts/`: Alexandria وIBM Plex Sans Arabic وLalezar وReem Kufi وEl Messiri وMarhey وAmiri وNoto Naskh Arabic (رخصة SIL OFL، من Fontsource).
