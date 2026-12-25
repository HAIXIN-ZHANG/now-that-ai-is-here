"""Write an incremental update with the cross-reference layout of the published printings."""
import io
import re
import zlib


def frozen_bytes(writer):
    # The published A5-R3 to A5-R6 files store generation numbers in one byte.
    # pypdf 7.2 and later use two. Every generation here is zero, so dropping
    # the extra zero byte restores the published encoding without losing data.
    output = io.BytesIO()
    writer.write(output)
    data = output.getvalue()
    end = re.search(rb"startxref\n(\d+)\n%%EOF\n\Z", data)
    if not end:
        raise ValueError("Unexpected end of the incremental update")
    start = int(end[1])
    head = re.match(rb"\d+ 0 obj<<\n/Type /XRef\n.*?/W \[ 1 4 2 \].*?/Length (\d+)\n>>\nstream\n", data[start:], re.S)
    if not head:
        raise ValueError("Unexpected cross-reference stream. Check the pypdf pin")
    body = start + head.end()
    after = body + int(head[1])
    if not data.startswith(b"\nendstream\nendobj\n", after):
        raise ValueError("Unexpected cross-reference stream length")
    table = zlib.decompress(data[body:after])
    rows = [table[i:i + 7] for i in range(0, len(table), 7)]
    if any(len(row) != 7 or row[5:] != b"\0\0" for row in rows):
        raise ValueError("Expected only generation zero in the update")
    packed = zlib.compress(b"".join(row[:6] for row in rows))
    header = head[0].replace(b"/W [ 1 4 2 ]", b"/W [ 1 4 1 ]")
    header = header.replace(b"/Length " + head[1] + b"\n", b"/Length %d\n" % len(packed))
    return data[:start] + header + packed + data[after:]
