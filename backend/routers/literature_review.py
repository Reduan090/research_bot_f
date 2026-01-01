from fastapi import APIRouter, HTTPException, Query
from vector_db.client import get_collection
from pydantic import BaseModel
from utils.embedding import get_embeddings
import numpy as np
import requests, json

router = APIRouter(prefix="/literature-review", tags=["literature-review"])

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "gemma3:4b"


# ======================= Schema ======================= #
class ReviewRequest(BaseModel):
    files: list | None = None          # selected docs (optional like old UI)
    focus_area: str | None = None
    depth: str = "standard"            # quick / standard / comprehensive
    include_clusters: bool = True      # like streamlit version
    summary_only: bool = False         # for short quick output


# ======================= Main Review Endpoint ======================= #
@router.post("/generate")
def generate_literature_review(req: ReviewRequest):

    collection = get_collection().get(include=["documents","metadatas"])
    if not collection["documents"]:
        raise HTTPException(404,"No papers uploaded")

    # ------------- Group DB chunks by source ------------- #
    papers={}
    for doc,meta in zip(collection["documents"],collection["metadatas"]):
        src = meta.get("source","unknown")
        if req.files and src not in req.files:  # mimic 'file multiselect'
            continue
        papers.setdefault(src,[]).append(doc)

    if not papers:
        raise HTTPException(400,"No matching documents found")

    # depth config
    limits={
        "quick":2000,
        "standard":6000,
        "comprehensive":12000
    }
    limit = limits.get(req.depth.lower(),6000)

    # Build context and individual summaries first (missing before)
    doc_summaries=[]
    for name,chunks in papers.items():
        text="\n".join(chunks)[:limit]

        prompt=f"""Summarize this paper:
{name}
---
{text}
Return 5 bullet points covering objective, method, findings, limitations, and conclusion.
"""
        summary = requests.post(OLLAMA_URL,json={"model":MODEL_NAME,"prompt":prompt,"stream":False}).json()["response"]
        doc_summaries.append({"file":name,"summary":summary})

    # Optional clustering (old feature)
    clusters=None
    if req.include_clusters and len(doc_summaries)>2:
        embeds=get_embeddings([x["summary"] for x in doc_summaries])
        arr=np.array(embeds)
        from sklearn.cluster import KMeans
        k = min(3,len(arr))
        labels=KMeans(n_clusters=k,random_state=42).fit_predict(arr)

        clusters={}
        for idx,l in enumerate(labels):
            clusters.setdefault(l,[]).append(doc_summaries[idx])

    # If summary-only requested
    if req.summary_only:
        return {"summary":doc_summaries}

    # Focus spec
    focus_text = f"Focus particularly on {req.focus_area}." if req.focus_area else ""

    # Build review final prompt
    review_prompt=f"""
Write a literature review combining these paper summaries.

{focus_text}

Summaries:
{json.dumps(doc_summaries,indent=2)}

{"Use thematic grouping based on clusters." if clusters else ""}

Structure must include:
1. Introduction 
2. Key Themes
3. Methodology comparison
4. Major Findings
5. Research Gaps
6. Conclusion

Write as academic narrative.
"""

    review = requests.post(
        OLLAMA_URL,
        json={"model":MODEL_NAME,"prompt":review_prompt,"stream":False}
    ).json()["response"]

    return {
        "papers":list(papers.keys()),
        "paper_count":len(papers),
        "summaries":doc_summaries,
        "clusters":clusters,
        "review":review,
        "depth":req.depth
    }
