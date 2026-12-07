// Illustrated characters and stickers (plain SVG strings). Nuxt auto-imports these.
export const EMOS = ["neutral", "happy", "laugh", "surprised", "curious", "thinking", "sad", "love", "excited", "proud", "sorry"]
export const STKS = ["heart", "star", "thumbs", "party", "sparkle", "question", "bulb", "haha"]
export const STK_LABEL = { heart: "heart", star: "star", thumbs: "thumbs-up", party: "party", sparkle: "sparkle", question: "question mark", bulb: "idea", haha: "haha" }

const SKIN = { mia: "#F0C7A0", leo: "#EBBF98" }, HAIR = { mia: "#3A2218", leo: "#2B1D16" };
var INK = "#2B1B16", MOUTH = "#8B2E3A", TONGUE = "#F0707F";
var EM = {
  neutral:   { e: "open",  b: "n",  m: "smile" },
  attentive: { e: "open",  b: "r1", m: "smile" },
  happy:     { e: "arc",   b: "n",  m: "big", ch: 1 },
  laugh:     { e: "arc",   b: "r",  m: "big", ch: 1, tear: "joy" },
  surprised: { e: "big",   b: "r2", m: "o" },
  curious:   { e: "open",  b: "q",  m: "smile", look: [3, -1] },
  thinking:  { e: "open",  b: "q",  m: "think", look: [-4, -4] },
  sad:       { e: "open",  b: "s",  m: "frown", tear: "sad" },
  love:      { e: "heart", b: "n",  m: "smile", ch: 1 },
  excited:   { e: "big",   b: "r",  m: "big", ch: 1 },
  proud:     { e: "arc",   b: "r1", m: "big", ch: 1, up: 1 },
  sorry:     { e: "open",  b: "s",  m: "flat", sweat: 1 }
};
function eyeOpen(x, sz, lx, ly, lash, flip) {
  var s = '<g class="blink"><ellipse cx="' + x + '" cy="102" rx="' + (9 * sz) + '" ry="' + (11 * sz) + '" fill="#fff" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<circle cx="' + (x + lx) + '" cy="' + (104 + ly) + '" r="' + (6 * sz) + '" fill="' + INK + '"/>' +
    '<circle cx="' + (x + lx + 2) + '" cy="' + (101 + ly) + '" r="' + (2 * sz) + '" fill="#fff"/></g>';
  if (lash) { var d = flip ? 1 : -1; s += '<path d="M' + (x + d * 9) + ' 96 L' + (x + d * 14) + ' 91 M' + (x + d * 10) + ' 101 L' + (x + d * 16) + ' 99" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round" fill="none"/>'; }
  return s;
}
function eyeArc(x) { return '<path d="M' + (x - 9) + ' 106 Q' + x + ' 92 ' + (x + 9) + ' 106" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>'; }
function eyeHeart(x) { return '<path class="blink" d="M' + x + ' 114 C' + (x - 17) + ' 102 ' + (x - 9) + ' 90 ' + x + ' 98 C' + (x + 9) + ' 90 ' + (x + 17) + ' 102 ' + x + ' 114Z" fill="#E8456F"/>'; }
function brow(d, hair) { return '<path d="' + d + '" fill="none" stroke="' + hair + '" stroke-width="4.5" stroke-linecap="round"/>'; }
var BROWS = {
  n:  ["M70 88 Q80 83 90 88", "M110 88 Q120 83 130 88"],
  r:  ["M70 83 Q80 78 90 83", "M110 83 Q120 78 130 83"],
  r1: ["M70 85 Q80 80 90 85", "M110 85 Q120 80 130 85"],
  r2: ["M70 79 Q80 73 90 79", "M110 79 Q120 73 130 79"],
  q:  ["M70 81 Q80 75 90 82", "M110 88 Q120 83 130 88"],
  s:  ["M70 93 Q80 89 90 84", "M110 84 Q120 89 130 93"]
};
function mouth(kind, talking, wide) {
  if (talking) { var rx = wide ? 10 : 8; return '<g class="talkm"><ellipse cx="100" cy="128" rx="' + rx + '" ry="7.5" fill="' + MOUTH + '"/><ellipse cx="100" cy="132" rx="' + (rx - 3) + '" ry="3" fill="' + TONGUE + '"/></g>'; }
  var st = 'fill="none" stroke="#7A2E2E" stroke-width="3.6" stroke-linecap="round"';
  switch (kind) {
    case "big": return '<path d="M84 121 Q100 147 116 121 Q100 126 84 121Z" fill="' + MOUTH + '"/><path d="M86 122 Q100 127 114 122 L113 125.5 Q100 130 87 125.5Z" fill="#fff"/><ellipse cx="100" cy="135" rx="7" ry="4" fill="' + TONGUE + '"/>';
    case "o": return '<ellipse cx="100" cy="129" rx="6" ry="8" fill="' + MOUTH + '"/>';
    case "frown": return '<path d="M89 133 Q100 122 111 133" ' + st + '/>';
    case "flat": return '<path d="M90 129 Q95 125 100 129 Q105 133 110 128" ' + st + '/>';
    case "think": return '<path d="M92 128 Q102 124 112 129" ' + st + '/>';
    default: return '<path d="M88 124 Q100 135 112 124" ' + st + '/>';
  }
}
export function avatarMarkup(c, emo, talking) {
  var k = EM[emo] || EM.neutral, skin = SKIN[c], hair = HAIR[c], o = [], sad = (emo === "sad" || emo === "sorry");
  // body
  o.push('<g class="bodyg">');
  o.push('<path d="M36 205 C36 162 64 148 100 148 C136 148 164 162 164 205Z" style="fill:var(--' + c + ')"/>');
  o.push('<rect x="88" y="130" width="24" height="26" rx="11" fill="' + skin + '"/>');
  if (c === "mia") {
    o.push('<path d="M80 149 L100 172 L120 149Z" fill="#fff"/><circle cx="100" cy="184" r="3.2" fill="#fff" opacity=".8"/><circle cx="100" cy="196" r="3.2" fill="#fff" opacity=".8"/>');
  } else {
    o.push('<path d="M74 151 Q100 180 126 151" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/><path d="M92 170 L92 188M108 170 L108 188" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>');
  }
  o.push('</g>');
  // head
  o.push('<g class="headg"' + (k.up ? ' transform="translate(0,-3)"' : '') + '>');
  if (c === "mia") {
    var back = [[44,86,18],[38,108,17],[42,130,16],[54,148,14],[156,86,18],[162,108,17],[158,130,16],[146,148,14],[58,56,20],[80,44,22],[100,40,22],[120,44,22],[142,56,20],[46,70,18],[154,70,18]];
    back.forEach(function (p) { o.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + hair + '" stroke="#5B3A2A" stroke-width="1.6"/>'); });
  }
  o.push('<circle cx="52" cy="104" r="9" fill="' + skin + '"/><circle cx="148" cy="104" r="9" fill="' + skin + '"/>');
  o.push('<ellipse cx="100" cy="100" rx="46" ry="50" fill="' + skin + '"/>');
  // cheeks, freckles, nose
  o.push('<ellipse cx="68" cy="120" rx="8.5" ry="5.5" fill="#F58C9C" opacity="' + (k.ch ? 0.6 : 0.28) + '"/><ellipse cx="132" cy="120" rx="8.5" ry="5.5" fill="#F58C9C" opacity="' + (k.ch ? 0.6 : 0.28) + '"/>');
  if (c === "leo") o.push('<g fill="#D39A74"><circle cx="63" cy="113" r="1.7"/><circle cx="70" cy="115" r="1.7"/><circle cx="64" cy="119" r="1.7"/><circle cx="137" cy="113" r="1.7"/><circle cx="130" cy="115" r="1.7"/><circle cx="136" cy="119" r="1.7"/></g>');
  o.push('<path d="M98 112 Q100 115.5 102 112" stroke="#C98F6A" stroke-width="2.2" fill="none" stroke-linecap="round"/>');
  // eyes
  var lk = k.look || [0, 0], lash = c === "mia";
  if (k.e === "arc") o.push(eyeArc(80) + eyeArc(120));
  else if (k.e === "heart") o.push(eyeHeart(80) + eyeHeart(120));
  else { var sz = k.e === "big" ? 1.22 : 1; o.push(eyeOpen(80, sz, lk[0], lk[1], lash, false) + eyeOpen(120, sz, lk[0], lk[1], lash, true)); }
  // brows
  var bw = BROWS[k.b] || BROWS.n; o.push(brow(bw[0], hair) + brow(bw[1], hair));
  // mouth
  o.push(mouth(k.m, talking, k.m === "big" || emo === "excited" || emo === "laugh"));
  // tears and sweat
  if (k.tear === "joy") o.push('<path d="M62 112 Q58 119 62 123 Q66 119 62 112Z" fill="#7EC8F2"/><path d="M138 112 Q134 119 138 123 Q142 119 138 112Z" fill="#7EC8F2"/>');
  if (k.tear === "sad") o.push('<path d="M72 114 Q67 123 72 128 Q77 123 72 114Z" fill="#7EC8F2"/>');
  if (k.sweat) o.push('<path d="M146 66 Q140 77 146 83 Q152 77 146 66Z" fill="#9ED8F5"/>');
  // front hair
  if (c === "mia") {
    var front = [[64,64,14],[82,58,14],[100,55,14],[118,58,14],[136,64,14],[55,80,11],[145,80,11]];
    front.forEach(function (p) { o.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + hair + '" stroke="#5B3A2A" stroke-width="1.6"/>'); });
    o.push('<path d="M136 44 L156 34 L156 56Z M136 44 L116 34 L116 56Z" style="fill:var(--mia)"/><circle cx="136" cy="45" r="6" style="fill:var(--mia)" stroke="#fff" stroke-width="2"/>');
  } else {
    o.push('<path d="M52 98 C48 58 70 42 100 42 C130 42 152 58 148 98 C142 80 130 72 114 70 C100 68 80 72 70 80 C62 85 56 91 52 98Z" fill="' + hair + '"/><path d="M82 46 L90 26 L102 44Z M102 44 L116 28 L122 48Z" fill="' + hair + '"/>');
  }
  o.push('</g>');
  return o.join("");
}

/* ---------- stickers ---------- */
export function stickerSVG(kind) {
  var b = '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
  var g = {
    heart: '<path d="M32 57 C7 39 5 17 20 11 C27 8 32 13 32 19 C32 13 37 8 44 11 C59 17 57 39 32 57Z" fill="#F0476F" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M17 21 C19 16 24 15 27 17" stroke="#fff" stroke-width="3.2" stroke-linecap="round" fill="none" opacity=".75"/>',
    star: '<polygon points="32,5 40,24 60,25 44,38 49,58 32,46 15,58 20,38 4,25 24,24" fill="#FFC933" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><polygon points="32,15 36,26 47,27 38,34 41,45 32,39" fill="#FFE27A" opacity=".8"/>',
    thumbs: '<rect x="5" y="28" width="12" height="29" rx="3" fill="#4D86F0" stroke="#fff" stroke-width="2.5"/><path d="M20 31 L31 9 C36 7 41 12 39 19 L37 26 L54 26 C59 26 60 32 57 35 C60 38 58 43 55 44 C57 47 55 51 52 52 C53 56 50 58 46 58 L20 58Z" fill="#F5C58E" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>',
    party: '<path d="M8 57 L22 24 L41 43Z" fill="#FF8C42" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 44 L28 36 M18 52 L34 42" stroke="#FFD84D" stroke-width="3" stroke-linecap="round"/><circle cx="38" cy="15" r="3.5" fill="#4D86F0"/><circle cx="51" cy="26" r="3.5" fill="#F0476F"/><circle cx="53" cy="10" r="3" fill="#3DCB8B"/><circle cx="29" cy="9" r="3" fill="#FFC933"/><path d="M36 28 Q46 20 52 36 M30 22 Q34 12 44 12" stroke="#F0476F" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    sparkle: '<path d="M30 6 C32 22 40 30 56 32 C40 34 32 42 30 58 C28 42 20 34 4 32 C20 30 28 22 30 6Z" fill="#FFD84D" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M50 6 C51 12 53 14 59 15 C53 16 51 18 50 24 C49 18 47 16 41 15 C47 14 49 12 50 6Z" fill="#FFC933" stroke="#fff" stroke-width="1.5"/>',
    question: '<circle cx="32" cy="32" r="27" fill="#19B5A5" stroke="#fff" stroke-width="3"/><text x="32" y="45" text-anchor="middle" font-size="38" font-weight="700" font-family="Bricolage Grotesque, Segoe UI, sans-serif" fill="#fff">?</text>',
    bulb: '<circle cx="32" cy="26" r="15" fill="#FFD84D" stroke="#fff" stroke-width="3"/><rect x="25" y="40" width="14" height="8" rx="3" fill="#9AA7AD" stroke="#fff" stroke-width="2"/><rect x="27" y="49" width="10" height="5" rx="2.5" fill="#7C8A91"/><path d="M32 4 V-1 M10 26 H4 M54 26 H60 M16 10 L12 6 M48 10 L52 6" stroke="#FFC933" stroke-width="3" stroke-linecap="round"/><path d="M26 28 Q32 36 38 28" stroke="#E0A800" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    haha: '<path d="M8 10 H56 Q60 10 60 14 V38 Q60 42 56 42 H30 L18 54 L20 42 H8 Q4 42 4 38 V14 Q4 10 8 10Z" fill="#fff" stroke="#1F2A30" stroke-width="3" stroke-linejoin="round"/><text x="32" y="24" text-anchor="middle" font-size="13" font-weight="700" font-family="Bricolage Grotesque, Segoe UI, sans-serif" fill="#F0476F">HA</text><text x="32" y="38" text-anchor="middle" font-size="13" font-weight="700" font-family="Bricolage Grotesque, Segoe UI, sans-serif" fill="#F0476F">HA!</text>'
  };
  return b + (g[kind] || g.sparkle) + "</svg>";
}
