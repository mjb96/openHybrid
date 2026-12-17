#!/usr/bin/env python3
"""Local test companion for the Connect IQ simulator tethered phone route.

This is NOT Garmin Connect Mobile and NOT the Android companion SDK. It is a
desktop mock phone listening on 127.0.0.1:7381, the socket the official Connect
IQ simulator connects to after `adb Connection > Start` (normally fed by
`adb forward tcp:7381 tcp:7381`). It speaks the Connect IQ object wire format
using the test-only third_party/ciq_rig codec (Apache-2.0, see LICENSE/NOTICE).

Usage:
  python3 tethered_phone.py --plan plan.json --outdir out
  # then start simulator -> adb Connection > Start -> launch watch app

The script sends the plan once the simulator connects (retrying while the app
settles), logs progress/done objects, writes them as JSON files, and replies
with a versioned ack to `done`.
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
    """Write one self-delimiting Connect IQ object (no length prefix)."""
    payload = serialize(obj)
    conn.sendall(payload)
    log(f"sent {len(payload)} bytes: {obj!r}")


def log(message: str) -> None:
    print(f"[{time.strftime('%H:%M:%S')}] {message}", flush=True)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=7381)
    ap.add_argument("--plan", required=True, help="path to plan JSON (protocol v1)")
    ap.add_argument("--outdir", required=True, help="directory for received JSON and log")
    ap.add_argument("--send-attempts", type=int, default=10)
    ap.add_argument("--send-delay", type=float, default=1.5)
    ap.add_argument("--duplicate-ack", action="store_true", help="send ack twice to prove idempotency")
    args = ap.parse_args()

    plan = json.loads(Path(args.plan).read_text(encoding="utf-8"))
    outdir = Path(args.outdir)
    outdir.mkdir(parents=True, exist_ok=True)
    received: list[dict] = []
    state = {"conn": None, "buf": b"", "acked": False}
    lock = threading.Lock()

    def write_received() -> None:
        (outdir / "received.json").write_text(json.dumps(received, indent=2), encoding="utf-8")
        (outdir / "phone-log.txt").write_text("\n".join(logs) + "\n", encoding="utf-8")

    logs: list[str] = []

    def record(message: str) -> None:
        logs.append(f"[{time.strftime('%H:%M:%S')}] {message}")
        log(message)

    def sender(conn: socket.socket) -> None:
        for attempt in range(args.send_attempts):
            time.sleep(args.send_delay if attempt == 0 else 2.0)
            try:
                send_object(conn, plan)
                record(f"PLAN_SENT attempt={attempt + 1}")
            except OSError as exc:
                record(f"PLAN_SEND_ERROR {exc!r}")
                return

    def send_ack(conn: socket.socket, done: dict) -> None:
        ack = {
            "v": 1,
            "t": "ack",
            "sid": done.get("sid"),
            "rev": done.get("rev"),
            "ts": int(time.time()),
            "ok": True,
        }
        send_object(conn, ack)
        record(f"ACK_SENT sid={ack['sid']} rev={ack['rev']}")
        if args.duplicate_ack:
            send_object(conn, ack)
            record("ACK_DUPLICATE_SENT")

    def on_connect(conn: socket.socket) -> None:
        state["conn"] = conn
        state["buf"] = b""
        record("SIM_CONNECTED")
        threading.Thread(target=sender, args=(conn,), daemon=True).start()

    def on_message(data: bytes) -> None:
        state["buf"] += data
        while True:
            try:
                obj, state["buf"] = deserialize_one(state["buf"])
            except ValueError:
                return
            record("WATCH_MSG " + json.dumps(obj, sort_keys=True, default=str))
            if not isinstance(obj, dict):
                continue
            msg_type = obj.get("t")
            with lock:
                received.append(obj)
                if msg_type == "progress":
                    (outdir / "progress.json").write_text(json.dumps(obj, indent=2), encoding="utf-8")
                elif msg_type == "done":
                    (outdir / "done.json").write_text(json.dumps(obj, indent=2), encoding="utf-8")
                write_received()
            if msg_type == "done" and not state["acked"]:
                state["acked"] = True
                send_ack(state["conn"], obj)
            elif msg_type == "done" and obj.get("rev") == received[-1].get("rev"):
                # A retried final after ack should get an idempotent ack on real
                # companions; our watch stops retrying once acked, so this is
                # mainly for forced retry tests.
                send_ack(state["conn"], obj)

    srv = socket.socket()
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind((args.host, args.port))
    srv.listen(4)
    record(f"LISTENING {args.host}:{args.port} plan={args.plan}")
    try:
        while True:
            try:
                conn, addr = srv.accept()
            except KeyboardInterrupt:
                return 0
            except OSError as exc:
                record(f"ACCEPT_ERROR {exc!r}")
                continue
            record(f"ACCEPT {addr}")
            conn.settimeout(None)
            try:
                on_connect(conn)
                while True:
                    data = conn.recv(65536)
                    if not data:
                        record("SIM_CLOSED")
                        break
                    on_message(data)
            except KeyboardInterrupt:
                return 0
            except OSError as exc:
                record(f"CONN_ERROR {exc!r}")
            finally:
                try:
                    conn.close()
                except OSError:
                    pass
                write_received()
    finally:
        srv.close()


if __name__ == "__main__":
    sys.exit(main())
