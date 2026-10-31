"""Rewrites data files in the house style: 2-space indent, scalar arrays and
small objects in arrays on one line. Usage: python3 scripts/format.py data/**/*.json"""
import json, sys

def scalar_list(v):
    return isinstance(v, list) and all(not isinstance(x, (list, dict)) for x in v)

def fmt(value, indent=0):
    pad = "  " * (indent + 1)
    if isinstance(value, dict):
        if not value:
            return "{}"
        rows = [f"{pad}{json.dumps(k, ensure_ascii=False)}: {fmt(v, indent + 1)}" for k, v in value.items()]
        return "{\n" + ",\n".join(rows) + "\n" + "  " * indent + "}"
    if isinstance(value, list) and not scalar_list(value):
        rows = [pad + json.dumps(x, ensure_ascii=False, separators=(", ", ": ")) for x in value]
        return "[\n" + ",\n".join(rows) + "\n" + "  " * indent + "]"
    return json.dumps(value, ensure_ascii=False, separators=(", ", ": "))

def write(path, data):
    with open(path, "w") as f:
        f.write(fmt(data) + "\n")

if __name__ == "__main__":
    for path in sys.argv[1:]:
        write(path, json.load(open(path)))
