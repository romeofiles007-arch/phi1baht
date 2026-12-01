import assert from 'node:assert/strict'
import { test } from 'node:test'
let F
try { F = await import('../extension/flow-navigation.js') } catch (error) { if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error }
const api = () => { assert.ok(F, 'Flow account routing is missing'); return F }
// 23 พ.ย. 2026 ผู้ใช้: "google ไม่ต้องเรียกหน้าต่างใหม่ ถ้ามีเปิดไว้อยู่แล้ว"
// เดิมยืมแท็บ Flow ของผู้ใช้ไม่ได้เลย ทำให้เปิดแท็บใหม่ทุกครั้งที่ส่วนขยายรีโหลด (เลขที่จำไว้หาย)
test('the remembered Flow tab wins; otherwise the most recently used open Flow tab is reused', () => {
  const tabs = [{ id: 1, url: 'https://flow.google.com/project/old', lastAccessed: 10 }, { id: 2, url: 'https://flow.google.com/?authuser=1', active: true, lastAccessed: 20 }]
  assert.equal(api().preferredFlowTab(tabs, 1).id, 1)
  assert.equal(api().preferredFlowTab(tabs, 3).id, 2, 'remembered id is gone — reuse the open tab instead of opening a new one')
  assert.equal(api().preferredFlowTab([], 3), null, 'no Flow tab at all — open one')
})
test('Flow home keeps account routing query parameters and path prefixes', () => {
  const F = api()
  assert.equal(F.flowHomeUrl('https://flow.google.com/project/old?authuser=1&hl=th'), 'https://flow.google.com/?authuser=1&hl=en')
  assert.equal(F.flowHomeUrl('https://flow.google.com/u/2/project/old?authuser=person%40example.com'), 'https://flow.google.com/u/2/?authuser=person%40example.com&hl=en')
  assert.equal(F.flowHomeUrl('https://other.example/project/old?authuser=1'), 'https://flow.google.com/?hl=en')
})
test('resuming a clip cannot navigate the selected account back to its old project', () => {
  const F = api()
  const current = 'https://flow.google.com/?authuser=1'
  assert.equal(F.flowJobNavigation(current, { projectUrl: 'https://flow.google.com/project/old?authuser=0' }).navigate, false)
  assert.equal(F.flowJobNavigation('https://flow.google.com/project/old?authuser=1', { projectUrl: 'https://flow.google.com/project/old' }).navigate, false)
})
// 1 ธ.ค. 2026: แท็บค้างที่โปรเจกต์อื่น งานล้มทันทีทุกรอบ 7 งานติด
test('another open project sends the tab to its own account Flow home, never into either project', () => {
  const F = api()
  const job = { projectUrl: 'https://flow.google.com/project/old' }
  assert.deepEqual(F.flowJobNavigation('https://flow.google.com/project/new?authuser=1', job), { navigate: true, url: 'https://flow.google.com/?authuser=1&hl=en' })
  assert.deepEqual(F.flowJobNavigation('https://flow.google.com/u/2/project/new', job), { navigate: true, url: 'https://flow.google.com/u/2/?hl=en' })
  assert.deepEqual(F.flowJobNavigation('https://flow.google.com/project/new/edit/asset', job), { navigate: true, url: 'https://flow.google.com/?hl=en' })
})
test('the same project under another account route is the same project', () => {
  const F = api()
  const job = { projectUrl: 'https://flow.google.com/project/old?authuser=0' }
  const url = 'https://flow.google.com/u/1/project/old'
  assert.deepEqual(F.flowJobNavigation(url, job), { navigate: false, url })
  assert.deepEqual(F.flowJobNavigation(url + '/edit/asset', job), { navigate: true, url: url + '?hl=en' })
})
test('a new clip still gets a new project without switching to the default account', () => {
  const result = api().flowJobNavigation('https://flow.google.com/project/previous?authuser=1', { newProject: true })
  assert.equal(result.navigate, true)
  assert.equal(result.url, 'https://flow.google.com/?authuser=1&hl=en')
  assert.equal(api().flowJobNavigation('https://flow.google.com/?authuser=1', { newProject: true }).navigate, false)
})
