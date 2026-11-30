"""Create a deterministic, checked-hash bytecode cache for a pinned wheel."""
from importlib.util import MAGIC_NUMBER, cache_from_source, source_hash
import io
import marshal
import struct
import sys
import sysconfig
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import numpy
import scipy.linalg
import sympy

# Only ship bytecode on the common import paths. Other subpackages still
# load from the original wheel if the program requests them.
startup_files = {getattr(module, "__file__", None) for module in sys.modules.values()}


def build_cache(wheel):
    site = "/" + sysconfig.get_path("purelib").strip("/")
    output = io.BytesIO()
    with ZipFile(wheel) as archive, ZipFile(output, "w") as cache:
        for name in sorted(archive.namelist()):
            filename = site + "/" + name
            if not name.endswith(".py") or filename not in startup_files:
                continue
            source = archive.read(name)
            try:
                code = compile(source, filename, "exec", dont_inherit=True)
            except SyntaxError:
                continue
            entry = ZipInfo(cache_from_source(name))
            entry.compress_type = ZIP_DEFLATED
            header = MAGIC_NUMBER + struct.pack("<I", 3) + source_hash(source)
            cache.writestr(entry, header + marshal.dumps(code))
        if not cache.namelist():
            raise ValueError("No startup modules found in the wheel")
    return output.getvalue()
