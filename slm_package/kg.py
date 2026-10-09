"""Knowledge graph over the DJSCE research-paper database.

Build:    KnowledgeGraph.build(records)  -> .save_jsonld(path)
Runtime:  KnowledgeGraph.load(path).retrieve(question) -> {"context": str, "entities": {...}}

Nodes: Paper, Person (author and/or faculty), Department, Venue, Year, PaperType.
Edges: authored_by, listed_under (faculty profile), member_of, published_in,
       in_year, has_type, from_department.
The JSON-LD file is the single source of truth; the SLM never has to
memorise facts, it only reads the context this module retrieves.
"""
import json
import re
import unicodedata
from collections import Counter, defaultdict

import networkx as nx
from rapidfuzz import fuzz, process

CLEAN_PATH = "data/papers_clean.json"
GRAPH_PATH = "data/knowledge_graph.jsonld"
MAX_LIST = 8  # papers listed in a context / answer

# --------------------------------------------------------------------------
# Prompt format shared by training, inference and evaluation
# --------------------------------------------------------------------------
def build_prompt(question, context):
    return (f"<|im_start|>user\nContext:\n{context}\n\nQuestion: {question}<|im_end|>\n"
            f"<|im_start|>assistant\n")


# --------------------------------------------------------------------------
# Cleaning helpers
# --------------------------------------------------------------------------
_BAD = {"", "nan", "none", "null", "n/a"}
_TITLES = re.compile(r"^(dr|prof|mr|mrs|ms)\b\.?\s*", re.I)


def _s(v, extra_bad=()):
    if v is None or (isinstance(v, float) and v != v):
        return None
    s = re.sub(r"\s+", " ", str(v)).strip()
    if s.lower() in _BAD or s.lower() in extra_bad:
        return None
    return s


def _year(v):
    try:
        y = int(float(v))
    except (TypeError, ValueError):
        return None
    return y if 1950 <= y <= 2035 else None


def _ascii(s):
    s = unicodedata.normalize("NFKD", s)
    return "".join(c for c in s if not unicodedata.combining(c))


def norm(s):
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9]+", " ", _ascii(s).lower())).strip()


TYPE_MAP = {
    "conference paper": "Conference Paper", "conference-paper": "Conference Paper",
    "inproceedings": "Conference Paper", "conference proceedings": "Conference Paper",
    "article": "Journal Article", "journal-article": "Journal Article",
    "book chapter": "Book Chapter", "book-chapter": "Book Chapter", "incollection": "Book Chapter",
    "book": "Book", "review": "Review", "editorial": "Editorial",
    "other": "Other", "misc": "Other",
}


def clean_type(v):
    s = _s(v)
    if not s:
        return None
    return TYPE_MAP.get(s.lower(), s.title())


def parse_name(name):
    """-> (surname, [given tokens]) all lowercase/ascii. Handles 'Patil D.', 'Deepali Patil', 'Rehan.M.Siddiqui'."""
    n = _TITLES.sub("", _ascii(name).strip())
    toks = [t for t in re.split(r"[\s.]+", n) if t]
    toks = [t.lower() for t in toks]
    if not toks:
        return "", []
    if len(toks) == 1:
        return toks[0], []
    if all(len(t) == 1 for t in toks[1:]):
        return toks[0], toks[1:]
    return toks[-1], toks[:-1]


def person_key(name):
    sur, given = parse_name(name)
    if not sur:
        return None
    return f"{sur} {given[0][0]}" if given else sur


def _clean_author_token(t):
    t = re.sub(r"[∗*†‡]", "", t).strip()
    t = _TITLES.sub("", t).strip(" ,")
    t = re.sub(r"\s+\.$", "", t).strip()
    return t


def parse_authors(raw):
    """-> (list of author display names, truncated flag)."""
    s = _s(raw)
    if not s:
        return [], False
    truncated = s.endswith("...") or s.endswith("…")
    if truncated:
        s = s.rstrip(".…").rstrip()
    toks = [_clean_author_token(t) for t in s.split(";")]
    toks = [t for t in toks if t]
    # run-together "First Last First Last ..." with no separators in the source
    split = []
    for t in toks:
        w = t.split()
        if len(w) >= 4 and len(w) % 2 == 0 and all(x.isalpha() and len(x) > 1 for x in w):
            split += [" ".join(w[i:i + 2]) for i in range(0, len(w), 2)]
        else:
            split.append(t)
    toks = split
    if truncated and toks:
        toks = toks[:-1]  # last token was cut mid-word
    # "Surname; Given; Surname; Given" style
    if len(toks) >= 2 and sum(len(t.split()) == 1 for t in toks[0::2]) >= 0.8 * len(toks[0::2]):
        if len(toks) % 2 == 1:
            toks = toks[:-1]
        toks = [f"{toks[i + 1]} {toks[i]}" for i in range(0, len(toks) - 1, 2)]
    seen, out = set(), []
    for t in toks:
        k = person_key(t)
        if k and k not in seen:
            seen.add(k)
            out.append(t)
    return out, truncated


# --------------------------------------------------------------------------
# Knowledge graph
# --------------------------------------------------------------------------
CTX = {
    "@vocab": "https://schema.org/",
    "kg": "https://example.org/djsce-kg#",
    "listedUnder": {"@id": "kg:listedUnder", "@type": "@id"},
    "authorNames": "kg:authorNames",
    "authorsTruncated": "kg:authorsTruncated",
    "isFaculty": "kg:isFaculty",
    "paperType": "kg:paperType",
    "fromDepartment": {"@id": "kg:fromDepartment", "@type": "@id"},
}

STOP = set("""a an the of in on at by for from to and or is are was were be been do does did has have had
what which who whom whose how many much when where why list show tell give me us about paper papers
publication publications published publish publishes authored author authors wrote written write written
research work works article articles journal conference chapter chapters book books type types
department departments faculty professor prof dr mr mrs ms under with its their his her this that these
those it as any all total number count database dataset records record please can you could would
also name names find get""".split())


class KnowledgeGraph:
    # ------------------------------------------------------------------ build
    @classmethod
    def build(cls, records):
        kg = cls()
        papers = {}  # normalized title -> paper dict
        persons = {}  # key -> {"names": Counter, "faculty": bool, "dept": set}
        for r in records:
            title = _s(r.get("Paper Title"))
            if not title:
                continue
            tk = norm(title)
            authors, trunc = parse_authors(r.get("Authors"))
            prof = _s(r.get("Professor"))
            dept = _s(r.get("Department"))
            p = papers.setdefault(tk, {
                "title": title, "authors": [], "truncated": False, "year": None, "venue": None,
                "type": None, "doi": None, "listed_under": [], "departments": []})
            if len(authors) > len(p["authors"]):
                p["authors"], p["truncated"] = authors, trunc
            p["year"] = p["year"] or _year(r.get("Year"))
            p["venue"] = p["venue"] or _s(r.get("Publication Venue"), extra_bad=("year",))
            p["type"] = p["type"] or clean_type(r.get("Keywords"))
            p["doi"] = p["doi"] or _s(r.get("DOI"))
            if prof:
                pk = person_key(prof)
                if pk and pk not in p["listed_under"]:
                    p["listed_under"].append(pk)
                pe = persons.setdefault(pk, {"names": Counter(), "faculty": False, "dept": []})
                pe["faculty"] = True
                pe["names"][_TITLES.sub("", prof).strip()] += 5
                if dept and dept not in pe["dept"]:
                    pe["dept"].append(dept)
            if dept and dept not in p["departments"]:
                p["departments"].append(dept)
        out = []
        for i, p in enumerate(papers.values()):
            p["id"] = f"paper:{i}"
            p["author_keys"] = []
            for a in p["authors"]:
                k = person_key(a)
                p["author_keys"].append(k)
                pe = persons.setdefault(k, {"names": Counter(), "faculty": False, "dept": []})
                pe["names"][a] += 1
            out.append(p)
        kg._init(out, persons)
        return kg

    # ----------------------------------------------------------------- export
    def save_jsonld(self, path):
        g = []
        for p in self.papers:
            node = {"@id": p["id"], "@type": "ScholarlyArticle", "name": p["title"],
                    "author": [{"@id": f"person:{k}"} for k in p["author_keys"]],
                    "authorNames": p["authors"], "authorsTruncated": p["truncated"],
                    "listedUnder": [{"@id": f"person:{k}"} for k in p["listed_under"]],
                    "fromDepartment": [{"@id": f"dept:{d}"} for d in p["departments"]]}
            if p["year"]:
                node["datePublished"] = p["year"]
            if p["venue"]:
                node["isPartOf"] = {"@id": f"venue:{p['venue']}"}
            if p["type"]:
                node["paperType"] = p["type"]
            if p["doi"]:
                node["identifier"] = p["doi"]
            g.append(node)
        for k, pe in self.persons.items():
            node = {"@id": f"person:{k}", "@type": "Person", "name": self.display(k),
                    "alternateName": sorted(pe["names"]), "isFaculty": pe["faculty"]}
            if pe["dept"]:
                node["affiliation"] = [{"@id": f"dept:{d}"} for d in pe["dept"]]
            g.append(node)
        for d in sorted(self.departments):
            g.append({"@id": f"dept:{d}", "@type": "Organization", "name": d})
        for v in sorted(self.venues):
            g.append({"@id": f"venue:{v}", "@type": "Periodical", "name": v})
        with open(path, "w", encoding="utf-8") as f:
            json.dump({"@context": CTX, "@graph": g}, f, ensure_ascii=False, indent=1)

    @classmethod
    def load(cls, path=GRAPH_PATH):
        with open(path, "r", encoding="utf-8") as f:
            g = json.load(f)["@graph"]
        ids = lambda lst: [x["@id"].split(":", 1)[1] for x in (lst or [])]
        papers, persons, display = [], {}, {}
        for n in g:
            t = n["@type"]
            if t == "ScholarlyArticle":
                venue = n.get("isPartOf", {}).get("@id")
                papers.append({
                    "id": n["@id"], "title": n["name"], "authors": n.get("authorNames", []),
                    "author_keys": ids(n.get("author")), "truncated": n.get("authorsTruncated", False),
                    "year": n.get("datePublished"), "venue": venue.split(":", 1)[1] if venue else None,
                    "type": n.get("paperType"), "doi": n.get("identifier"),
                    "listed_under": ids(n.get("listedUnder")), "departments": ids(n.get("fromDepartment"))})
            elif t == "Person":
                key = n["@id"].split(":", 1)[1]
                display[key] = n["name"]
                persons[key] = {
                    "names": Counter({a: 1 for a in n.get("alternateName", [])}),
                    "faculty": n.get("isFaculty", False), "dept": ids(n.get("affiliation"))}
        kg = cls()
        kg._init(papers, persons, display)
        return kg

    # ------------------------------------------------------------------ index
    def _init(self, papers, persons, display=None):
        self.papers = papers
        self.persons = persons
        self.by_id = {p["id"]: p for p in papers}
        self.departments = sorted({d for p in papers for d in p["departments"]})
        self.venues = sorted({p["venue"] for p in papers if p["venue"]})
        self.types = sorted({p["type"] for p in papers if p["type"]})
        self.years = sorted({p["year"] for p in papers if p["year"]})
        # display name per person: faculty profile name first, else the fullest alias
        self._display = display or {}
        for k, pe in persons.items():
            if k not in self._display:
                names = list(pe["names"]) or [k]
                self._display[k] = max(names, key=lambda n: (pe["names"].get(n, 0) >= 5, len(n)))
        self.title_norm = [norm(p["title"]) for p in papers]
        # same filler-word stripping as the question side, so fuzzy comparison is like-for-like
        self.title_key = [" ".join(w for w in tn.split() if w not in STOP) for tn in self.title_norm]
        self.venue_norm = {norm(v): v for v in self.venues}
        # surname index with given-name tokens
        self.surnames = defaultdict(list)
        self.given = {}
        for k, pe in persons.items():
            self.surnames[k.split(" ")[0]].append(k)
            g = set()
            for a in pe["names"]:
                g.update(parse_name(a)[1])
            self.given[k] = g
        self.dept_alias = self._dept_aliases()
        self.paper_count = Counter()
        for p in papers:
            for k in set(p["author_keys"]) | set(p["listed_under"]):
                self.paper_count[k] += 1
        # networkx graph (used for co-author traversal)
        G = nx.MultiDiGraph()
        for p in papers:
            G.add_node(p["id"], kind="Paper")
            for k in p["author_keys"]:
                G.add_edge(p["id"], f"person:{k}", rel="authored_by")
            for k in p["listed_under"]:
                G.add_edge(p["id"], f"person:{k}", rel="listed_under")
            for d in p["departments"]:
                G.add_edge(p["id"], f"dept:{d}", rel="from_department")
            if p["venue"]:
                G.add_edge(p["id"], f"venue:{p['venue']}", rel="published_in")
            if p["year"]:
                G.add_edge(p["id"], f"year:{p['year']}", rel="in_year")
            if p["type"]:
                G.add_edge(p["id"], f"type:{p['type']}", rel="has_type")
        self.G = G

    def display(self, key):
        return self._display.get(key, key)

    def _dept_aliases(self):
        manual = {
            "Computer Engineering": ["computer engineering", "comps", "computer department", "computer science and engineering", "computer science", "cse", "cs dept", "cs department", "comp"],
            "Information Technology": ["information technology", "it department", "it dept", "it papers", "it engineering", "from it", "by it", "of it"],
            "Mechanical Engineering": ["mechanical engineering", "mechanical", "mech"],
            "Electronics and Telecommunication Engineering": [
                "electronics and telecommunication engineering", "electronics and telecommunication",
                "electronics and telecom", "extc", "etrx", "ece", "entc"],
            "Electronics Engineering": ["electronics engineering"],
            "Science and Humanities": ["science and humanities", "humanities"],
            "Artificial Intelligence and Data Science": [
                "artificial intelligence and data science", "ai and data science", "aids", "ai ds", "cseds", "cse ds", "cse data science", "computer science and engineering data science", "data science"],
            "Artificial Intelligence and Machine Learning": [
                "artificial intelligence and machine learning", "ai and machine learning", "aiml", "ai ml"],
            "Chemical Engineering": ["chemical engineering", "chemical"],
        }
        al = []
        for d in self.departments:
            for a in manual.get(d, [norm(d)]) + [norm(d)]:
                al.append((norm(a), d))
        return sorted(set(al), key=lambda x: -len(x[0]))

    # --------------------------------------------------------------- matching
    def match_title(self, q, allow_fuzzy=True):
        qn = norm(q)
        for quoted in re.findall(r"(?<!\w)['\"“‘](.+?)['\"”’](?!\w)", q):
            qt = norm(quoted)
            if qt in self.title_norm:
                return self.papers[self.title_norm.index(qt)]
        exact = [(len(tn), i) for i, tn in enumerate(self.title_norm)
                 if (len(tn) >= 20 or len(tn.split()) >= 4) and f" {tn} " in f" {qn} "]
        if exact:
            return self.papers[max(exact)[1]]
        if not allow_fuzzy:
            return None
        words = [w for w in qn.split() if w not in STOP]
        rest = " ".join(words)
        if len(words) < 4 or len(rest) < 25:
            return None
        # typo-tolerant: handles a misspelt full title and a fragment of a title.
        # A fragment shared by several titles is ambiguous -> no paper (falls through to topic search).
        res = process.extract(rest, self.title_key, scorer=fuzz.partial_ratio, score_cutoff=90, limit=6)
        res = [r for r in res if len(self.title_key[r[2]]) >= 15]
        if len(res) == 1 or (len(res) > 1 and res[0][1] - res[1][1] >= 5):
            return self.papers[res[0][2]]
        return None

    def match_dept(self, q):
        qn = f" {norm(q)} "
        for alias, d in self.dept_alias:
            if f" {alias} " in qn:
                return d
        return None

    def match_venue(self, q):
        qn = f" {norm(q)} "
        best = None
        for vn, v in self.venue_norm.items():
            if len(vn) >= 8 and f" {vn} " in qn and (best is None or len(vn) > len(best[0])):
                best = (vn, v)
        return best[1] if best else None

    def match_type(self, q):
        ql = q.lower()
        if re.search(r"\bconference|proceedings", ql):
            return "Conference Paper"
        if re.search(r"\bjournal|\barticles?\b", ql):
            return "Journal Article"
        if re.search(r"\bbook chapters?\b", ql):
            return "Book Chapter"
        if re.search(r"\bbooks?\b", ql):
            return "Book"
        return None

    def match_years(self, q):
        ys = [int(y) for y in re.findall(r"\b(?:19|20)\d{2}\b", q)]
        if not ys:
            return None
        ql = q.lower()
        if len(ys) >= 2:
            return (min(ys[:2]), max(ys[:2]))
        y = ys[0]
        if re.search(r"\b(since|after)\b", ql):
            return (y, 9999)
        if re.search(r"\b(before|until|till|prior to)\b", ql):
            return (0, y)
        return (y, y)

    def match_people(self, q):
        """-> (list of person keys, list of ambiguous surnames)"""
        words = re.findall(r"[A-Za-z][A-Za-z\-]*", _ascii(q))
        low = [w.lower() for w in words]
        all_lower = q == q.lower()
        found, ambiguous, used = [], [], set()
        for i, w in enumerate(low):
            if len(w) < 2 or w in STOP or w not in self.surnames or i in used:
                continue
            if not (words[i][0].isupper() or all_lower):
                continue  # ordinary lowercase word that happens to be a surname (e.g. "more")
            cands = self.surnames[w]
            near = [j for j in (i - 2, i - 1, i + 1) if 0 <= j < len(low)
                    and (words[j][0].isupper() or all_lower)
                    and (low[j] not in STOP or (len(words[j]) == 1 and words[j].isupper()))]
            info = [low[j] for j in near]
            def score(k):
                s, g = 0, self.given.get(k, set())
                ini = k.split(" ")[1] if " " in k else ""
                for t in info:
                    if len(t) > 1 and t in g:
                        s += 3
                    elif ini and t[0] == ini:
                        s += 1
                return s
            scored = sorted(((score(k), k) for k in cands), reverse=True)
            top = scored[0][0]
            if info and top > 0:
                best = [k for s, k in scored if s == top]
                if len(best) > 1:  # tie: prefer faculty, then the most prolific
                    fac = [k for k in best if self.persons[k]["faculty"]]
                    best = fac or best
                    if len(best) > 1:
                        best = sorted(best, key=lambda k: -self.paper_count[k])
                        best = best[:1] if self.paper_count[best[0]] > self.paper_count[best[1]] else best
                for j in near:
                    used.add(j)
            elif info:
                continue  # a first name / initial was given and it matches nobody: unknown person
            elif len(cands) == 1:
                best = cands
            else:
                best = None
            if best and len(best) == 1:
                if best[0] not in found:
                    found.append(best[0])
            else:
                ambiguous.append(w)
        return found, ambiguous

    def match_topic(self, q):
        m = re.search(r"\b(?:about|on|related to|regarding|concerning|involving|topics?|keywords?)\b[:\s]+(.+?)"
                      r"(?:\s+(?:in|by|from|during|published|since|between|after|before|for)\b|[?.!]|$)", q, re.I)
        if not m:
            return []
        words = [w for w in norm(m.group(1)).split() if w not in STOP and not w.isdigit()]
        return words[:4]

    # --------------------------------------------------------------- querying
    def filter_papers(self, f):
        out = []
        topic = f.get("topic") or []
        lo, hi = f.get("years") or (0, 9999)
        for p in self.papers:
            if f.get("persons") and not all(k in p["author_keys"] or k in p["listed_under"] for k in f["persons"]):
                continue
            if f.get("dept") and f["dept"] not in p["departments"]:
                continue
            if f.get("venue") and p["venue"] != f["venue"]:
                continue
            if f.get("type") and p["type"] != f["type"]:
                continue
            if (f.get("years")) and not (p["year"] and lo <= p["year"] <= hi):
                continue
            if topic:
                tn = norm(p["title"])
                if not all(re.search(r"\b" + re.escape(t[:6]), tn) for t in topic):
                    continue
            out.append(p)
        out.sort(key=lambda p: (-(p["year"] or 0), p["title"]))
        return out

    def describe(self, f):
        parts = []
        if f.get("persons"):
            parts.append("by " + " and ".join(self.display(k) for k in f["persons"]))
        if f.get("topic"):
            parts.append("about " + " ".join(f["topic"]))
        if f.get("years"):
            lo, hi = f["years"]
            parts.append(f"in {lo}" if lo == hi else f"since {lo}" if hi == 9999 else
                         f"before {hi}" if lo == 0 else f"between {lo} and {hi}")
        if f.get("dept"):
            parts.append(f"from the {f['dept']} department")
        if f.get("venue"):
            parts.append(f"published in {f['venue']}")
        if f.get("type"):
            parts.append(f"of type {f['type']}")
        return " ".join(parts)

    def top_people(self, papers, field, exclude=(), n=3):
        c = Counter()
        for p in papers:
            for k in dict.fromkeys(p[field]):
                if k not in exclude:
                    c[k] += 1
        # deterministic: ties are broken by name, never by hash order
        return sorted(c.items(), key=lambda kv: (-kv[1], self.display(kv[0])))[:n]

    def paper_line(self, p, i=None):
        meta = ", ".join(str(x) for x in (p["year"], p["venue"]) if x)
        return (f"{i}. " if i else "- ") + p["title"] + (f" ({meta})" if meta else "")

    # ----------------------------------------------------------- context text
    def paper_context(self, p):
        ap = "; ".join(p["authors"]) if p["authors"] else "not available"
        if p["authors"] and p["truncated"]:
            ap += " (list incomplete in source)"
        fac = "; ".join(self.display(k) for k in p["listed_under"]) or "not available"
        return "\n".join([
            f"Paper: {p['title']}",
            f"Authors: {ap}",
            f"Year: {p['year'] or 'not available'}",
            f"Venue: {p['venue'] or 'not available'}",
            f"Type: {p['type'] or 'not available'}",
            f"DOI: {p['doi'] or 'not available'}",
            f"Department: {'; '.join(p['departments']) or 'not available'}",
            f"Faculty profile: {fac}"])

    def list_context(self, f, papers):
        n = len(papers)
        lines = [f"Matched: papers {self.describe(f)}".strip(), f"Total: {n}"]
        if f.get("persons") and len(f["persons"]) == 1:
            k = f["persons"][0]
            pe = self.persons[k]
            lines.append(f"Person: {self.display(k)} (faculty: {'yes' if pe['faculty'] else 'no'}; "
                         f"department: {'; '.join(pe['dept']) or 'not available'})")
            co = self.top_people(papers, "author_keys", exclude=(k,))
            if co:
                lines.append("Frequent co-authors: " + "; ".join(f"{self.display(c)} ({m})" for c, m in co))
        elif n > 1:
            fac = self.top_people(papers, "listed_under")
            if fac:
                lines.append("Top faculty profiles: " + "; ".join(f"{self.display(c)} ({m})" for c, m in fac))
        if n > 1:
            ty = Counter(p["type"] for p in papers if p["type"]).most_common(3)
            if ty:
                lines.append("Types: " + "; ".join(f"{t} ({m})" for t, m in ty))
            if not f.get("years"):
                yr = Counter(p["year"] for p in papers if p["year"]).most_common(3)
                if yr:
                    lines.append("Busiest years: " + "; ".join(f"{y} ({m})" for y, m in yr))
        shown = papers[:MAX_LIST]
        if shown:
            lines.append(f"Papers (showing {len(shown)} of {n}, newest first):")
            lines += [self.paper_line(p, i + 1) for i, p in enumerate(shown)]
        return "\n".join(lines)

    def overall_context(self):
        dc = Counter(d for p in self.papers for d in p["departments"])
        lines = [f"Total papers: {len(self.papers)}",
                 f"Faculty members: {sum(1 for p in self.persons.values() if p['faculty'])}",
                 f"Years covered: {min(self.years)}-{max(self.years)}",
                 "Papers per department: " + "; ".join(f"{d} ({m})" for d, m in dc.most_common())]
        ty = Counter(p["type"] for p in self.papers if p["type"]).most_common(5)
        lines.append("Paper types: " + "; ".join(f"{t} ({m})" for t, m in ty))
        return "\n".join(lines)

    # --------------------------------------------------------------- retrieve
    NONE_CONTEXT = "No matching records were found in the knowledge graph."

    def retrieve(self, question):
        ent = {"kind": "none"}
        p = self.match_title(question, allow_fuzzy=not re.search(
            r"\b(which|list|show|how many)\b.*\b(papers|publications)\b|"
            r"\b(papers?|publications?)\s+(about|on|related to|regarding)\b", question, re.I))
        if p:
            return {"context": self.paper_context(p), "entities": {"kind": "paper", "paper": p["id"]}}
        persons, amb = self.match_people(question)
        f = {"persons": sorted(persons), "dept": self.match_dept(question),
             "venue": self.match_venue(question), "type": self.match_type(question),
             "years": self.match_years(question), "topic": self.match_topic(question)}
        if f["venue"]:
            f["type"] = None  # "Journal" inside a venue name is not a type filter
        taken = set(norm(" ".join([f["dept"] or "", f["venue"] or ""])).split())
        taken |= {k.split(" ")[0] for k in persons}
        f["topic"] = [t for t in f["topic"] if t not in taken]
        if amb and not persons:
            cands = sorted({k for w in amb for k in self.surnames[w]}, key=lambda k: -self.paper_count[k])[:4]
            lines = [f"Multiple people match '{amb[0]}':"] + [
                f"- {self.display(k)} ({self.paper_count[k]} papers)" for k in cands]
            return {"context": "\n".join(lines),
                    "entities": {"kind": "ambiguous", "surname": amb[0]}}
        has_filter = any([f["persons"], f["dept"], f["venue"], f["years"], f["topic"]]) or (
            f["type"] and re.search(r"\b(papers?|publications?|articles?|chapters?|books?)\b", question, re.I)
            and not f["persons"] and re.search(r"\b(how many|list|show|which)\b", question, re.I))
        if has_filter:
            papers = self.filter_papers(f)
            ent ={"kind": "list", "filters": {k: (list(v) if isinstance(v, tuple) else v)
                                                for k, v in f.items() if v}}
            return {"context": self.list_context(f, papers), "entities": ent}
        if re.search(r"\b(database|dataset|in total|overall|total number|all papers|how many papers (are|is) there|"
                     r"how many (departments|faculty)|departments|most papers|fewest papers|publish(es|ed)? the most)\b",
                     question, re.I):
            return {"context": self.overall_context(), "entities": {"kind": "overall"}}
        return {"context": self.NONE_CONTEXT, "entities": ent}
