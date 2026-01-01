from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import requests, json, re
import textstat
from typing import Optional

router = APIRouter(prefix="/grammar-style", tags=["grammar-style"])

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "gemma3:4b"

chat_sessions = {}

# ------------------------------ Schema ------------------------------ #
class TextRequest(BaseModel):
    text: str
    style: Optional[str] = "academic"
    session_id: Optional[str] = "default"


# ------------------------------ LLM Wrapper ------------------------------ #
def call(prompt):
    try:
        res = requests.post(OLLAMA_URL, json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": 0.35}
        }).json()
        return res.get("response", "").strip()
    except Exception as e:
        raise HTTPException(500, f"LLM Error → {e}")


def save_to_chat(sid, text, role="assistant"):
    chat_sessions.setdefault(sid, []).append({role: text})


def history(sid):
    return "\n".join(
        [f"User: {m['user']}" if "user" in m else f"Assistant: {m['assistant']}"
         for m in chat_sessions.get(sid, [])]
    )


# ------------------ 1. Grammar Check ------------------ #
@router.post("/check")
def grammar_check(req: TextRequest):
    prompt = f"""
You are an academic grammar editor. Fix grammar, structure, tone.

Return format:
**Corrected Version**
...
**Major Issues**
- issue
**Suggestions**
- suggestion

Text:
\"\"\"{req.text}\"\"\"
"""
    output = call(prompt)

    try:
        score = textstat.flesch_reading_ease(req.text)
    except:
        score = "N/A"

    save_to_chat(req.session_id, output)
    return {"corrected": output, "readability": score}


# ------------------ 2. Paraphrase ------------------ #
@router.post("/paraphrase")
def paraphrase(req: TextRequest):

    style_map = {
        "academic": "Rewrite using academic vocabulary & formal tone.",
        "simple": "Rewrite using simple language for easy reading.",
        "technical": "Rewrite with high technical rigor.",
        "concise": "Rewrite shorter but preserve meaning."
    }
    prompt = f"""
Paraphrase text. Style: {style_map.get(req.style, style_map['academic'])}

Return only paraphrased text.

Text:
\"\"\"{req.text}\"\"\"
"""
    out = call(prompt)
    save_to_chat(req.session_id, out)
    return {"style": req.style, "paraphrased": out}


# ------------------ 3. Improve Academic Writing ------------------ #
@router.post("/academic_improve")
def improve_academic(req: TextRequest):
    prompt = f"""
Improve academic writing with:
- formal tone
- clarity
- coherence
- academic vocabulary
- remove redundancy

Return 3 sections:
1) Improved Version
2) Improvements Made (bullet list)
3) Quality Score 1-10

Text:
\"\"\"{req.text}\"\"\"
"""
    out = call(prompt)
    save_to_chat(req.session_id, out)
    return {"result": out}


# ------------------ 4. Clarity Enhancement ------------------ #
@router.post("/enhance_clarity")
def clarity(req: TextRequest):
    prompt = f"""
Enhance clarity:
- simplify sentences
- increase readability
- reduce confusion
- logical flow

Return format:
**Enhanced**
...
**Changes**
- bullet list
**Remaining Issues**
- bullet notes

Text:
\"\"\"{req.text}\"\"\"
"""
    res = call(prompt)
    save_to_chat(req.session_id, res)
    return {"clarity_enhanced": res}


# ------------------ 5. Consistency Check ------------------ #
@router.post("/consistency")
def consistency(req: TextRequest):
    prompt = f"""
Check academic consistency:

Return sections:
1. Terminology consistency
2. Tense + voice consistency
3. Formatting + citation issues
4. Examples of inconsistencies
5. Fix suggestions

Text:
\"\"\"{req.text}\"\"\"
"""
    res = call(prompt)
    save_to_chat(req.session_id, res)
    return {"consistency_report": res}


# ------------------ 6. Tone Adjustment ------------------ #
@router.post("/tone")
def tone(req: TextRequest):
    prompt = f"""
Rewrite text with tone: {req.style}

Tone guide:
- formal = research paper tone
- neutral = balanced informative
- persuasive = convincing tone
- explanatory = teaching tone

Return rewritten version only.

Text:
\"\"\"{req.text}\"\"\"
"""
    res = call(prompt)
    save_to_chat(req.session_id, res)
    return {"tone": req.style, "output": res}


# ------------------ 7. Translation ------------------ #
@router.post("/translate")
def translate(req: TextRequest):
    prompt = f"""
Translate to academic English. Return JSON:

{{"formal":"...","concise":"...","detailed":"..."}}

Text:
\"\"\"{req.text}\"\"\"
"""
    raw = call(prompt)
    try:
        data = json.loads(re.search(r'\{.*\}', raw, re.DOTALL).group(0))
    except:
        data = {"raw": raw}

    save_to_chat(req.session_id, str(data))
    return data


# ------------------ 8. Live Chat ------------------ #
class ChatReq(BaseModel):
    session_id: str
    message: str

@router.post("/chat")
def chat(req: ChatReq):

    save_to_chat(req.session_id, req.message, role="user")

    prompt = f"""
Conversation optimize writing:

{history(req.session_id)}

Reply improvement & revision:
"""
    reply = call(prompt)

    save_to_chat(req.session_id, reply)
    return {"reply": reply, "session_id": req.session_id}
