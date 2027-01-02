"""Entry point of the server: uvicorn app.main:app"""

from app.api import create_app
from app.model import FakeModel

# There is no real model yet. It comes with model routing and limits.
app = create_app(FakeModel())
