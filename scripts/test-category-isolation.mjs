import test from 'node:test'
import vm from 'node:vm'
import { coverRequest } from '../pipeline/lib/cover.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { scriptPrompt, topicsPrompt, scoredTopicsPrompt, topicInGenre, parseTopics, lacksReveal, categoryStoryRule, categoryBlueprint, categoryOf } from '../extension/prompts.js'
const blueprint=readFileSync(new URL('../extension/VDO Concept.txt',import.meta.url),'utf8')
const comedy='หมวด 5 · ตลกบ้านทุ่ง'
test('manual comedy narration uses comedy rules without requiring a ghost plot',()=>{
 const prompt=scriptPrompt(blueprint,'ลุงจ่อยขายควายแต่ลืมเชือก',{genre:comedy,language:'th',targetMinutes:1,engage:false})
 assert.ok(prompt.includes('หมวดของคลิปนี้: '+comedy))
 assert.ok(prompt.includes('มุกปิด'))
 assert.ok(!prompt.includes('ของหรือกลไกเหนือธรรมชาติต้องมีกฎ'))
 assert.ok(!prompt.includes('โครงเรื่องผี 8 จังหวะ'))
 assert.ok(!prompt.includes('ฉากตัวอย่างช่วงท้าย'))
})
test('comedy topics do not receive global horror chapter requirements',()=>{
 for(const prompt of [topicsPrompt(blueprint,{genre:comedy}),scoredTopicsPrompt(blueprint,{genre:comedy})]){
  assert.ok(prompt.includes(comedy))
  assert.ok(!prompt.includes('ตอนจบ: หักมุมที่ทำให้สยองขึ้น'))
  assert.ok(!prompt.includes('โครงเรื่องผี 8 จังหวะ'))
 }
})
test('a fixed category rejects unlabeled or unknown AI genre instead of defaulting to ghost',()=>{
 for(const genre of ['',undefined,'เรื่องสนุก','หมวด 1 · ผีไทย'])assert.equal(topicInGenre({title:'เรื่องผี',genre},comedy),false)
 assert.equal(topicInGenre({title:'ลุงจ่อยขายควาย',genre:comedy},comedy),true)
 assert.equal(topicInGenre({genre:''},'mix'),true)
 assert.equal(topicInGenre({genre:''},'custom'),true)
})
test('ghost stories retain their horror structure when that category is selected',()=>{
 const prompt=scriptPrompt(blueprint,'กระหังทวงเงา',{genre:'หมวด 1 · ผีไทย',profile:{category:'ghost'}})
 assert.ok(prompt.includes('โครงเรื่องผี 8 จังหวะ'))
 assert.ok(prompt.includes('ของหรือกลไกเหนือธรรมชาติต้องมีกฎ'))
})

test('manual topic parser preserves the returned category for validation',()=>{
 const rows=parseTopics('| # | Video Title | Genre |\n|---|---|---|\n| 1 | ลุงจ่อยขายควาย | หมวด 5 · ตลกบ้านทุ่ง |')
 assert.equal(rows[0].genre,'หมวด 5 · ตลกบ้านทุ่ง')
})
test('a comedy punchline is not rejected for lacking a horror revelation',()=>{
 const text='ลุงจ่อยลากควายมาถึงตลาด\nเขาผูกเชือกไว้กับเสา\nแล้ววิ่งไปกินขนม\nเพื่อนบ้านเดินมาถามราคา\nลุงจ่อยยกนิ้วนับ\nคนทั้งตลาดพากันหัวเราะ\nควายเดินกลับบ้านไปก่อนแล้ว\nลุงจ่อยเลยขายได้แต่เชือก'
 assert.equal(lacksReveal(text,'comedy'),false)
 assert.equal(lacksReveal(text,'ghost'),true)
})
test('selecting a fixed category clears stale suggested ghost topics and stops genre randomization',async()=>{
 const source=readFileSync(new URL('../extension/sidepanel.js',import.meta.url),'utf8'),start=source.indexOf('onChange: async (value) => {',source.indexOf('const genreSelectors =')),end=source.indexOf('\n} })',start)
 const body=source.slice(start+'onChange: async (value) => {'.length,end)
 const S={genre:'หมวด 1 · ผีไทย',topics:[{title:'ผีเก่า'}],scoredTopics:[{title:'ผีเก่า'}],autoTitle:'ผีเก่า',selected:{title:'บทที่ลูกค้าแก้'},script:{draft:'ต้องเก็บไว้'}}
 const fields={autoTitle:{value:'ผีเก่า'},prodRandGenre:{checked:true}},requests=[]
 const context=vm.createContext({S,$:id=>fields[id]??{},applyCategoryTheme:()=>{},renderClipSettings:()=>{},save:async()=>{},syncGenre:async()=>{},render:()=>{},renderTopicMode:()=>{},setStatus:()=>{},prodCall:async(path,body)=>{requests.push({path,body})}})
 vm.runInContext('globalThis.change = async (value) => {'+body+'}',context)
 await context.change('หมวด 5 · ตลกบ้านทุ่ง')
 assert.equal(S.genre,'หมวด 5 · ตลกบ้านทุ่ง');assert.equal(S.topics.length,0);assert.equal(S.scoredTopics.length,0);assert.equal(S.autoTitle,'');assert.equal(fields.autoTitle.value,'')
 assert.equal(S.script.draft,'ต้องเก็บไว้');assert.equal(fields.prodRandGenre.checked,false)
 assert.ok(requests.some(r=>r.path==='/api/production/settings'&&r.body.random.genre===false))
 S.genre='หมวด 1 · ผีไทย';S.autoTitle='หัวข้อค้างที่ไม่มีในรายการ';fields.autoTitle.value=S.autoTitle;await context.change('หมวด 5 · ตลกบ้านทุ่ง');assert.equal(S.autoTitle,'')
 S.genre='หมวด 1 · ผีไทย';S.autoTopicMode='manual';S.autoTitle='เรื่องที่พิมพ์เอง';fields.autoTitle.value=S.autoTitle;await context.change('หมวด 5 · ตลกบ้านทุ่ง');assert.equal(S.autoTitle,'เรื่องที่พิมพ์เอง')
})

test('script retry requests keep the chosen non-horror category',async()=>{
 const source=readFileSync(new URL('../pipeline/autopilot.mjs',import.meta.url),'utf8').replace(/\r\n/g,'\n'),start=source.indexOf('async function askChatGPT('),end=source.indexOf('\n}',start)+2
 let sent=''
 const context=vm.createContext({config:{script:{genre:comedy}},applyAiInstructions:prompt=>prompt,categoryStoryRule,promptChatGPT:async prompt=>{sent=prompt;return 'บทใหม่'}})
 vm.runInContext(source.slice(start,end)+'\nglobalThis.ask = askChatGPT',context)
 await context.ask('ปรับความยาวบทเดิม','แก้บท')
 assert.ok(sent.includes('หมวดของคลิปนี้: '+comedy));assert.ok(sent.includes('มุกปิด'));assert.ok(sent.includes('ไม่สร้างผีจริง'))
})
test('image direction preserves technical formatting without horror plot instructions',()=>{
 const scoped=categoryBlueprint(blueprint,comedy,{image:true})
 assert.ok(scoped.includes('Filename = Timecode'));assert.ok(scoped.includes('Style Bible'))
 assert.ok(!scoped.includes('โครงเรื่องผี 8 จังหวะ'));assert.ok(scoped.includes('ไม่สร้างผีจริง'))
})

test('manual imports with no AI category use the saved fixed category before guessing from the title',async()=>{
 const source=readFileSync(new URL('../pipeline/lib/clip_profile.mjs',import.meta.url),'utf8').replace(/\r\n/g,'\n'),start=source.indexOf('export async function ensureProfile'),end=source.indexOf('\n}',start)+2
 let saved
 const context=vm.createContext({readProfile:()=>null,categoryOf,detectCategory:()=> 'ghost',loadConfig:()=>({script:{genre:comedy}}),clipStyle:()=>({artStyle:'lemlabaht'}),resolveScare:()=> 'medium',process:{env:{}},saveProfile:(slug,value)=>{saved=value},nextIssueNumber:()=>1,scareApplies:()=>false,console})
 vm.runInContext(source.slice(start,end).replace('export ','')+'\nglobalThis.ensure = ensureProfile',context)
 await context.ensure('new-comedy',{title:'คนขายกับตะกร้าที่หายไป',log:()=>{}})
 assert.equal(saved.category,'comedy')
})

test('comedy cover instructions use a humorous main character instead of a scary ghost face',()=>{
 const comedyCover=coverRequest(true,'th','comedy',1)
 assert.ok(!comedyCover.includes('หน้าผีบนปกน่ากลัว'))
 assert.ok(comedyCover.includes('มุกตลก'))
 assert.ok(coverRequest(true,'th','ghost',1).includes('หน้าผีบนปกน่ากลัว'))
})
