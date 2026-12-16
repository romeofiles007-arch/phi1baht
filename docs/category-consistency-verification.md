# Category consistency verification — 2026-12-16

Fixed selecting a non-horror category while topic suggestions, narration retries, manual continuation, or cover prompts could still use horror instructions.

- Non-horror requests retain the selected category rules and technical image requirements without unrelated horror chapters or examples.
- Fixed-category topic validation rejects unknown and missing category labels. Manual topic parsing preserves that label.
- Changing category clears stale AI suggestions and cached automatic titles, preserves edited scripts and manually typed titles, and turns off genre randomization. Users can explicitly turn randomization back on afterward.
- Continuing an approved script sends the selected genre. The API and new clip profiles fall back to the saved genre before guessing from a title.
- Cover requests follow the clip category. Existing completed clips are not rewritten.

## Verification

Both the Git checkout and installed copy passed syntax checks for all changed JavaScript modules.

| Suite | Git checkout | Installed copy |
|---|---|---|
| Regression, manual editor, custom category, AI notes and engagement | 90 passed / 0 failed | 90 passed / 0 failed |
| Related story, image, production and topic checks | 131 passed / 5 failed | 127 passed / 6 failed |

The following existing failures were reproduced using an isolated archive of baseline commit 8af5e93:

1. scripts/test-finished-topic.mjs — “ด่านคลิปเสร็จแล้วอยู่ก่อนเช็ก Kie และก่อนเริ่มงาน” source-layout assertion.
2. scripts/test-production-pages.mjs — old enqueueAuto signature assertion.
3. scripts/test-story-craft.mjs — old exact tellsAsYou guard assertion.
4. scripts/test-story-ending.mjs — old exact endsWithLecture guard assertion.
5. scripts/test-topic-guard.mjs — old topic-history object assertion.

The installed copy additionally has an older scripts/test-style-kit.mjs assertion, “5_images.mjs แนบ Style Kit ของหมวดคลิปต่อท้ายรูปตัวละคร”. That failure was reproduced in the baseline archive with its unchanged installed 5_images.mjs and test script.

Regression commands use node --test --test-reporter=tap with test-category-isolation.mjs, test-custom-category.mjs, test-manual-category.mjs, test-ai-instructions.mjs, test-script-edit.mjs and test-engage.mjs.

The installed production setting random.genre was disabled through its settings API while production was inactive. The saved category remained “หมวด 5 · ตลกบ้านทุ่ง”. No AI generation, video production, or posting was started for validation.
