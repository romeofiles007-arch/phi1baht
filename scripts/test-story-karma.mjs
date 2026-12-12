// โครงเรื่องผี 8 จังหวะ · หักมุมแล้วต้องสยองขึ้น · คนชั่วต้องตายอย่างอนาถ · ของทุกชิ้นต้องได้ใช้
//   node --test scripts/test-story-karma.mjs
// ผู้ใช้ (12 ธ.ค. 2026): "โครงสร้างเรื่องเริ่มสะเปะสะปะมาก ไม่มีความน่ากลัว แถมยังงง บางเรื่องมีวัตถุเข้ามา
// แต่ก็ไม่ได้สร้างประโยชน์อะไร … ตัดจบแบบดื้อๆ … อยากให้คนทำชั่วตายอย่างอนาถ ไม่ใช่แค่ไปขอโทษแล้วจบกัน"
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  scriptPrompt, STORY_STRUCTURE, HORROR_TWIST, KARMA_DEATH, DRAMA_KARMA, SETUP_PAYOFF, STORY_EXAMPLES, STORY_CRAFT, PLAIN_NARRATION, STORY_ENDING, archaicWords, ARCHAIC_WORDS,
  storyShapeRule, villainSurvives, needsKarmaDeath, clipMinutes, STORY_MIN_MINUTES, scareRule, productRule, lacksReveal, CATEGORIES,
} from '../extension/prompts.js'

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const BLUEPRINT = read('extension/VDO Concept.txt')
const promptFor = (category) => scriptPrompt(BLUEPRINT, 'คืนที่นางบัวกลับมาเอากำไล', { language: 'th', targetMinutes: 1, profile: { category, scare: 'medium' }, engage: false })

test('หมวดผีและไสยศาสตร์: ได้โครง 8 จังหวะ หักมุมสยอง และตายอนาถ', () => {
  for (const id of ['ghost', 'saiyasat']) {
    const p = promptFor(id)
    for (const rule of [STORY_STRUCTURE, HORROR_TWIST, KARMA_DEATH, SETUP_PAYOFF]) assert.ok(p.includes(rule), `${id}: ต้องมี ${rule.slice(0, 30)}`)
    assert.ok(!p.includes(DRAMA_KARMA), `${id}: ไม่ใช้กฎของหมวดชีวิตสอนใจ`)
  }
})

test('หมวดชีวิตสอนใจ: กรรมถึงที่สุดแบบไม่มีผี · นิทานกับตลก: ไม่บังคับให้ใครตาย', () => {
  const drama = promptFor('drama')
  assert.ok(drama.includes(DRAMA_KARMA))
  assert.ok(!drama.includes(KARMA_DEATH) && !drama.includes(STORY_STRUCTURE))
  for (const id of ['folk', 'comedy']) {
    const p = promptFor(id)
    assert.ok(!p.includes(KARMA_DEATH) && !p.includes(DRAMA_KARMA), `${id}: ไม่บังคับให้ตาย`)
    assert.ok(p.includes(SETUP_PAYOFF), `${id}: ของทุกชิ้นต้องได้ใช้ ใช้กับทุกหมวด`)
  }
  assert.match(storyShapeRule(null), /ถ้าเรื่องนี้เป็นหมวดผีไทยหรือไสยศาสตร์/, 'ไม่รู้หมวด = ใส่กฎผีแบบมีเงื่อนไข')
  assert.deepEqual(CATEGORIES.filter((c) => needsKarmaDeath(c.id)).map((c) => c.id), ['ghost', 'saiyasat', 'drama'])
  assert.equal(needsKarmaDeath(null), false)
})

test('โครง 8 จังหวะ: ครบทุกจังหวะ มีจำนวนบรรทัด ของชิ้นเดียวกลับมาตอนจบ', () => {
  for (const beat of ['① **เปิดเรื่อง', '② **บาป', '③ **ของกับคำเตือน', '④ **ผีเริ่มทวง', '⑤ **ทวงหนักขึ้น', '⑥ **หักมุมสยอง', '⑦ **ตายอนาถตามกรรม', '⑧ **ประโยคปิด']) {
    assert.ok(STORY_STRUCTURE.includes(beat), `ต้องมีจังหวะ ${beat}`)
  }
  assert.match(STORY_STRUCTURE, /ของชิ้นนี้กลับมาเป็นตัวฆ่าหรือตัวเฉลยตอนจบ/)
  assert.match(STORY_STRUCTURE, /ห้ามเพิ่มตัวละครหรือของใหม่/)
  assert.match(STORY_STRUCTURE, /ตัวละครที่มีชื่อไม่เกิน 3 คน/)
})

test('หักมุม: ต้องสยองขึ้น ห้ามหักมุมที่ทำให้เบาลง (แบบบทที่ล้มจริง)', () => {
  assert.match(HORROR_TWIST, /ห้ามหักมุมให้เบาลง/)
  for (const soft of ['ผีมาเตือนหรือมาช่วย', 'ที่แท้เป็นคนแกล้ง', 'ผีลอยผ่านไปเอาคนอื่นแทน']) assert.ok(HORROR_TWIST.includes(soft), `ต้องห้าม ${soft}`)
  // กฎเดิมยกตัวอย่าง "ผีไม่ได้มาทวงแต่มาเตือน" เป็นจุดพลิกที่ดี — ต้องไม่เหลือแล้ว
  assert.ok(!STORY_CRAFT.includes('ผีไม่ได้มาทวงแต่มาเตือน'))
  assert.ok(!STORY_EXAMPLES.includes('ผีที่มาเตือน'))
})

test('ตายอนาถ: ห้ามจบแค่ขอโทษ · ตายสะท้อนบาป · ยังอยู่ในกติกาความรุนแรง', () => {
  assert.match(KARMA_DEATH, /ห้ามจบแค่ขอโทษ/)
  assert.match(KARMA_DEATH, /ตายด้วยวิธีที่สะท้อนบาปของตัวเอง/)
  assert.match(KARMA_DEATH, /ภาพสุดท้ายที่จำติดตา/)
  assert.match(KARMA_DEATH, /ไม่ใช่ด้วยบาดแผล/)
  assert.match(KARMA_DEATH, /ห้ามไส้ ห้ามแผลเปิด/)
  // ระดับความสยองทุกระดับต้องไม่สั่ง "หนีรอด/สำนึกผิด" เป็นตอนจบอีก
  for (const lv of ['light', 'medium', 'strong']) {
    const rule = scareRule(lv, 'ghost')
    assert.ok(!/หนีรอดหวุดหวิด|สำนึกผิด\)/.test(rule), `${lv}: ยังสั่งให้คนชั่วรอด`)
    assert.match(rule, /ตาย/, `${lv}: ต้องบอกว่าคนทำผิดตาย`)
    assert.match(rule, /ห้ามบาดแผลเปิด/, `${lv}: กติกาความรุนแรงยังอยู่`)
  }
  // ระดับกลางเคยสั่ง "ตาโปน ฟันแหลม ผมกระเซิง" ซึ่งชนกับกฎห้ามสำนวนสำเร็จรูป
  assert.ok(!/ตาโปน|ฟันแหลม|ผมกระเซิง/.test(scareRule('medium', 'ghost')))
})

test('ของทุกชิ้นต้องได้ใช้ · สินค้าโผล่แล้วต้องมีผลในฉาก', () => {
  assert.match(SETUP_PAYOFF, /ของสำคัญชิ้นเดียว/)
  assert.match(SETUP_PAYOFF, /ถ้าตัดของชิ้นนั้นออกแล้วเรื่องไม่เปลี่ยน ห้ามเอ่ยถึง/)
  assert.match(productRule({ name: 'ไฟส่องกบ', enabled: true }), /ทุกครั้งที่สินค้าโผล่ต้องมีผลในฉากนั้นทันที/)
})

test('ตัวอย่างหมวดผี: คนชั่วตาย ผ่านตัวจับของตัวเอง', () => {
  const block = STORY_EXAMPLES.split(/\nตัวอย่าง \d/)[1]
  const story = block.split('\n').slice(1).map((l) => l.replace(/\s*←.*$/, '').trim()).filter(Boolean)
  const text = [...story, ...story].join('\n')
  assert.equal(villainSurvives(text), false)
  assert.equal(lacksReveal(text), false)
})

// บทที่ล้มจริง 12 ธ.ค. 2026 (projects/ผีตายทั้งกลม…) — สารภาพแล้วคืนนา จบแค่นั้น
const CONFESSED = `กลางทุ่งนา... ผีตายทั้งกลมยืนอยู่หลังคนวัดที่
ทิดมั่นจ้างช่างมาวัดนาเพื่อขายให้นายทุน
ทั้งที่แอบย้ายหลักเขตโกงที่นาของน้องสาวที่ตายไป
ช่างเห็นหญิงท้องแก่ยืนใต้ต้นมะขามคู่
ตรงกิ่งไม้มีเศษผ้าถุงผูกอยู่
แต่ทิดมั่นกลับมองไม่เห็นใคร
ตกดึก... หลักเขตล้มลงเอง
ทิดมั่นรีบออกไปปักใหม่
พอเงยหน้า... ผีน้องสาวยืนจ้องอยู่ตรงหน้า
"พี่ลืมแล้วหรือ... นั่นคือนาของแม่"
ที่แท้นางไม่ได้มาทวงนาของตัวเอง
แต่มาทวงนาของแม่ที่ยังมีชีวิตอยู่
ผ้าถุงนั้นคือเครื่องหมายแบ่งเขตเดิม
รุ่งเช้าทิดมั่นสารภาพต่อหน้าญาติ
ยอมคืนเงินนายทุนและคืนที่นาให้แม่
หลักเขตย้ายได้... แต่ความผิดย้ายหนีไม่ได้`

// บทที่ล้มจริง (projects/คืนที่ผีโพงลอย…) — ผีลอยผ่านไปหาเจ้าหนี้ คนชั่วแค่โดนจับ · ประโยคปิดมีคำว่า "คนตาย"
const ARRESTED = `เที่ยงคืน... ผีโพงลอยอยู่เหนือหลุมศพ
ทิดเพ็งแอบขุดทองของเศรษฐีที่ตายไป
หวังเอาไปไถ่ที่นาก่อนถูกยึด
ยายเฒ่าเคยเตือนว่า...
"ผีโพงจะตามกลิ่นทองของคนตาย"
พอเปิดหีบ... แสงเขียวก็ลอยต่ำลง
เขาคว้าทองวิ่งหนีขึ้นถนน
เพ็งโยนทองทิ้งเพื่อเอาชีวิตรอด
แต่มันกลับลอยผ่านเขาไป
ตรงไปหาเจ้าหนี้หลังพุ่มไม้
ที่แท้เจ้าหนี้แอบขุดทองไปก่อนแล้ว
รุ่งเช้าทั้งคู่ถูกจับฐานขโมยทอง
เพ็งเสียทั้งที่นา... และอิสรภาพ
ความโลภพาคนเป็น... ไปแย่งสมบัติคนตาย`

const DIED = `เสียงหลักเขตกระแทกดินดังทั้งคืน
ทิดมั่นย้ายหลักเขตโกงนาของน้องสาวที่เพิ่งตาย
แม่ตาบอดได้แต่ลูบหลักไม้แล้วร้องไห้
"ย้ายหลักของคนตาย... หลักจะตามไปปักบนอกเอ็ง"
คืนที่สาม หลักเขตกลับมาปักหน้าเรือนเอง
ทิดมั่นถอนทิ้งทุกเช้า แต่มันกลับมาทุกคืน
ที่จริงคนที่ช่วยเขาตอกหลักทุกคืนคือน้องสาวเอง
รุ่งเช้า ชาวบ้านเจอทิดมั่นตายตาค้างกลางนา
มือทั้งสองยังกำหลักเขตแน่น ไม่มีใครแกะออก
หลักที่ย้ายด้วยความโลภ... ปักลงบนหลุมของคนย้ายเอง`

test('villainSurvives: จับบทที่ล้มจริง · บทที่คนชั่วตายผ่าน', () => {
  assert.equal(villainSurvives(CONFESSED), true, 'สารภาพแล้วคืนนา ต้องโดนจับ')
  assert.equal(villainSurvives(ARRESTED), true, 'แค่โดนจับ ต้องโดนจับ แม้ประโยคปิดจะมีคำว่า "คนตาย"')
  assert.equal(villainSurvives(DIED), false)
  assert.equal(villainSurvives('ตีสอง... ไฟดับ\nทิดมั่นสะดุ้งตื่น'), false, 'เศษบทไม่ตัดสิน')
  // ขอขมาได้ ถ้าสายเกินไปแล้วตายอยู่ดี
  assert.equal(villainSurvives(DIED.replace('มือทั้งสองยังกำหลักเขตแน่น ไม่มีใครแกะออก', 'เขาขอขมาจนเสียงแหบ... แต่สายไปแล้ว\nมือทั้งสองยังกำหลักเขตแน่น ไม่มีใครแกะออก')), false)
})

test('autopilot ขอเขียนใหม่เมื่อคนชั่วรอด (เฉพาะหมวดที่ต้องตาย · รอบสุดท้ายยอมรับ)', () => {
  const src = read('pipeline/autopilot.mjs')
  assert.match(src, /if \(needsKarmaDeath\(profile\?\.category\) && villainSurvives\(text\) && attempt < 3\)/)
  assert.match(src, /คนชั่วต้องตายอย่างอนาถ/)
})

test('Blueprint: โครง 8 จังหวะ และคนทำชั่วต้องตาย ตรงกับคำสั่งเขียนบท', () => {
  assert.match(BLUEPRINT, /โครงเรื่องผี 8 จังหวะ/)
  assert.match(BLUEPRINT, /คนทำชั่วต้องตายอย่างอนาถ/)
  assert.match(BLUEPRINT, /ของทุกชิ้นที่เอ่ยถึงต้องได้ใช้/)
  assert.match(BLUEPRINT, /ห้ามหักมุมให้โล่งใจ/)
  assert.match(BLUEPRINT, /V1 ผี 1 บาท/, 'ยังเป็น Blueprint รุ่นเดิม (BLUEPRINT_MARK)')
})

// ผู้ใช้ (12 ธ.ค. 2026): "ใช้การเล่าเรื่องที่ง่ายๆ ตามยุคสมัยได้ไหม ดูเหมือนการเล่าเรื่องคราวนี้มีการสัมผัสคล้องจอง บางครั้งมันงง"
test('ภาษาเล่าเรื่องง่ายๆ ไม่คล้องจอง: ทุกหมวดได้กฎนี้', () => {
  assert.match(PLAIN_NARRATION, /ห้ามแต่งให้คล้องจอง/)
  assert.match(PLAIN_NARRATION, /ห้ามเล่นคำ/)
  assert.match(PLAIN_NARRATION, /คำปัจจุบัน/)
  for (const c of CATEGORIES) assert.ok(promptFor(c.id).includes(PLAIN_NARRATION), `${c.id}: ต้องมีกฎภาษาเล่าเรื่อง`)
})

test('ตัวอย่างในคำสั่งไม่สอนให้คล้องจองหรือเล่นคำอีก', () => {
  for (const text of [STORY_ENDING, STORY_EXAMPLES, STORY_STRUCTURE, BLUEPRINT]) {
    assert.doesNotMatch(text, /โลภมาก\.\.\. ลาภหาย/)
    assert.doesNotMatch(text, /ไม่เคยเป็นของคนเป็น/)
    assert.doesNotMatch(text, /สุดท้ายก็จมอยู่ในน้ำเดียวกัน/)
  }
  assert.match(BLUEPRINT, /ห้ามแต่งให้คล้องจองหรือเล่นคำ/)
})

test('เฉลยด้วย "ที่แท้…" นับเป็นเฉลย (autopilot ไม่สั่งเขียนใหม่โดยไม่จำเป็น)', () => {
  const story = [
    'รุ่งเช้า ชาวบ้านต้องกรีดมุ้งป้าเยื้อนออก', 'สามวันก่อน ป้าเยื้อนโกงบัญชีหนี้', 'ยึดจักรเย็บผ้าของแม่ม่าย',
    'คืนแรก เสียงถีบจักรดังใต้ถุนบ้าน', 'คืนที่สอง จักรกลับมาอยู่ข้างหัวนอน', 'คืนที่สาม แม่ม่ายนั่งถีบจักรอยู่ปลายเท้า',
    'ที่แท้นางมาเย็บผ้าห่อศพให้ป้าเยื้อน', 'มุ้งรอบตัวถูกเย็บปิดแล้ว', 'ในมุ้ง ป้าเยื้อนถูกผ้าขาวพันแน่นทั้งตัว ตาเบิกค้าง',
    'สุดท้ายจักรตัวนั้นก็เย็บผ้าห่อศพให้นางเอง',
  ].join('\n')
  assert.equal(lacksReveal(story), false)
})

// ผู้ใช้ (12 ธ.ค. 2026): "ไม่ใช้คำโบราณได้ไหม เอาเป็นคำปัจจุบันน่ะ เหมือนเล่าเรื่องผีปกติ… ฟังแล้วคนรุ่นใหม่เขางง"
test('คำปัจจุบัน: กฎห้ามคำโบราณ ชื่อตัวละครแบบสมัยนี้ และตัวอย่างไม่มีคำโบราณ', () => {
  assert.match(PLAIN_NARRATION, /ห้ามคำโบราณ/)
  assert.match(PLAIN_NARRATION, /ลุงชัย ป้าแดง/)
  for (const w of ARCHAIC_WORDS) assert.ok(PLAIN_NARRATION.includes(w), `กฎต้องบอกคำ ${w}`)
  assert.deepEqual(archaicWords(STORY_EXAMPLES), [])
  assert.doesNotMatch(STORY_EXAMPLES, /นางบัว|ทิดคำ/)
  const sample = BLUEPRINT.slice(BLUEPRINT.indexOf('### OUTPUT 2'), BLUEPRINT.indexOf('### OUTPUT 4'))
  assert.deepEqual(archaicWords(sample), [], 'ตัวอย่างบทใน blueprint ต้องไม่มีคำโบราณ')
  assert.doesNotMatch(BLUEPRINT, /ไอ้คง|ยายเผื่อน|ทิดมา|ทิดจ่อย/)
})

test('archaicWords: จับคำโบราณ ไม่จับคำปัจจุบันที่หน้าตาคล้าย', () => {
  assert.deepEqual(archaicWords('ทิดมั่นเดินขึ้นเรือน ได้ยินเสียงใต้ถุน'), ['ทิด', 'เรือน', 'ใต้ถุน'])
  assert.deepEqual(archaicWords('ลุงชัยเดินข้างบ้าน กินข้าว แล้วถูกส่งเข้าเรือนจำ'), [])
})

test('autopilot สั่งเขียนใหม่เมื่อบทใช้คำโบราณ', () => {
  const src = read('pipeline/autopilot.mjs')
  assert.match(src, /archaicWords\(text\)/)
  assert.match(src, /เขียนบทใหม่ทั้งหมดด้วยคำปัจจุบัน/)
})

// ผู้ใช้ (12 ธ.ค. 2026) ยกตัวอย่างที่อยากได้: "สามวันที่แล้วป้าแดงแก้ตัว(เลข)ในสมุดบัญชีหนี้ แล้วก็ยึดจักรเย็บผ้ามาเป็นของตัวเอง"
// — แบบเดิม "เล่นคำมาก" (ท่อนห้วน + ประโยคปิดกลับคำ)
test('เล่าต่อเนื่องแบบคนพูด: มีคำเชื่อม ไม่ห้วน และ blueprint ไม่สั่ง "ประโยคสั้น. ประโยคสั้น."', () => {
  assert.match(PLAIN_NARRATION, /เล่าต่อเนื่องแบบคนพูด/)
  assert.match(PLAIN_NARRATION, /แล้วก็ เลย ก็/)
  assert.match(PLAIN_NARRATION, /ห้ามเล่นคำ/)
  assert.doesNotMatch(BLUEPRINT, /ประโยคสั้น\. ประโยคสั้น\./)
  assert.match(BLUEPRINT, /ไม่ตัดเป็นท่อนห้วนๆ/)
  assert.match(promptFor('ghost'), /เป็นประโยคพูดที่ครบความ ไม่ห้วน/)
})

// ผู้ใช้ (12 ธ.ค. 2026): "ยืดเป็น 1.5 นาที" — เล่าภาษาพูดครบ 8 จังหวะใน 1 นาทีไม่พอ
test('คลิปผีและไสยศาสตร์ยาวอย่างน้อย 1.5 นาที · หมวดอื่นตามค่าที่ตั้ง', () => {
  assert.equal(STORY_MIN_MINUTES, 1.5)
  assert.equal(clipMinutes(1, 'ghost'), 1.5)
  assert.equal(clipMinutes(1, 'saiyasat'), 1.5)
  assert.equal(clipMinutes(2, 'ghost'), 2, 'ตั้งยาวกว่าไว้ ใช้ค่าที่ตั้ง')
  for (const id of ['folk', 'drama', 'comedy', null]) assert.equal(clipMinutes(1, id), 1, String(id))
  assert.match(promptFor('ghost'), /ความยาวเป้าหมาย 1\.5 นาที/)
  assert.match(promptFor('comedy'), /ความยาวเป้าหมาย 1 นาที/)
  // autopilot และ CLI ตั้งเป้าก่อนเขียนบท — ให้การวัดความยาวและ meta.json ใช้เป้าเดียวกับคำสั่ง
  assert.match(read('pipeline/autopilot.mjs'), /config\.script\.targetMinutes = minutes/)
  assert.match(read('pipeline/1_script.mjs'), /clipMinutes\(config\.script\.targetMinutes, profile\?\.category\)/)
  assert.match(BLUEPRINT, /หมวดผีไทยและไสยศาสตร์อย่างน้อย 1\.5 นาที/)
})
