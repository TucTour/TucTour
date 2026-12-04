import json
import logging
import sys
import traceback
from contextvars import ContextVar

request_id: ContextVar[str] = ContextVar("request_id", default="")


class JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        data = {"level": record.levelname, "logger": record.name, "msg": record.getMessage()}
        if request_id.get():
            data["request_id"] = request_id.get()
        data.update(getattr(record, "ctx", {}))
        if record.exc_info and record.exc_info[0]:
            # Type and frames only: exception messages can quote rows, names and phone numbers.
            data["exc"] = record.exc_info[0].__name__
            data["trace"] = "".join(traceback.format_tb(record.exc_info[2]))
        return json.dumps(data, ensure_ascii=False)


def get_logger(name: str) -> logging.Logger:
    logger = logging.getLogger(name)
    if not logger.handlers:
        handler = logging.StreamHandler(sys.stderr)
        handler.setFormatter(JsonFormatter())
        logger.addHandler(handler)
        logger.setLevel(logging.INFO)
        logger.propagate = False
    return logger
