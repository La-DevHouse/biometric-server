"""Transcribe el audio de una reunión con Whisper local (faster-whisper), sin sacarlo de la máquina.

Uso (desde la raíz del repo):
    python .claude/skills/procesar-reunion/scripts/transcribir.py <audio> [<audio> ...] --salida <carpeta>
        [--modelo medium] [--desde 1]

Requiere: pip install --user faster-whisper "av<17"   (PyAV 19 rompe faster-whisper 1.2.1)

Escribe un `00-transcripcion-N.txt` por audio, en el formato que espera la skill:
    [12.34s -> 15.67s] texto del tramo
Los modelos se descargan la primera vez (medium ~1.5 GB) y quedan en caché.

Decisiones:
- language="es" fijo (las reuniones son en español venezolano).
- vad_filter=True y condition_on_previous_text=False: evitan las alucinaciones en bucle de Whisper
  en los silencios ("Sí. Sí.", "Vamos a ver.") que plagaban la transcripción de la Reunión 3.
- initial_prompt con vocabulario del proyecto (glosario-asr.md): mejora nombres propios y términos.
- int8 en CPU: corre en cualquier máquina; ~1x a 2x la duración del audio con "medium".
"""

import argparse
import sys
import time
from pathlib import Path

# Vocabulario que Whisper no conoce y aparece en las reuniones con Grupo ALCO.
PROMPT = (
    "Reunión de trabajo en español de Venezuela entre Ezequiel Alvarado (Grupo ALCO) y el equipo de "
    "La DevHouse (Eibar, Jesús París). Temas: biométricos, huellas, cédula, RIF, Adempiere, Galepso, "
    "nómina, contrato de trabajo, sede, empresa, grupo de empresas, marcaciones, asistencia, horario, "
    "turno, tardanza, Coolify, Hetzner, BCV, LOTTT, IVSS, prestaciones sociales, utilidades."
)

AUDIO = {".m4a", ".mp3", ".wav", ".ogg", ".opus", ".webm", ".mp4", ".aac", ".flac", ".wma", ".mkv"}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("audios", nargs="+", type=Path)
    ap.add_argument("--salida", required=True, type=Path, help="carpeta de la reunión (docs/reuniones/reunion-N)")
    ap.add_argument("--modelo", default="medium", help="tiny | base | small | medium | large-v3 (default: medium)")
    ap.add_argument("--desde", type=int, default=1, help="número del primer 00-transcripcion-N.txt (default: 1)")
    args = ap.parse_args()

    for a in args.audios:
        if not a.is_file():
            print(f"No existe el archivo: {a}", file=sys.stderr)
            return 2
        if a.suffix.lower() not in AUDIO:
            print(f"Formato no reconocido como audio: {a.name}", file=sys.stderr)
            return 2
    args.salida.mkdir(parents=True, exist_ok=True)

    from faster_whisper import WhisperModel  # import tardío: --help funciona sin el paquete

    print(f"Cargando el modelo '{args.modelo}' (la primera vez lo descarga)…", flush=True)
    model = WhisperModel(args.modelo, device="cpu", compute_type="int8")

    for i, audio in enumerate(args.audios, start=args.desde):
        out = args.salida / f"00-transcripcion-{i}.txt"
        if out.exists():
            print(f"Ya existe {out}: no se sobrescribe (bórrelo o use --desde).", file=sys.stderr)
            return 3
        t0 = time.time()
        segments, info = model.transcribe(
            str(audio),
            language="es",
            vad_filter=True,
            condition_on_previous_text=False,
            initial_prompt=PROMPT,
            beam_size=5,
        )
        print(f"{audio.name}: {info.duration / 60:.1f} min de audio → {out.name}", flush=True)
        with out.open("w", encoding="utf-8", newline="\n") as f:
            for s in segments:
                text = s.text.strip()
                if text:
                    f.write(f"[{s.start:.2f}s -> {s.end:.2f}s] {text}\n")
                    f.flush()
                    print(f"  {s.end / 60:5.1f} min", end="\r", flush=True)
        print(f"  listo en {(time.time() - t0) / 60:.1f} min" + " " * 10, flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
