import os

# A developer may have tracing on in their shell. Tests must not use the network.
# LangSmith reads TRACING_V2 first, so setting only TRACING is not enough.
os.environ["LANGSMITH_TRACING_V2"] = "false"
os.environ["LANGSMITH_TRACING"] = "false"
