from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
import requests, json, re
from collections import Counter
from vector_db.client import get_collection
from typing import List
import xml.etree.ElementTree as ET
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
import os

router = APIRouter(prefix="/topic-finder", tags=["Topic Finder"])

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "gemma3:4b"

ARXIV_DOMAINS = {
    "Computer Science": "cs",
    "AI/ML": "cs.LG",
    "Medicine & Health": "q-bio",
    "Physics": "physics",
    "Mathematics": "math",
    "Engineering": "eess"
}

# ---------------- AI CALL WITHOUT utils.llm ---------------- #

def call_llm(prompt:str):
    try:
        res = requests.post(
            OLLAMA_URL,
            json={"model": MODEL_NAME, "prompt": prompt, "stream": False}
        ).json()

        raw = res.get("response","")
        block = re.search(r'\[.*\]|\{.*\}', raw, re.DOTALL)

        return json.loads(block.group(0)) if block else {"response": raw}

    except Exception as e:
        raise HTTPException(500, f"LLM Failed → {e}")

# ---------------- MODELS ---------------- #

class SuggestionRequest(BaseModel):
    area:str
    level:str="Masters"
    interests:str=""

class DocumentTopicRequest(BaseModel):
    num_topics:int=10

# ---------------- 1) Trending Research Topics ---------------- #

@router.get("/trending")
def get_trending(domain:str="Computer Science", time_period:str="Last 3 Years"):

    try:
        cat = ARXIV_DOMAINS.get(domain,"cs")
        url = f"http://export.arxiv.org/api/query?search_query=cat:{cat}&start=0&max_results=30"

        xml = requests.get(url,timeout=10).text
        root = ET.fromstring(xml)
        ns = {"a":"http://www.w3.org/2005/Atom"}

        papers=[]
        years=Counter()

        for entry in root.findall("a:entry",ns):
            title = entry.find("a:title",ns).text
            link = entry.find("a:id",ns).text
            year = entry.find("a:published",ns).text[:4]
            years[year]+=1

            papers.append({"title":title,"year":year,"link":link})

        return {
            "domain":domain,
            "trending_papers":papers[:10],
            "year_distribution":dict(years)
        }

    except Exception as e:
        raise HTTPException(500,f"Could not fetch trends → {e}")

# ---------------- 2) Topic Extraction From Uploaded PDFs ---------------- #

@router.get("/document-analysis")
def document_topics(num_topics:int=10):

    coll = get_collection().get(include=["documents","metadatas"])

    if not coll["documents"]:
        raise HTTPException(400,"No uploaded PDFs found")

    text=" ".join(coll["documents"]).lower()
    words=re.findall(r"\b[a-zA-Z]{5,}\b",text)
    freq=Counter(words).most_common(num_topics)

    topics=[w for w,_ in freq][:num_topics]

    trending_areas=[
        "machine learning artificial intelligence",
        "health medical genomics",
        "climate change sustainability",
        "quantum computing",
    ]

    emb_text=" ".join(topics)
    from embeddings_client import embed  # simple fallback embedding

    doc_emb=embed([emb_text])
    trend_emb=embed(trending_areas)

    sims=[]
    for area,vec in zip(trending_areas,trend_emb):
        score = float(cosine_similarity([doc_emb[0]],[vec])[0][0])
        sims.append({"area":area,"similarity":score})

    prompt=f"""Analyze these research topics: {topics}

Return JSON like:
{{
 "themes":[".."],
 "research_gaps":[".."],
 "recommendations":[".."]
}}
"""
    analysis=call_llm(prompt)

    return {
        "extracted_topics":topics,
        "similarity_to_trending":sims,
        "analysis":analysis
    }

# ---------------- 3) AI Topic Suggestion Page ---------------- #

@router.post("/suggestions")
def topic_suggestions(req:SuggestionRequest):

    prompt=f"""
Generate 5 research topics for {req.level} level.

Area: {req.area}
Interests: {req.interests}

Return JSON:
[
 {{"topic":"","question":"","why_important":"","feasible":true}}
]
"""

    result=call_llm(prompt)
    return {"suggestions":result}
