import os

# A developer may have tracing on in their shell. Tests must not use the network.
os.environ["LANGSMITH_TRACING"] = "false"
