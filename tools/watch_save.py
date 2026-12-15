#!/usr/bin/env python3
"""Watch a GTA VI PC save folder and keep vicephone-import.json up to date.

Pipeline (all local, offline):
  newest complete SARC slot  ->  external decrypt tool  ->  save_to_vicephone
  ->  vicephone-import.json for Vice Phone Settings -> Import.

Usage:
  py -3 tools/watch_save.py --once \
      --save-dir "C:/.../0009000000000001/00000000-0000-0000-0000-00007952987a" \
      --decrypt-tool /path/to/gta6_save_tool.py \
      --out-dir ~/VicePhoneSync
  py -3 tools/watch_save.py --watch --interval 15   # keep running while you play

Without --save-dir, common LARP/Victory/Darner/Foxhound data roots under
%LOCALAPPDATA% (and %APPDATA%\\GimzzyLarp) plus ./data are searched.
The decrypt tool is the external https://github.com/alfizari/GTA-6-Save-decrypt
script (not bundled here); point --decrypt-tool at your copy, or set
VICE_DECRYPT_TOOL. Writes are atomic-ish: the previous import is kept as
<out>.bak before being replaced.
"""

import argparse
import glob
import json
import os
import struct
import subprocess
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import save_to_vicephone as svi  # noqa: E402


def candidate_save_dirs(explicit=None):
    if explicit:
        return [explicit]
    local = os.environ.get("LOCALAPPDATA", "")
    roaming = os.environ.get("APPDATA", "")
    roots = []
    for base in ("larp", "victory", "darner", "CNF-Larp", "CNF-Larp-Community",
                 "CNF-Larp-AMD", "foxhound", "longroad", "ztrx"):
        roots.append(os.path.join(local, base, "data"))
    roots.append(os.path.join(roaming, "GimzzyLarp", "data"))
    roots.append(os.path.join(os.getcwd(), "data"))
    roots.append(os.getcwd())
    found = []
    for root in roots:
        for cfg in glob.glob(os.path.join(root, "7952987A", "saves",
                                          "0009000000000001", "*")):
            if glob.glob(os.path.join(cfg, "SARC*")):
                found.append(cfg)
    return found


def complete_versions(container_dir):
    """Yield (version_number, blob0_path) for complete versions, newest first."""
    versions = []
    for vdir in glob.glob(os.path.join(container_dir, "v*")):
        name = os.path.basename(vdir)
        if not name[1:].isdigit():
            continue
        blob0 = os.path.join(vdir, "0")
        if not (os.path.isfile(blob0) and os.path.isfile(os.path.join(vdir, "1"))
                and os.path.isfile(os.path.join(vdir, "manifest"))):
            continue
        size = os.path.getsize(blob0)
        if size < 0x170:
            continue
        with open(blob0, "rb") as fh:
            head = fh.read(0x170)
        if head[:4] != b"ASAV":
            continue
        stored = struct.unpack_from("<I", head, 0x168)[0]
        if stored != size:
            continue  # copied mid-write / truncated
        versions.append((int(name[1:]), blob0))
    versions.sort(reverse=True)
    return versions


def find_newest(save_dirs, prefer_slot="SARC0015"):
    candidates = []
    for save_dir in save_dirs:
        for container in glob.glob(os.path.join(save_dir, "SARC*")):
            slot = os.path.basename(container).split("~")[0]
            versions = complete_versions(container)
            if not versions:
                continue
            _num, blob0 = versions[0]
            hdr = svi.parse_header(blob0)
            if hdr:
                candidates.append({
                    "slot": slot, "blob0": blob0, "save_dir": save_dir,
                    "timestamp": hdr["timestamp"], "header": hdr,
                    "size": os.path.getsize(blob0),
                    "mtime": os.path.getmtime(blob0),
                })
    if not candidates:
        return None
    preferred = [c for c in candidates if c["slot"] == prefer_slot]
    pool = preferred or candidates
    return max(pool, key=lambda c: c["timestamp"])


def find_decrypt_tool(explicit=None):
    env = os.environ.get("VICE_DECRYPT_TOOL")
    candidates = [explicit, env,
                  os.path.join(os.getcwd(), "gta6_save_tool.py"),
                  os.path.join(os.path.dirname(os.path.abspath(__file__)),
                               "gta6_save_tool.py"),
                  os.path.expanduser("~/gta6phone-build/tools/gta6_save_tool.py"),
                  os.path.expanduser("~/Downloads/gta6_save_tool.py"),
                  os.path.join(tempfile.gettempdir(), "opencode",
                               "gta6-decrypt", "gta6_save_tool.py")]
    for cand in candidates:
        if cand and os.path.isfile(cand):
            return cand
    return None


def find_runtime_names(explicit=None):
    candidates = [explicit,
                  os.path.join(os.path.dirname(os.path.abspath(__file__)),
                               "runtime-names.json"),
                  os.path.join(os.path.dirname(os.path.abspath(__file__)),
                               "savegarage-runtime-names.json"),
                  os.path.join(os.getcwd(), "runtime-names.json"),
                  os.path.expanduser("~/gta6phone-build/runtime-names.json"),
                  os.path.join(tempfile.gettempdir(), "opencode",
                               "jessy-editor", "tools",
                               "savegarage-runtime-names.json")]
    for cand in candidates:
        if cand and os.path.isfile(cand):
            return cand
    return None


def find_wiki_names(explicit=None):
    candidates = [explicit,
                  os.path.join(os.path.dirname(os.path.abspath(__file__)),
                               "wiki-names.json"),
                  os.path.join(os.getcwd(), "wiki-names.json"),
                  os.path.expanduser("~/gta6phone-build/wiki-names.json"),
                  os.path.join(tempfile.gettempdir(), "opencode",
                               "wiki_names.json")]
    for cand in candidates:
        if cand and os.path.isfile(cand):
            return cand
    return None


def find_hash_names(explicit=None):
    candidates = [explicit,
                  os.path.join(os.path.dirname(os.path.abspath(__file__)),
                               "hash-names.json"),
                  os.path.join(os.getcwd(), "hash-names.json"),
                  os.path.expanduser("~/gta6phone-build/hash-names.json"),
                  os.path.join(tempfile.gettempdir(), "opencode",
                               "jessy-editor", "src", "data", "hash-names.json")]
    for cand in candidates:
        if cand and os.path.isfile(cand):
            return cand
    return None


def default_out(args):
    if args.out:
        return args.out
    out_dir = args.out_dir or os.path.dirname(os.path.dirname(
        os.path.abspath(__file__)))
    return os.path.join(out_dir, "vicephone-import.json")


def process(candidate, args):
    out_path = default_out(args)
    tmp_json = None
    if args.decrypted_json:
        decrypted = args.decrypted_json
    else:
        tool = find_decrypt_tool(args.decrypt_tool)
        if not tool:
            raise SystemExit(
                "decrypt tool not found. Download https://github.com/"
                "alfizari/GTA-6-Save-decrypt and pass --decrypt-tool <path> "
                "(or set VICE_DECRYPT_TOOL).")
        fd, tmp_json = tempfile.mkstemp(suffix=".decrypted.json")
        os.close(fd)
        print("[watch] decrypting %s (%s) with %s"
              % (candidate["slot"], candidate["header"]["title"], tool))
        proc = subprocess.run(
            [sys.executable, tool, "decrypt", candidate["blob0"], tmp_json],
            capture_output=True, text=True, timeout=600)
        if proc.returncode != 0 or not os.path.getsize(tmp_json):
            raise SystemExit("decrypt failed:\n%s\n%s"
                             % (proc.stdout[-2000:], proc.stderr[-2000:]))
        decrypted = tmp_json
    try:
        with open(decrypted, encoding="utf-8") as fh:
            doc = json.load(fh)
        headers = svi.collect_headers(candidate["save_dir"])
        hash_names = None
        hn_path = find_hash_names(args.hash_names)
        if hn_path:
            with open(hn_path, encoding="utf-8") as fh:
                hash_names = json.load(fh)
        else:
            print("[watch] warning: no hash-names.json found; news titles "
                  "will be skipped")
        runtime_names = None
        rn_path = find_runtime_names(getattr(args, "runtime_names", None))
        if rn_path:
            with open(rn_path, encoding="utf-8") as fh:
                runtime_names = json.load(fh)
        else:
            print("[watch] warning: no runtime-names.json found; chat texts "
                  "will be empty")
        wiki_names = None
        wn_path = find_wiki_names(getattr(args, "wiki_names", None))
        if wn_path:
            with open(wn_path, encoding="utf-8") as fh:
                loaded = json.load(fh)
            wiki_names = loaded if isinstance(loaded, list) else None
        message_texts = None
        mt_path = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                               "message_texts.json")
        if os.path.isfile(mt_path):
            with open(mt_path, encoding="utf-8") as fh:
                message_texts = json.load(fh)
        result, _warnings = svi.extract(doc, headers, hash_names, runtime_names,
                                        wiki_names, message_texts)
        if os.path.isfile(out_path):
            with open(out_path, "rb") as fh:
                prev = fh.read()
            with open(out_path + ".bak", "wb") as fh:
                fh.write(prev)
        with open(out_path, "w", encoding="utf-8") as fh:
            json.dump(result, fh, indent=2)
            fh.write("\n")
        p = result["player"]
        si = result.get("saveInfo") or {}
        print("[watch] wrote %s" % out_path)
        print("[watch] %s - %s - %.2f%% complete - cash %s checking %s "
              "savings %s stash %s - %d transactions - %d news"
              % (candidate["slot"], si.get("title"), si.get("completionPercent") or -1,
                 p.get("cash"), p.get("checking"), p.get("savings"),
                 p.get("stash"), len(result["transactions"]),
                 len(result["news"])))
        return candidate
    finally:
        if tmp_json and os.path.isfile(tmp_json):
            os.unlink(tmp_json)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--save-dir", default=None,
                    help="config folder containing SARC* containers "
                         "(auto-detected from common runner roots if omitted)")
    ap.add_argument("--slot", default="SARC0015",
                    help="preferred slot to convert (default: SARC0015 autosave)")
    ap.add_argument("--decrypt-tool", default=None)
    ap.add_argument("--decrypted-json", default=None,
                    help="skip decryption; convert this JSAV JSON body instead")
    ap.add_argument("--hash-names", default=None)
    ap.add_argument("--runtime-names", default=None)
    ap.add_argument("--wiki-names", default=None)
    ap.add_argument("--out", default=None, help="output file path")
    ap.add_argument("--out-dir", default=None,
                    help="output folder (default: repo root)")
    ap.add_argument("--watch", action="store_true", help="keep polling")
    ap.add_argument("--interval", type=int, default=10, help="poll seconds")
    ap.add_argument("--no-initial", action="store_true",
                    help="in watch mode, don't process the current save at startup")
    args = ap.parse_args(argv)

    save_dirs = candidate_save_dirs(args.save_dir)
    if not save_dirs:
        raise SystemExit("no save folders found. Pass --save-dir <.../"
                         "0009000000000001/<config>> containing SARC* folders.")
    print("[watch] save folders: %s" % "; ".join(save_dirs))
    print("[watch] output: %s" % default_out(args))

    def signature(cand):
        return (cand["blob0"], cand["size"], cand["mtime"], cand["timestamp"])

    last = None
    while True:
        cand = find_newest(save_dirs, args.slot)
        if cand is None:
            print("[watch] no complete save found yet")
            if not args.watch:
                return 2
        else:
            sig = signature(cand)
            if sig != last:
                if args.watch and os.path.isfile(cand["blob0"]):
                    # confirm size/mtime stable before reading (game writing)
                    time.sleep(1.5)
                    again = find_newest(save_dirs, args.slot)
                    if again is None or signature(again) != sig:
                        if not args.watch:
                            return 2
                        time.sleep(args.interval)
                        continue
                if args.watch and last is None and args.no_initial:
                    last = sig
                else:
                    process(cand, args)
                    last = sig
            elif not args.watch:
                process(cand, args)
                return 0
        if not args.watch:
            return 0
        time.sleep(args.interval)


if __name__ == "__main__":
    raise SystemExit(main())
