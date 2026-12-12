"""HTTP service exposing the SLM + knowledge graph to the Next.js query layer.

Run:  python slm_package/server.py        (listens on 127.0.0.1:8765)

POST /ask  {"query": "..."}  ->  answer, context, entities, plus structured rows
(papers / per-department counts / per-year counts) read straight from the graph,
so the UI can show real values next to the generated answer.
GET  /health
"""
import asyncio
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from collections import Counter, OrderedDict

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import uvicorn  # noqa: E402
from fastapi import FastAPI, HTTPException  # noqa: E402
from pydantic import BaseModel  # noqa: E402

from qa_service import SLMQA  # noqa: E402

MAX_ROWS = 25
CACHE_SIZE = 256  # answers are deterministic (greedy decoding), so repeats are cached

app = FastAPI(title="NAAC SLM service")
qa: SLMQA | None = None
# Load and generate on one dedicated thread: requests are serialised, and torch
# never runs the model from a different thread than the one that loaded it.
_model_thread = ThreadPoolExecutor(max_workers=1, thread_name_prefix="slm")
_cache: "OrderedDict[str, dict]" = OrderedDict()


class AskRequest(BaseModel):
    query: str


@app.on_event("startup")
async def _load():
    global qa
    qa = await asyncio.get_running_loop().run_in_executor(_model_thread, SLMQA)


def _matched_papers(entities):
    kg = qa.kg
    kind = entities.get("kind")
    if kind == "paper":
        return [p for p in kg.papers if p["id"] == entities["paper"]]
    if kind == "list":
        f = dict(entities.get("filters") or {})
        if f.get("years"):
            f["years"] = tuple(f["years"])
        return kg.filter_papers(f)
    if kind == "overall":
        return list(kg.papers)
    return []


@app.get("/health")
def health():
    return {
        "ok": qa is not None,
        "papers": len(qa.kg.papers) if qa else 0,
        "mode": qa.mode if qa else None,
    }


@app.post("/ask")
async def ask(req: AskRequest):
    if qa is None:
        raise HTTPException(503, "model not loaded")
    q = req.query.strip()
    if not q:
        raise HTTPException(400, "query is required")
    key = " ".join(q.lower().split())
    out = _cache.get(key)
    if out is None:
        out = await asyncio.get_running_loop().run_in_executor(_model_thread, qa.ask, q)
        _cache[key] = out
        if len(_cache) > CACHE_SIZE:
            _cache.popitem(last=False)
    else:
        _cache.move_to_end(key)
    papers = _matched_papers(out["entities"])
    return {
        "answer": out["answer"],
        "context": out["context"],
        "entities": out["entities"],
        "totalMatched": len(papers),
        "papers": [{
            "id": p["id"], "title": p["title"], "year": p["year"], "venue": p["venue"],
            "type": p["type"], "doi": p["doi"],
            "departments": list(p["departments"]),
            "authors": list(p["authors"]),
        } for p in papers[:MAX_ROWS]],
        "byDepartment": [{"name": d, "count": c} for d, c in
                         Counter(d for p in papers for d in p["departments"]).most_common(8)],
        "byYear": [{"year": y, "count": c} for y, c in
                   sorted(Counter(p["year"] for p in papers if p["year"]).items())],
    }


if __name__ == "__main__":
    host = os.environ.get("SLM_HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", os.environ.get("SLM_PORT", "8765")))
    uvicorn.run(app, host=host, port=port)
