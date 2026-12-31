"""Request and response models. Described in docs/contracts/ai-service.md."""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"


class EchoRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    # The limit bounds the size, and so the cost, of a model call.
    message: str = Field(min_length=1, max_length=4000)


class EchoResponse(BaseModel):
    reply: str


class ErrorResponse(BaseModel):
    detail: str
