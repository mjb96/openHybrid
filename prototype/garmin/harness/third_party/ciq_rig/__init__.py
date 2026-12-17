"""Test a Connect IQ watch app against a phone you do not have.

Three pieces, usable separately:

- `wire`       — encode/decode the Connect IQ object format, in pure Python
- `mock_phone` — a TCP server that impersonates the phone on port 7381
- `log_relay`  — carry watch → phone messages out through the simulator console

Not affiliated with, endorsed by, or derived from Garmin Ltd. See NOTICE.
"""

from .wire import deserialize, deserialize_one, serialize  # noqa: F401

__version__ = "0.1.0"
__all__ = ["serialize", "deserialize", "deserialize_one"]
