"""Reproduce A5-R5 from the code-wrapped, typeset 293-page proof."""
import argparse
import hashlib
import io
import re
import unicodedata
from pathlib import Path

from frozen_xref import frozen_bytes
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject

BASE_SIZE = 4578277
BASE_SHA256 = "3e33a31b43337c0ee0bdce58ddb0b602ca5c003b9f38b76f0567fdb8f40cdbfe"
SUPPLEMENT = str.maketrans("⻚⻅⻄⻋⻔⺟⻬⻥⻓", "页见西车门母齐鱼长")
RADICAL = re.compile("[\u2e80-\u2fdf]")
# The frozen Skia export uses single-codepoint bfchar lines for single CIDs.
# Match only destinations. Only the separate printing update changes a page glyph.
DESTINATION = re.compile(rb"(?m)^(<[0-9A-F]+> )<(2[EF][0-9A-F]{2})>$")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def ideograph(c):
    if ord(c) in SUPPLEMENT:
        return c.translate(SUPPLEMENT)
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
            # In these embedded fonts CID 05D8 is 口 (/ActualText and
            # source SVGs), even though U+2F1C would decompose to 又.
            # CID 4F really is 又. Never replace every occurrence of 又.
            new = old.replace(b"<05D8> <2F1C>", b"<05D8> <53E3>")
            new = DESTINATION.sub(repair_destination, new)
            # Recover the literal source strings in the seven Latin spans.
            new = new.replace(b"<00C1> <00C2> <FB01>", b"<00C1> <00C2> [<00660069> <0066006C>]")
            # The two adjacent CIDs mean 长 and 门 according to the
            # original /ActualText spans. Their Unicode values are not adjacent.
            new = new.replace(b"<06> <07> <2ED3>", b"<06> <07> [<957F> <95E8>]")
            if new != old:
                cmap.set_data(new)


def mark_printing(writer):
    # In this pinned proof, the two digits share a width and 5 is already embedded.
    title = writer.pages[1]
    font = title["/Resources"]["/Font"]["/F54"]
    require(b"<17> <18> <0034>" in font["/ToUnicode"].get_data(), "Unexpected digit encoding")
    require(font["/FirstChar"] == 0 and font["/Widths"][23:25] == [600, 600], "Unexpected widths")
    label = (b"4.9559784 0 Td <24> Tj\n8.8439789 0 Td <18> Tj\n"
             b"8.1599884 0 Td <10> Tj\n8.219986 0 Td <35> Tj\n9.071991 0 Td <17> Tj\nET")
    stream = title["/Contents"]
    page_bytes = stream.get_data()
    require(page_bytes.count(label) == 1, "Expected one A5-R4 label on page 2")
    stream.set_data(page_bytes.replace(label, label.replace(b"<17>", b"<18>")))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    # The original typeset stream precedes the incremental author and
    # ToUnicode update, so the published bytes can supply the exact input.
    with args.base.open("rb") as file:
        base = file.read(BASE_SIZE)
    require(hashlib.sha256(base).hexdigest() == BASE_SHA256, "Wrong base PDF")
    # Retain all original objects byte-for-byte, including high-precision
    # coordinates. Incremental xref streams require PDF 1.5.
    writer = PdfWriter(io.BytesIO(base), incremental=True)
    writer.root_object[NameObject("/Version")] = NameObject("/1.5")
    repair_maps(writer)
    mark_printing(writer)
    writer.add_metadata({"/Author": "缸子太子与世界", "/Subject": "A5-R5 · Wrapped code with continuation marks"})
    data = frozen_bytes(writer)
    with args.output.open("xb") as out:
        out.write(data)
    check = PdfReader(args.output, strict=True)
    require(len(check.pages) == 293 and "A5-R5" in check.pages[1].extract_text(), "Wrong edition")
    raw = [page.extract_text() for page in check.pages]
    text = "".join(raw)
    require(text.count("A5-R5") == 1 and "A5-R4" not in text, "Conflicting edition labels")
    require(text.count("接口") == 53 and "接又" not in text, "Wrong API text")
    require("接口" in raw[5] and "最后一把椅子" in raw[140], "Wrong source glyphs")
    require("school_id、course_id" in raw[154], "Missing composite grouping")
    require(not re.search(r"[\u2e80-\u2fdf\uf900-\ufaff\U0002f800-\U0002fa1f\ufb00-\ufb06\ufffd]", text),
            "Unexpected radical, compatibility ideograph, ligature or replacement character")
    print(args.output.stat().st_size, hashlib.sha256(args.output.read_bytes()).hexdigest())


if __name__ == "__main__":
    main()
