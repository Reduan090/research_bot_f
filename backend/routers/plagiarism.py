from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
import numpy as np, uuid, re, fitz
from utils.embedding import get_embeddings
from vector_db.client import get_collection
from sklearn.metrics.pairwise import cosine_similarity
from datetime import datetime

router = APIRouter(prefix="/plagiarism", tags=["Plagiarism"])

# MODELS ------------------------------------------------------------

class TextCompareRequest(BaseModel):
    text1: str
    text2: str

class PlagiarismRequest(BaseModel):
    text: str
    threshold: float = 0.70

class ReportExport(BaseModel):
    originality: float
    plagiarism_percent: float
    matches: list
    sentences: list
    extra_note: str | None = None

# UTILITIES ---------------------------------------------------------

def split_sentences(text): return [s.strip() for s in re.split(r"[.!?]", text) if len(s.strip()) > 10]
def split_paragraphs(text): return [p.strip() for p in text.split("\n\n") if len(p.strip()) > 80]

def extract_pdf_text(file_bytes):
    try:
        pdf=fitz.open(stream=file_bytes,filetype="pdf")
        return "".join([p.get_text() for p in pdf])
    except: return None


# 1. UPLOAD PDF -----------------------------------------------------

@router.post("/upload-pdf")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(400,"Only PDF allowed")

    data = await file.read()
    text = extract_pdf_text(data)
    if not text: raise HTTPException(500,"Failed to read PDF")

    chunks=[text[i:i+1500] for i in range(0,len(text),1500)]
    ids=[str(uuid.uuid4()) for _ in chunks]
    embeddings=get_embeddings(chunks)

    get_collection().add(
        documents=chunks,
        embeddings=embeddings,
        metadatas=[{"source":file.filename}]*len(chunks),
        ids=ids
    )

    return {"file":file.filename,"chunks":len(chunks),"status":"indexed successfully"}


# 2. DIRECT COMPARE -------------------------------------------------

@router.post("/direct-compare")
def compare(req: TextCompareRequest):
    e1=get_embeddings([req.text1])[0]
    e2=get_embeddings([req.text2])[0]
    score=float(cosine_similarity([e1],[e2])[0][0])
    return {"similarity":score}


# 3. SENTENCE CHECK (Main) -----------------------------------------

@router.post("/check")
def check(req: PlagiarismRequest):
    db=get_collection().get(include=["documents","metadatas"])
    if not db["documents"]: raise HTTPException(400,"Upload PDF first")

    sentences=split_sentences(req.text)
    input_emb=get_embeddings(sentences)
    stored_emb=get_embeddings(db["documents"])
    matrix=cosine_similarity(input_emb,stored_emb)

    reports=[]; matches=[]; weight=0

    for i,s in enumerate(sentences):
        score=float(np.max(matrix[i]))
        idx=int(np.argmax(matrix[i]))

        label="original"
        if score>0.85: label="copied";weight+=1
        elif score>0.65: label="partial";weight+=0.5

        reports.append({"sentence":s,"score":score,"label":label})

        if score > req.threshold:
            matches.append({
                "source":db["metadatas"][idx].get("source"),
                "similarity":score,
                "matched_text":db["documents"][idx][:250]
            })

    plagiarism=round((weight/len(sentences))*100,2)

    return {
        "originality_score":100-plagiarism,
        "plagiarism_percent":plagiarism,
        "sentences":reports,
        "matches":matches[:10],
        "status":"❌ High Risk" if plagiarism>40 else "✓ Mostly Original"
    }


# 4. PARAGRAPH SCAN -------------------------------------------------

@router.post("/paragraph-check")
def paragraph(req: PlagiarismRequest):
    paras=split_paragraphs(req.text)
    if not paras: return {"message":"No paragraphs detected"}

    emb=get_embeddings(paras)
    db=get_collection().get(include=["documents","metadatas"])
    stored=get_embeddings(db["documents"])

    result=[]
    for i,e in enumerate(emb):
        sim=cosine_similarity([e],stored)[0]
        idx=int(np.argmax(sim));score=float(np.max(sim))

        if score>0.60:
            result.append({
                "paragraph_no":i+1,
                "similarity":score,
                "source":db["metadatas"][idx].get("source"),
                "matched_text":db["documents"][idx][:300]
            })

    return {"paragraph_matches":result,"found":len(result)}


# 5. PARAPHRASING ---------------------------------------------------

@router.post("/paraphrase-detect")
async def paraphrase(req: PlagiarismRequest):
    from utils.llm import ask_llm
    prompt=f"""
    Analyze paraphrasing presence in the following text:

    {req.text[:2000]}

    Return in bullet list.
    """
    analysis=ask_llm(prompt,temperature=0.2)
    return {"paraphrasing_analysis":analysis}


# 6. FULL SCAN ------------------------------------------------------

@router.post("/comprehensive")
async def full(req: PlagiarismRequest):
    return {
        "sentence_analysis":check(req),
        "paragraph_analysis":paragraph(req),
        "paraphrase_analysis":await paraphrase(req)
    }


# 7. EXPORT REPORT --------------------------------------------------

@router.post("/export-report")
def export(req: ReportExport):
    file=f"reports/plagiarism_{datetime.now().strftime('%Y%m%d_%H%M')}.pdf"

    from reportlab.pdfgen import canvas
    c=canvas.Canvas(file)
    c.drawString(100,800,f"Plagiarism Report")
    c.drawString(100,780,f"Originality: {req.originality}%")
    c.drawString(100,760,f"Plagiarism: {req.plagiarism_percent}%")
    c.drawString(100,740,"Matches:")

    y=720
    for m in req.matches[:5]:
        c.drawString(120,y,f"{m['source']} - {m['similarity']}")
        y-=20

    c.save()
    return {"file":file,"download":True}
