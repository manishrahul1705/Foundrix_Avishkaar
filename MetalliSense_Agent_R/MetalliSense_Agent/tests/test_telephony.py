import io
import wave
from unittest.mock import Mock

CONFIG = {"model": "prisma-v3.0", "language": "ta-IN,en-IN", "format": "codemix", "keyterms": "heat,carbon,stock"}


def test_transcribe_uploads_8k_wav_unchanged(monkeypatch):
    from app.copilot.gnani_client import GnaniClient, _silent_wav
    monkeypatch.setenv("GNANI_MOCK", "false")
    monkeypatch.setenv("GNANI_API_KEY", "test-key-not-real")
    for field in ("model", "language", "format", "keyterms"):
        monkeypatch.setenv(f"GNANI_STT_{field.upper()}", CONFIG[field])
    data = _silent_wav(1, 8000)
    post = Mock(return_value=Mock(status_code=200, json=lambda: {"transcript": "heat 1053 status enna"}))
    monkeypatch.setattr("requests.post", post)
    assert GnaniClient().transcribe(data, max_attempts=1)["success"]
    assert post.call_args.kwargs["files"]["audio_file"][1] == data
    with wave.open(io.BytesIO(data)) as stream:
        assert (stream.getnframes(), stream.getframerate(), stream.getnchannels(), stream.getsampwidth()) == (8000, 8000, 1, 2)
