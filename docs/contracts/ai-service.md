# Contract: Nest.js and the AI service

Nest.js calls the AI service over HTTP with JSON. The service is private: nothing else calls it. Nest.js does not call it yet.

The models are in [`ai-service/app/contract.py`](../../ai-service/app/contract.py). A running service also shows its OpenAPI schema at `/openapi.json`.

There is no authentication yet. Service-to-service authentication is a separate task, so do not expose the service before it.

## `GET /health`

`200`:

```json
{ "status": "ok" }
```

## `POST /v1/echo`

Runs the echo graph. It proves that the two services and the graph work together.

Request:

```json
{ "message": "hi" }
```

| Field | Type | Rules |
|---|---|---|
| `message` | string | required, 1 to 4000 characters |

Other fields are not allowed.

`200`, with the fake model:

```json
{ "reply": "echo: hi" }
```

## Errors

| Status | When | Body |
|---|---|---|
| `422` | The request breaks the rules above. The graph does not run. | `{ "detail": [ { "type": "missing", "loc": ["body", "message"], "msg": "Field required", "input": {} } ] }` |
| `502` | The model call failed. | `{ "detail": "The model call failed" }` |
| `500` | Any other failure. | plain text `Internal Server Error` |

No response holds a stack trace. The `422` body repeats the input, so Nest.js must not pass it to the browser or write it to a log.

## Changes

A breaking change gets a new path version, for example `/v2/echo`.
