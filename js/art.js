'use strict'
const heart='<path d="M0 10C-24-4-7-15 0-6C8-16 22-4 0 10Z" fill="#ff94ac" stroke="#cf627d" stroke-width="2"/>'
const sparkle='<path d="M0-15Q2-2 11 0Q2 2 0 15Q-2 2-11 0Q-2-2 0-15Z" fill="#ffe38b" stroke="#dfa451" stroke-width="2"/>'

function sticker(k){
 const boxes=['286 198 287 330','581 191 279 337','0 119 280 410']
 return `<svg aria-hidden="true" class="mini" viewBox="${boxes[k]}" overflow="hidden"><g clip-path="url(#solo${k})"><use href="#trio"/></g></svg>`
}
const art=`<svg class="art" viewBox="-45 65 950 500" role="img" aria-label="Usagi, Chiikawa và Hachiware">
<use href="#trio"/>
<g transform="translate(311 146) rotate(-15) scale(2.2)">${heart}</g>
<g transform="translate(591 175) rotate(15) scale(1.6)">${heart}</g>
<g transform="translate(515 119) scale(2)">${sparkle}</g>
<g transform="translate(788 144) scale(1.6)">${sparkle}</g>
<g transform="translate(194 171) scale(1.6)">${sparkle}</g>
</svg>`
