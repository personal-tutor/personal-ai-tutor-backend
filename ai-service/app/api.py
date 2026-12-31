import logging

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.contract import EchoRequest, EchoResponse, ErrorResponse, HealthResponse
from app.graph import ModelError, build_echo_graph
from app.model import ChatModel

logger = logging.getLogger(__name__)


async def handle_model_error(request: Request, error: Exception) -> JSONResponse:
    # Only the type: the text of a provider error can hold a key or user data.
    logger.error("The model call failed: %s", type(error.__cause__).__name__)
    body = ErrorResponse(detail="The model call failed")
    return JSONResponse(status_code=502, content=body.model_dump())


def create_app(model: ChatModel) -> FastAPI:
    app = FastAPI(title="AI service")
    app.add_exception_handler(ModelError, handle_model_error)
    echo_graph = build_echo_graph(model)

    @app.get("/health")
    async def health() -> HealthResponse:
        return HealthResponse()

    @app.post("/v1/echo", responses={502: {"model": ErrorResponse}})
    async def echo(request: EchoRequest) -> EchoResponse:
        state = await echo_graph.ainvoke({"message": request.message})
        return EchoResponse(reply=state["reply"])

    return app
