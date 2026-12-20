# AI Boy Shotcheck

A small, offline timeline checker based on the shot-list format used in AI Boy Longform. Catch missing frames and overlapping shots before spending time rendering an animation. This is a standalone tool, not the complete AI Boy renderer or production project.

## Quick start

Requires Node.js 18 or later. No downloads, API keys or dependencies are required after acquiring this repository.

```sh
node shotcheck.mjs examples/shots.json
node --test shotcheck.test.mjs
```

Run the checker on your own shot list: `node shotcheck.mjs path/to/shots.json`. The root is a JSON object with a positive `duration` in seconds and an ordered `shots` array. Each shot needs a unique `id`, a `start` and an `end`. Shots must cover 0 to duration without gaps or overlaps. Additional fields (for example a transition or Thai scene note) are left alone. This checker does not interpret effect or transition settings.

Exit status: 0 for valid input, 1 for a timeline error, 2 for file, JSON or usage errors. The sample is fictional. Nothing is uploaded and no animation, audio, assets, or original project history are included.

## ภาษาไทย

ก่อนเรนเดอร์ นำไฟล์ `story/shots.json` มาตรวจได้เลย เครื่องมือจะชี้ว่าช็อตไหนซ้ำ เหลื่อม มีช่วงว่าง หรือจบไม่ตรงกับความยาวคลิป ไม่ต้องต่อบัญชี AI หรืออัปโหลดไฟล์
