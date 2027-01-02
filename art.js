// Bounds for individual stickers in the three illustration sheets.
const stickerFrames=[
 [10,16,316,318],[322,12,616,310],[621,14,927,317],[930,12,1252,315],
 [5,323,323,625],[325,314,608,626],[611,318,932,626],[935,317,1240,625],
 [9,628,302,937],[304,630,615,936],[618,638,926,935],[936,630,1245,937],
 [10,942,311,1252],[313,946,614,1253],[616,940,925,1253],[927,942,1251,1253],
 [8,13,300,311],[305,12,612,308],[637,24,927,303],[937,14,1254,312],
 [5,318,303,622],[319,320,619,620],[623,322,936,614],[940,321,1253,619],
 [6,638,309,926],[316,634,615,930],[621,631,923,933],[936,638,1253,930],
 [0,940,307,1254],[310,940,617,1253],[621,938,922,1254],[930,940,1254,1252],
 [21,20,314,326],[321,26,616,315],[634,32,933,324],[942,29,1241,321],
 [10,341,320,628],[330,337,613,628],[623,330,926,624],[935,338,1241,627],
 [0,641,315,920],[317,635,619,919],[623,639,929,935],[936,631,1253,934]
];
const ribbons=[
 'M-20 85Q52 128 86 82C119 34 57 30 66 71S175 116 197 72S304 18 294 72S227 107 268 59S364 34 414 52',
 'M-25 29C23 90 122 87 102 44S34 67 98 99S217 35 259 41S323 106 284 106S289 50 413 88',
 'M-15 99C44 100 23 17 79 34S97 110 154 92S240 11 280 62S374 100 401 55',
 'M-16 65Q33 7 79 67T173 68T263 68T353 68T445 68',
 'M-25 92Q62 110 97 63C121 14 46 28 82 78S197 31 249 64S291 130 315 87S351 57 409 88',
 'M-15 27C73 6 33 102 93 94S178 8 248 49S329 105 329 75S263 77 337 99S390 57 405 61'
];
function illustration(i) {
 // Courses without a hand-drawn sticker show their icon on a tile.
 const [x,y,r,b]=stickerFrames[i]||[0,0,1,1], w=r-x,h=b-y, size=Math.max(w,h);
 const star='<path d="M0 -10Q1.4 -1.5 9 0Q1.4 1.5 0 10Q-1.4 1.5 -9 0Q-1.4 -1.5 0 -10Z"/>';
 const side=i%2?1:-1;
 const tile=`<div class="drawing" aria-hidden="true"><div class="tile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[domains[i].icon]||''}</svg></div></div>`;
 return `<svg aria-hidden="true" class="ribbon" viewBox="0 0 380 126" preserveAspectRatio="xMidYMid slice" fill="none">
 <path d="${ribbons[i%6]}" stroke="var(--accent)" stroke-linecap="round" stroke-width="2.4" stroke-dasharray="${i%3===2?'6 7':'5 7'}"/>
 <g transform="translate(${88+(i%4)*6} ${46+side*16}) rotate(-10)" fill="#fff" stroke="var(--ink)" stroke-width="1.6">${star}</g>
 <g transform="translate(${283-(i%3)*6} ${67-side*14}) rotate(12) scale(.86)" fill="#fff" stroke="var(--ink)" stroke-width="1.8">${star}</g>
 <circle cx="57" cy="${side>0?32:94}" r="4" fill="var(--accent)"/>
 <circle cx="324" cy="90" r="3.5" fill="var(--accent)"/>
 </svg>
 ${stickerFrames[i]?`<div class="drawing" aria-hidden="true"><div class="sticker" style="width:${w/size*100}%;height:${h/size*100}%;background-image:url(stickers-${Math.floor(i/16)}.png);background-size:${1254/w*100}% ${1254/h*100}%;background-position:${x/(1254-w)*100}% ${y/(1254-h)*100}%"></div></div>`:tile}`
}
