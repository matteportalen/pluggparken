"""Omslag till Specialare: samma format (800 x 450), samma ljus och samma färgstyrka på alla.
Kör: python3 skript/specialare-omslag.py [id ...]   Kräver Pillow och numpy.
VAL: lektionens id -> (bild i specialare/bilder/ utan .jpg, mittpunkt x, mittpunkt y, zoom). Bilden till en 3D-film är en stillbild ur filmen
och ligger som specialare/omslag/<id>-stor.webp (1600 x 900); den visas också i den stora rutan överst på sidan.
Namn med = framför ligger i specialare/omslag/kalla/ (egna bilder ur filmer och Prova själv).
Skriver även specialare/omslag.js (vilken källbild varje omslag bygger på, för bildkällan i filmens ruta)."""
import json, os, sys
import numpy as np
from PIL import Image
ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "specialare")
# De vanliga filmerna i stora rutan (hajar, mammutar, vikingar) har också <id>-stor.webp: samma foto som omslaget, hämtat 1920 px brett från Wikimedia Commons, beskuret till 1600 x 900 med ton().
STOR = {"svartahal": (.5, .5, 1.1), "titanic": (.51, .47, 1.65), "vulkan": (.5, .5, 1.15)}
VAL = {
 "bermuda": ("bermuda-3", .45, .5, 1), "himlen": ("himlen-3", .55, .45, 1), "marianer": ("marianer-6", .45, .5, 1.05), "dinosaurier": ("dinosaurier-1", .55, .4, 1.1),
 "pyramid": ("pyramid-3", .5, .8, 1.15), "blaval": ("blaval-6", .5, .5, 1), "manen": ("manen-3", .55, .42, 1), "regnbage": ("regnbage-1", .4, .55, 1), "bin": ("bin-3", .5, .4, 1),
 "vasa": ("vasa-3", .5, .55, 1), "everest": ("everest-1", .5, .4, 1), "illusioner": ("illusioner-3", .5, .5, 1.35), "dygn": ("=jupiter-jorden", .62, .5, 1.12), "antarktis": ("antarktis-4", .6, .4, 1.05),
 "snabbast": ("snabbast-2", .62, .42, 1.25), "hjarnan": ("hjarnan-1", .5, .32, 1), "kroppen": ("kroppen-2", .5, .3, 1), "blixt": ("blixt-2", .45, .4, 1), "stora-tal": ("stora-tal-2", .5, .5, 1),
 "kontinenter": ("kontinenter-2", .5, .5, 1), "norrsken": ("norrsken-1", .5, .4, 1), "atom": ("atom-1", .5, .85, 1), "nobel": ("nobel-5", .5, .45, 1), "bitcoin": ("bitcoin-hall", .5, .5, 1),
 "digerdoden": ("digerdoden-1", .5, .45, 1.08), "elfte": ("elfte-1", .5, .5, 1.1), "vanallen": ("vanallen-5", .425, .56, 3.1), "kvant": ("kvant-4", .5, .35, 1), "pirater": ("pirater-1", .5, .4, 1),
 "petrichor": ("petrichor-4", .5, .55, 1), "hajar": ("hajar-6", .42, .5, 1.05), "morkmateria": ("morkmateria-6", .55, .5, 1), "vikingar": ("vikingar-2", .5, .55, 1), "blackfisk": ("blackfisk-2", .5, .4, 1),
 "iss": ("iss-1", .5, .5, 1), "mammutar": ("mammutar-1", .5, .4, 1), "penicillin": ("penicillin-2", .5, .5, 1.05), "jast": ("jast-6", .5, .5, 1.05), "dans": ("dans-5", .5, .55, 1), "webb": ("webb-6", .5, .5, 1),
 "sjokablar": ("sjokablar-3", .5, .4, 1), "chip": ("chip-5", .5, .55, 1.3), "mars": ("mars-6", .55, .55, 1), "gps": ("gps-2", .5, .35, 1), "vaccin": ("vaccin-6", .5, .5, 1), "leonardo": ("leonardo-1", .5, .24, 1.1),
 "ananas": ("ananas-1", .5, .5, 1.05), "smaklokar": ("smaklokar-6", .5, .45, 1), "orkan": ("orkan-2", .5, .45, 1), "krakatau": ("krakatau-2", .5, .5, 1), "tjernobyl": ("tjernobyl-1", .5, .5, 1), "svampar": ("svampar-3", .5, .5, 1),
 "spinnande": ("spinnande-4", .5, .5, 1), "raket": ("raket-1", .55, .5, 1), "curie": ("curie-6", .45, .4, 1),
 "g-storlek": ("svartahal-4", .5, .5, 1), "g-ritloop": ("=ritloop", .5, .5, 1), "g-udda": ("=udda", .5, .5, 1), "g-optiska": ("=illusioner-egen", .5, .5, 1), "g-pengar": ("stora-tal-6", .5, .5, 1), "g-djuret": ("snoleopard1", .5, .5, 1), "g-tid": ("snabbast-6", .6, .5, 1),
}

def beskar(im, x, y, z, W=800, H=450):
    b, h = im.size; k = min(b / W, h / H) / z; bw, bh = W * k, H * k
    x0 = max(0, min(b * x - bw / 2, b - bw)); y0 = max(0, min(h * y - bh / 2, h - bh))
    return im.resize((W, H), Image.LANCZOS, box=(x0, y0, min(b, x0 + bw), min(h, y0 + bh)))

def ton(im):
    a = np.asarray(im.convert("RGB"), np.float32) / 255
    lag, hog = np.percentile(a.mean(2), [1, 99.3]); a = np.clip((a - lag) / max(hog - lag, .35), 0, 1)
    l = (a @ [.3, .59, .11])[..., None]
    m = float(l.mean()); a = a ** np.clip(np.log(.36) / np.log(np.clip(m, .05, .9)), .72, 1.9)          # samma ljushet
    l = (a @ [.3, .59, .11])[..., None]; s = float((a.max(2) - a.min(2)).mean())
    if s < .05: a = l * np.array([1.05, .985, .90]) + np.array([.0, .008, .028]) * (1 - l)               # svartvitt blir varmt
    else: a = l + (a - l) * np.clip(.30 / s, .72, 1.2)                                                 # samma färgstyrka
    a = np.clip(a, 0, 1); a = a * .9 + (a * a * (3 - 2 * a)) * .1; a += np.array([-.006, .0, .016]) * (1 - l) ** 2
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx / W - .5) * 1.05, yy / H - .46); a *= (1 - .42 * np.clip(r - .34, 0, 1) ** 1.2 * 1.6)[..., None]
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

vill = sys.argv[1:]
for k, (f, x, y, z) in VAL.items():
    if vill and k not in vill: continue
    ton(beskar(Image.open(f"{ROT}/omslag/kalla/{f[1:]}.webp" if f[0] == "=" else f"{ROT}/bilder/{f}.jpg").convert("RGB"), x, y, z)).save(f"{ROT}/omslag/{k}.webp", quality=74, method=6)
for k, (x, y, z) in STOR.items():
    if not vill or k in vill: beskar(Image.open(f"{ROT}/omslag/{k}-stor.webp").convert("RGB"), x, y, z).save(f"{ROT}/omslag/{k}.webp", quality=82, method=6)
with open(f"{ROT}/omslag.js", "w") as f:
    f.write("/* Skapad av skript/specialare-omslag.py. OMSLAG[id] = källbilden i bilder/ som omslaget bygger på (tom = egen bild ur en film eller Prova själv). */\nconst OMSLAG=" + json.dumps({**{k: "" for k in STOR}, **{k: "" if v[0][0] == "=" else v[0] + ".jpg" for k, v in VAL.items()}}, separators=(",", ":")) + ";\n")
