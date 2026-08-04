"""Development entry point.

Open this project folder in PyCharm, create a virtual environment, install the
requirements, then run this file (or use `flask run`).

Note: macOS reserves port 5000 for the "AirPlay Receiver" service, so we default
to 8000 and automatically fall back to any free port if the chosen one is busy.
Override with the PORT environment variable, e.g. `PORT=9000 python run.py`.
"""

import os
import socket

from app import create_app

app = create_app()


def _free_port(preferred: int) -> int:
    """Return `preferred` if it is free, otherwise the next available port."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        if s.connect_ex(("127.0.0.1", preferred)) != 0:
            return preferred
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


if __name__ == "__main__":
    port = _free_port(int(os.environ.get("PORT", "8000")))
    print(f"▶  个人主页已启动: http://127.0.0.1:{port}")
    app.run(host="0.0.0.0", port=port, debug=True)
