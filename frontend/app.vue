<template>
  <div class="app" :data-char="S.char" :data-phase="phase">
    <header class="top">
      <div class="brand">
        <span class="logo" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H11l-5 4v-4H4z" /><path d="M8 10h8M8 13h5" /></svg>
        </span>
        <div>
          <h1>Speaking Do'st</h1>
          <p class="sub">Tap and talk. Your friend reacts, replies and gently corrects your mistakes.</p>
        </div>
      </div>
      <button class="ghost" :aria-expanded="showSettings" aria-controls="settings" @click="showSettings = !showSettings">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></svg>
        Settings
      </button>
    </header>

    <section class="cast" aria-label="Choose a friend">
      <button
        v-for="c in ['mia', 'leo']"
        :key="c"
        class="who"
        :data-c="c"
        :aria-pressed="S.char === c"
        :disabled="callOn || busy"
        @click="pickChar(c)"
      >
        <svg class="mini-av" viewBox="34 26 132 132" aria-hidden="true" v-html="miniAv(c)"></svg>
        <span class="wt"><b>{{ CHARS[c].name }}</b><small>{{ c === 'mia' ? 'Female voice' : 'Male voice' }}</small></span>
      </button>
    </section>

    <section v-if="showSettings" id="settings" class="settings">
      <label for="level">English level
        <select id="level" v-model="S.level">
          <option value="A1">A1 - beginner</option>
          <option value="A2">A2 - elementary</option>
          <option value="B1">B1 - intermediate</option>
          <option value="B2">B2 - upper intermediate</option>
          <option value="C1">C1 - advanced</option>
        </select>
      </label>
      <label for="mode">Topic
        <select id="mode" v-model="S.mode">
          <option value="free">Free chat</option>
          <option value="daily">Daily life</option>
          <option value="travel">Travel</option>
          <option value="work">Work and study</option>
          <option value="ielts">IELTS Speaking</option>
        </select>
      </label>
      <label for="rate">Speaking speed
        <input id="rate" v-model.number="S.rate" type="range" min="0.6" max="1.1" step="0.05" />
      </label>
      <label for="sil">Pause before I reply
        <select id="sil" v-model.number="S.sil">
          <option :value="1000">Quick (1 s)</option>
          <option :value="1500">Medium (1.5 s)</option>
          <option :value="2200">Slow (2.2 s)</option>
          <option :value="3000">Very slow (3 s)</option>
        </select>
      </label>
      <label for="tiplang">Tips language
        <select id="tiplang" v-model="S.tipLang">
          <option value="en">English</option>
          <option value="uz">O'zbekcha</option>
        </select>
      </label>
      <label class="chk" for="kid"><input id="kid" v-model="S.kid" type="checkbox" /> Soft, child-like voices</label>
      <label for="v-mia">Mia's voice
        <select id="v-mia" v-model="S.voice.mia">
          <option value="">Auto (recommended)</option>
          <option v-for="v in voices" :key="v.voiceURI" :value="v.voiceURI">{{ v.name }} ({{ v.lang }})</option>
        </select>
      </label>
      <label for="v-leo">Leo's voice
        <select id="v-leo" v-model="S.voice.leo">
          <option value="">Auto (recommended)</option>
          <option v-for="v in voices" :key="v.voiceURI" :value="v.voiceURI">{{ v.name }} ({{ v.lang }})</option>
        </select>
      </label>
      <label class="chk" for="showtr"><input id="showtr" v-model="S.showTr" type="checkbox" /> Show Uzbek translation of replies</label>
      <div class="wide">
        <button type="button" class="pillbtn" @click="testVoice('mia')">Hear Mia's voice</button>
        <button type="button" class="pillbtn" @click="testVoice('leo')">Hear Leo's voice</button>
        <button type="button" class="pillbtn" @click="resetChat">Restart conversation</button>
      </div>
    </section>

    <div v-if="note" class="note" role="status">
      <span>{{ note }}</span>
      <button aria-label="Close" @click="note = ''">&times;</button>
    </div>

    <main class="stage">
      <div class="hero" :class="{ talking: speaking }">
        <div class="blob"></div>
        <svg class="hero-svg" viewBox="0 0 200 200" role="img" aria-label="Your friend" v-html="heroHtml"></svg>
        <div v-if="stk.kind" :key="stk.n" class="stk pop" aria-hidden="true" v-html="stickerSVG(stk.kind)"></div>
      </div>
      <div class="state" aria-live="polite">{{ stateText }}</div>
      <div class="captions">
        <div class="you">{{ you }}</div>
        <div class="say">{{ say }}</div>
        <div v-if="S.showTr && trans" class="you">{{ trans }}</div>
      </div>
      <div v-if="fb" class="fb">
        <span v-if="fbOk" class="ok">Well said!</span>
        <template v-else>
          <span class="lbl">Better way to say it</span>
          <div class="better">{{ fb.fix }}</div>
        </template>
        <div v-if="fbTip" class="tip">{{ fb.tip }}</div>
      </div>
      <p v-if="!callOn" class="hint">Wear headphones so your friend does not hear its own voice and understands you better.</p>
    </main>

    <section v-if="showLog" class="log" aria-label="Conversation log">
      <div v-for="(m, i) in msgs[S.char]" :key="i" class="msg" :class="m.r === 'u' ? 'me' : 'ai'">
        <span v-if="m.r === 'a'" class="tag">{{ CHARS[S.char].name }}</span>
        <div v-if="m.r === 'u' && m.stk" class="sk" v-html="stickerSVG(m.stk)"></div>
        <div v-else class="row2">
          <div class="bubble">{{ m.t }}</div>
          <div v-if="m.r === 'a' && m.stk" class="sk" v-html="stickerSVG(m.stk)"></div>
        </div>
        <small v-if="m.r === 'u' && m.fix && !isOk(m.fix)">Better: {{ m.fix }}</small>
        <small v-if="m.r === 'u' && hasTip(m.tip)">{{ m.tip }}</small>
        <small v-if="m.r === 'a' && m.uz">{{ m.uz }}</small>
        <button v-if="m.r === 'a' && ttsOk" class="mini" type="button" @click="replay(m)">Replay</button>
      </div>
    </section>

    <footer class="dock">
      <div v-if="micOk" class="langs" role="group" aria-label="Microphone language">
        <span>You speak:</span>
        <button v-for="l in MIC_LANGS" :key="l.id" type="button" :aria-pressed="S.micLang === l.id" @click="setMicLang(l.id)">{{ l.label }}</button>
      </div>
      <button class="call" :class="{ live: callOn }" type="button" :disabled="!micOk && !callOn" @click="callOn ? endCall() : startCall()">
        <svg v-if="!callOn" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
        <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12c0-3 4-5 9-5s9 2 9 5" /><path d="M8 14l-1 3M16 14l1 3" /></svg>
        <span>{{ callOn ? 'End call' : 'Start talking' }}</span>
      </button>
      <div class="stickers" role="group" aria-label="Send a sticker">
        <button v-for="k in STKS" :key="k" type="button" :title="STK_LABEL[k]" :aria-label="'Send a ' + STK_LABEL[k] + ' sticker'" :disabled="busy" @click="sendSticker(k)" v-html="stickerSVG(k)"></button>
      </div>
      <div class="sec">
        <button class="ghost" type="button" :aria-pressed="showLog" @click="showLog = !showLog">Conversation log</button>
        <button class="ghost" type="button" :aria-pressed="showType" @click="showType = !showType">Type instead</button>
      </div>
      <div v-if="showType" class="typebox">
        <textarea id="input" v-model="typed" rows="1" placeholder="Type in English..." aria-label="Message" @keydown.enter.exact.prevent="typedSend"></textarea>
        <button class="send" type="button" aria-label="Send" :disabled="busy || !typed.trim()" @click="typedSend">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </div>
    </footer>
  </div>
</template>

<script setup>
const config = useRuntimeConfig()
const API = String(config.public.apiBase || '').replace(/\/$/, '')

const CHARS = {
  mia: {
    name: 'Mia',
    hello: "Hi! I'm Mia. So happy to meet you! What's your name, and how's your day going?",
    helloUz: "Salom! Men Miyaman. Tanishganimdan juda xursandman! Ismingiz nima va kuningiz qanday o'tyapti?",
    gender: 'female',
  },
  leo: {
    name: 'Leo',
    hello: "Hey! I'm Leo. Nice to meet you! What's your name, and what do you like to do?",
    helloUz: "Salom! Men Leoman. Tanishganimdan xursandman! Ismingiz nima va nima bilan shug'ullanishni yaxshi ko'rasiz?",
    gender: 'male',
  },
}
const MIC_LANGS = [
  { id: 'en', label: 'English', code: 'en-US' },
  { id: 'uz', label: "O'zbekcha", code: 'uz-UZ' },
  { id: 'ru', label: 'Русский', code: 'ru-RU' },
]
const STORE = 'sd-nuxt-v1'

/* ---------- state ---------- */
const S = reactive({
  char: 'mia', level: 'A2', mode: 'free', rate: 0.9, sil: 1500, kid: true,
  showTr: false, tipLang: 'en', micLang: 'en', voice: { mia: '', leo: '' },
})
const msgs = reactive({ mia: [], leo: [] })

function greeting(c) {
  const g = CHARS[c]
  return {
    r: 'a', t: g.hello, uz: g.helloUz, emo: 'happy', stk: 'sparkle',
    raw: `EMO: happy\nSTK: sparkle\nREPLY: ${g.hello}\nUZ: ${g.helloUz}\nFIX: OK\nTIP: -`,
  }
}
try {
  const saved = JSON.parse(localStorage.getItem(STORE) || 'null')
  if (saved && typeof saved === 'object') {
    Object.assign(S, saved.S || {})
    S.voice = Object.assign({ mia: '', leo: '' }, (saved.S && saved.S.voice) || {})
    for (const c of ['mia', 'leo']) if (Array.isArray(saved.msgs && saved.msgs[c])) msgs[c] = saved.msgs[c]
  }
} catch (e) { /* storage blocked: start fresh */ }
for (const c of ['mia', 'leo']) if (!msgs[c].length) msgs[c] = [greeting(c)]

function save() {
  try { localStorage.setItem(STORE, JSON.stringify({ S, msgs: { mia: msgs.mia.slice(-40), leo: msgs.leo.slice(-40) } })) } catch (e) { /* ignore */ }
}
watch([S, msgs], save, { deep: true })

const callOn = ref(false)
const busy = ref(false)
const slow = ref(false)
const speaking = ref(false)
const curEmo = ref('happy')
const you = ref('')
const say = ref('')
const trans = ref('')
const fb = ref(null)
const note = ref('')
const showSettings = ref(false)
const showLog = ref(false)
const showType = ref(false)
const typed = ref('')
const voices = ref([])
const stk = reactive({ kind: '', n: 0 })
const ttsOk = ref(false)
const micOk = ref(false)

let rec = null
let committed = ''
let partial = ''
let silTimer = null
let mutedUntil = 0
let ctl = null
let stkTimer = null
let slowTimer = null

const phase = computed(() => (speaking.value ? 'speaking' : busy.value ? 'thinking' : callOn.value ? 'listening' : 'idle'))
const faceEmo = computed(() => {
  if (speaking.value) return curEmo.value || 'happy'
  if (busy.value) return 'thinking'
  if (callOn.value) return 'attentive'
  return 'happy'
})
const heroHtml = computed(() => avatarMarkup(S.char, faceEmo.value, speaking.value))
const stateText = computed(() => {
  const name = CHARS[S.char].name
  if (phase.value === 'speaking') return `${name} is speaking...`
  if (phase.value === 'thinking') return slow.value ? 'Waking up the server, this can take up to a minute the first time...' : `${name} is thinking...`
  if (phase.value === 'listening') return 'Listening. Speak, and I will answer when you pause.'
  return 'Press the button below to start talking'
})
const fbOk = computed(() => !!fb.value && isOk(fb.value.fix))
const fbTip = computed(() => !!fb.value && hasTip(fb.value.tip))

function miniAv(c) {
  return avatarMarkup(c, 'happy', false).replace(/class="(blink|talkm|bodyg|headg)"/g, '')
}
function isOk(fix) { return !!fix && fix.replace(/[.!\s]/g, '').toUpperCase() === 'OK' }
function hasTip(tip) { return !!tip && tip.trim() !== '-' && tip.trim() !== '' }
function showNote(msg) { note.value = msg }

/* ---------- speech out ---------- */
const FEMALE = /female|samantha|victoria|karen|moira|tessa|fiona|zira|jenny|aria|hazel|susan|sara|emma|libby|sonia|natasha|catherine|allison|ava|serena|kate|joanna|salli|kimberly|google us english/i
const MALE = /\bmale\b|daniel|david|alex|fred|tom|oliver|guy|mark|george|ryan|james|rishi|arthur|lee|gordon|aaron|matthew|brian|davis/i
const PROS = {
  happy: [1.02, 0.05], excited: [1.06, 0.1], laugh: [1.04, 0.08], surprised: [1.0, 0.12], sad: [0.9, -0.08],
  sorry: [0.92, -0.05], love: [0.95, 0.03], curious: [0.98, 0.06], thinking: [0.94, -0.02], proud: [0.98, 0.03], neutral: [1, 0],
}
const KID = { mia: { matched: 1.55, fallback: 1.75 }, leo: { matched: 1.4, fallback: 1.5 } }

function enVoices() {
  try { return speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang)) } catch (e) { return [] }
}
function pickVoice(c) {
  const vs = enVoices()
  if (!vs.length) return { v: null, matched: false }
  const want = S.voice[c]
  if (want) { const hit = vs.find((v) => v.voiceURI === want); if (hit) return { v: hit, matched: true } }
  const female = CHARS[c].gender === 'female'
  const re = female ? FEMALE : MALE
  const other = female ? MALE : FEMALE
  let pool = vs.filter((v) => re.test(v.name))
  if (female) pool = pool.filter((v) => !/(^|\s)male\b/i.test(v.name) || /female/i.test(v.name))
  const us = pool.find((v) => /en[-_]US/i.test(v.lang))
  if (us || pool[0]) return { v: us || pool[0], matched: true }
  const neutral = vs.find((v) => !other.test(v.name))
  return { v: neutral || vs[0], matched: false }
}
function speak(text, charKey, emo) {
  if (!ttsOk.value || !text) return
  const c = charKey || S.char
  const pr = PROS[emo || 'neutral'] || PROS.neutral
  try {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    const p = pickVoice(c)
    if (p.v) { u.voice = p.v; u.lang = p.v.lang } else u.lang = 'en-US'
    const kid = S.kid !== false
    u.rate = Math.max(0.5, Math.min(1.3, S.rate * pr[0] * (kid ? 0.96 : 1)))
    const female = CHARS[c].gender === 'female'
    const base = kid ? (p.matched ? KID[c].matched : KID[c].fallback) : (p.matched ? 1 : (female ? 1.25 : 0.75))
    u.pitch = Math.max(0.4, Math.min(2, base + pr[1]))
    u.volume = kid ? 0.9 : 1
    u.onstart = () => { speaking.value = true; resetListen(); stopRec() }
    u.onend = u.onerror = () => {
      speaking.value = false
      mutedUntil = Date.now() + 900
      resetListen()
      if (callOn.value) setTimeout(() => { if (callOn.value && !speaking.value) startRec() }, 500)
    }
    speechSynthesis.speak(u)
  } catch (e) { speaking.value = false }
}
function stopSpeaking() {
  try { speechSynthesis.cancel() } catch (e) { /* ignore */ }
  speaking.value = false
  mutedUntil = Date.now() + 600
}
function testVoice(c) {
  curEmo.value = 'happy'
  speak(c === 'mia' ? "Hi, I'm Mia. Let's practice English together!" : "Hey, I'm Leo. Ready to chat whenever you are!", c, 'happy')
}
function replay(m) { curEmo.value = m.emo || 'happy'; speak(m.t, null, curEmo.value) }

function showSticker(kind) {
  if (!kind) return
  stk.kind = kind
  stk.n += 1
  clearTimeout(stkTimer)
  stkTimer = setTimeout(() => { stk.kind = '' }, 3400)
}

/* ---------- talking to the FastAPI backend ---------- */
function errCopy(e) {
  const status = e && (e.statusCode || e.status || (e.response && e.response.status))
  const d = e && e.data && typeof e.data.detail === 'string' ? e.data.detail : ''
  if (status === 429) return 'Too many requests. Please wait a moment and try again.'
  if (status === 500) return 'The server is not set up correctly. ' + d
  if (status === 502) return 'The AI could not answer right now. ' + d
  if (status === 422) return 'The server did not understand that message. Try again.'
  return 'Cannot reach the server. If it was asleep it may need a minute, then try again.'
}

async function submit(text, fromTyping, stickerKind) {
  text = (text || '').trim()
  if (!text || busy.value) return
  resetListen()
  stopSpeaking()
  const c = S.char
  const list = msgs[c]
  const um = { r: 'u', t: text }
  if (stickerKind) um.stk = stickerKind
  list.push(um)
  you.value = stickerKind ? `You sent a ${STK_LABEL[stickerKind]} sticker` : `You: ${text}`
  say.value = ''; trans.value = ''; fb.value = null
  busy.value = true; slow.value = false
  clearTimeout(slowTimer)
  slowTimer = setTimeout(() => { slow.value = true }, 6000)
  ctl = new AbortController()
  const messages = list.slice(-14).map((m) => (m.r === 'u' ? { role: 'user', content: m.t } : { role: 'assistant', content: m.raw || m.t }))
  try {
    const res = await $fetch(`${API}/api/chat`, {
      method: 'POST',
      body: { char: c, level: S.level, mode: S.mode, tip_lang: S.tipLang, messages },
      signal: ctl.signal,
      timeout: 70000,
    })
    const am = { r: 'a', t: res.reply, uz: res.uz, raw: res.raw, emo: res.emo || 'happy', stk: res.stk || '' }
    um.fix = res.fix || ''
    um.tip = res.tip || ''
    list.push(am)
    clearTimeout(slowTimer); slow.value = false; busy.value = false; ctl = null
    say.value = am.t; trans.value = am.uz
    fb.value = stickerKind ? null : (um.fix ? { fix: um.fix, tip: um.tip } : null)
    curEmo.value = am.emo
    if (am.stk) showSticker(am.stk)
    speak(am.t, c, am.emo)
  } catch (e) {
    clearTimeout(slowTimer); slow.value = false; busy.value = false; ctl = null
    const i = list.indexOf(um)
    if (i > -1) list.splice(i, 1)
    you.value = ''
    if (fromTyping) typed.value = text
    const aborted = e && (e.name === 'AbortError' || /aborted/i.test(String(e && e.message)))
    if (!aborted) showNote(errCopy(e))
  }
}
function typedSend() {
  const t = typed.value.trim()
  if (!t || busy.value) return
  typed.value = ''
  submit(t, true)
}
function sendSticker(k) { submit(`(I sent you a ${STK_LABEL[k]} sticker)`, false, k) }

/* ---------- the call: browser speech recognition ---------- */
function ignoring() { return !callOn.value || busy.value || speaking.value || Date.now() < mutedUntil }
function resetListen() { committed = ''; partial = ''; clearTimeout(silTimer); silTimer = null }
function arm() { clearTimeout(silTimer); silTimer = setTimeout(flush, S.sil) }
function flush() {
  silTimer = null
  if (ignoring()) return
  const text = (committed + (partial ? ' ' + partial : '')).replace(/\s+/g, ' ').trim()
  if (!text) return
  committed = ''; partial = ''
  submit(text, false)
}
function liveCaption() {
  const t = (committed + (partial ? ' ' + partial : '')).replace(/\s+/g, ' ').trim()
  you.value = t ? `You: ${t}` : ''
}
function stopRec() {
  if (!rec) return
  const r = rec
  rec = null
  r.onend = null; r.onerror = null; r.onresult = null
  try { r.abort() } catch (e) { /* ignore */ }
}
function startRec() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SR || !callOn.value || speaking.value) return
  stopRec()
  const r = new SR()
  rec = r
  r.continuous = true
  r.interimResults = true
  r.lang = (MIC_LANGS.find((l) => l.id === S.micLang) || MIC_LANGS[0]).code
  r.onresult = (e) => {
    if (ignoring()) return
    let fin = ''
    let part = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i]
      if (res.isFinal) fin += res[0].transcript + ' '
      else part += res[0].transcript
    }
    if (fin) committed = (committed + ' ' + fin).trim()
    partial = part.trim()
    liveCaption()
    if (committed || partial) arm()
  }
  r.onerror = (e) => {
    const err = e && e.error
    if (err === 'not-allowed' || err === 'service-not-allowed') {
      endCall()
      showNote('Microphone access was not allowed. Allow it in the browser address bar, or type instead.')
    } else if (err === 'language-not-supported') {
      endCall()
      showNote('The microphone does not support this language in your browser. Pick another.')
    } else if (err === 'audio-capture') {
      endCall()
      showNote('No microphone was found.')
    }
  }
  r.onend = () => {
    if (rec !== r) return
    rec = null
    if (callOn.value && !speaking.value) setTimeout(() => { if (callOn.value && !speaking.value && !rec) startRec() }, 250)
  }
  try { r.start() } catch (e) { /* already started */ }
}
function startCall() {
  if (!micOk.value) { showNote('Voice calls need Chrome, Edge or Safari. You can type instead.'); return }
  callOn.value = true
  resetListen()
  mutedUntil = 0
  const list = msgs[S.char]
  if (list.length === 1 && list[0].r === 'a') {
    curEmo.value = list[0].emo || 'happy'
    say.value = list[0].t; trans.value = list[0].uz; you.value = ''
    showSticker(list[0].stk)
    if (ttsOk.value) speak(list[0].t, null, curEmo.value)
    else startRec()
  } else {
    startRec()
  }
}
function endCall() {
  callOn.value = false
  resetListen()
  stopRec()
  if (ctl) { try { ctl.abort() } catch (e) { /* ignore */ } }
  stopSpeaking()
  you.value = ''
}
function setMicLang(id) {
  S.micLang = id
  if (callOn.value && !speaking.value) startRec()
}

/* ---------- misc ---------- */
function pickChar(c) {
  if (callOn.value || busy.value || c === S.char) return
  stopSpeaking()
  S.char = c
  you.value = ''; say.value = ''; trans.value = ''; fb.value = null
}
function resetChat() {
  if (busy.value) return
  stopSpeaking()
  msgs[S.char] = [greeting(S.char)]
  you.value = ''; say.value = ''; trans.value = ''; fb.value = null
}

onMounted(() => {
  ttsOk.value = 'speechSynthesis' in window
  micOk.value = !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  if (ttsOk.value) {
    const fill = () => { voices.value = enVoices() }
    fill()
    try { speechSynthesis.onvoiceschanged = fill } catch (e) { /* ignore */ }
  } else {
    showNote('This browser cannot speak replies. They will appear as text.')
  }
  if (!micOk.value) {
    showType.value = true
    showNote('Voice calls need Chrome, Edge or Safari. For now you can type your messages.')
  }
  // Wake up a sleeping free server early, so the first reply is not slow.
  $fetch(`${API}/health`, { timeout: 60000 }).catch(() => {})
})
onBeforeUnmount(() => { endCall() })
</script>
