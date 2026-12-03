#!/usr/bin/env python3
"""Compares PNGs with the same name in two folders, pixel by pixel (no PIL needed)."""
import sys, os, zlib, struct


def decode(path):
    data = open(path, "rb").read()
    assert data[:8] == b"\x89PNG\r\n\x1a\n"
    pos, idat, w = 8, b"", None
    while pos < len(data):
        ln, typ = struct.unpack(">I4s", data[pos:pos + 8])
        chunk = data[pos + 8:pos + 8 + ln]
        if typ == b"IHDR":
            w, h, depth, ctype = struct.unpack(">IIBB", chunk[:10])
        elif typ == b"IDAT":
            idat += chunk
        pos += 12 + ln
    bpp = {6: 4, 2: 3, 0: 1, 4: 2}[ctype] * depth // 8
    raw = zlib.decompress(idat)
    stride = w * bpp
    out, prev, i = [], bytearray(stride), 0
    for _ in range(h):
        f = raw[i]; line = bytearray(raw[i + 1:i + 1 + stride]); i += 1 + stride
        for x in range(stride):
            a = line[x - bpp] if x >= bpp else 0
            b = prev[x]
            c = prev[x - bpp] if x >= bpp else 0
            if f == 1: line[x] = (line[x] + a) & 255
            elif f == 2: line[x] = (line[x] + b) & 255
            elif f == 3: line[x] = (line[x] + (a + b) // 2) & 255
            elif f == 4:
                p = a + b - c; pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                pr = a if pa <= pb and pa <= pc else (b if pb <= pc else c)
                line[x] = (line[x] + pr) & 255
        out.append(bytes(line)); prev = line
    return w, h, bpp, out


a_dir, b_dir = sys.argv[1], sys.argv[2]
same = diff = 0
for name in sorted(os.listdir(a_dir)):
    if not name.endswith(".png"):
        continue
    pb = os.path.join(b_dir, name)
    if not os.path.exists(pb):
        print(f"MISSING {name}"); diff += 1; continue
    wa, ha, bpa, ra = decode(os.path.join(a_dir, name))
    wb, hb, bpb, rb = decode(pb)
    if (wa, ha) != (wb, hb):
        print(f"DIFF {name}: size {wa}x{ha} vs {wb}x{hb}"); diff += 1; continue
    nrows = sum(1 for x, y in zip(ra, rb) if x != y)
    if nrows == 0 and bpa == bpb:
        print(f"SAME {name}"); same += 1
    else:
        print(f"DIFF {name}: {nrows} of {ha} pixel rows differ"); diff += 1
print(f"same {same}, different {diff}")
