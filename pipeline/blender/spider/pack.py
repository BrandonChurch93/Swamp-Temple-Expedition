"""Packs a built body smaller, with no hair and no point fewer.

Run after build.py and before record.py, on the folder build.py wrote:
    python3 pipeline/blender/spider/pack.py <folder>

Two things, each in place, and nothing else of the file changes: every point, hair, triangle and bone stays
as build.py wrote it.

1. The weights. Blender writes the weights of the skin (WEIGHTS_0) as four floats a point. The format
(glTF 2.0, Skinned Mesh Attributes) also takes them as four unsigned shorts a point, each a share of the
short's most ("normalized"), which the page's loader reads as it reads floats. A row's four shares add up
to the short's most exactly, so the weights of a point still add up to one.

2. The way the grain runs. Blender writes a tangent (TANGENT) as four floats a point. This body wears no
sheet, so the page asks the tangents for one thing alone: the way the grain of the surface runs at a point.
The page also reads that way from a row of the maker's own, `_ALONG` (three numbers a point, in the mesh's
own space), and where a mesh has it the tangents are not asked. This script writes the tangent's first
three numbers as `_ALONG`, each a signed byte that is a share of the byte's most ("normalized"; the format
takes a row of the maker's own in any kind of number but the unsigned whole of four bytes), four bytes
apart as the format asks of a point's row, and leaves TANGENT out: four bytes a point where sixteen lay.

Where the grain has no one way (the top and the bottom of a ball, the middle of a closed end: the points
round such a point run every way, so Blender's answer there is a matter of chance, and two runs of build.py
gave two answers at an eye's top; MEASURED Dec 6, 2026, twelve runs, `_ALONG` alone, two to four points),
this script sets the way itself, from rows that are the same in every run (the places, the UVs, the
normals and the triangles; no tangent is asked). Each triangle has a way of its own: the way its places run
as its U grows. A point of POLE_LEAST triangles or more whose triangles' ways, each made one long, add up to
less than POLE_SHARE of their count takes the way of its triangle first in the file's order, turned square
to its own normal. Two runs then write the same bytes.

No Blender is run here and bpy is not read.
"""
import json
import math
import os
import struct
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
UNIT = os.path.basename(HERE)
# The format's own numbers (the Khronos glTF 2.0 text): the binary layout, and the kinds of number an accessor is held in.
MAGIC, VERSION, HEAD, CHUNK_HEAD, JSON_CHUNK, BIN_CHUNK, ALIGN = 0x46546C67, 2, 12, 8, 0x4E4F534A, 0x004E4942, 4
FLOAT, SHORT, SHORT_MOST, BYTE, BYTE_MOST, WIDE = 5126, 5123, 0xFFFF, 5120, 0x7F, 4
NAME, TANGENT, ALONG, ALONG_WIDE = 'WEIGHTS_0', 'TANGENT', '_ALONG', 3
KINDS, WIDTHS = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}, {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
# Where the grain has no one way (see above): the fewest triangles of such a point, and the share of their count under which their ways' sum must lie.
POLE_LEAST, POLE_SHARE = 3, 0.5


def pad(data, with_byte):
    return data + with_byte * (-len(data) % ALIGN)


def shares(row):
    """Four weights as four whole shares that add up to the short's most: each rounded down, the rest handed to the largest remainders."""
    total = sum(row)
    if total <= 0:
        return [0] * len(row)
    exact = [value / total * SHORT_MOST for value in row]
    whole = [int(value) for value in exact]
    left = SHORT_MOST - sum(whole)
    for at in sorted(range(len(row)), key=lambda i: (whole[i] - exact[i], i))[:left]:
        whole[at] += 1
    return whole


def along(row):
    """A tangent's first three numbers, made one long, as three signed bytes that are shares of the byte's most, and a fourth byte that fills the row."""
    way = row[:ALONG_WIDE]
    long = math.sqrt(sum(value * value for value in way))
    if not long > 0:
        return [0] * WIDE
    return [max(-BYTE_MOST, min(BYTE_MOST, round(value / long * BYTE_MOST))) for value in way] + [0] * (WIDE - ALONG_WIDE)


def read(accessors, views, numbers, index):
    """The rows of an accessor as the file holds them, each a tuple."""
    acc = accessors[index]
    view = views[acc['bufferView']]
    if 'sparse' in acc:
        raise SystemExit('a sparse row is not read by this script.')
    form = '<' + KINDS[acc['componentType']] * WIDTHS[acc['type']]
    step = view.get('byteStride') or struct.calcsize(form)
    start = view.get('byteOffset', 0) + acc.get('byteOffset', 0)
    return [struct.unpack_from(form, numbers, start + i * step) for i in range(acc['count'])]


def one_long(way):
    long = math.sqrt(sum(value * value for value in way))
    return [value / long for value in way] if long > 0 else None


def steadied(ways, places, uvs, normals, corners):
    """Sets, in place, the way of each point where the grain has no one way (see the head of this file). ways: a list of byte rows as along() gives
    them. Returns how many points it set."""
    of_point = [[] for _ in ways]
    for k in range(0, len(corners) - 2, 3):
        a, b, c = corners[k:k + 3]
        first = [q - p for p, q in zip(places[a], places[b])]
        second = [q - p for p, q in zip(places[a], places[c])]
        u1, v1, u2, v2 = uvs[b][0] - uvs[a][0], uvs[b][1] - uvs[a][1], uvs[c][0] - uvs[a][0], uvs[c][1] - uvs[a][1]
        turn = u1 * v2 - u2 * v1
        way = one_long([(f * v2 - s * v1) * (1 if turn > 0 else -1) for f, s in zip(first, second)]) if turn != 0 else None
        if way:
            for point in (a, b, c):
                of_point[point].append(way)
    count = 0
    for i, near in enumerate(of_point):
        if len(near) < POLE_LEAST:
            continue
        total = [sum(way[axis] for way in near) for axis in range(ALONG_WIDE)]
        if not math.sqrt(sum(t * t for t in total)) < POLE_SHARE * len(near):
            continue
        normal, way = one_long(normals[i][:ALONG_WIDE]), near[0]
        if normal:
            lean = sum(w * n for w, n in zip(way, normal))
            way = [w - n * lean for w, n in zip(way, normal)]
        if not one_long(way):
            raise SystemExit(f'point {i}: its first triangle gives no way square to its normal.')
        ways[i] = along(way + [0] * (WIDE - ALONG_WIDE))
        count += 1
    return count


def alone(accessors, views, index, name):
    """The accessor and its view, where the row is held as this script reads it: four floats a point, in a view of its own."""
    acc = accessors[index]
    view = views[acc['bufferView']]
    users = [i for i, other in enumerate(accessors) if other.get('bufferView') == acc['bufferView']]
    if acc['componentType'] != FLOAT or acc['type'] != 'VEC4' or acc.get('byteOffset', 0) or view.get('byteStride') or users != [index] or 'sparse' in acc:
        raise SystemExit(f'{name} is not held as this script reads it.')
    return acc, view


def packed(glb):
    magic, version, _ = struct.unpack_from('<III', glb, 0)
    if magic != MAGIC or version != VERSION:
        raise SystemExit('not a binary glTF file of version 2.')
    size, kind = struct.unpack_from('<II', glb, HEAD)
    if kind != JSON_CHUNK:
        raise SystemExit('the first chunk is not the text.')
    doc = json.loads(glb[HEAD + CHUNK_HEAD:HEAD + CHUNK_HEAD + size].decode('utf8'))
    at = HEAD + CHUNK_HEAD + size
    length, kind = struct.unpack_from('<II', glb, at)
    if kind != BIN_CHUNK:
        raise SystemExit('the second chunk is not the numbers.')
    numbers = glb[at + CHUNK_HEAD:at + CHUNK_HEAD + length]
    views, accessors = doc['bufferViews'], doc['accessors']
    anew = {}
    done = 0
    turned = 0
    set_here = 0
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            index = prim['attributes'].get(NAME)
            if index is not None:
                acc = accessors[index]
                if not (acc['componentType'] == SHORT and acc.get('normalized')):
                    acc, view = alone(accessors, views, index, NAME)
                    start = view.get('byteOffset', 0)
                    out = bytearray()
                    for row in struct.iter_unpack('<' + 'f' * WIDE, numbers[start:start + acc['count'] * WIDE * 4]):
                        out += struct.pack('<' + 'H' * WIDE, *shares(row))
                    anew[acc['bufferView']] = bytes(out)
                    acc['componentType'] = SHORT
                    acc['normalized'] = True
                    acc.pop('min', None)
                    acc.pop('max', None)
                    done += acc['count']
            index = prim['attributes'].get(TANGENT)
            if index is not None:
                if ALONG in prim['attributes']:
                    raise SystemExit(f'the file has {ALONG} and {TANGENT} both.')
                acc, view = alone(accessors, views, index, TANGENT)
                start = view.get('byteOffset', 0)
                ways = [along(row) for row in struct.iter_unpack('<' + 'f' * WIDE, numbers[start:start + acc['count'] * WIDE * 4])]
                rows = [read(accessors, views, numbers, prim['attributes'][name]) for name in ('POSITION', 'TEXCOORD_0', 'NORMAL')]
                set_here += steadied(ways, *rows, [row[0] for row in read(accessors, views, numbers, prim['indices'])])
                out = bytearray()
                for way in ways:
                    out += struct.pack('<' + 'b' * WIDE, *way)
                anew[acc['bufferView']] = bytes(out)
                view['byteStride'] = WIDE
                acc['componentType'] = BYTE
                acc['normalized'] = True
                acc['type'] = 'VEC3'
                acc.pop('min', None)
                acc.pop('max', None)
                del prim['attributes'][TANGENT]
                prim['attributes'][ALONG] = index
                turned += acc['count']
    out = b''
    for i, view in enumerate(views):
        data = anew.get(i)
        if data is None:
            start = view.get('byteOffset', 0)
            data = numbers[start:start + view['byteLength']]
        out = pad(out, b'\x00')
        view['byteOffset'] = len(out)
        view['byteLength'] = len(data)
        out += data
    out = pad(out, b'\x00')
    doc['buffers'][0]['byteLength'] = len(out)
    text = pad(json.dumps(doc, separators=(',', ':')).encode('utf8'), b' ')
    whole = HEAD + CHUNK_HEAD + len(text) + CHUNK_HEAD + len(out)
    return struct.pack('<III', MAGIC, VERSION, whole) + struct.pack('<II', len(text), JSON_CHUNK) + text + struct.pack('<II', len(out), BIN_CHUNK) + out, done, turned, set_here


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit('usage: pack.py <folder>')
    file = os.path.join(os.path.abspath(sys.argv[1]), f'{UNIT}.glb')
    before = open(file, 'rb').read()
    after, points, ways, set_here = packed(before)
    if points or ways:
        open(file, 'wb').write(after)
    print(f'{file}: {len(before)} bytes before, {len(after) if points or ways else len(before)} after; the weights of {points} points packed, the grain\'s way of {ways} points written as {ALONG}, {set_here} of them set here where it has no one way.')
