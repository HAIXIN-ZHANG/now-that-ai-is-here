"""Reproduce A5-R3 from the pinned, typeset 293-page proof in 13b4a46."""
import argparse
import hashlib
import re
import unicodedata
from pathlib import Path

from frozen_xref import frozen_bytes
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject

BASE_SHA256 = "c975ef03fb5507e267760cd697af28e12b6f9ca9aa14faf009f7aad3419562a9"
CODE = "A5-R3"
RADICAL = re.compile("[\u2f00-\u2fd5]")
# The frozen Skia export uses single-codepoint bfchar lines for these glyphs.
# Match only destinations. A range, CID, glyph ID or page text is never rewritten.
DESTINATION = re.compile(rb"(?m)^(<[0-9A-F]+> )<(2F[0-9A-F]{2})>$")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def ideograph(c):
    # Limit compatibility decomposition to the 214 Kangxi radicals.
    tag, target = unicodedata.decomposition(c).split()
    require(tag == "<compat>" and 0x4E00 <= int(target, 16) <= 0x9FFF, c)
    return chr(int(target, 16))


def repair_destination(match):
    c = chr(int(match[2], 16))
    if not RADICAL.fullmatch(c):
        return match[0]
    return match[1] + f"<{ord(ideograph(c)):04X}>".encode()


def repair_maps(writer):
    seen = set()
    for page in writer.pages:
        for ref in page["/Resources"]["/Font"].values():
            cmap = ref.get_object()["/ToUnicode"]
            if cmap.indirect_reference.idnum in seen:
                continue
            seen.add(cmap.indirect_reference.idnum)
            old = cmap.get_data()
            new = DESTINATION.sub(repair_destination, old)
            if new != old:
                cmap.set_data(new)


def mark_imprint(page):
    # Extend the existing marked edition line in place, using its embedded
    # resources. F51 maps hyphen, R and 3 to 10, 35 and 16.
    stream = page["/Contents"]
    data = stream.get_data()
    end = b"8.8439789 0 Td <18> Tj\nET\nEMC"
    require(data.count(end) == 1, "Unexpected edition line")
    mark = b"8.8439789 0 Td <18> Tj\n/F51 12 Tf\n8 0 Td <103516> Tj\nET\nEMC"
    stream.set_data(data.replace(end, mark))


def verify(original, result):
    require(len(original.pages) == len(result.pages) == 293, "Page count")
    count, hits = 0, 0
    for n, (before, after) in enumerate(zip(original.pages, result.pages), start=1):
        raw, updated = before.extract_text(), after.extract_text()
        expected, changed = RADICAL.subn(lambda match: ideograph(match[0]), raw)
        count += changed
        hits += updated.count("页面")
        if n == 2:
            expected = expected.replace("中文修订版 · A5", f"中文修订版 · {CODE}", 1)
            require(CODE in updated, "Missing print code")
        else:
            require(before.get_contents().get_data() == after.get_contents().get_data(),
                    f"Changed page stream on page {n}")
        require(not RADICAL.search(updated) and updated == expected, f"Raw text on page {n}: {updated[:70]!r}")
        require(before.mediabox == after.mediabox, f"Page box on page {n}")
    require((count, hits) == (13550, 291), f"Unexpected counts {count}, {hits}")
    require("最后一把椅子" in result.pages[140].extract_text(), "Chapter 21")
    targets, folios = [], []
    for page in result.pages[2:5]:
        folios.extend(int(n) for n in re.findall(r" (\d+)\s*$", page.extract_text(), re.M))
        for annotation in page["/Annots"]:
            name = annotation.get_object()["/Dest"]
            targets.append(result.get_destination_page_number(result.named_destinations[name]) + 1)
    require(len(targets) == 60 and targets == folios, "Contents destinations")
    print(f"{count} corrected, {hits} raw 页面 hits, {len(targets)} TOC links")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    require(hashlib.sha256(args.base.read_bytes()).hexdigest() == BASE_SHA256, "Wrong base PDF")
    # Retain all original objects byte-for-byte, including high-precision
    # coordinates. Incremental xref streams require PDF 1.5.
    writer = PdfWriter(args.base, incremental=True)
    writer.root_object[NameObject("/Version")] = NameObject("/1.5")
    repair_maps(writer)
    mark_imprint(writer.pages[1])
    data = frozen_bytes(writer)
    with args.output.open("xb") as out:
        out.write(data)
    verify(PdfReader(args.base), PdfReader(args.output))
    print(args.output.stat().st_size, hashlib.sha256(args.output.read_bytes()).hexdigest())


if __name__ == "__main__":
    main()
