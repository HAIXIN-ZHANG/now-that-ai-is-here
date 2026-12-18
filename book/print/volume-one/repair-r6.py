"""Reproduce A5-R6's author metadata and text layer from its frozen print stream."""
import argparse
import hashlib
import io
from pathlib import Path
from runpy import run_path

from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject

BASE_SIZE = 4578530
BASE_SHA256 = "3a3a6086f88c2d7872f714d7e9ca774d7c212b894c2850f4b92160f5a1e7cd99"
CORRECTION = "从误删前的恢复点起，把之后的所有操作一股脑重放，误删也会跟着第二次进来。"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    with args.base.open("rb") as source:
        base = source.read(BASE_SIZE)
    if hashlib.sha256(base).hexdigest() != BASE_SHA256:
        raise ValueError("Expected the frozen A5-R6 print stream")

    # R6 uses the same font mappings as R5. Its printing code is already typeset.
    repair_maps = run_path(str(Path(__file__).with_name("repair-r5.py")))["repair_maps"]
    writer = PdfWriter(io.BytesIO(base), incremental=True)
    writer.root_object[NameObject("/Version")] = NameObject("/1.5")
    repair_maps(writer)
    writer.add_metadata({"/Author": "缸子太子与世界", "/Subject": "A5-R6 · Chapter 40 correction"})
    # Retarget only the two outbound links in the frozen printing.
    for page_number, object_id, target in (
        (2, 76, "https://github.com/HAIXIN-ZHANG/now-that-ai-is-here/blob/main/LICENSE-CONTENT.md"),
        (36, 400, "https://haixin-zhang.github.io/now-that-ai-is-here/zh/read/before-we-start/#three-waits"),
    ):
        refs = writer.pages[page_number - 1]["/Annots"]
        (link,) = (ref.get_object() for ref in refs if ref.idnum == object_id)
        if link["/Subtype"] != "/Link" or link["/A"]["/S"] != "/URI":
            raise ValueError(f"Unexpected link on page {page_number}")
        link["/A"][NameObject("/URI")] = TextStringObject(target)

    output = io.BytesIO()
    writer.write(output)
    output.seek(0)
    doc = PdfReader(output, strict=True)
    if len(doc.pages) != 293 or "A5-R6" not in doc.pages[1].extract_text():
        raise ValueError("Unexpected edition or pagination")
    text = "".join("".join(page.extract_text().split()) for page in doc.pages)
    if text.count(CORRECTION) != 1 or "把误删后的所有操作" in text:
        raise ValueError("Incorrect Chapter 40 replay example")
    with args.output.open("xb") as destination:
        destination.write(output.getvalue())
    print(args.output.stat().st_size, hashlib.sha256(output.getvalue()).hexdigest())


if __name__ == "__main__":
    main()
