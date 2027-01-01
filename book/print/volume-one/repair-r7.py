"""Reproduce A5-R7's author metadata and text layer from its frozen print stream."""
import argparse
import hashlib
import io
from pathlib import Path
from runpy import run_path

from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject

BASE_SIZE = 4581181
BASE_SHA256 = "38585aa290980998f8030efa4a202092d1a2efdd916a0561cd34442f02b8669c"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    with args.base.open("rb") as source:
        base = source.read(BASE_SIZE)
    if hashlib.sha256(base).hexdigest() != BASE_SHA256:
        raise ValueError("Expected the frozen A5-R7 print stream")

    # R7 has the fonts of R5 and R6. The pen name, the printing code and the two project links are typeset.
    repair_maps = run_path(str(Path(__file__).with_name("repair-r5.py")))["repair_maps"]
    writer = PdfWriter(io.BytesIO(base), incremental=True)
    writer.root_object[NameObject("/Version")] = NameObject("/1.5")
    repair_maps(writer)
    writer.add_metadata({"/Author": "缸子太子与它们的球", "/Subject": "A5-R7 · New pen name"})
    output = io.BytesIO()
    writer.write(output)
    data = output.getvalue()
    doc = PdfReader(io.BytesIO(data), strict=True)
    if len(doc.pages) != 293 or "A5-R7" not in doc.pages[1].extract_text():
        raise ValueError("Unexpected edition or pagination")
    text = "".join("".join(page.extract_text().split()) for page in doc.pages)
    if text.count("缸子太子与它们的球") != 3 or "缸子太子与世界" in text:
        raise ValueError("Unexpected pen name")
    with args.output.open("xb") as destination:
        destination.write(data)
    print(args.output.stat().st_size, hashlib.sha256(data).hexdigest())


if __name__ == "__main__":
    main()
