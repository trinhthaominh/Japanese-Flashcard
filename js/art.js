'use strict'
const heart='<path d="M0 10C-24-4-7-15 0-6C8-16 22-4 0 10Z" fill="#ff94ac" stroke="#cf627d" stroke-width="2"/>'
const sparkle='<path d="M0-15Q2-2 11 0Q2 2 0 15Q-2 2-11 0Q-2-2 0-15Z" fill="#ffe38b" stroke="#dfa451" stroke-width="2"/>'

// images/stickers.webp is a grid of 220px cells, 8 per row. ?v= skips a cached older grid.
const stickerCount=52
const stickerOrder=shuffle([...Array(stickerCount).keys()])
const stickerCell=n=>`<image href="images/stickers.webp?v=2" width="1760" height="1540" x="${-(n%8)*220}" y="${-Math.floor(n/8)*220}"/>`
function sticker(k){
 return `<svg aria-hidden="true" class="mini" viewBox="0 0 220 220" overflow="hidden">${stickerCell(stickerOrder[k%stickerCount])}</svg>`
}
// A deck keeps its cover sticker in deck.cover, so it survives reloads, deletions and backups.
function coverSticker(n){return `<svg aria-hidden="true" class="mini" viewBox="0 0 220 220" overflow="hidden">${stickerCell(n)}</svg>`}
// Gives every deck without a cover a random one, avoiding covers already in use.
function ensureCovers(s){let changed=false,used=new Set(s.decks.map(d=>d.cover))
 for(let d of s.decks){if(Number.isInteger(d.cover)&&d.cover>=0&&d.cover<stickerCount)continue
 let free=stickerOrder.filter(n=>!used.has(n))
 d.cover=free.length?free[Math.floor(Math.random()*free.length)]:Math.floor(Math.random()*stickerCount)
 used.add(d.cover);changed=true}
 return changed}
const art=`<svg class="art" viewBox="-45 65 950 500" role="img" aria-label="Usagi, Chiikawa và Hachiware">
<use href="#trio"/>
<g transform="translate(311 146) rotate(-15) scale(2.2)">${heart}</g>
<g transform="translate(591 175) rotate(15) scale(1.6)">${heart}</g>
<g transform="translate(515 119) scale(2)">${sparkle}</g>
<g transform="translate(788 144) scale(1.6)">${sparkle}</g>
<g transform="translate(194 171) scale(1.6)">${sparkle}</g>
</svg>`
