"""Integration entry point: knowledge-graph retrieval + optional fine-tuned SLM.

    from qa_service import SLMQA
    qa = SLMQA()
    out = qa.ask("How many papers has Mrunal Rane published?")
    out["answer"]    # text answer
    out["context"]   # the facts the answer was based on (show these for transparency)
    out["entities"]  # what was matched, e.g. {"kind": "list", "filters": {...}}

Set SLM_DISABLE_MODEL=1 (used in low-RAM containers like Railway 1 GB free tier)
to skip loading PyTorch/Qwen weights and synthesize deterministic answers directly
from the verified knowledge graph context.
"""
from collections import Counter
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from kg import KnowledgeGraph, MAX_LIST, build_prompt  # noqa: E402

GRAPH_PATH = os.path.join(HERE, "data", "knowledge_graph.jsonld")
ADAPTER_DIR = os.path.join(HERE, "output", "model")


def _model_disabled() -> bool:
    return os.environ.get("SLM_DISABLE_MODEL", "").strip().lower() in {"1", "true", "yes", "on"}


def _synthesize_answer(kg: KnowledgeGraph, question: str, r: dict) -> str:
    ent = r.get("entities") or {}
    kind = ent.get("kind")

    if kind == "paper":
        paper = next((p for p in kg.papers if p["id"] == ent.get("paper")), None)
        if not paper:
            return r["context"]
        authors = "; ".join(paper["authors"]) if paper["authors"] else "unknown authors"
        meta = ", ".join(str(x) for x in (paper["year"], paper["venue"], paper["type"]) if x)
        depts = ", ".join(paper["departments"]) or "N/A"
        doi = f" DOI: {paper['doi']}." if paper.get("doi") else ""
        return f"\"{paper['title']}\" ({meta}) by {authors}. Department: {depts}.{doi}"

    if kind == "list":
        f = dict(ent.get("filters") or {})
        if f.get("years"):
            f["years"] = tuple(f["years"])
        papers = kg.filter_papers(f)
        desc = kg.describe(f)
        n = len(papers)
        if n == 0:
            return f"No papers found {desc}.".strip()
        verb = "is 1 paper" if n == 1 else f"are {n} papers"
        head = f"There {verb} {desc}." if desc else f"There {verb}."
        lines = [head]
        if len(f.get("persons") or []) == 1:
            k = f["persons"][0]
            pe = kg.persons.get(k, {})
            dept_str = ", ".join(pe.get("dept") or []) or "N/A"
            lines.append(f"Department: {dept_str}.")
        top = papers[:min(5, MAX_LIST)]
        if top:
            lines.append("Top matching papers: " + " | ".join(
                f"{p['title']} ({p['year'] or 'N/A'})" for p in top
            ) + (f" (showing {len(top)} of {n})." if n > len(top) else "."))
        return " ".join(lines)

    if kind == "overall":
        dc = Counter(d for p in kg.papers for d in p["departments"])
        dept_ranked = dc.most_common()
        total = len(kg.papers)
        fac_count = sum(1 for p in kg.persons.values() if p["faculty"])
        ql = question.lower()
        if re.search(r"\b(fewest|least)\b", ql) and dept_ranked:
            low_d, low_c = dept_ranked[-1]
            return f"The {low_d} department has the fewest papers ({low_c} of {total} total papers)."
        if re.search(r"\bmost\b", ql) and dept_ranked:
            top_d, top_c = dept_ranked[0]
            breakdown = ", ".join(f"{d} ({c})" for d, c in dept_ranked[:5])
            return (
                f"The {top_d} department has published the most papers ({top_c} of {total} total papers). "
                f"Top departments: {breakdown}."
            )
        breakdown = ", ".join(f"{d} ({c})" for d, c in dept_ranked[:6])
        return (
            f"The database contains {total} research papers across {fac_count} faculty profiles "
            f"({min(kg.years)}-{max(kg.years)}). Top departments: {breakdown}."
        )

    return r["context"]


class SLMQA:
    def __init__(self, graph_path=GRAPH_PATH, adapter_dir=ADAPTER_DIR):
        self.kg = KnowledgeGraph.load(graph_path)
        self.model = None
        self.tok = None
        self.mode = "kg"

        if not _model_disabled():
            try:
                from slm import generate, load_model  # noqa: E402
                self._generate = generate
                self.model, self.tok = load_model(adapter_dir)
                self.mode = "slm"
            except Exception as exc:
                print(f"INFO: Falling back to knowledge-graph QA mode ({exc}).")
                self.model = None
                self.tok = None
                self.mode = "kg"

    def retrieve(self, question):
        """Retrieval only (no model call): fast, deterministic, useful for debugging."""
        return self.kg.retrieve(question)

    def ask(self, question):
        r = self.kg.retrieve(question)
        if self.model is not None and self.tok is not None:
            answer = self._generate(self.model, self.tok, [build_prompt(question, r["context"])])[0]
        else:
            answer = _synthesize_answer(self.kg, question, r)
        return {"answer": answer, "context": r["context"], "entities": r["entities"]}

    def ask_many(self, questions):
        rs = [self.kg.retrieve(q) for q in questions]
        if self.model is not None and self.tok is not None:
            answers = self._generate(
                self.model, self.tok, [build_prompt(q, r["context"]) for q, r in zip(questions, rs)]
            )
        else:
            answers = [_synthesize_answer(self.kg, q, r) for q, r in zip(questions, rs)]
        return [{"answer": a, "context": r["context"], "entities": r["entities"]} for a, r in zip(answers, rs)]


if __name__ == "__main__":
    qa = SLMQA()
    for q in sys.argv[1:] or ["How many papers are in the database?"]:
        out = qa.ask(q)
        print(f"Q: {q}\nA: {out['answer']}\n")
