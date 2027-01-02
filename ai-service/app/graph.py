from typing import TypedDict

from langgraph.graph import END, START, StateGraph
from langgraph.graph.state import CompiledStateGraph

from app.model import ChatModel


class EchoState(TypedDict):
    message: str
    reply: str


class ModelError(Exception):
    """The model call failed. The cause holds the original error."""


def build_echo_graph(model: ChatModel) -> CompiledStateGraph:
    async def call_model(state: EchoState) -> dict[str, str]:
        try:
            reply = await model.generate(state["message"])
        except Exception as error:
            raise ModelError from error
        return {"reply": reply}

    builder = StateGraph(EchoState)
    builder.add_node("call_model", call_model)
    builder.add_edge(START, "call_model")
    builder.add_edge("call_model", END)
    return builder.compile()
