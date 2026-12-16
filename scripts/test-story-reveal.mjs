// เฉลยแล้วต้องเข้าใจ — ช่วงท้ายของบทต้องมี เฉลย → ผลลัพธ์ → ข้อคิด ครบ ห้ามตัดจบแบบงงๆ
//   node --test scripts/test-story-reveal.mjs
// ผู้ใช้ (23 พ.ย. 2026): "เนื้อเรื่อง ออกมาไม่เข้าใจ คือตัดจบแบบ งงๆ เอาแบบนี้มั้ย ให้จบแบบมีข้อคิด และเพิ่มฉากตัวอย่างเข้าไปอีก"
// ต้นเหตุ: กฎ "พล็อตเดายาก" (aef327e) ทำให้บทซ่อนคำเฉลยไว้แล้วตัดจบทันที — เดายากต้องมาก่อนเฉลย ไม่ใช่แทนเฉลย
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { scriptPrompt, STORY_REVEAL, STORY_EXAMPLES, STORY_CRAFT, STORY_ENDING, lacksReveal, cleanScript, CATEGORIES } from '../extension/prompts.js'

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const BLUEPRINT = read('extension/VDO Concept.txt')

for (const c of CATEGORIES) {
  test(`คำสั่งเขียนบท (${c.id}): มีกฎเฉลยและฉากตัวอย่างช่วงท้าย`, () => {
    const prompt = scriptPrompt(BLUEPRINT, 'ถ้าคืนนั้นคนตัดไม้ไม่เจอผีกองกอย', {
      language: 'th', targetMinutes: 1, profile: { category: c.id, scare: 'medium' }, engage: false,
    })
    if (['ghost', 'saiyasat'].includes(c.id)) {
      assert.ok(prompt.includes(STORY_REVEAL), 'ต้องมีกฎ "เฉลยแล้วต้องเข้าใจ"')
      assert.ok(prompt.includes(STORY_EXAMPLES), 'ต้องมีฉากตัวอย่างช่วงท้าย')
      assert.ok(prompt.indexOf(STORY_REVEAL) < prompt.indexOf(STORY_ENDING))
    } else {
      assert.match(prompt, /คลี่คลายปมให้เข้าใจ/)
      assert.ok(!prompt.includes(STORY_EXAMPLES), 'หมวดอื่นไม่ใช้ฉากตัวอย่างผี')
    }
  })
}

test('กฎเฉลย: ครบ 3 ส่วน — เฉลยเป็นคำพูด · ผลลัพธ์ · ข้อคิด · ห้ามให้คนดูเดาเอง', () => {
  assert.match(STORY_REVEAL, /เฉลยเป็นคำพูดตรงๆ 2–3 บรรทัด/)
  assert.match(STORY_REVEAL, /ผลลัพธ์ 2–3 บรรทัด/)
  assert.match(STORY_REVEAL, /ประโยคปิดสอนใจ 1 ประโยค/)
  assert.match(STORY_REVEAL, /คือใคร · มาทำไม/, 'ต้องสั่งให้บอกว่าต้นเหตุคือใครและมาทำไม')
  assert.match(STORY_REVEAL, /ห้ามปล่อยให้คนดูเดาเอาเอง/)
  assert.match(STORY_REVEAL, /ดูใต้ขอนไม้/, 'ยกตัวอย่างการเฉลยด้วยคำสั่งของผีแล้วตัดจบที่ห้ามทำ')
  assert.match(STORY_REVEAL, /เช็กก่อนตอบ/, 'ต้องมีรายการเช็กก่อนส่งคำตอบ')
})

test('"เดายาก" ต้องไม่กลายเป็น "ไม่เฉลย" · ประโยคปิดต่อจากผลลัพธ์', () => {
  assert.match(STORY_CRAFT, /ซ่อนให้ดีก่อนเฉลย ไม่ใช่ไม่เฉลย/)
  assert.match(STORY_CRAFT, /เฉลยแล้วต้องเข้าใจ/, 'กฎเดายากต้องชี้ไปที่กฎเฉลย')
  assert.match(STORY_ENDING, /ก่อนถึงประโยคปิด ต้องเฉลยและเล่าผลลัพธ์ให้ครบ/)
})

test('ฉากตัวอย่าง: 3 ตัวอย่าง มีป้าย ① ② ③ ครบ · ห้ามลอก · ตลกปิดด้วยมุก', () => {
  for (const n of ['ตัวอย่าง 1', 'ตัวอย่าง 2', 'ตัวอย่าง 3']) assert.ok(STORY_EXAMPLES.includes(n), `ต้องมี${n}`)
  for (const mark of ['← ① เฉลย', '← ② ผลลัพธ์', '← ③ ข้อคิด', '← ③ มุกปิด']) assert.ok(STORY_EXAMPLES.includes(mark), `ต้องมีป้าย ${mark}`)
  assert.match(STORY_EXAMPLES, /ห้ามลอกเรื่อง/, 'ต้องห้ามลอกเรื่องในตัวอย่างไปใช้')
  assert.match(STORY_EXAMPLES, /ห้ามเขียนลงในบท/, 'ต้องบอกว่าลูกศรเป็นคำอธิบาย ไม่ใช่เนื้อบท')
  // ตัวอย่างต้องผ่านตัวจับของตัวเอง ไม่ใช่สอนสิ่งที่ระบบจะตีกลับ
  for (const block of STORY_EXAMPLES.split(/\nตัวอย่าง \d/).slice(1)) {
    const story = block.split('\n').slice(1).map((l) => l.replace(/\s*←.*$/, '').trim()).filter(Boolean)
    assert.equal(lacksReveal([...story, ...story].join('\n')), false, `ตัวอย่างต้องมีบรรทัดเฉลย: ${story[0]}`)
  }
})

// บทที่ล้มจริง (projects/ถ้าคืนนั้นคนตัดไม้ไม่เจอผีกองกอย) — เฉลยด้วยภาพกับคำสั่งของผี ไม่มีบรรทัดอธิบาย
const CUT_SHORT = `เสียงขวานดังสนั่น... กลางป่าคืนเดือนมืด
ทิดแสงแอบโค่นต้นไม้ใหญ่
ฝืนคำเตือนผู้เฒ่า... ห้ามตัดโดยไม่บอกกล่าว
เขาหวังขายไม้ใช้หนี้
ใต้โคนไม้มีรองเท้าเก่าคู่หนึ่ง
ขวานฟันครั้งที่สาม... เสียงก้อย ก้อยดังขึ้น
ผีกองกอยตาโปน ฟันแหลม
ทิดแสงวิ่งหนี แต่รอยเท้าตามติด
มันร้อง "ดูใต้ขอนไม้!"
ข้างใต้มีขวานเก่าของพ่อ
พ่อปลูกต้นนี้ไว้... ยึดดินริมผา
รองเท้าคู่นั้นก็ของพ่อ!
ต้นไม้ล้ม... ดินถล่มทั้งผืน
เขารอดชีวิต... แต่หมดทางใช้หนี้
ขวานที่ฟันต้นไม้... กลับตัดหนทางของตัวเอง`

const EXPLAINED = `เสียงขวานดังสนั่น... กลางป่าคืนเดือนมืด
ทิดแสงแอบโค่นต้นไม้ใหญ่ ฝืนคำเตือนผู้เฒ่า
ใต้โคนไม้มีรองเท้าเก่าคู่หนึ่ง
ขวานฟันครั้งที่สาม... เสียงก้อย ก้อยดังขึ้น
ผีกองกอยคลานออกจากพงหญ้า ชี้ไปที่รองเท้า
"รองเท้าคู่นี้... ของพ่อเอ็งเอง"
ทิดแสงถึงรู้ว่าพ่อตายคาต้นไม้ต้นนี้เมื่อสิบปีก่อน
พ่อปลูกมันไว้ยึดดินริมผา กันดินถล่มทับเรือนใต้ผา
ผีตัวนั้นไม่ได้มาเอาชีวิตเขา... แต่มาห้ามไม่ให้เขาโค่นต้นไม้ของพ่อ
ทิดแสงทิ้งขวานไว้กลางป่า แล้ววิ่งกลับหมู่บ้านทั้งคืน
รุ่งเช้าเขาเอาเงินค่าไม้ที่รับล่วงหน้าไปคืนนายทุน
หนี้ยังอยู่... แต่เรือนสิบหลังใต้ผาก็ยังอยู่เหมือนกัน
ต้นไม้ที่พ่อปลูกไว้กันดินถล่ม... ลูกไม่มีสิทธิ์เอาไปขาย`

test('จับบทที่เฉลยไม่เป็นคำพูด (ตัดจบแบบงงๆ)', () => {
  assert.equal(lacksReveal(CUT_SHORT), true, 'บทที่ล้มจริงต้องโดนจับ')
  assert.equal(lacksReveal(EXPLAINED), false, 'บทที่เฉลยเป็นคำพูดต้องผ่าน')
  // บทสั้นมาก (เศษบท/ทดสอบ) ไม่ตัดสิน — ไม่ให้ขั้นทดสอบสั้นๆ ถูกตีกลับ
  assert.equal(lacksReveal('กลางดึก... เสียงเล็บขูดดังจากใต้ถุนเรือน\nทิดมั่นสะดุ้งตื่น'), false)
  assert.equal(lacksReveal(''), false)
  // ภาษาอังกฤษใช้กฎเดียวกัน
  assert.equal(lacksReveal('A.\nB.\nC.\nD.\nE.\nThe truth was simpler: the lamp was never hers.\nF.\nG.'), false)
})

test('ถ้าโมเดลลอกป้าย "← ① เฉลย" จากฉากตัวอย่างมาด้วย ต้องไม่หลุดไปเป็นเสียงพากย์', () => {
  const out = cleanScript('ผีตัวนั้นไม่ได้มาเอาชีวิตเขา    ← ① เฉลย\nเขาทิ้งขวานไว้กลางป่า\n← ③ ข้อคิด\nลูกไม่มีสิทธิ์เอาไปขาย')
  assert.ok(!out.includes('←'), 'ห้ามเหลือลูกศรในบท')
  assert.ok(!out.includes('เฉลย') && !out.includes('ข้อคิด'), 'ห้ามเหลือป้ายอธิบายในบท')
  assert.match(out, /^ผีตัวนั้นไม่ได้มาเอาชีวิตเขา$/m, 'เนื้อบทบรรทัดเดียวกันต้องอยู่ครบ')
  assert.match(out, /ลูกไม่มีสิทธิ์เอาไปขาย/)
})

test('autopilot ขอเขียนใหม่เมื่อบทไม่เฉลย (รอบสุดท้ายยอมรับ ไม่ให้งานผลิตค้าง)', () => {
  const src = read('pipeline/autopilot.mjs')
  assert.equal(lacksReveal('ลุงมาถึงตลาด\nเขาวางตะกร้า\nแม่ค้าถามราคา\nเขาหยิบเหรียญ\nคนยืนมอง\nเขายกตะกร้า\nไก่เดินหนีไปแล้ว', 'comedy'), false)
  assert.match(src, /เฉลยแล้วต้องเข้าใจ/, 'คำสั่งเขียนใหม่ต้องอ้างกฎเฉลย')
})
