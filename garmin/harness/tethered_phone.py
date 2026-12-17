#!/usr/bin/env python3
"""Local tethered companion for the Connect IQ simulator (protocol v2).

This is a TEST HARNESS, not Garmin Connect Mobile and not the official Android
companion SDK. It listens on 127.0.0.1:7381 (the Connect IQ simulator's
`adb Connection > Start` socket), sends config/cache/start messages, receives
hello/progress/done and acknowledges a saved final workout. The Connect IQ
object wire codec is vendored test-only under third_party/ciq_rig (Apache-2.0).
"""
from __future__ import annotations

import argparse
import json
import socket
import sys
import threading
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / "third_party"))

from ciq_rig.wire import deserialize_one, serialize  # noqa: E402


def send_object(conn: socket.socket, obj) -> None:
    payload = serialize(obj)
    conn.sendall(payload)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--bundle", required=True)
    ap.add_argument("--outdir", required=True)
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=7381)
    ap.add_argument("--duplicate-ack", action="store_true")
    args = ap.parse_args()

    bundle = json.loads(Path(args.bundle).read_text(encoding="utf-8"))
    outdir = Path(args.outdir)
    outdir.mkdir(parents=True, exist_ok=True)
    received: list[dict] = []
    logs: list[str] = []
    state = {"conn": None, "buf": b"", "acked": {}, "started": False, "chunks": {}}
    lock = threading.Lock()

    def record(msg: str) -> None:
        line = f"[{time.strftime('%H:%M:%S')}] {msg}"
        logs.append(line)
        print(line, flush=True)
        (outdir / "phone-log.txt").write_text("\n".join(logs) + "\n", encoding="utf-8")

    def write_received() -> None:
        (outdir / "received.json").write_text(json.dumps(received, indent=2), encoding="utf-8")

    def sender(conn: socket.socket) -> None:
        # Protocol v2: the phone only pushes config/cache after the watch says
        # hello, so the watch is ready to receive and reports its committed rev.
        try:
            messages = [
                bundle["config"], bundle["cacheStart"], *bundle["plans"],
                bundle["exercises"], bundle["cacheEnd"],
            ]
            for message in messages:
                send_object(conn, message)
                record(f"SENT t={message.get('t')} pid={message.get('pid', '-')}")
                time.sleep(0.25)
            time.sleep(1.0)
            send_object(conn, bundle["start"])
            state["started"] = True
            record(f"START_SENT wid={bundle['start']['wid']} pid={bundle['start']['pid']}")
        except OSError as exc:
            record(f"SEND_ERROR {exc!r}")

    def send_ack(conn: socket.socket, done: dict) -> None:
        ack = {
            "v": 2, "t": "ack", "wid": done.get("wid"), "rev": done.get("rev"),
            "ts": int(time.time()), "ok": True,
        }
        key = (ack["wid"], ack["rev"])
        if key in state["acked"]:
            return
        state["acked"][key] = True
        send_object(conn, ack)
        record(f"ACK_SENT wid={ack['wid']} rev={ack['rev']}")
        if args.duplicate_ack:
            send_object(conn, ack)
            record("ACK_DUPLICATE_SENT")

    def reassemble_done(chunk: dict) -> dict | None:
        cid = chunk.get("cid")
        buffer = state["chunks"].setdefault(cid, {})
        index = chunk.get("i")
        total = chunk.get("n")
        if not isinstance(index, int) or not isinstance(total, int):
            return None
        buffer[index] = chunk
        if len(buffer) < total:
            return None
        ordered = [buffer[i] for i in range(total) if i in buffer]
        if len(ordered) != total:
            return None
        first = ordered[0]
        meta = dict(first.get("meta") or {})
        merged = []
        by_key = {}
        for part in ordered:
            for ex in part.get("ex") or []:
                key = ex.get("k")
                if key in by_key:
                    by_key[key]["s"].extend(ex.get("s") or [])
                else:
                    copy = {"k": ex.get("k"), "n": ex.get("n"), "s": list(ex.get("s") or [])}
                    by_key[key] = copy
                    merged.append(copy)
        done = {
            "v": 2, "t": "done", "wid": first.get("wid"), "pid": first.get("pid"),
            "rev": first.get("rev"), "ts": first.get("ts"), **meta, "ex": merged,
        }
        state["chunks"].pop(cid, None)
        return done

    def on_message(data: bytes) -> None:
        with lock:
            state["buf"] += data
            while True:
                try:
                    obj, state["buf"] = deserialize_one(state["buf"])
                except ValueError:
                    return
                if not isinstance(obj, dict):
                    continue
                received.append(obj)
                record("WATCH_MSG " + json.dumps(obj, sort_keys=True, default=str))
                msg_type = obj.get("t")
                if msg_type == "hello":
                    if not state["started"]:
                        threading.Thread(target=sender, args=(state["conn"],), daemon=True).start()
                elif msg_type == "progress":
                    (outdir / "progress.json").write_text(json.dumps(obj, indent=2), encoding="utf-8")
                elif msg_type == "done":
                    (outdir / "done.json").write_text(json.dumps(obj, indent=2), encoding="utf-8")
                    send_ack(state["conn"], obj)
                elif msg_type == "doneChunk":
                    done = reassemble_done(obj)
                    if done is not None:
                        record(
                            f"DONE_REASSEMBLED wid={done.get('wid')} rev={done.get('rev')} "
                            f"chunks={obj.get('n')} sets={sum(len(ex.get('s', [])) for ex in done.get('ex', []))}"
                        )
                        (outdir / "done.json").write_text(json.dumps(done, indent=2), encoding="utf-8")
                        send_ack(state["conn"], done)
                write_received()

    srv = socket.socket()
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind((args.host, args.port))
    srv.listen(4)
    record(f"LISTENING {args.host}:{args.port} bundle={args.bundle}")
    try:
        while True:
            conn, addr = srv.accept()
            record(f"ACCEPT {addr}")
            state["conn"] = conn
            state["buf"] = b""
            state["started"] = False
            try:
                while True:
                    data = conn.recv(65536)
                    if not data:
                        record("SIM_CLOSED")
                        break
                    on_message(data)
            except OSError as exc:
                record(f"CONN_ERROR {exc!r}")
            finally:
                try:
                    conn.close()
                except OSError:
                    pass
                write_received()
    except KeyboardInterrupt:
        return 0
    finally:
        srv.close()


if __name__ == "__main__":
    sys.exit(main())
