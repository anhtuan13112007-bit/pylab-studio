"""Build the browser standard library with bytecode for common startup imports."""
import ast
import asyncio
import inspect
import io
import json
import linecache
import os
import pathlib
import sys
import sysconfig
import traceback

# Pyodide loads this archive through zipimport. Keep the source for tracebacks,
# inspect.getsource(), and imports that aren't part of interpreter startup.
archive_prefix = "/lib/python312.zip/"
startup = {
    name.removeprefix(archive_prefix)
    for module in tuple(sys.modules.values())
    if (name := getattr(module, "__file__", "") or "").startswith(archive_prefix)
    and name.endswith(".py")
}

import importlib.util
import marshal
import struct
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

with ZipFile("/tmp/stdlib-source.zip") as source, ZipFile("/tmp/stdlib-browser.zip", "w") as target:
    for item in source.infolist():
        contents = source.read(item)
        target.writestr(item, contents)
        if item.filename not in startup:
            continue
        compiled = compile(contents, archive_prefix + item.filename, "exec", dont_inherit=True)
        # The source and its hash-based pyc are generated and shipped together.
        header = importlib.util.MAGIC_NUMBER + struct.pack("<I", 1) + importlib.util.source_hash(contents)
        bytecode = ZipInfo(item.filename + "c")
        bytecode.compress_type = ZIP_DEFLATED
        target.writestr(bytecode, header + marshal.dumps(compiled))
