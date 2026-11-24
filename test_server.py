import errno
import http.client
import io
import json
import os
import tempfile
import threading
import time
from pathlib import Path
from urllib.error import HTTPError, URLError
import unittest
from http.server import ThreadingHTTPServer
from unittest.mock import MagicMock, patch

import server


class ChatEndpointTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.RUTARequestHandler)
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()
        cls.base_url = cls.httpd.server_address

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()
        cls.thread.join()

    def setUp(self):
        with server.rate_limit_lock:
            server.request_times.clear()

    def post_chat(self, payload):
        connection = http.client.HTTPConnection(*self.base_url)
        body = json.dumps(payload)
        connection.request("POST", "/api/chat", body, {"Content-Type": "application/json"})
        response = connection.getresponse()
        result = json.loads(response.read())
        connection.close()
        return response.status, result

    def get_path(self, path):
        connection = http.client.HTTPConnection(*self.base_url)
        connection.request("GET", path)
        response = connection.getresponse()
        body = response.read()
        connection.close()
        return response.status, body

    @staticmethod
    def sample_payload():
        return {
            "messages": [
                {"role": "user", "text": "Where should I start?"},
                {"role": "model", "text": "Start with a lesson you have not reviewed."},
                {"role": "user", "text": "Which one?"},
            ],
            "context": {"availableLessons": [{"title": "Red Signal", "reviewed": False}]},
        }

    @staticmethod
    def mock_response(payload):
        response = MagicMock()
        response.__enter__.return_value.read.return_value = json.dumps(payload).encode()
        return response

    def test_chat_uses_local_ollama_and_returns_reply(self):
        upstream = self.mock_response({
            "message": {"role": "assistant", "content": "Start with Red Signal."},
            "done": True,
        })
        with patch.object(server, "urlopen", return_value=upstream) as urlopen:
            status, result = self.post_chat(self.sample_payload())

        self.assertEqual(status, 200)
        self.assertEqual(result["reply"], "Start with Red Signal.")
        request = urlopen.call_args.args[0]
        self.assertEqual(request.full_url, f"{server.OLLAMA_URL}/api/chat")
        self.assertIsNone(request.get_header("Authorization"))
        self.assertIsNone(request.get_header("X-api-key"))
        request_payload = json.loads(request.data)
        self.assertEqual(request_payload["model"], server.OLLAMA_MODEL)
        self.assertFalse(request_payload["stream"])
        self.assertEqual(request_payload["options"]["num_predict"], 1024)
        self.assertEqual(request_payload["messages"][0]["role"], "system")
        self.assertIn('"availableLessons"', request_payload["messages"][0]["content"])
        self.assertEqual(request_payload["messages"][1]["role"], "user")
        self.assertEqual(request_payload["messages"][2]["role"], "assistant")
        self.assertEqual(request_payload["messages"][3]["role"], "user")

    def test_chat_explains_when_ollama_is_not_running(self):
        with patch.object(server, "urlopen", side_effect=URLError("connection refused")):
            status, result = self.post_chat(self.sample_payload())

        self.assertEqual(status, 503)
        self.assertIn("Ollama is not running", result["error"])

    def test_chat_explains_when_local_model_times_out(self):
        with patch.object(server, "urlopen", side_effect=TimeoutError):
            status, result = self.post_chat(self.sample_payload())

        self.assertEqual(status, 504)
        self.assertIn("local model took too long", result["error"])

    def test_chat_explains_when_model_is_not_installed(self):
        error = HTTPError(
            f"{server.OLLAMA_URL}/api/chat",
            404,
            "Not Found",
            {},
            io.BytesIO(b'{"error":"model not found"}'),
        )
        with patch.object(server, "urlopen", side_effect=error):
            status, result = self.post_chat(self.sample_payload())

        self.assertEqual(status, 503)
        self.assertIn(f"ollama pull {server.OLLAMA_MODEL}", result["error"])

    def test_chat_accepts_extended_history_and_long_assistant_replies(self):
        messages = []
        for index in range(10):
            messages.extend([
                {"role": "user", "text": f"Question {index + 1}"},
                {"role": "model", "text": ("A detailed answer. " * 100) if index == 0 else f"Answer {index + 1}"},
            ])
        messages.append({"role": "user", "text": "Can you answer me in Tagalog?"})
        payload = {"messages": messages, "context": {}}
        upstream = self.mock_response({
            "message": {"role": "assistant", "content": "Oo, sasagot ako sa Tagalog."},
            "done": True,
        })

        with patch.object(server, "urlopen", return_value=upstream) as urlopen:
            status, result = self.post_chat(payload)

        self.assertEqual(status, 200)
        self.assertEqual(result["reply"], "Oo, sasagot ako sa Tagalog.")
        self.assertEqual(len(json.loads(urlopen.call_args.args[0].data)["messages"]), 22)

    def test_chat_rejects_user_message_over_1200_characters(self):
        payload = self.sample_payload()
        payload["messages"][-1]["text"] = "x" * (server.MAX_MESSAGE_LENGTH + 1)

        status, result = self.post_chat(payload)

        self.assertEqual(status, 400)
        self.assertIn("1,200 characters", result["error"])

    def test_health_endpoint_reports_installed_model(self):
        response = self.mock_response({
            "models": [{"name": server.OLLAMA_MODEL, "model": server.OLLAMA_MODEL}],
        })
        with patch.object(server, "urlopen", return_value=response):
            status, body = self.get_path("/api/health")

        self.assertEqual(status, 200)
        health = json.loads(body)
        self.assertEqual(health["status"], "ok")
        self.assertTrue(health["ollamaAvailable"])
        self.assertTrue(health["modelInstalled"])
        self.assertEqual(health["model"], server.OLLAMA_MODEL)

    def test_health_endpoint_reports_missing_model(self):
        response = self.mock_response({"models": [{"name": "another-model"}]})
        with patch.object(server, "urlopen", return_value=response):
            status, body = self.get_path("/api/health")

        self.assertEqual(status, 200)
        health = json.loads(body)
        self.assertTrue(health["ollamaAvailable"])
        self.assertFalse(health["modelInstalled"])

    def test_health_endpoint_reports_ollama_unavailable(self):
        with patch.object(server, "urlopen", side_effect=URLError("connection refused")):
            status, body = self.get_path("/api/health")

        self.assertEqual(status, 200)
        health = json.loads(body)
        self.assertFalse(health["ollamaAvailable"])
        self.assertFalse(health["modelInstalled"])

    def test_chat_rejects_invalid_message_history(self):
        payload = self.sample_payload()
        payload["messages"] = [{"role": "model", "text": "Unexpected assistant message"}]
        status, result = self.post_chat(payload)

        self.assertEqual(status, 400)
        self.assertIn("Chat history is invalid", result["error"])

    def test_chat_enforces_per_client_rate_limit(self):
        with server.rate_limit_lock:
            server.request_times["127.0.0.1"].extend([time.monotonic()] * server.RATE_LIMIT)
        status, result = self.post_chat(self.sample_payload())

        self.assertEqual(status, 429)
        self.assertIn("Too many messages", result["error"])

    def test_static_server_only_exposes_app_assets(self):
        index_status, index_body = self.get_path("/")
        image_status, image_body = self.get_path("/road%20signs%20bg.png")
        stop_sign_status, stop_sign_body = self.get_path(
            "/pics%20for%20Ruta%20Web%20App/ic_stop_sign.png"
        )
        transparent_stop_sign_status, transparent_stop_sign_body = self.get_path(
            "/pics%20for%20Ruta%20Web%20App/transparent/ic_stop_sign.png"
        )
        logo_status, logo_body = self.get_path(
            "/pics%20for%20Ruta%20Web%20App/ruta_logo.png"
        )
        server_status, _ = self.get_path("/server.py")
        env_status, _ = self.get_path("/.env")

        self.assertEqual(index_status, 200)
        self.assertIn(b"RUTA learning assistant", index_body)
        self.assertEqual(image_status, 200)
        self.assertTrue(image_body.startswith(b"\x89PNG\r\n\x1a\n"))
        self.assertEqual(stop_sign_status, 200)
        self.assertTrue(stop_sign_body.startswith(b"\x89PNG\r\n\x1a\n"))
        self.assertEqual(transparent_stop_sign_status, 200)
        self.assertTrue(transparent_stop_sign_body.startswith(b"\x89PNG\r\n\x1a\n"))
        self.assertEqual(logo_status, 200)
        self.assertTrue(logo_body.startswith(b"\x89PNG\r\n\x1a\n"))
        self.assertEqual(server_status, 404)
        self.assertEqual(env_status, 404)

    def test_server_chooses_a_free_port_when_preferred_port_is_occupied(self):
        fallback = ThreadingHTTPServer(("127.0.0.1", 0), server.RUTARequestHandler)
        with patch.object(
            server,
            "ThreadingHTTPServer",
            side_effect=[OSError(errno.EADDRINUSE, "Address already in use"), fallback],
        ) as create_server:
            result = server.create_http_server("127.0.0.1", 8000)

        self.assertIs(result, fallback)
        self.assertEqual(create_server.call_count, 2)
        self.assertEqual(create_server.call_args_list[1].args[0], ("127.0.0.1", 0))
        fallback.server_close()

    def test_local_env_file_loads_model_without_overriding_environment(self):
        with tempfile.TemporaryDirectory() as directory:
            env_file = Path(directory) / ".env"
            env_file.write_text(
                "OLLAMA_MODEL=qwen2.5:1.5b\n"
                "RUTA_TEST_ENV_VALUE='quoted value'\n",
                encoding="utf-8",
            )
            with patch.dict(os.environ, {}, clear=True):
                server.load_local_env(env_file)
                self.assertEqual(os.environ["OLLAMA_MODEL"], "qwen2.5:1.5b")
                self.assertEqual(os.environ["RUTA_TEST_ENV_VALUE"], "quoted value")

            with patch.dict(os.environ, {"OLLAMA_MODEL": "another-model"}):
                server.load_local_env(env_file)
                self.assertEqual(os.environ["OLLAMA_MODEL"], "another-model")


if __name__ == "__main__":
    unittest.main()
