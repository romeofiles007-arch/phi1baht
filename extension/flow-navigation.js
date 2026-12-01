// Flow account selection belongs to the user's chosen tab. Do not restore an
// old project URL over that tab: its owner can pull Google back to account 0.
import { preferredSiteTab, FLOW_HOSTS } from './chat-tabs.js'

const HOME = 'https://flow.google.com/?hl=en'
const flowUrl = value => {
  try { const url = new URL(value); return url.origin === 'https://flow.google.com' ? url : null } catch { return null }
}
// ผู้ใช้สั่ง 23 พ.ย. 2026: "google ไม่ต้องเรียกหน้าต่างใหม่ ถ้ามีเปิดไว้อยู่แล้ว"
// เดิมใช้เฉพาะแท็บที่แอปเปิดเองและจำเลขไว้ แต่เลขหายทุกครั้งที่ส่วนขยายรีโหลด จึงเปิดแท็บ Flow ใหม่เพิ่มเรื่อยๆ
// ตอนนี้ยืมแท็บ Flow ที่ผู้ใช้เปิดเองได้ด้วย (ลำดับเดียวกับ ChatGPT) — แท็บนั้นจะถูกพาไปหน้าโปรเจกต์ของคลิป
export function preferredFlowTab(tabs, savedId) {
  return preferredSiteTab(tabs.filter(tab => flowUrl(tab.url ?? tab.pendingUrl)), savedId, FLOW_HOSTS)
}
export function flowHomeUrl(value) {
  const url = flowUrl(value)
  if (!url) return HOME
  url.pathname = url.pathname.replace(/\/project\/.*$/, '/')
  url.hash = ''
  url.searchParams.set('hl', 'en')
  return url.href
}
// .../project/<id> — a deeper path is one of the project's own views (…/edit/<assetId> while an
// image is open). Those views replace Flow's top bar, so neither the Google account button nor the
// project prompt box exists on the page while one is open.
const PROJECT_PATH = /^(.*\/project\/[^/]+)(\/.+)?$/
/** URL ของหน้าโปรเจกต์ (ตัดหน้าย่อย เช่นหน้าเปิดดู/แก้ภาพ) — '' เมื่อไม่ใช่หน้าโปรเจกต์ของ Flow */
export function flowProjectUrl(value) {
  const url = flowUrl(value)
  const root = url && PROJECT_PATH.exec(url.pathname)?.[1]
  if (!url || !root) return ''
  url.pathname = root
  url.hash = ''
  url.searchParams.set('hl', 'en')
  return url.href
}
/** id ของโปรเจกต์ — เทียบด้วย id เพราะ URL ของโปรเจกต์เดียวกันต่างกันได้ตามบัญชี (/u/1/ หรือ ?authuser=1) */
const projectIdOf = url => /\/project\/([^/?#]+)/.exec(url)?.[1] ?? ''
const inProjectSubview = url => !!url && !!PROJECT_PATH.exec(url.pathname)?.[2]
export function flowJobNavigation(currentUrl, payload = {}) {
  const current = flowUrl(currentUrl)
  const currentProject = flowProjectUrl(currentUrl)
  const savedProject = flowProjectUrl(payload.projectUrl)
  // Resume in the currently selected account/workspace. If the user switched
  // accounts, openProject creates a project there rather than reopening the old owner's.
  if (current && savedProject) {
    // แท็บเปิดโปรเจกต์อื่นอยู่ → กลับหน้าแรกของบัญชีที่แท็บนี้ใช้ แล้ว openProject สร้างโปรเจกต์ของคลิปนี้
    // เดิมหยุดด้วย error ให้คนไปเปิดหน้าแรกเอง งานจึงล้มซ้ำทุกรอบจนกว่าจะมีคนมาแก้ (1 ธ.ค. 2026)
    // ไม่เปิด URL โปรเจกต์เดิม เพราะอาจเป็นของอีกบัญชี แล้ว Google ดึงกลับไปบัญชีเก่า
    if (currentProject && projectIdOf(currentProject) !== projectIdOf(savedProject)) {
      return { navigate: true, url: flowHomeUrl(currentUrl) }
    }
    // หน้าเปิดดู/แก้ภาพของโปรเจกต์เดิมค้างอยู่ (…/edit/<id>) → แถบบนหาย ทั้งปุ่มบัญชีและช่องพิมพ์
    // จึงไม่มีให้หา → กลับหน้าโปรเจกต์ก่อนเริ่มงาน แทนที่จะล้มทั้งรอบ
    if (currentProject && inProjectSubview(current)) return { navigate: true, url: currentProject }
    return { navigate: false, url: current.href }
  }
  if (current && !/\/project\//.test(current.pathname)) return { navigate: false, url: current.href }
  return { navigate: true, url: flowHomeUrl(currentUrl) }
}
