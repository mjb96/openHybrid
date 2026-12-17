"""Connect IQ object serialisation — an independent Python implementation.

WHAT THIS IS

The Connect IQ companion SDK serialises `Dictionary` / `Array` / `String` / … values into a
byte string before handing them to the transport. This module produces (and reads back) that
same byte string from plain Python values, with no Java, no SDK jar, and no Android.

That is the piece that makes a phone-less test rig possible: once you can encode an object the
way a real companion app would, you can impersonate the phone with a plain TCP server (see
`mock_phone.py`) and drive a watch app running in the simulator.

HOW THE FORMAT WAS OBTAINED

By observation, not by copying: bytes were captured off the wire and matched against values the
simulator then displayed, and the framing was cross-checked against the simulator's own input
decoder. No Garmin code is reproduced here — the layout below is a description of a data format,
which is a fact about a protocol rather than anyone's expression of it.

    [0xABCDABCD][int32 length][string block]     <- only present when the object contains strings
    [0xDA7ADA7A][int32 length][data block]

Everything is BIG-ENDIAN (the default of `java.nio.ByteBuffer`).

String block
    Each UNIQUE string is stored as `uint16 (len + 1)`, its UTF-8 bytes, then a NUL. Strings are
    therefore interned: a string value in the data block is not inlined, it is REFERENCED by its
    byte offset into this block. Duplicates cost nothing.

Data block
    Breadth-first. Each object contributes its header; if it is a container, its children are
    appended to a queue and serialised after the current level. A hash contributes its children
    as a flat (key, value, key, value, …) sequence, in iteration order.

Type tags
    0=null 1=int 2=float 3=string 5=array 9=bool 11=hash 14=long 15=double 19=char 20=bytearray

Floats are emitted as DOUBLE (15), never FLOAT (2): single precision loses roughly a metre on a
latitude, which is enough to move a point to the wrong side of a path.

NO LENGTH PREFIX — objects are self-delimiting

Do not frame these messages. Both blocks carry their own length, so an object's total size is known
from its header, and the transport writes objects back to back with nothing in between. Verified by
capturing what a real companion app puts on the wire: the bytes begin at `0xABCDABCD`, immediately.

Use `deserialize_one()` to peel one object off a stream and get the remainder back.
"""

from __future__ import annotations

import struct
from typing import Any

__all__ = [
    "serialize",
    "deserialize",
    "deserialize_one",
    "object_length",
    "STRING_BLOCK_SENTINEL",
    "DATA_BLOCK_SENTINEL",
]

STRING_BLOCK_SENTINEL = 0xABCDABCD
DATA_BLOCK_SENTINEL = 0xDA7ADA7A

TAG_NULL, TAG_INT, TAG_FLOAT, TAG_STRING = 0, 1, 2, 3
TAG_ARRAY, TAG_BOOL, TAG_HASH = 5, 9, 11
TAG_LONG, TAG_DOUBLE, TAG_CHAR, TAG_BYTEARRAY = 14, 15, 19, 20


def _i32(n: int) -> bytes:
    return struct.pack(">I", n & 0xFFFFFFFF)


def serialize(obj: Any) -> bytes:
    """Encode a Python value (str, int, float, bool, None, list, dict) to the Connect IQ format."""
    strings: list[str] = []
    offsets: dict[str, int] = {}

    def intern(s: str) -> int:
        if s not in offsets:
            offsets[s] = sum(2 + len(x.encode("utf-8")) + 1 for x in strings)
            strings.append(s)
        return offsets[s]

    def collect(o: Any) -> None:
        """Register every string BEFORE serialising: offsets must be known when headers are built."""
        if isinstance(o, str):
            intern(o)
        elif isinstance(o, dict):
            for k, v in o.items():
                collect(k)
                collect(v)
        elif isinstance(o, (list, tuple)):
            for v in o:
                collect(v)

    def head(o: Any) -> bytes:
        """One object's header: its tag plus its immediate value (5 bytes, except bool)."""
        if o is None:
            return bytes([TAG_NULL])
        if isinstance(o, bool):  # BEFORE int: in Python, bool is an int
            return bytes([TAG_BOOL, 1 if o else 0])
        if isinstance(o, int):
            return bytes([TAG_INT]) + _i32(o)
        if isinstance(o, float):
            return bytes([TAG_DOUBLE]) + struct.pack(">d", o)
        if isinstance(o, str):
            return bytes([TAG_STRING]) + _i32(offsets[o])
        if isinstance(o, dict):
            return bytes([TAG_HASH]) + _i32(len(o))
        if isinstance(o, (list, tuple)):
            return bytes([TAG_ARRAY]) + _i32(len(o))
        raise TypeError("not serialisable: %r" % type(o))

    def children(o: Any) -> list:
        if isinstance(o, dict):
            out: list = []
            for k, v in o.items():
                out.append(k)
                out.append(v)
            return out
        if isinstance(o, (list, tuple)):
            return list(o)
        return []

    collect(obj)

    string_bytes = b""
    for s in strings:
        b = s.encode("utf-8")
        string_bytes += struct.pack(">H", len(b) + 1) + b + b"\x00"

    data_bytes = b""
    queue = [obj]
    while queue:
        cur = queue.pop(0)
        data_bytes += head(cur)
        queue.extend(children(cur))

    out = b""
    if string_bytes:
        out += _i32(STRING_BLOCK_SENTINEL) + _i32(len(string_bytes)) + string_bytes
    out += _i32(DATA_BLOCK_SENTINEL) + _i32(len(data_bytes)) + data_bytes
    return out


def deserialize(buf: bytes) -> Any:
    """Decode what [serialize] produced. Round-trip inverse; raises ValueError on malformed input.

    Useful on its own: point it at bytes captured from a real companion app and you get a readable
    object back, which is how you check your own encoder against the real thing.
    """
    pos = 0

    def u32() -> int:
        nonlocal pos
        if pos + 4 > len(buf):
            raise ValueError("truncated while reading a uint32")
        v = struct.unpack_from(">I", buf, pos)[0]
        pos += 4
        return v

    string_block = b""
    if len(buf) >= 4 and struct.unpack_from(">I", buf, 0)[0] == STRING_BLOCK_SENTINEL:
        u32()
        length = u32()
        string_block = buf[pos:pos + length]
        pos += length

    if u32() != DATA_BLOCK_SENTINEL:
        raise ValueError("data block sentinel not found")
    data_len = u32()
    data = buf[pos:pos + data_len]

    def string_at(offset: int) -> str:
        if offset + 2 > len(string_block):
            raise ValueError("string offset %d outside the string block" % offset)
        n = struct.unpack_from(">H", string_block, offset)[0]
        return string_block[offset + 2:offset + 2 + n - 1].decode("utf-8")

    # Mirror of the writer: read headers in order, and queue containers so their children are
    # taken from the following positions — breadth-first, exactly as they were written.
    dpos = 0

    def read_head():
        nonlocal dpos
        if dpos >= len(data):
            raise ValueError("truncated while reading an object header")
        tag = data[dpos]
        dpos += 1
        if tag == TAG_NULL:
            return ("value", None)
        if tag == TAG_BOOL:
            if dpos >= len(data):
                raise ValueError("truncated while reading a bool")
            v = data[dpos] != 0
            dpos += 1
            return ("value", v)
        if tag == TAG_DOUBLE:
            if dpos + 8 > len(data):
                raise ValueError("truncated while reading a double")
            v = struct.unpack_from(">d", data, dpos)[0]
            dpos += 8
            return ("value", v)
        if dpos + 4 > len(data):
            raise ValueError("truncated while reading an object payload")
        raw = struct.unpack_from(">I", data, dpos)[0]
        dpos += 4
        if tag == TAG_INT or tag == TAG_LONG:
            return ("value", raw - (1 << 32) if raw >= (1 << 31) else raw)
        if tag == TAG_FLOAT:
            return ("value", struct.unpack(">f", struct.pack(">I", raw))[0])
        if tag == TAG_STRING:
            return ("value", string_at(raw))
        if tag == TAG_HASH:
            return ("hash", raw)
        if tag == TAG_ARRAY:
            return ("array", raw)
        raise ValueError("unknown type tag %d" % tag)

    root_kind, root_arg = read_head()
    if root_kind == "value":
        return root_arg

    def make(kind, arg):
        return {} if kind == "hash" else [None] * arg

    root = make(root_kind, root_arg)
    # Each pending entry says: this container still needs `n` slots filled, in this order.
    pending = [(root, root_kind, root_arg)]
    while pending:
        container, kind, count = pending.pop(0)
        slots = count * 2 if kind == "hash" else count
        read: list = []
        for _ in range(slots):
            k, a = read_head()
            if k == "value":
                read.append(a)
            else:
                child = make(k, a)
                read.append(child)
                pending.append((child, k, a))
        if kind == "hash":
            for i in range(0, len(read), 2):
                container[read[i]] = read[i + 1]
        else:
            container[:] = read
    return root


def object_length(buf: bytes) -> int:
    """Total byte length of the ONE object at the front of [buf].

    Objects are self-delimiting: each block announces its own size, so no length prefix is needed
    and none is sent. Raises ValueError when [buf] does not yet hold a whole object — a socket
    reader should treat that as "read more", not as corruption.
    """
    if len(buf) < 8:
        raise ValueError("need at least 8 bytes to read a block header")
    pos = 0
    if struct.unpack_from(">I", buf, 0)[0] == STRING_BLOCK_SENTINEL:
        pos = 8 + struct.unpack_from(">I", buf, 4)[0]
        if len(buf) < pos + 8:
            raise ValueError("incomplete: string block announced past the end of the buffer")
    if struct.unpack_from(">I", buf, pos)[0] != DATA_BLOCK_SENTINEL:
        raise ValueError("data block sentinel not found where expected")
    total = pos + 8 + struct.unpack_from(">I", buf, pos + 4)[0]
    if len(buf) < total:
        raise ValueError("incomplete object: announced %d bytes, %d available" % (total, len(buf)))
    return total


def deserialize_one(buf: bytes) -> tuple[Any, bytes]:
    """Peel one object off the front of a stream. Returns (value, remainder).

    This is what you want when reading a socket: the peer writes objects back to back, with no
    separator and no length prefix.
    """
    n = object_length(buf)
    return deserialize(buf[:n]), buf[n:]
