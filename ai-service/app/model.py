from typing import Protocol


class ChatModel(Protocol):
    """What the graph needs from a model. A real model replaces the fake one."""

    async def generate(self, message: str) -> str: ...


class FakeModel:
    """Answers without a network or an API key, for local runs and tests."""

    async def generate(self, message: str) -> str:
        return f"echo: {message}"
