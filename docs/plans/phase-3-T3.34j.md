# Rencana T3.34j — antrian & prioritas suara (CR-018 butir 4)

Sumber: PRD FR-8 "Antrian & prioritas (CR-018)"; `docs/CHANGE_REQUESTS.md` CR-018 analisis (4).

## Aturan (satu kanal, `services/speech.ts`)

`speak(text, locale, onword?, kind = 'instruction')`, `kind` = `instruction` > `result` > `name`.

- Diam → langsung dibaca.
- Prioritas baru lebih tinggi → memotong yang sedang dibaca.
- Sama: `instruction` (🔊 ditekan ulang) dan `name` (ketukan benda beruntun) memulai ulang; `result` **menunggu** (satu slot, kalimat terbaru menang) → ketukan beruntun tidak memotong kalimat hasil.
- Lebih rendah: `result` menunggu sampai selesai; `name` dibuang (tidak memotong, tidak basi).
- "Sedang dibaca" = ada item aktif **dan** `speechSynthesis.speaking` (perangkat yang tak mengirim `end` tidak mengunci kanal).
- Event `end`/`error` milik utterance yang sudah dipotong diabaikan (cek identitas item).
- `stopSpeaking()` mengosongkan antrian juga. `currentSpeech()` = id item aktif.

## Sambungan

- `routes/Explore.svelte`: instruksi dibaca **sekali** saat layar siap (`untrack(stepText)`), bukan tiap langkah; kalimat hasil + `host.speak` = `result`; `thingVoice.say` = `name`.
- `SpeakButton`: `onDestroy` hanya menghentikan suara yang ia mulai sendiri (audit: tombol hasil hilang saat `celebrate()` memotong kalimat hasil terakhir).
- `QuestionPrompt`, `Home`: tetap default `instruction` (tidak ada baca ganda: auto-baca + 🔊 = mulai ulang, tidak menumpuk).

## TDD

Merah dulu: `speech.test.ts` (antrian), `SpeakButton` (unmount), `Explore.component.test.ts` (instruksi 1×).
