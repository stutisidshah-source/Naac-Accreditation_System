"""Integration entry point: knowledge-graph retrieval + fine-tuned SLM.

    from qa_service import SLMQA
    qa = SLMQA()                       # loads graph + model once (a few seconds)
    out = qa.ask("How many papers has Mrunal Rane published?")
    out["answer"]    # text answer
    out["context"]   # the facts the answer was based on (show these for transparency)
    out["entities"]  # what was matched, e.g. {"kind": "list", "filters": {...}}

CLI:  python qa_service.py "your question"
All paths are resolved relative to this file, so the folder can live anywhere.
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from kg import KnowledgeGraph, build_prompt  # noqa: E402
from slm import generate, load_model  # noqa: E402

GRAPH_PATH = os.path.join(HERE, "data", "knowledge_graph.jsonld")
ADAPTER_DIR = os.path.join(HERE, "output", "model")


class SLMQA:
    def __init__(self, graph_path=GRAPH_PATH, adapter_dir=ADAPTER_DIR):
        self.kg = KnowledgeGraph.load(graph_path)
        self.model, self.tok = load_model(adapter_dir)

    def retrieve(self, question):
        """Retrieval only (no model call): fast, deterministic, useful for debugging."""
        return self.kg.retrieve(question)

    def ask(self, question):
        r = self.kg.retrieve(question)
        answer = generate(self.model, self.tok, [build_prompt(question, r["context"])])[0]
        return {"answer": answer, "context": r["context"], "entities": r["entities"]}

    def ask_many(self, questions):
        rs = [self.kg.retrieve(q) for q in questions]
        answers = generate(self.model, self.tok, [build_prompt(q, r["context"]) for q, r in zip(questions, rs)])
        return [{"answer": a, "context": r["context"], "entities": r["entities"]} for a, r in zip(answers, rs)]


if __name__ == "__main__":
    qa = SLMQA()
    for q in sys.argv[1:] or ["How many papers are in the database?"]:
        out = qa.ask(q)
        print(f"Q: {q}\nA: {out['answer']}\n")
