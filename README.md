# Overframe Card Generator

Create custom Yu-Gi-Oh Overframe Card.<br>
For English Description, find icon copilot on this github page or use your prefered translation method/tool.<br>
<br>
Hasil kartu berukuran 1200 px (lebar) x 1750 px (tinggi) dalam mode crop karakter. Ukuran akan menyesuaikan karakter jika menggunakan mode tanpa crop karakter.<br>

## Cara Penggunaan
Kunjungi : [KAL Overframe Card Generator](https://tawakaltakwa.github.io/KAL-Overframe-Card-Generator/)

Persiapkan 2 gambar, 1 untuk background dan 1 untuk foreground character dengan latar transparan. Jika menggunakan 1 gambar, ditempatkan di background dan sembunyikan character.
Untuk Rush Duel Combined Maximum menggunakan 1 background dan 3 foreground karakter untuk  [L], Center, dan [R].

## Contoh Hasil

1. Generic Full Frame & Character Fit/Crop: Frame mirip kartu aslinya.
<img src="contoh-hasil/angling-dharma1.png" width=400>
2. Simple Half Frame & Character Fit/Crop: Frame ini cocok kalau ingin latarnya juga terlihat lebih banyak.
<img src="contoh-hasil/angling-dharma2.png" width=400>
3. Generic Full Frame & Character tanpa Crop: Karakter tidak di crop, jadi seluruh karakter akan terlihat dan bisa lebih besar dari ukuran frame kartu.
<img src="contoh-hasil/angling-dharma3.png" width=480>
4. Simple Half Frame & Character tanpa Crop.
<img src="contoh-hasil/angling-dharma4.png" width=480>

## Bagaimana Ini Dibuat?

- Icon seperti <img src="gambar/LIGHT.svg" height="20"> <img src="gambar/DARK.svg" height="20"> <img src="gambar/WATER.svg" height="20"> <img src="gambar/FIRE.svg" height="20"> <img src="gambar/EARTH.svg" height="20"> <img src="gambar/WIND.svg" height="20">  <img src="gambar/CG_Star.svg" height="20"> <img src="gambar/Rank_Star.svg" height="20"> di ambil dari [Yu-Gi-Oh! Wiki Fandom](https://yugipedia.com/wiki/File:DARK.svg).
- Latar Kartu tekstur polos di generate menggunakan gemini AI, kemudian di edit menggunakan GIMP untuk membuat lubang kotak tengah atau penyesuaian lain.
- Frame textbox hasil crop dari screenshot Master Duel dan beberapa gambar random di web, di upscale terlebih dahulu.
- Saya hanya punya konsep, kebanyakan kode di generate di Antigravity, sebagian kecil saya coba di generate di Devin.
- Ukuran dan Koordinat penempatan komponen seperti teks atau icon yang agak rancu saya coba edit manual agar terlihat lebih pantas.
- [Cinzel](https://fonts.google.com/specimen/Cinzel?preview.script=Latn) -  Font yang digunakan untuk Nama Kartu, Type, ATK/DEF, dan beberapa teks lainnya.
- [Lustria](https://fonts.google.com/specimen/Lustria?preview.script=Latn) - Font yang digunakan di teks effect/lore kartu.
- [YGO Number Font](https://www.deviantart.com/alanmac95/art/Yugioh---Number's-Font-544970787) - font angka yang digunakan di Number Card Name di preset XYZ.
- [Popstar](https://www.ffonts.net/popstarregular.font) - font Popstar yang digunakan di Link Monster Rating. Di rush monster digunakan juga untuk angka level, ATK, DEF, dan MAXIMUM ATK.

## Lainnya

Yu-Gi-Oh! is a trademark of Shueisha and Konami. This fan project is not affiliated with or endorsed by Shueisha or Konami.