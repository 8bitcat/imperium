# Bygger webbspelets ljudpaket v4/assets/ljud/ (musik + stridsljud + ljud.json) ur källorna:
#   - stridsljuden: AI-ljuden ur Stable Audio Open, 6 varianter per ljud   D:/GamesProjects/ai-ljud/ut/<namn>_<k>.wav
#   - globens AI-låtar (ACE-Step)                                           D:/GamesProjects/ai-ljud/ut-musik/<namn>.wav
#   - globens fem syntlåtar, krigsrummet, striden, klinch-lagret, seger/nederlag (ImperiumUE/tools/make_audio.py)
#                                                                            D:/GamesProjects/ImperiumUE/Art/audio/*.wav
# Appen hämtar samma paket från GitHub Pages (window.IM_LJUD.bas) och har en kopia i bygget som reserv, så nya
# ljud kommer ut till appen med en vanlig push – höj bara V nedan när en fil byts under samma namn.
#   python tools/ljudpaket.py
import json, os, subprocess, sys
import soundfile as sf

V = 1
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UT = os.path.join(ROOT, "v4", "assets", "ljud")
AI = "D:/GamesProjects/ai-ljud/ut"
AIM = "D:/GamesProjects/ai-ljud/ut-musik"
UE = "D:/GamesProjects/ImperiumUE/Art/audio"

SFX = ["gevar_skur", "kulspruta", "handgranat", "kanon_vagn", "explosion_stor", "explosion_liten", "nedslag_kula",
       "robot_flyg", "helikopter_rotor", "vagn_motor", "fotsteg", "jet_forbi", "flyglarm",
       "karnvapen_avfyrning", "karnvapen_detonation"]
GLOB = [("musik_glob", "MARSCHEN"), ("musik_glob_2", "UPPGÅNGEN"), ("musik_glob_3", "VÄRLDSHERRAVÄLDET"),
        ("musik_glob_4", "JÄRNHANDEN"), ("musik_glob_5", "KRONAN")]
GLOB_AI = [("marschen", "MARSCHEN II"), ("uppgangen", "UPPGÅNGEN II"), ("varldsherravaldet", "VÄRLDSHERRAVÄLDET II"),
           ("jarnhanden", "JÄRNHANDEN II"), ("kronan", "KRONAN II")]


def ff(src, dst, *args):
    dst = os.path.join(UT, dst)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
        return
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, *args, dst], check=True)


def sek(p):
    return round(sf.info(p).duration, 3)


def main():
    m = {"v": V, "musik": {}, "fx": {}, "sfx": {}}
    for n in SFX:
        lista = []
        for k in range(1, 7):
            src = f"{AI}/{n}_{k}.wav"
            if not os.path.exists(src):
                continue
            f = f"sfx/{n}_{k}.mp3"
            ff(src, f, "-ac", "1", "-c:a", "libmp3lame", "-b:a", "96k")
            lista.append(f)
        if not lista:
            sys.exit(f"saknar AI-ljudet {n} i {AI}")
        m["sfx"][n] = lista
    # slingorna: sek = den verkliga längden, så att spelaren kan hoppa över mp3-kodarens tystnad i början och slutet
    for n in ["krigsrum", "strid", "klinch"]:
        src = f"{UE}/musik_{n}.wav"
        ff(src, f"musik/{n}.mp3", "-c:a", "libmp3lame", "-b:a", "128k")
        m["musik"][n] = {"f": f"musik/{n}.mp3", "sek": sek(src)}
    glob = []
    for i, (n, titel) in enumerate(GLOB, 1):
        src = f"{UE}/{n}.wav"
        ff(src, f"musik/glob_{i}.mp3", "-c:a", "libmp3lame", "-b:a", "128k")
        glob.append({"f": f"musik/glob_{i}.mp3", "titel": titel, "sek": sek(src)})
    for n, titel in GLOB_AI:
        src = f"{AIM}/{n}.wav"
        d = sek(src)
        ff(src, f"musik/glob_ai_{n}.mp3", "-af", f"afade=t=out:st={d - 4:.2f}:d=4", "-ar", "44100",
           "-c:a", "libmp3lame", "-b:a", "128k")
        glob.append({"f": f"musik/glob_ai_{n}.mp3", "titel": titel, "sek": d})
    m["musik"]["glob"] = glob
    for n in ["seger", "nederlag"]:
        ff(f"{UE}/{n}.wav", f"fx/{n}.mp3", "-c:a", "libmp3lame", "-b:a", "128k")
        m["fx"][n] = f"fx/{n}.mp3"
    with open(os.path.join(UT, "ljud.json"), "w", encoding="utf-8") as fh:
        json.dump(m, fh, ensure_ascii=False, indent=1)
    tot = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(UT) for f in fs)
    print(f"ljud.json v{V}: {sum(len(x) for x in m['sfx'].values())} stridsljud, {len(glob)} globlåtar, "
          f"{tot / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
