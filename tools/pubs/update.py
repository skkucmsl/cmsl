#!/usr/bin/env python3
"""Weekly publication update (run by .github/workflows/update-publications.yml).

Looks up Prof. Jonghwan Suhr's works on OpenAlex (free, no key) and adds journal
papers that are not on the site yet to the top of window.PUBS in js/data.js.

- tools/pubs/seen.json lists the OpenAlex works already known when this was set up
  (and every work added since), so older records left out on purpose are never re-added.
- Author names are written the way the site already spells them (People, Alumni and
  earlier papers); other names keep OpenAlex's spelling.
"""
import json, re, sys, unicodedata, urllib.request, pathlib

AUTHOR = "A5007172471"          # OpenAlex author id of Jonghwan Suhr (Sungkyunkwan University)
ROOT = pathlib.Path(__file__).resolve().parents[2]
DATA = ROOT / "js" / "data.js"
SEEN = pathlib.Path(__file__).with_name("seen.json")
UA = {"User-Agent": "cmsl-site-updater (https://github.com/skkucmsl/cmsl)"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return json.load(r)


def works():
    # plain page paging (cursor paging needs an API key); newest first, at most 2,000 works
    out = []
    for page in range(1, 11):
        d = get(f"https://api.openalex.org/works?filter=author.id:{AUTHOR}&sort=publication_date:desc&per-page=200&page={page}")
        out += d["results"]
        if len(d["results"]) < 200:
            break
    return out


def key(name):
    n = unicodedata.normalize("NFD", name)
    n = "".join(c for c in n if unicodedata.category(c) != "Mn")
    n = re.sub(r"^(Dr\.|Professor|Prof\.)\s+", "", n)
    return re.sub(r"[^a-z]", "", n.lower())


def latin(n):
    return bool(n) and all(ord(c) < 0x2E80 for c in n)


def author_name(a, spell):
    """Site spelling if known; otherwise OpenAlex's name, or the publisher's romanized
    name when OpenAlex gives it in Hangul/Chinese characters ("Jang, Jaejun" -> "Jaejun Jang")."""
    names = [a["author"].get("display_name") or "", a.get("raw_author_name") or ""]
    for n in names:
        if key(n) in spell:
            return spell[key(n)]
    for n in names:
        if latin(n):
            n = n.strip()
            if "," in n:
                last, first = [x.strip() for x in n.split(",", 1)]
                n = f"{first} {last}"
            return spell.get(key(n), n)
    return names[0]


def doi_of(w):
    d = (w.get("doi") or "").lower()
    return d.replace("https://doi.org/", "") or None


def main():
    text = DATA.read_text(encoding="utf-8")
    known_dois = {d.lower() for d in re.findall(r'"doi": "([^"]+)"', text)}
    # site spellings: people, alumni and authors of papers already listed
    spell = {}
    for n in re.findall(r'"authors": "([^"]+)"', text):
        for a in n.split(", "):
            spell.setdefault(key(a), a)
    for n in re.findall(r'\{"name": "([^"]+)"', text):
        spell[key(n)] = re.sub(r"^(Dr\.|Professor)\s+", "", n)

    all_works = works()
    seen = set(json.loads(SEEN.read_text())) if SEEN.exists() else None
    if seen is None:  # first run: remember everything, add nothing
        SEEN.write_text(json.dumps(sorted(w["id"] for w in all_works), indent=0) + "\n")
        print(f"baseline saved: {len(all_works)} works")
        return

    new = []
    for w in all_works:
        if w["id"] in seen:
            continue
        seen.add(w["id"])
        doi = doi_of(w)
        src = ((w.get("primary_location") or {}).get("source") or {})
        if not doi or doi in known_dois or w.get("type") not in ("article", "review", "letter") \
                or src.get("type") != "journal" or w.get("is_retracted"):
            continue
        authors = [author_name(a, spell) for a in w["authorships"]]
        b = w.get("biblio") or {}
        vol = (b.get("volume") or "") + (f"({b['issue']})" if b.get("issue") else "")
        pages = b.get("first_page") or ""
        if pages and b.get("last_page") and b["last_page"] != pages:
            pages += "–" + b["last_page"]
        vol = ", ".join(x for x in (vol, pages) if x)
        title = re.sub(r"<[^>]+>", "", w.get("title") or "").strip()
        new.append((w.get("publication_date") or "", {
            "type": "journal", "year": w.get("publication_year"), "authors": ", ".join(authors),
            "title": title, "venue": src.get("display_name", ""), "vol": vol, "doi": doi}))
        known_dois.add(doi)

    SEEN.write_text(json.dumps(sorted(seen), indent=0) + "\n")
    if not new:
        print("no new papers")
        return
    new.sort(key=lambda x: x[0], reverse=True)
    lines = "".join("  " + json.dumps(p, ensure_ascii=False) + ",\n" for _, p in new)
    text = text.replace("window.PUBS = [\n", "window.PUBS = [\n" + lines, 1)
    DATA.write_text(text, encoding="utf-8")
    print(f"added {len(new)} paper(s):")
    for _, p in new:
        print(" -", p["year"], p["title"])


if __name__ == "__main__":
    sys.exit(main())
