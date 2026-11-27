"""Black-box static acceptance checks for the zero-dependency MVP."""
from __future__ import annotations

import contextlib
import http.server
import socketserver
import threading
import unittest
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


@contextlib.contextmanager
def static_server():
    handler = lambda *args, **kwargs: QuietHandler(*args, directory=str(ROOT), **kwargs)
    with socketserver.TCPServer(("127.0.0.1", 0), handler) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_address[1]}"
        finally:
            server.shutdown()
            thread.join()


class TypeToEarnAcceptanceTests(unittest.TestCase):
    def test_static_server_delivers_all_runtime_assets(self):
        with static_server() as url:
            for path, expected in [("/", "TypeSprint"), ("/styles.css", "--ink"), ("/app.js", "localStorage")]:
                with urllib.request.urlopen(url + path) as response:
                    body = response.read().decode("utf-8")
                self.assertEqual(response.status, 200)
                self.assertIn(expected, body)

    def test_game_has_required_player_controls_and_honest_copy(self):
        page = (ROOT / "index.html").read_text(encoding="utf-8")
        for required in [
            'id="startButton"', 'id="typingInput"', 'id="timer"',
            'id="dailyRemaining"', 'id="results"', 'id="resetDataButton"',
            "Prototype points only", "not cash", "not a payout",
        ]:
            self.assertIn(required, page)

    def test_game_logic_declares_scoring_limits_persistence_and_bot_baseline(self):
        source = (ROOT / "app.js").read_text(encoding="utf-8")
        for required in [
            "ROUND_SECONDS = 30", "DAILY_ROUND_LIMIT = 5", "POINTS_PER_ROUND_CAP = 50",
            "calculateWpm", "calculateAccuracy", "calculatePoints", "localStorage",
            "visibilitychange", "paste", "beforeinput", "event.isTrusted",
            "crypto.getRandomValues", "roundsToday", "prototypePoints",
        ]:
            self.assertIn(required, source)

    def test_no_external_runtime_dependencies(self):
        page = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertNotIn("<script src=\"http", page)
        self.assertNotIn("<link rel=\"stylesheet\" href=\"http", page)
        self.assertFalse((ROOT / "package.json").exists())


if __name__ == "__main__":
    unittest.main(verbosity=2)
