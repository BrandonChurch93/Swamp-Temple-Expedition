"""Packs the skin's weights of a built body smaller, with no hair and no point fewer.

Run after build.py and before record.py, on the folder build.py wrote:
    python3 pipeline/blender/spider/pack.py <folder>

Blender writes the weights of the skin (WEIGHTS_0) as four floats a point. The format (glTF 2.0, Skinned Mesh
Attributes) also takes them as four unsigned shorts a point, each a share of the short's most ("normalized"),
which the page's loader reads as it reads floats. This script writes them so, in place, and changes nothing
else of the file: every point, hair, triangle, bone and other number stays as build.py wrote it. A row's
four shares add up to the short's most exactly, so the weights of a point still add up to one.
No Blender is run here and bpy is not read.
"""
import json
import os
import struct
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
UNIT = os.path.basename(HERE)
# The format's own numbers (the Khronos glTF 2.0 text): the binary layout, and the two kinds of number an accessor is held in.
MAGIC, VERSION, HEAD, CHUNK_HEAD, JSON_CHUNK, BIN_CHUNK, ALIGN = 0x46546C67, 2, 12, 8, 0x4E4F534A, 0x004E4942, 4
FLOAT, SHORT, SHORT_MOST, WIDE = 5126, 5123, 0xFFFF, 4
NAME = 'WEIGHTS_0'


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
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            index = prim['attributes'].get(NAME)
            if index is None or index in anew:
                continue
            acc = accessors[index]
            if acc['componentType'] == SHORT and acc.get('normalized'):
                continue
            view = views[acc['bufferView']]
            users = [i for i, other in enumerate(accessors) if other.get('bufferView') == acc['bufferView']]
            if acc['componentType'] != FLOAT or acc['type'] != 'VEC4' or acc.get('byteOffset', 0) or view.get('byteStride') or users != [index] or 'sparse' in acc:
                raise SystemExit(f'{NAME} is not held as this script reads it.')
            start = view.get('byteOffset', 0)
            rows = struct.iter_unpack('<' + 'f' * WIDE, numbers[start:start + acc['count'] * WIDE * 4])
            out = bytearray()
            for row in rows:
                out += struct.pack('<' + 'H' * WIDE, *shares(row))
            anew[acc['bufferView']] = bytes(out)
            acc['componentType'] = SHORT
            acc['normalized'] = True
            acc.pop('min', None)
            acc.pop('max', None)
            done += acc['count']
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
    return struct.pack('<III', MAGIC, VERSION, whole) + struct.pack('<II', len(text), JSON_CHUNK) + text + struct.pack('<II', len(out), BIN_CHUNK) + out, done


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit('usage: pack.py <folder>')
    file = os.path.join(os.path.abspath(sys.argv[1]), f'{UNIT}.glb')
    before = open(file, 'rb').read()
    after, points = packed(before)
    if points:
        open(file, 'wb').write(after)
    print(f'{file}: {len(before)} bytes before, {len(after) if points else len(before)} after; the weights of {points} points packed.')
