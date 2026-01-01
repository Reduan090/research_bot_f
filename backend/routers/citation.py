from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import requests, json, re
from db.database import get_db_connection

router = APIRouter(prefix="/citation", tags=["citation"])

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "gemma3:4b"


# ==============================
# Base Schemas
# ==============================
class ManualCitation(BaseModel):
    title: str
    authors: List[str]
    year: str
    journal: Optional[str] = ""
    volume: Optional[str] = ""
    issue: Optional[str] = ""
    pages: Optional[str] = ""
    doi: Optional[str] = ""
    url: Optional[str] = ""
    publisher: Optional[str] = ""


class CitationRequest(BaseModel):
    text: str
    save_to_db: Optional[bool] = False


class CitationResponse(BaseModel):
    APA: str
    MLA: str
    IEEE: str
    Chicago: str
    Harvard: str
    Vancouver: str
    Springer: str
    BibTeX: str


# ==============================
# LLM Caller
# ==============================
def call(prompt):
    try:
        r = requests.post(OLLAMA_URL, json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": 0.2}
        }).json()
        return r.get("response","").strip()
    except Exception as e:
        raise HTTPException(500, f"LLM ERROR: {e}")


# ==============================
# (A) DOI / ARXIV / Paper Metadata Fetch
# ==============================
@router.get("/fetch")
def fetch_metadata(query:str):
    try:
        if query.startswith("10."): # DOI
            url = f"https://api.crossref.org/works/{query}"
            data = requests.get(url).json().get("message",{})

            return {
                "title": data.get("title",[""])[0],
                "authors":[f"{a.get('given','')} {a.get('family','')}"
                           for a in data.get("author",[])],
                "year": data.get("issued",{}).get("date-parts",[[None]])[0][0],
                "journal": data.get("container-title",[""])[0],
                "volume": data.get("volume"),
                "issue": data.get("issue"),
                "pages": data.get("page"),
                "doi": data.get("DOI"),
                "publisher": data.get("publisher"),
                "url": f"https://doi.org/{query}"
            }

        elif "arxiv" in query.lower():
            return {"note":"Add arXiv xml parser later (optional)"}

        return {"error":"Invalid query. Use DOI or arXiv ID."}

    except:
        return {"error":"Fetch failed"}


# ==============================
# (B) Generate 8-format Citation via LLM
# ==============================
@router.post("/generate", response_model=CitationResponse)
def generate(req: CitationRequest):

    prompt=f"""
Convert the following extracted metadata into 8 citation formats.

Input:
{req.text}

Return JSON only:
{{
 "APA":"",
 "MLA":"",
 "IEEE":"",
 "Chicago":"",
 "Harvard":"",
 "Vancouver":"",
 "Springer":"",
 "BibTeX":""
}}
"""
    raw = call(prompt)
    data = json.loads(re.search(r"\{.*\}",raw,re.DOTALL).group(0))

    if req.save_to_db: save(data)

    return data


# ==============================
# (C) Generate from Manual Form (No LLM needed)
# ==============================
@router.post("/manual")
def manual_generate(req: ManualCitation):

    citation_text = f"""
Title:{req.title}
Authors:{", ".join(req.authors)}
Year:{req.year}
Journal:{req.journal}
Volume:{req.volume}
Issue:{req.issue}
Pages:{req.pages}
DOI:{req.doi}
URL:{req.url}
Publisher:{req.publisher}
"""

    return generate(CitationRequest(text=citation_text))



# ==============================
# SAVE citation to DB
# ==============================
def save(data):
    conn = get_db_connection()
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS citation_library(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            apa TEXT, mla TEXT, ieee TEXT,
            chicago TEXT, harvard TEXT, vancouver TEXT,
            springer TEXT, bibtex TEXT,
            saved_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cur.execute("""
        INSERT INTO citation_library
        (apa, mla, ieee, chicago, harvard, vancouver, springer, bibtex)
        VALUES (?,?,?,?,?,?,?,?)
    """,(
        data["APA"], data["MLA"], data["IEEE"], data["Chicago"],
        data["Harvard"], data["Vancouver"], data["Springer"], data["BibTeX"]
    ))

    conn.commit()
    conn.close()


# ==============================
# (D) Get library
# ==============================
@router.get("/library")
def library():
    conn = get_db_connection()
    rows = conn.cursor().execute("SELECT * FROM citation_library ORDER BY saved_at DESC").fetchall()
    conn.close()
    return {"citations":[dict(row) for row in rows]}


# ==============================
# (E) Export Formats
# ==============================
@router.get("/export/{mode}")
def export(mode:str):

    conn=get_db_connection()
    rows=conn.cursor().execute("SELECT apa,mla,ieee,chicago,harvard,vancouver,springer,bibtex FROM citation_library").fetchall()
    conn.close()

    if not rows: return {"error":"No citations saved"}

    if mode=="bibtex":
        return {"file":"\n\n".join(r[-1] for r in rows)}

    if mode=="json":
        return {"file":json.dumps([{
            "APA":r[0],"MLA":r[1],"IEEE":r[2],"Chicago":r[3],
            "Harvard":r[4],"Vancouver":r[5],"Springer":r[6],"BibTeX":r[7]
        } for r in rows],indent=2)}

    if mode=="text":
        return {"file":"\n\n".join(r[0] for r in rows)}

    return {"error":"Invalid export mode (use bibtex|json|text)"}
