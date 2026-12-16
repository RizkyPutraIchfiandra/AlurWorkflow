import asyncio
import json
import pathlib
import subprocess

import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "voiceover"
OUT.mkdir(parents=True, exist_ok=True)

NARRATOR = "id-ID-GadisNeural"
KURI = "id-ID-ArdiNeural"

SCENES = [
    {
        "id": "01-intro",
        "voice": KURI,
        "rate": "+10%",
        "pitch": "+18Hz",
        "text": "Halo! Aku Kuri, kurir pengajuanmu. Ayo bawa permintaan sampai ke tangan yang tepat!",
    },
    {
        "id": "02-problem",
        "voice": NARRATOR,
        "rate": "+10%",
        "pitch": "+0Hz",
        "text": "Maya baru saja mengajukan pembelian monitor senilai dua belas juta rupiah. Tapi siapa yang harus menyetujui, dan berapa batas waktunya?",
    },
    {
        "id": "03-form",
        "voice": NARRATOR,
        "rate": "+10%",
        "pitch": "+0Hz",
        "text": "Di Alur, Maya mengisi formulir, lalu langsung melihat jalur persetujuan: Supervisor, Manajer, lalu Direktur. Semuanya jelas sebelum dikirim.",
    },
    {
        "id": "04-rule",
        "voice": NARRATOR,
        "rate": "+10%",
        "pitch": "+0Hz",
        "text": "Alur membaca aturan perusahaan. Sampai sepuluh juta, cukup Supervisor dan Manajer. Satu rupiah lebih, Direktur ikut memutuskan. Aturan lama tetap menempel pada pengajuan lama.",
    },
    {
        "id": "05-approve",
        "voice": NARRATOR,
        "rate": "+10%",
        "pitch": "+0Hz",
        "text": "Kuri mengantar pengajuan ke Andi, Supervisor, dengan tenggat dua puluh empat jam. Lalu Sari, Manajer, empat puluh delapan jam. Karena di atas sepuluh juta, lanjut ke Hendra, Direktur, tujuh puluh dua jam. Semua keputusan tercatat.",
    },
    {
        "id": "06-revision",
        "voice": NARRATOR,
        "rate": "+10%",
        "pitch": "+0Hz",
        "text": "Kalau perlu revisi, Manajer menulis alasan, dan pengajuan kembali ke Supervisor setelah diperbaiki. Admin juga bisa mengalihkan tugas tanpa mengubah tenggat.",
    },
    {
        "id": "07-finance",
        "voice": NARRATOR,
        "rate": "+10%",
        "pitch": "+0Hz",
        "text": "Setelah persetujuan akhir, Nisa di Finance menerima satu notifikasi, lengkap dengan nominal, lampiran, dan riwayat. Tanpa perlu menyetujui lagi.",
    },
    {
        "id": "08-design",
        "voice": NARRATOR,
        "rate": "+10%",
        "pitch": "+0Hz",
        "text": "Admin bebas mengatur tahap, tenggat, kolom, dan batas nominal di Desain alur. Geser, atur, pratinjau, lalu terbitkan versi baru.",
    },
    {
        "id": "09-report",
        "voice": NARRATOR,
        "rate": "+10%",
        "pitch": "+0Hz",
        "text": "Semua pengajuan masuk ke Ringkasan, siap diunduh sebagai Excel atau PDF.",
    },
    {
        "id": "10-outro",
        "voice": KURI,
        "rate": "+10%",
        "pitch": "+18Hz",
        "text": "Alur! Lacak tiap pengajuan, dari diajukan sampai disetujui. Coba demonya sekarang!",
    },
]


def duration(path: pathlib.Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    )
    return float(out.strip())


async def main():
    durations = {}
    for scene in SCENES:
        path = OUT / f"{scene['id']}.mp3"
        communicate = edge_tts.Communicate(
            scene["text"],
            scene["voice"],
            rate=scene["rate"],
            pitch=scene["pitch"],
        )
        await communicate.save(str(path))
        durations[scene["id"]] = round(duration(path), 3)
        print(f"{scene['id']}: {durations[scene['id']]}s")
    print("TOTAL:", round(sum(durations.values()), 2), "s")
    (ROOT / "scripts" / "voiceover-durations.json").write_text(
        json.dumps(durations, indent=2), encoding="utf-8"
    )


asyncio.run(main())
