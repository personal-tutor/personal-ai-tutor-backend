import pytest
from fastapi.testclient import TestClient

from app.api import create_app
from app.main import app


class RecordingModel:
    def __init__(self) -> None:
        self.messages: list[str] = []

    async def generate(self, message: str) -> str:
        self.messages.append(message)
        return f"recorded: {message}"


class FailingModel:
    async def generate(self, message: str) -> str:
        raise RuntimeError("provider rejected key sk-secret")


def test_health_returns_ok() -> None:
    response = TestClient(app).get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_echo_with_the_local_app_replies_with_the_fake_model() -> None:
    response = TestClient(app).post("/v1/echo", json={"message": "hi"})

    assert response.status_code == 200
    assert response.json() == {"reply": "echo: hi"}


def test_echo_returns_the_reply_of_the_model_given_to_the_app() -> None:
    model = RecordingModel()

    response = TestClient(create_app(model)).post("/v1/echo", json={"message": "hi"})

    assert response.json() == {"reply": "recorded: hi"}
    assert model.messages == ["hi"]


@pytest.mark.parametrize("length", [1, 4000])
def test_echo_with_a_message_at_a_length_limit_is_accepted(length: int) -> None:
    model = RecordingModel()

    response = TestClient(create_app(model)).post(
        "/v1/echo", json={"message": "a" * length}
    )

    assert response.status_code == 200
    assert model.messages == ["a" * length]


@pytest.mark.parametrize(
    "body",
    [
        {},
        {"message": None},
        {"message": 5},
        {"message": ""},
        {"message": "a" * 4001},
        {"message": "hi", "unknown": "field"},
    ],
)
def test_echo_with_an_invalid_body_returns_422_and_does_not_run_the_model(
    body: dict[str, object],
) -> None:
    model = RecordingModel()

    response = TestClient(create_app(model)).post("/v1/echo", json=body)

    assert response.status_code == 422
    assert model.messages == []


def test_echo_with_a_failing_model_returns_502_without_details(
    caplog: pytest.LogCaptureFixture,
) -> None:
    client = TestClient(create_app(FailingModel()))

    response = client.post("/v1/echo", json={"message": "hi"})

    assert response.status_code == 502
    assert response.json() == {"detail": "The model call failed"}
    assert "RuntimeError" in caplog.text
    assert "sk-secret" not in caplog.text
