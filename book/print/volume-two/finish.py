"""Repair Chrome's copy text and audit both R3 editions before writing final PDFs."""
import hashlib
import io
import json
import re
import sys
import unicodedata
from pathlib import Path

import pypdf
from pypdf.generic import DecodedStreamObject, NameObject

if not __debug__:
    sys.exit("Run without -O. The audit requires assertions.")
pin = Path(__file__).resolve().parents[1] / "volume-one/requirements.txt"
assert f"pypdf=={pypdf.__version__}" in pin.read_text().splitlines(), "Check the print requirements"
assert len(sys.argv) == 2 and re.fullmatch("[a-z0-9][a-z0-9-]*", sys.argv[1])
directory = Path(".artifacts/print/volume-two") / sys.argv[1]


def digest(data):
    return hashlib.sha256(data).hexdigest()


def reviewed_bytes(lang, data):
    # Compare every byte of the reviewed layout except the two PDF timestamps.
    # This also guards against a silent font substitution or pagination drift.
    reference = {
        "zh": "f35e66912b71ac9616ed0394e8bc7bc6890e7171fdc5d102e1e17f4d4afc8b2e",
        "en": "c524fb536c77a418d0247b6699d4d6799c3787c8392a8e8681f89732de3aaacc",
    }
    dates = rb"(?m)^/(CreationDate|ModDate) \(D\\072\d{14}\\05300\\04700\\047\)$"
    masked = re.sub(dates, rb"/\1 (UTC)", data)
    return sorted(re.findall(dates, data)) == [b"CreationDate", b"ModDate"] and digest(masked) == reference[lang]


def fix_cmap(font):
    # Only the text map changes. The font program and visible glyphs are untouched.
    name = str(font.get("/BaseFont"))
    cmap = font["/ToUnicode"].get_data().decode()
    if not re.search(r"<(2[E-F][0-9A-F]{2}|FB01)>", cmap, re.I):
        return None

    def mapped(key, value):
        if value == 0xfb01:
            return "00660069"  # fi ligature
        if 0x2e80 <= value <= 0x2fdf:
            # This Songti glyph is 口 in the checked manuscripts, not 又.
            if "STSongti-SC-Regular" in name and key == 0x05d8 and value == 0x2f1c:
                return "53E3"
            glyph = chr(value)
            value = ord({"⻔": "门", "⻋": "车", "⻚": "页"}.get(glyph, unicodedata.normalize("NFKC", glyph)))
        return f"{value:04X}"

    def expand(block):
        rows = []
        for line in block[2].strip().splitlines():
            fields = re.findall(r"<([0-9A-Fa-f]+)>", line)
            if block[1] == "bfchar":
                src, code = fields
                out = mapped(int(src, 16), int(code, 16)) if len(code) == 4 else code
                rows.append(f"<{src}> <{out}>")
            else:
                src, last, code = fields
                assert len(code) == 4 and "[" not in line, "Unreviewed range syntax"
                for key in range(int(src, 16), int(last, 16) + 1):
                    out = mapped(key, int(code, 16) + key - int(src, 16))
                    rows.append(f"<{key:0{len(src)}X}> <{out}>")
        chunks = [rows[i:i + 100] for i in range(0, len(rows), 100)]
        return "\n".join(f"{len(c)} beginbfchar\n" + "\n".join(c) + "\nendbfchar" for c in chunks)

    return re.sub(r"\d+ begin(bfchar|bfrange)\s*([\s\S]*?)end\1", expand, cmap).encode()


def fonts(page):
    for ref in page["/Resources"].get("/Font", {}).values():
        yield ref.get_object()


def remap(original):
    writer = pypdf.PdfWriter(clone_from=original)
    seen = set()
    for page in writer.pages:
        for font in fonts(page):
            if id(font) not in seen:
                seen.add(id(font))
                data = fix_cmap(font)
                if data:
                    stream = DecodedStreamObject()
                    stream.set_data(data)
                    font[NameObject("/ToUnicode")] = writer._add_object(stream.flate_encode())
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def check_font(font):
    assert "/ToUnicode" in font
    kind = str(font["/Subtype"])
    if kind == "/Type3":
        assert font["/CharProcs"]
        name = font["/FontDescriptor"]["/FontName"]
    else:
        child = font["/DescendantFonts"][0].get_object() if kind == "/Type0" else font
        assert any(k in child["/FontDescriptor"] for k in ("/FontFile", "/FontFile2", "/FontFile3"))
        name = font["/BaseFont"]
    return str(name).split("+")[-1]


def clean(text):
    return "".join(text.split())


def finish(lang):
    record = json.loads((directory / f"{lang}-inputs.json").read_text(encoding="utf8"))
    raw = (directory / f"{lang}-raw.pdf").read_bytes()
    assert record["raw"] == digest(raw)
    original = pypdf.PdfReader(io.BytesIO(raw))
    data = remap(original)
    doc = pypdf.PdfReader(io.BytesIO(data))
    assert doc.metadata.title == record["title"] and len(doc.pages) == len(original.pages)
    head = clean(record["title"] + "/" + record["series"])
    dest = {k.lstrip("/"): doc.get_destination_page_number(v) + 1 for k, v in doc.named_destinations.items()}
    chapters = record["chapters"]
    starts = [dest[c["id"]] for c in chapters] + [len(doc.pages) + 1]
    assert len(chapters) == 54 and len(dest) == 59 and sorted(set(starts)) == starts and starts[0] == 7
    faces, links, urls, texts = set(), {}, {}, {}
    for j, page in enumerate(doc.pages, 1):
        assert page.get_contents().get_data() == original.pages[j - 1].get_contents().get_data()
        assert abs(float(page.mediabox.width) - 148 / 25.4 * 72) < 1.1
        assert abs(float(page.mediabox.height) - 210 / 25.4 * 72) < 1.1
        if j == 1:
            assert not page.extract_text().strip()
            continue
        faces.update(check_font(f) for f in fonts(page))
        ann = [a.get_object() for a in page.get("/Annots", [])]
        links[j] = {str(a["/Dest"]).lstrip("/") for a in ann if "/Dest" in a and a["/Subtype"] == "/Link"
                    and a["/Rect"][2] > a["/Rect"][0] and a["/Rect"][3] > a["/Rect"][1]}
        urls[j] = {str(a["/A"]["/URI"]) for a in ann if "/A" in a and "/URI" in a["/A"]}
        text = clean(page.extract_text())
        prefix = head + str(j)
        assert text.startswith(prefix) and "�" not in text and "LOCALPROOF" not in text.upper(), (j, text[:65])
        texts[j] = text[len(prefix):]
        assert len(texts[j]) >= 60, ("Inspect short page", j)

    rows = []
    for i, c in enumerate(chapters):
        start, stop = starts[i:i + 2]
        toc = "contents" + str(i // 11)
        assert dest[toc] == 2 + i // 11 and c["id"] in links[dest[toc]] and toc in links[start]
        assert clean(c["number"] + c["title"]) in texts[dest[toc]]
        assert set(c["urls"]) == set.union(*(urls[j] for j in range(start, stop))), c["id"]
        source = clean(c["number"] + c["part"] + c["title"] + "".join(c["text"]))
        extracted = "".join(texts[j] for j in range(start, stop))
        assert source == extracted, ("Text mismatch", c["id"])
        rows.append(dict(id=c["id"], first=start, last=stop - 1, textSha256=digest(source.encode())))
    result = dict(pages=len(doc.pages), sha256=digest(data), raw=record["raw"], fonts=sorted(faces),
                  header=head, pypdf=pypdf.__version__, sameLayoutBytes=reviewed_bytes(lang, data), chapters=rows)
    print(lang, result["pages"], result["sha256"], flush=True)
    return data, result


results = {lang: finish(lang) for lang in ("zh", "en")}
output = directory / "final"
output.mkdir()
for lang, (data, result) in results.items():
    with (output / f"volume-two-{lang}-A5-R3.pdf").open("xb") as f:
        f.write(data)
    with (output / f"{lang}-audit.json").open("x") as f:
        json.dump(result, f, indent=2, ensure_ascii=False)

if not all(result["sameLayoutBytes"] for _, result in results.values()):
    sys.exit("R3 byte comparison differs. Inspect the proof, fonts and page geometry before any use.")
