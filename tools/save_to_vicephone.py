#!/usr/bin/env python3
"""Turn a decrypted GTA VI story-save (JSAV JSON body) into a Vice Phone import file.

Pipeline
--------
1. Decrypt a story slot blob (``SARCxxxx~.../vN/0``, an ASAV v2 container) with an
   external save tool, e.g. https://github.com/alfizari/GTA-6-Save-decrypt
   (``python gta6_save_tool.py decrypt <slot-file-0> <out.json>``). That tool is
   deliberately *not* bundled here: it carries the game's save-protection details.
2. Run this script on the decrypted JSON body:

       py -3 tools/save_to_vicephone.py \
           --jsav decrypted.json \
           --save-dir "C:/.../0009000000000001/00000000-...-00007952987a" \
           --hash-names hash-names.json \
           --out vicephone-import.json

   ``--save-dir`` is optional (adds header metadata for every slot:
   title, timestamp, completion %). ``--hash-names`` is optional (the community
   hash dictionary, used to resolve news titles and ledger labels; without it
   titles fall back to their ids).

Output is the JSON shape Vice Phone's Settings -> Import JSON expects
(``VP.normalize`` in assets/www/data.js merges it over the seed state).

What is extracted (all verified against the reference save this was built from)
------------------------------------------------------------------------------
* Header (per slot, from the ASAV header, no decryption needed): title,
  timestamp, completion float, load-menu word (overall/story %, mission index).
* World clock: GameClockHour/Minute/Second/Day/Month/Year from the
  SimpleVariables and Persistence code blocks (they must agree).
* Money from the inventory block (SEC_INV): bank_checking / bank_savings
  container totals (cross-checked against the bank ledgers), the current
  character's wallet cash, and any other currency stack under the shared
  inventory root (reported as ``player.stash``).
* Current character (ScriptInitialSpawn.LastPlayerCharacter):
  player_lucia (-799506017) / player_jason (120274932).
* PlayerPed fHealth (clamped to Vice Phone's 0-100 scale).
* Wanted level evidence: ScriptLaw HeatRequestSaveData entries (all-zero in the
  reference save -> wanted 0; nonzero values are reported, not guessed).
* Last ~8 checking-ledger transactions (ScriptBankLedger) with delta/balance.
* Most recent news titles (ScriptNewsApp article ids, resolved through the
  hash dictionary when provided). Article bodies, message texts, photo files
  and social posts live in game data files, not in the save, so those sections
  keep the app's seeded content.
* Garages: the save's Garages block was empty, so every catalogue garage is
  emitted unowned.

Everything else in the import file is omitted on purpose: ``VP.normalize``
falls back to the seed defaults for missing fields.
"""

import argparse
import datetime
import glob
import json
import os
import re
import struct
import sys
import tempfile
import unicodedata


# --------------------------------------------------------------------------- hashing
def joaat(text):
    """Jenkins one-at-a-time over the exact-case name (the game's field hashes)."""
    h = 0
    for ch in text:
        h = (h + ord(ch)) & 0xFFFFFFFF
        h = (h + (h << 10)) & 0xFFFFFFFF
        h ^= h >> 6
    h = (h + (h << 3)) & 0xFFFFFFFF
    h ^= h >> 11
    h = (h + (h << 15)) & 0xFFFFFFFF
    return h & 0xFFFFFFFF


def hk(name):
    return "$0x%08x" % joaat(name)


def joaat_lower(name):
    return joaat(name.lower())


# Hash constants verified against a real save (SARC0015) and the community
# save-editor schema (inventory/ledger/stats column keys).
INV_MAIN = "$0xfc8f2620"        # inventory parallel-array bundle
INV_GUID = "$0xb4bfeab1"
INV_PARENT = "$0xc5730137"
INV_ITEM = "$0xbe8e255c"
INV_SLOT = "$0x12ae4287"
INV_QTY = "$0xe3fead7a"
INV_FLAG = "$0x63b44f39"
INV_REGISTRATION = "$0xabb1e011"
INV_PARENTS = "$0xd558e4da"
INV_BLOCK = "$0xd3f59a5e"       # SEC_INV code block id
SCRIPT_WRAPPER = "$0x45a134ec"  # inner wrapper key of every script block
LED_ENTRY_ID = "$0x9d8e7980"
LED_OWNER = "$0x6d0bd92f"
LED_INITIATOR = "$0xf0e40798"
LED_BUSINESS = "$0xcfcdc72c"
LED_UNKNOWN37 = "$0x37f7ebed"
LED_DELTA = "$0xa662d8be"
LED_BALANCE = "$0x818f6f6d"

CURRENCY = joaat_lower("currency_cash")
BANK_CHECKING = joaat_lower("bank_checking")
BANK_SAVINGS = joaat_lower("bank_savings")
WALLET_SLOT = 4163145158        # slotid slot of a wallet currency row
CHARACTERS = {-799506017: "Lucia", 120274932: "Jason"}

# The app's garage catalogue (mirrors VP.seed in assets/www/data.js).
GARAGE_CATALOG = [
    {"id": "g1", "name": "Vice Beach Garage", "area": "Vice Beach", "price": 85000, "capacity": 6},
    {"id": "g2", "name": "Downtown Lockup", "area": "Downtown", "price": 140000, "capacity": 10},
    {"id": "g3", "name": "Port Gellhorn Storage", "area": "Port Gellhorn", "price": 62000, "capacity": 4},
    {"id": "g4", "name": "Starfish Island Estate", "area": "Starfish Island", "price": 310000, "capacity": 20},
]

MONTHS_0BASED = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                 "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def warn(*args):
    print("[save_to_vicephone]", *args, file=sys.stderr)


# --------------------------------------------------------------------------- ASAV headers
def parse_header(path):
    with open(path, "rb") as fh:
        raw = fh.read(0x170)
    if len(raw) < 0x170 or raw[:4] != b"ASAV":
        return None
    ts = struct.unpack_from("<Q", raw, 0x20)[0]
    title = raw[0x28:0x128].decode("utf-16-le", "replace").split("\0")[0]
    slot = raw[0x128:0x160].split(b"\0")[0].decode("ascii", "replace")
    loadword = struct.unpack_from("<I", raw, 0x154)[0]
    completion = struct.unpack_from("<f", raw, 0x158)[0]
    return {
        "slot": slot,
        "title": title,
        "timestamp": ts,
        "savedAtUtc": datetime.datetime.fromtimestamp(
            ts, datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "completionPercent": round(completion, 2),
        "overallPercentApprox": round(min(127, (loadword >> 25) & 0x7F) / 1.27, 1),
        "storyPercentApprox": round(min(127, (loadword >> 18) & 0x7F) / 1.27, 1),
        "missionIndex": (loadword >> 8) & 0xFF,
    }


def collect_headers(save_dir):
    headers = []
    if not save_dir:
        return headers
    for slot_dir in sorted(glob.glob(os.path.join(save_dir, "SARC*"))):
        versions = [p for p in glob.glob(os.path.join(slot_dir, "v*")) if os.path.isdir(p)]
        if not versions:
            continue
        newest = max(versions, key=lambda p: int(os.path.basename(p)[1:]))
        blob0 = os.path.join(newest, "0")
        if os.path.isfile(blob0):
            hdr = parse_header(blob0)
            if hdr:
                headers.append(hdr)
    headers.sort(key=lambda h: h["timestamp"])
    return headers


# --------------------------------------------------------------------------- JSAV helpers
def find_block(doc, group, block_id):
    """Return the value of a Code/Script save block by its inner $0x hash id."""
    arr = doc.get(group + "SaveBlocks", [])
    wrapper = hk(group + "SaveBlock")
    hits = []
    for entry in arr:
        if isinstance(entry, dict) and wrapper in entry and block_id in entry[wrapper]:
            hits.append(entry[wrapper][block_id])
    return hits[0] if len(hits) == 1 else None


def locate(root, key):
    found = []

    def walk(node, path):
        if isinstance(node, dict):
            for k, v in node.items():
                if k == key:
                    found.append((v, path + [k]))
                walk(v, path + [k])
        elif isinstance(node, list):
            for i, v in enumerate(node):
                walk(v, path + [i])

    walk(root, [])
    return found


def column(value):
    if isinstance(value, list):
        return value
    if isinstance(value, dict) and isinstance(value.get("$data"), list):
        return value["$data"]
    if isinstance(value, dict) and value.get("$content") in ("int_array", "int64_array"):
        return []
    raise ValueError("unsupported column shape: %r" % (str(value)[:120],))


def at(root, path):
    node = root
    for k in path:
        node = node[k]
    return node


def read_inventories(doc):
    inventories = []
    for main, path in locate(doc, INV_MAIN):
        owner = at(doc, path[:-1])
        cols = {
            "guid": column(main[INV_GUID]),
            "parent": column(main[INV_PARENT]),
            "item": column(main[INV_ITEM]),
            "slot": column(main[INV_SLOT]),
            "qty": column(main[INV_QTY]),
            "flag": column(main[INV_FLAG]),
        }
        parents = column(owner[INV_PARENTS])
        registration = column(owner[INV_REGISTRATION])
        rows = []
        for i in range(len(cols["item"])):
            pi = cols["parent"][i]
            parent_row = None
            if 0 <= pi < len(parents) and parents[pi] in cols["guid"]:
                parent_row = cols["guid"].index(parents[pi])
            rows.append({
                "row": i,
                "itemHash": cols["item"][i],
                "slotHash": cols["slot"][i],
                "quantity": cols["qty"][i],
                "parentRow": parent_row,
                "registered": (i * 16 + 1) in registration,
            })
        inventories.append(rows)
    return inventories


def account_total(inventory, root_item):
    """Total currency under a bank root item (checking/savings containers)."""
    roots = [r for r in inventory if r["itemHash"] == root_item]
    if len(roots) != 1:
        return None
    root = roots[0]
    boxes = {r["row"] for r in inventory
             if r["parentRow"] == root["row"] and r["row"] != root["row"]}
    total = sum(r["quantity"] for r in inventory
                if r["itemHash"] == CURRENCY and r["parentRow"] in boxes)
    return total


def wallet_cashes(inventories):
    """Wallet currency quantity per inventory index (slot == wallet slot)."""
    out = {}
    for idx, inv in enumerate(inventories):
        for r in inv:
            if r["itemHash"] == CURRENCY and r["slotHash"] == WALLET_SLOT:
                out[idx] = r["quantity"]
    return out


def stash_total(inventory, checking_total, savings_total, wallets):
    """Currency stacks in inventory 0 that are neither wallet nor bank boxes."""
    accounted = set()
    for root_item in (BANK_CHECKING, BANK_SAVINGS):
        roots = [r for r in inventory if r["itemHash"] == root_item]
        if len(roots) == 1:
            boxes = {r["row"] for r in inventory
                     if r["parentRow"] == roots[0]["row"] and r["row"] != roots[0]["row"]}
            for r in inventory:
                if r["itemHash"] == CURRENCY and r["parentRow"] in boxes:
                    accounted.add(r["row"])
    total = 0
    for r in inventory:
        if r["itemHash"] != CURRENCY or r["row"] in accounted:
            continue
        if r["slotHash"] == WALLET_SLOT:
            continue
        total += r["quantity"]
    return total


def ledger_last_balance(doc, total):
    """Cross-check a balance against a ledger list tail (combined SEC ledger)."""
    for entries, _path in locate(doc, hk("BankLedgerHistoryEntrySaveData")):
        if isinstance(entries, list) and entries and isinstance(entries[-1], dict):
            if entries[-1].get(LED_BALANCE) == total:
                return True
    return False


GRADIENTS = [
    "linear-gradient(135deg,#4aa3ff,#1f5fff)",
    "linear-gradient(135deg,#ff9dcd,#7b2ff7)",
    "linear-gradient(135deg,#ff9a3d,#ff5e00)",
    "linear-gradient(135deg,#4be08a,#1f9e57)",
    "linear-gradient(135deg,#ffc857,#ff4560)",
    "linear-gradient(135deg,#b6ff3d,#38d47a)",
    "linear-gradient(135deg,#00e5ff,#2b7cff)",
    "linear-gradient(135deg,#ff2d95,#7b2ff7)",
]

# iFruit avatar sheet (docs/memojis-source.jpg), sliced to appicons/memoji/*.webp
MEMOJI_BY_NAME = {
    "jason": "jason-duval", "jason duval": "jason-duval",
    "lucia": "lucia-caminos", "lucia caminos": "lucia-caminos",
    "vicki": "vicki", "@vickiissick": "vicki",
    "brian": "brian-heder", "brian heder": "brian-heder",
    "cal": "cal-hampton", "cal hampton": "cal-hampton",
    "donnie": "donnie-carter", "donnie carter": "donnie-carter",
    "mia": "mia-caminos", "mia caminos": "mia-caminos",
    "andy": "andy", "@scottyleeandy": "andy",
    "nate": "nate-bozer", "nate bozer": "nate-bozer",
    "bae-luxe": "bae-luxe", "roxy": "roxy",
    "kenton": "kenton-rees", "kenton rees": "kenton-rees",
    "stefanie": "stefanie-gates", "wyman": "wyman", "@wyman": "wyman",
    "dwnply": "dwnply", "lori": "lori-heder", "lori heder": "lori-heder",
    "raul": "raul-bautista", "raul bautista": "raul-bautista",
    "boobie": "boobie-ike", "boobie ike": "boobie-ike",
    "dre'quan": "dre-quan-priest", "drequan": "dre-quan-priest",
    "dre'quan priest": "dre-quan-priest",
    "kai": "kai", "shanese": "shanese", "nicky": "nicky",
    "titus": "titus", "billy": "billy",
    "dunk": "dunk", "mandy": "mandy", "tyrone": "tyrone", "randy": "randy",
    "@katerinadiva": "katerina-rosselli", "katerina": "katerina-rosselli",
    "katerina rosselli": "katerina-rosselli",
    "@mattiailtoro": "mattia-tauro", "mattia": "mattia-tauro",
    "mattia tauro": "mattia-tauro",
    "benedict halifax": "benedict-halifax", "benedict_halifax": "benedict-halifax",
    "benedict": "benedict-halifax", "moses": "moses",
    "abe": "abe-gonzalez", "abe gonzalez": "abe-gonzalez",
    "andrea": "andrea", "andres de leon": "andres-de-leon",
    "arnold": "arnold", "bret": "bret-vogel", "bret vogel": "bret-vogel",
    "cesar": "cesar-navarro", "cesar navarro": "cesar-navarro",
    "dardan": "dardan", "felipe": "felipe",
    "cisco": "cisco-delgado", "cisco delgado": "cisco-delgado",
    "giorgio": "giorgio-gallo", "giorgio gallo": "giorgio-gallo",
    "gustavo": "gustavo-herrera", "gustavo herrera": "gustavo-herrera",
    "karim": "karim", "kordell": "kordell-grant", "kordell grant": "kordell-grant",
    "liz": "liz", "mendez": "mendez",
    "nicole": "nicole-park", "nicole park": "nicole-park",
    "petra": "petra-navarro", "petra navarro": "petra-navarro",
    "raina": "raina-koleva", "raina koleva": "raina-koleva",
    "valentina": "valentina", "vinny": "vinny-capsik",
    "vinny capsik": "vinny-capsik", "yago": "yago", "aaliyah": "aaliyah",
}

# Every labelled character on the iFruit avatar sheets, in sheet order:
# (display name, memoji slug). Used to show all memoji characters in Contacts.
SHEET_CHARACTERS = [
    ("Jason Duval", "jason-duval"), ("Lucia Caminos", "lucia-caminos"),
    ("Vicki", "vicki"), ("Brian Heder", "brian-heder"),
    ("Cal Hampton", "cal-hampton"), ("Donnie Carter", "donnie-carter"),
    ("Mia Caminos", "mia-caminos"), ("Andy", "andy"),
    ("Nate Bozer", "nate-bozer"), ("Bae-Luxe", "bae-luxe"),
    ("Roxy", "roxy"), ("Kenton Rees", "kenton-rees"),
    ("Stefanie Gates", "stefanie-gates"), ("Wyman", "wyman"),
    ("DWNPLY", "dwnply"), ("Lori Heder", "lori-heder"),
    ("Raul Bautista", "raul-bautista"), ("Boobie Ike", "boobie-ike"),
    ("Dre'Quan Priest", "dre-quan-priest"), ("Kai", "kai"),
    ("Shanese", "shanese"), ("Nicky", "nicky"), ("Titus", "titus"),
    ("Billy", "billy"),
    ("Abe Gonzalez", "abe-gonzalez"), ("Andrea", "andrea"),
    ("Andrés de León", "andres-de-leon"), ("Arnold", "arnold"),
    ("Benedict Halifax", "benedict-halifax"), ("Bret Vogel", "bret-vogel"),
    ("César Navarro", "cesar-navarro"), ("Dardan", "dardan"),
    ("Dunk", "dunk"), ("Felipe", "felipe"), ("Cisco Delgado", "cisco-delgado"),
    ("Giorgio Gallo", "giorgio-gallo"), ("Gustavo Herrera", "gustavo-herrera"),
    ("Karim", "karim"), ("Katerina Rosselli", "katerina-rosselli"),
    ("Kordell Grant", "kordell-grant"), ("Liz", "liz"),
    ("Mandy", "mandy"), ("Mattia Tauro", "mattia-tauro"),
    ("Méndez", "mendez"), ("Moses", "moses"),
    ("Nicole Park", "nicole-park"), ("Petra Navarro", "petra-navarro"),
    ("Raina Koleva", "raina-koleva"), ("Randy", "randy"),
    ("Tyrone", "tyrone"), ("Valentina", "valentina"),
    ("Vinny Capsik", "vinny-capsik"), ("Yago", "yago"), ("Aaliyah", "aaliyah"),
]

# Labels from the iFruit avatar sheets (docs/memojis-source.jpg,
# docs/memojis2-source.jpg) — extra brute-force candidates for contact ids.
SHEET_NAMES = [
    "Jason Duval", "Lucia Caminos", "Vicki", "Brian Heder", "Cal Hampton",
    "Donnie Carter", "Mia Caminos", "Andy", "Nate Bozer", "Bae-Luxe",
    "Roxy", "Kenton Rees", "Stefanie Gates", "Wyman", "DWNPLY",
    "Lori Heder", "Raul Bautista", "Boobie Ike", "Dre'Quan Priest",
    "Kai", "Shanese", "Nicky", "Titus", "Billy", "DreQuan",
    "Abe Gonzalez", "Andrea", "Andrés de León", "Arnold",
    "Benedict Halifax", "Bret Vogel", "César Navarro", "Dardan",
    "Dunk", "Felipe", "Cisco Delgado", "Giorgio Gallo",
    "Gustavo Herrera", "Karim", "Katerina Rosselli", "Kordell Grant",
    "Liz", "Mandy", "Mattia Tauro", "Méndez", "Moses", "Nicole Park",
    "Petra Navarro", "Raina Koleva", "Randy", "Tyrone", "Valentina",
    "Vinny Capsik", "Yago", "Aaliyah",
]


def memoji_path(name):
    slug = MEMOJI_BY_NAME.get(str(name).lower()) if name else None
    return ("appicons/memoji/%s.webp" % slug) if slug else None


SEASON_BY_HASH = {joaat("spring"): "Spring", joaat("summer"): "Summer",
                  joaat("autumn"): "Autumn", joaat("fall"): "Autumn",
                  joaat("winter"): "Winter"}


def _hn_name(hash_names, int_hash):
    if not hash_names or not isinstance(int_hash, int):
        return None
    entry = hash_names.get("%08x" % (int_hash & 0xFFFFFFFF))
    return entry[0] if entry else None


def _script_inner(doc, block_name):
    blk = find_block(doc, "Script", hk(block_name))
    if isinstance(blk, dict):
        inner = blk.get(SCRIPT_WRAPPER)
        if isinstance(inner, dict):
            return inner
    return {}


def _rn_text(runtime_names, int_hash):
    if not runtime_names or not isinstance(int_hash, int):
        return None
    value = runtime_names.get("%08x" % (int_hash & 0xFFFFFFFF))
    if isinstance(value, str) and value.startswith("text | "):
        return value[len("text | "):]
    return None


EMOJI_TOKENS = {
    "THUMBS_UP": "👍", "HEART": "❤️", "FACE_KISS": "😘", "JOY": "😂",
    "BEER": "🍺", "WINK": "😉", "PRAYING": "🙏", "EYES": "👀",
    "FIRE": "🔥", "ROCK_HAND": "🤘", "YELLOW_MOON": "🌝", "CRY": "😢",
    "SUNGLASSES": "😎", "THUMBS_DOWN": "👎", "SWEARING": "🤬",
    "BLACK_HEART": "🖤", "MONEY": "💰", "CHEERS": "🥂",
    "ANNOYED_LOW": "😒", "FACE_HEARTS": "🥰", "WAVE": "👋",
    "EXPRESSIONLESS": "😐", "BLACK_HEART_BROKEN": "💔", "FLEX": "💪",
    "SNOWFLAKE": "❄️", "SHUSH": "🤫", "GRIMACING": "😬", "SKULL": "💀",
    "SWEAT": "😅", "CLOWN": "🤡",
}


def _clean_markup(text):
    if not text:
        return text
    text = re.sub(r"~BLIP_EMOJI_([A-Z0-9_]+)~",
                  lambda m: EMOJI_TOKENS.get(m.group(1), ""), text)
    text = re.sub(r"~[^~]+~", "", text)
    return re.sub(r"  +", " ", text).strip()


def extract_chats(doc, runtime_names, message_texts=None):
    """44 threads (contiguous nonzero runs in the message pool) -> chats.

    Only texts recovered from the runtime-names dictionary (or stored
    literally) are emitted; hashed template texts not in the dictionary are
    omitted rather than fabricated. Thread hashes do not resolve to contacts
    in the save, so direct chats are named "Unknown contact" (group chats are
    named from their "... started a group chat" opener when recovered).
    Direction: status bit 21 set -> outgoing (me), otherwise incoming.
    """
    inner = _script_inner(doc, "ScriptTextMessage")
    msgs = inner.get(hk("TextMessageSaveData")) or []
    threads = inner.get(hk("TextMessageThreadSaveData")) or []

    def mhash(m):
        return m.get(hk("Hash")) if isinstance(m, dict) else None

    def mstatus(m):
        v = m.get(hk("Status")) if isinstance(m, dict) else None
        return v if isinstance(v, int) else 0

    def known_text(h):
        if isinstance(h, str):
            return h
        if message_texts and isinstance(h, int):
            t = message_texts.get("%08x" % (h & 0xFFFFFFFF))
            if t:
                return _clean_markup(t)
        t = _rn_text(runtime_names, h)
        return _clean_markup(t) if t else None

    runs = []
    cur = None
    for i, m in enumerate(msgs):
        nz = mhash(m) not in (0, None, "")
        if nz and cur is None:
            cur = [i, i]
        elif nz and cur is not None:
            cur[1] = i
        elif not nz and cur is not None:
            runs.append(tuple(cur)); cur = None
    if cur:
        runs.append(tuple(cur))

    chats = []
    total_known = 0
    for idx, (a, b) in enumerate(runs):
        known = []
        for i in range(a, b + 1):
            text = known_text(mhash(msgs[i]))
            if text:
                known.append({"me": bool(mstatus(msgs[i]) & (1 << 21)),
                              "t": text, "ts": ""})
        total_known += len(known)
        if not known:
            continue
        name, sub = "Unknown contact", "%d messages in save · %d recovered" % (
            b - a + 1, len(known))
        first_text = known_text(mhash(msgs[a])) or ""
        gm = re.match(r"^(.+) started a group chat$", first_text)
        avatar = None
        if gm:
            name, sub = "%s group chat" % gm.group(1), "Group chat"
            avatar = memoji_path(gm.group(1))
        chat = {
            "id": "t%d" % idx, "name": name, "sub": sub,
            "grad": GRADIENTS[len(chats) % len(GRADIENTS)],
            "unread": 0, "replies": [], "messages": known,
        }
        if avatar:
            chat["avatar"] = avatar
        chats.append(chat)
    hidden = sum(1 for c in chats if not c.get("avatar"))
    chats = [c for c in chats if c.get("avatar")]  # only memoji characters shown
    stats = {
        "threads": sum(1 for t in threads
                       if isinstance(t, dict) and t.get(hk("Hash"))),
        "messagesInSave": sum(1 for m in msgs if mhash(m) not in (0, None, "")),
        "textsRecovered": total_known,
        "chatsImported": len(chats),
        "chatsHiddenNoMemoji": hidden,
    }
    return chats, stats


# Contact-name resolutions harvested from the game dump (SixNG names
# dictionary + text-table words), keyed by unsigned joaat of the raw
# identifier. Display names are humanized from these at import time.
CONTACT_NAME_OVERRIDES = {
    0x5adb2543: "ek_ky_34_gunstore_clerk_1",
    0x90f35b2f: "busybody_neighbour",
    0xc43a13c2: "rb_shaw",
    0xf2280a84: "ky_44_fleeca_bank_manager_1",
    0x0814d0a6: "santiago_lamora",
    0x4d6fedc3: "runthagauntlet",
    0x3207d50c: "chester_fuller",
    0x55462b7a: "carter_abbott",
    0x518c336e: "beau_carson",
    0x95087e36: "floyd_martin",
    0x82e5b023: "wade_howard",
    0xe2fb1c3e: "parole_officer",
    0x934fc232: "lorena_caminos",
    0x957e28d3: "emilio_rayos",
}


def _humanize_id(name):
    """'ek_ky_34_gunstore_clerk_1' -> 'Gunstore Clerk'; 'beau_carson' -> 'Beau Carson'."""
    if not name or name.startswith("@") or "_" not in name:
        return name
    tokens = name.split("_")
    while len(tokens) > 2 and (len(tokens[0]) <= 2 or tokens[0].isdigit()):
        tokens = tokens[1:]
    out = []
    for tok in tokens:
        if tok.isdigit():
            continue
        out.append(tok.upper() if len(tok) <= 2 else tok[:1].upper() + tok[1:])
    return " ".join(out) if out else name


def _brute_name_map(hash_names, runtime_names, doc, wiki_names=None):
    """Map joaat(candidate-name variants) -> display candidate.

    Contact ids are joaat() of the contact name in some casing/format that
    may not be the exact string the dictionaries key on, so every name
    string in the dictionaries (plus social account handles from the save
    itself) is tried in several forms.
    """
    candidates = set()
    if hash_names:
        for entry in hash_names.values():
            if entry and entry[0]:
                candidates.add(entry[0])
    if runtime_names:
        for value in runtime_names.values():
            for part in str(value).split("|")[1:]:
                part = part.strip()
                if part:
                    candidates.add(part)
    social = _script_inner(doc, "ScriptSocialMedia")
    for acct in social.get(hk("SocialMediaAccountSaveData")) or []:
        aid = acct.get(hk("AccountId")) if isinstance(acct, dict) else None
        if isinstance(aid, dict) and isinstance(aid.get("$data"), str):
            candidates.add(aid["$data"].lstrip("@"))
    candidates.update(SHEET_NAMES)
    if wiki_names:
        candidates.update(wiki_names)
    mapping = {}
    # Shortest candidates first so single-name forms win display collisions
    # (e.g. "boobie" over "Boobie Ike" / "Boobie Time ...").
    def strip_accents(s):
        return "".join(ch for ch in unicodedata.normalize("NFD", s)
                       if unicodedata.category(ch) != "Mn")

    for cand in sorted(candidates, key=lambda c: (len(c), c)):
        first = cand.split(" ")[0]
        forms = {cand, cand.lower(), cand.upper(), cand.capitalize(),
                 cand.replace(" ", "_"), cand.replace(" ", "_").lower(),
                 cand.replace(" ", ""), cand.replace("'", ""),
                 cand.replace("'", "").lower(), first, first.lower(),
                 first.replace("'", ""), first.replace("'", "").lower(),
                 strip_accents(cand), strip_accents(cand).lower(),
                 strip_accents(first).lower(),
                 strip_accents(cand).replace(" ", "_").lower()}
        for form in forms:
            mapping.setdefault(joaat(form), cand)
    return mapping


def extract_contacts(doc, hash_names, runtime_names=None, wiki_names=None):
    """Resolved contacts on the current character's SIM (name via dictionary,
    with a joaat brute-force fallback over dictionary name candidates)."""
    inner = _script_inner(doc, "ScriptCellphoneSim")
    sim_states = inner.get(hk("SimStateSaveData")) or []
    contacts_raw = inner.get(hk("ContactSaveData")) or []

    def sim_id_of(entry):
        if isinstance(entry, dict):
            for v in entry.values():
                if isinstance(v, dict) and isinstance(v.get("$data"), str):
                    return v["$data"]
        return None

    def contact_parts(entry):
        cid, targets = None, []
        if isinstance(entry, dict):
            for v in entry.values():
                if isinstance(v, int) and not isinstance(v, bool) and cid is None:
                    cid = v
                elif isinstance(v, list):
                    targets = [t.get("$data") for t in v if isinstance(t, dict)]
        return cid, targets

    lucia_sim = None
    for entry in contacts_raw:
        cid, targets = contact_parts(entry)
        if _hn_name(hash_names, cid) == "player_lucia" and targets:
            lucia_sim = targets[0]
            break
    if lucia_sim is None and sim_states:
        lucia_sim = sim_id_of(sim_states[0])

    brute = None
    named = 0
    contacts = []
    for entry in contacts_raw:
        cid, targets = contact_parts(entry)
        name = _hn_name(hash_names, cid)
        if not name and isinstance(cid, int):
            name = CONTACT_NAME_OVERRIDES.get(cid & 0xFFFFFFFF)
        if not name and isinstance(cid, int):
            if brute is None:
                brute = _brute_name_map(hash_names, runtime_names, doc, wiki_names)
            name = brute.get(cid & 0xFFFFFFFF)
        if not name or name in ("player_lucia", "player_jason"):
            continue
        if lucia_sim is not None and lucia_sim not in targets:
            continue
        named += 1
        avatar = memoji_path(name)
        if not avatar:
            continue  # only characters with memojis are shown
        if "_" in name and not name.startswith("@"):
            name = _humanize_id(name)
        elif not name.startswith("@") and name.islower():
            name = name[:1].upper() + name[1:]
        contact = {
            "id": "c" + str(cid).replace("-", "n"),
            "name": name, "num": "",
            "grad": GRADIENTS[len(contacts) % len(GRADIENTS)],
            "avatar": avatar,
        }
        contacts.append(contact)
    imported = len(contacts)
    present = {c.get("avatar") for c in contacts}
    sheet_added = 0
    for label, slug in SHEET_CHARACTERS:
        if slug in ("jason-duval", "lucia-caminos"):
            continue  # protagonists are shown as profile/call, not contacts
        path = "appicons/memoji/%s.webp" % slug
        if path in present:
            continue
        contacts.append({
            "id": "sheet-" + slug, "name": label, "num": "",
            "grad": GRADIENTS[len(contacts) % len(GRADIENTS)],
            "avatar": path,
        })
        present.add(path)
        sheet_added += 1
    stats = {"resolvedTotal": len(contacts_raw), "named": named,
             "imported": imported,
             "sheetAdded": sheet_added, "shown": len(contacts)}
    return contacts, stats


def extract_vehicles(doc, hash_names):
    """Owned-vehicle blobs: model hash at bytes[20:24], plate at bytes[-20:-12]."""
    blk = find_block(doc, "Code", hk("Vehicles"))
    if not isinstance(blk, dict):
        return []
    entries = None
    for v in blk.values():
        if isinstance(v, list) and v and isinstance(v[0], dict):
            entries = v
            break
    if not entries:
        return []
    vehicles = []
    for entry in entries:
        blob = None
        for v in entry.values():
            if (isinstance(v, dict) and isinstance(v.get("$data"), list)
                    and v["$data"] and isinstance(v["$data"][0], int)):
                blob = bytes(v["$data"])
                break
        if not blob or len(blob) < 24:
            continue
        model_hash = struct.unpack_from("<I", blob, 20)[0]
        raw_name = _hn_name(hash_names, model_hash)
        model = raw_name.capitalize() if raw_name else "Unknown vehicle"
        plate = ""
        if 24 <= len(blob) < 2000:
            cand = blob[-20:-12].decode("ascii", "ignore").replace("\x00", "").strip()
            if cand and all(ch.isalnum() or ch == " " for ch in cand):
                plate = cand
        vehicles.append({"model": model, "modelHash": model_hash, "plate": plate})
    return vehicles


# --------------------------------------------------------------------------- extraction
def extract(doc, headers, hash_names, runtime_names=None, wiki_names=None,
            message_texts=None):
    warnings = []

    def note(msg):
        warnings.append(msg)
        warn(msg)

    # --- clock (two blocks must agree) ---
    clocks = []
    for block_id in ("$0x765fb4e3", "$0x5399d3f4"):
        blk = find_block(doc, "Code", block_id)
        if blk:
            clocks.append({
                "hour": blk.get(hk("GameClockHour")),
                "minute": blk.get(hk("GameClockMinute")),
                "second": blk.get(hk("GameClockSecond")),
                "day": blk.get(hk("GameClockDay")),
                "month": blk.get(hk("GameClockMonth")),
                "year": blk.get(hk("GameClockYear")),
            })
    clock = clocks[0] if clocks else {}
    if len(clocks) == 2 and clocks[0] != clocks[1]:
        note("clock blocks disagree: %r vs %r" % (clocks[0], clocks[1]))

    # --- current character + position ---
    spawn = find_block(doc, "Script", hk("ScriptInitialSpawn")) or {}
    spawn_data = spawn.get(SCRIPT_WRAPPER, {}).get(hk("InitialSpawnSaveData"), {}) \
        if isinstance(spawn, dict) else {}
    character_hash = spawn_data.get(hk("LastPlayerCharacter"))
    character = CHARACTERS.get(character_hash, "Lucia")
    position = spawn_data.get(hk("LastSavePosition"))
    if not (isinstance(position, dict) and all(k in position for k in ("$x", "$y", "$z"))):
        ped = find_block(doc, "Code", hk("PlayerPed")) or {}
        position = ped.get(hk("Position")) if isinstance(ped, dict) else None

    ped = find_block(doc, "Code", hk("PlayerPed")) or {}
    f_health = ped.get(hk("fHealth")) if isinstance(ped, dict) else None

    # --- money ---
    inventories = read_inventories(doc)
    if not inventories:
        raise ValueError("no inventories found in JSAV document")
    inv0 = inventories[0]
    checking = account_total(inv0, BANK_CHECKING)
    savings = account_total(inv0, BANK_SAVINGS)
    wallets = wallet_cashes(inventories)
    # Inventory 0 is the first protagonist's inventory (Lucia in the reference
    # save: AppearanceDirector order + LastPlayerCharacter agree). Jason's
    # wallet is inventory 1; fall back to it if Lucia is not current.
    lucia_inv = 0 if character == "Lucia" else 1
    cash = wallets.get(lucia_inv)
    if cash is None:
        cash = wallets.get(0, 0)
        note("no wallet row for current character inventory %d; using inventory 0 (%r)"
             % (lucia_inv, wallets))
    stash = stash_total(inv0, checking, savings, wallets)
    if checking is not None and not ledger_last_balance(doc, checking):
        note("checking total %r not matched by any ledger tail" % checking)

    # --- wanted: ScriptLaw heat requests (zero in the reference save) ---
    law = find_block(doc, "Script", hk("ScriptLaw")) or {}
    heat = {}
    if isinstance(law, dict):
        heat = law.get(SCRIPT_WRAPPER, {}).get(hk("HeatRequestSaveData"), {}) \
            if isinstance(law.get(SCRIPT_WRAPPER), dict) else {}
    heat_entries = heat if isinstance(heat, list) else []
    heat_active = [e for e in heat_entries
                   if isinstance(e, dict) and any(
                       isinstance(v, (int, float)) and v != 0 for v in e.values())]
    if heat_active:
        note("ScriptLaw has nonzero heat entries %r; keeping wanted=0 (scale unknown)"
             % heat_active[:2])

    # --- transactions: last checking-ledger entries ---
    ledger_block = find_block(doc, "Script", hk("ScriptBankLedger")) or {}
    history = []
    if isinstance(ledger_block, dict):
        inner = ledger_block.get(SCRIPT_WRAPPER, {})
        if isinstance(inner, dict):
            history = inner.get(hk("BankLedgerHistoryEntrySaveData"), []) or []
    by_owner = {}
    for e in history:
        if isinstance(e, dict) and LED_OWNER in e:
            by_owner.setdefault(e[LED_OWNER], []).append(e)
    checking_entries = []
    for owner, entries in by_owner.items():
        if entries and entries[-1].get(LED_BALANCE) == checking:
            checking_entries = entries
            break
    if not checking_entries and by_owner:
        # fall back to the owner with the most entries
        checking_entries = max(by_owner.values(), key=len)
        note("no ledger owner ends at checking total %r; using largest ledger" % checking)

    def resolve_data(value):
        if isinstance(value, dict) and "$data" in value:
            v = value["$data"]
            if isinstance(v, str) and v.startswith("0x") and len(v) == 10 and hash_names:
                entry = hash_names.get(v[2:].lower().zfill(8))
                if entry and entry[0] != "SUFFIX_TEXT":
                    return entry[0]
                return v
            return v
        return value

    transactions = []
    for e in list(reversed(checking_entries))[:8]:
        label = None
        for key in (LED_INITIATOR, LED_BUSINESS, LED_UNKNOWN37):
            candidate = resolve_data(e.get(key))
            if candidate and candidate != "0x00000000":
                label = candidate
                break
        transactions.append({
            "id": "t-save-%s" % e.get(LED_ENTRY_ID),
            "label": label or "Bank transaction",
            "amt": e.get(LED_DELTA),
            "when": "Entry #%s" % e.get(LED_ENTRY_ID),
        })

    # --- news titles (most recent first; bodies are not in the save) ---
    news_block = find_block(doc, "Script", hk("ScriptNewsApp")) or {}
    articles = []
    if isinstance(news_block, dict):
        inner = news_block.get(SCRIPT_WRAPPER, {})
        if isinstance(inner, dict):
            articles = inner.get(hk("NewsArticleSaveData"), []) or []
    titles = []
    for a in articles:
        if not isinstance(a, dict):
            continue
        aid = None
        for v in a.values():
            if isinstance(v, dict) and isinstance(v.get("$data"), str) \
                    and v["$data"].startswith("0x"):
                aid = v["$data"]
                break
        if not aid:
            continue
        title = None
        if hash_names:
            entry = hash_names.get(aid[2:].lower().zfill(8))
            if entry and entry[0] != "SUFFIX_TEXT":
                title = entry[0]
        titles.append((aid, title))
    resolved = [(aid, t) for aid, t in titles if t]
    recent_titles = [t for _aid, t in reversed(resolved)]
    if titles and not resolved:
        note("news: %d articles present but none resolved without --hash-names"
             % len(titles))
    news = [{
        "id": "n-save-%d" % i,
        "cat": "News",
        "title": title,
        "src": "In-game news app",
        "ts": "In-game",
        "body": ["Article text is stored in the game data files, not in the "
                 "save file. Title imported from your GTA VI save."],
    } for i, title in enumerate(recent_titles)]

    # --- garages: save block empty in the reference save ---
    garages_block = find_block(doc, "Code", hk("Garages")) or {}
    saved_garages = garages_block.get("SavedGarages") if isinstance(garages_block, dict) else None
    if saved_garages:
        note("Garages block is non-empty (%d entries); catalogue emitted unowned "
             "because per-garage mapping is not verified" % len(saved_garages))
    garages = [dict(g, owned=False) for g in GARAGE_CATALOG]

    # --- weather season/cycle hashes (SimpleVariables clock block) ---
    weather_info = {"season": None, "seasonHash": None, "cycleHash": None}
    clock_blk = find_block(doc, "Code", "$0x765fb4e3") or {}
    if isinstance(clock_blk, dict):
        season_hash = clock_blk.get(hk("WeatherTypeSeason"))
        cycle_hash = clock_blk.get(hk("WeatherTypeCycle"))
        weather_info = {
            "season": SEASON_BY_HASH.get(season_hash),
            "seasonHash": season_hash,
            "cycleHash": cycle_hash,
        }

    # --- chats / contacts / owned vehicles ---
    chats, chat_stats = extract_chats(doc, runtime_names, message_texts)
    contacts, contact_stats = extract_contacts(doc, hash_names, runtime_names, wiki_names)
    vehicles = extract_vehicles(doc, hash_names)

    # --- slot header for the chosen save ---
    chosen = None
    for hdr in headers:
        if hdr["slot"] == "SARC0015":
            chosen = hdr
    if chosen is None and headers:
        chosen = headers[-1]

    month_name = None
    weekday = None
    if isinstance(clock.get("month"), int) and 0 <= clock["month"] <= 11:
        month_name = MONTHS_0BASED[clock["month"]]
    if all(isinstance(clock.get(k), int) for k in ("year", "month", "day")):
        try:
            weekday = datetime.date(
                clock["year"], clock["month"] + 1, clock["day"]).strftime("%a")
        except ValueError:
            weekday = None

    world = {}
    if isinstance(clock.get("hour"), int) and isinstance(clock.get("minute"), int):
        world["minutes"] = clock["hour"] * 60 + clock["minute"]
    if clock.get("day") is not None:
        world["day"] = clock["day"]
    if weekday:
        world["weekday"] = weekday
    if month_name:
        world["month"] = month_name
    world["wanted"] = 0
    world["location"] = "Vice City"

    player = {"name": character, "cash": cash, "checking": checking,
              "savings": savings, "stash": stash}
    if isinstance(f_health, (int, float)):
        player["health"] = max(0, min(100, round(f_health)))

    save_info = {
        "slot": chosen["slot"] if chosen else "SARC0015",
        "title": chosen["title"] if chosen else None,
        "label": chosen["title"] if chosen else None,
        "savedAtUtc": chosen["savedAtUtc"] if chosen else None,
        "timestamp": chosen["timestamp"] if chosen else None,
        "completionPercent": chosen["completionPercent"] if chosen else None,
        "overallPercentApprox": chosen["overallPercentApprox"] if chosen else None,
        "storyPercentApprox": chosen["storyPercentApprox"] if chosen else None,
        "missionIndex": chosen["missionIndex"] if chosen else None,
        "character": character,
        "characterHash": character_hash,
        "gameClock": clock,
        "playerPosition": position,
        "slots": headers,
        "money": {
            "checking": checking, "savings": savings, "cash": cash,
            "stash": stash, "walletsByInventory": wallets,
        },
    }
    save_info["weather"] = weather_info
    save_info["messages"] = chat_stats
    save_info["contacts"] = contact_stats
    save_info["vehicles"] = {"owned": len(vehicles)}

    out = {
        "syncedAt": (chosen["timestamp"] * 1000) if chosen else None,
        "world": world,
        "player": player,
        "transactions": transactions,
        "news": news,
        "garages": garages,
        "saveInfo": save_info,
    }
    if out["syncedAt"] is None:
        del out["syncedAt"]
    if chats:
        out["chats"] = chats
    if contacts:
        out["contacts"] = contacts
    if vehicles:
        out["vehicles"] = vehicles
    return out, warnings


def _load_dict_search(explicit, filenames, extra_paths=()):
    candidates = [explicit]
    script_dir = os.path.dirname(os.path.abspath(__file__))
    for name in filenames:
        candidates.append(os.path.join(script_dir, name))
        candidates.append(os.path.join(os.getcwd(), name))
        candidates.append(os.path.expanduser("~/gta6phone-build/" + name))
    candidates.extend(extra_paths)
    for cand in candidates:
        if cand and os.path.isfile(cand):
            with open(cand, encoding="utf-8") as fh:
                return json.load(fh), cand
    return None, None


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--jsav", required=True,
                        help="decrypted JSAV JSON body (output of the external decrypt tool)")
    parser.add_argument("--save-dir", default=None,
                        help="folder containing SARC* containers (for ASAV headers)")
    parser.add_argument("--hash-names", default=None,
                        help="community hash-names.json (news titles / ledger labels / contacts / vehicle models)")
    parser.add_argument("--runtime-names", default=None,
                        help="savegarage runtime-names.json (full message texts for chats)")
    parser.add_argument("--wiki-names", default=None,
                        help="wiki-names.json list of character names (contact brute-force pool)")
    parser.add_argument("--message-texts", default=None,
                        help="message_texts.json {labelhash: text} from game text tables")
    parser.add_argument("--out", default="vicephone-import.json")
    args = parser.parse_args(argv)

    with open(args.jsav, encoding="utf-8") as fh:
        doc = json.load(fh)
    hash_names, _hn_path = _load_dict_search(
        args.hash_names, ["hash-names.json"],
        extra_paths=[os.path.join(
            tempfile.gettempdir(), "opencode", "jessy-editor", "src",
            "data", "hash-names.json")])
    runtime_names, _rn_path = _load_dict_search(
        args.runtime_names, ["runtime-names.json", "savegarage-runtime-names.json"],
        extra_paths=[os.path.join(
            tempfile.gettempdir(), "opencode", "jessy-editor", "tools",
            "savegarage-runtime-names.json")])
    if runtime_names is None:
        warn("no runtime-names.json found; chat texts will be empty "
             "(pass --runtime-names)")
    wiki_raw, _wiki_path = _load_dict_search(
        args.wiki_names, ["wiki-names.json"],
        extra_paths=[os.path.join(tempfile.gettempdir(), "opencode",
                                  "wiki_names.json")])
    wiki_names = wiki_raw if isinstance(wiki_raw, list) else None
    mt_raw, _mt_path = _load_dict_search(
        args.message_texts, ["message_texts.json"])
    message_texts = mt_raw if isinstance(mt_raw, dict) else None
    headers = collect_headers(args.save_dir)
    result, _warnings = extract(doc, headers, hash_names, runtime_names,
                                wiki_names, message_texts)
    with open(args.out, "w", encoding="utf-8") as fh:
        json.dump(result, fh, indent=2)
        fh.write("\n")
    print("wrote %s (checking=%r savings=%r cash=%r stash=%r, %d transactions, %d news)"
          % (args.out, result["player"]["checking"], result["player"]["savings"],
             result["player"]["cash"], result["player"]["stash"],
             len(result["transactions"]), len(result["news"])))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
