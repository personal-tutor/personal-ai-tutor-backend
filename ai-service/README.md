# AI service

The private Python service with the LangGraph graphs. Only Nest.js calls it. The request and response formats are in [the contract](../docs/contracts/ai-service.md).

**Status:** a skeleton. One graph with one node answers `POST /v1/echo` with a fake model. There is no real model, so no API key and no cost.

## Run

You need [uv](https://docs.astral.sh/uv/) and Python 3.12 or newer. Run the commands from the repository root.

```sh
uv --directory ai-service run --locked uvicorn app.main:app --port 8000
```

By default the server listens on `127.0.0.1`. Do not change `--host` until service-to-service authentication exists: anyone who can reach the port can call the service.

Try it:

```sh
curl http://127.0.0.1:8000/health
curl -H 'content-type: application/json' -d '{"message": "hi"}' http://127.0.0.1:8000/v1/echo
```

## Test and check

The tests need no network and no API key. The first `uv` command downloads the dependencies.

```sh
uv --directory ai-service run --locked pytest
uv --directory ai-service run --locked ruff check
uv --directory ai-service run --locked ruff format --check
```

## Files

| File | What it holds |
|---|---|
| `app/main.py` | the app that the server runs, and the choice of the model |
| `app/api.py` | HTTP endpoints and error responses |
| `app/contract.py` | request and response models |
| `app/graph.py` | the LangGraph graph |
| `app/model.py` | the model interface and the fake model |
