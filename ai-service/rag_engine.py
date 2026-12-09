import io
import json
import os
import time
import numpy as np
from pypdf import PdfReader
from google import genai

DOCS_FOLDER = "college_docs"
VECTOR_STORE_PATH = "college_vectors.json"
EMBED_MODEL = "gemini-embedding-001"

def extract_pdf_text(file_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(file_bytes))
    return "\n".join(page.extract_text() or "" for page in reader.pages)

def load_store() -> list[dict]:
    if not os.path.exists(VECTOR_STORE_PATH):
        return []
    with open(VECTOR_STORE_PATH, "r", encoding="utf-8") as f:
        return json.load(f)

def chunk_text(text: str, chunk_size: int = 2000, overlap: int = 250) -> list[str]:
    cleaned = " ".join(text.split())
    if not cleaned:
        return []
    chunks = []
    start = 0
    while start < len(cleaned):
        end = start + chunk_size
        chunks.append(cleaned[start:end])
        start += chunk_size - overlap
    return chunks


def embed_texts(client: genai.Client, texts: list[str], batch_size: int = 80) -> list[list[float]]:
    all_vectors = []
    for i in range(0, len(texts), batch_size):
        if i > 0:
            print(f"[RAG] Waiting 65s for free-tier embedding rate limit before batch {i // batch_size + 1}...")
            time.sleep(65)
        batch = texts[i : i + batch_size]
        response = client.models.embed_content(
            model=EMBED_MODEL,
            contents=batch,
        )
        all_vectors.extend(item.values for item in response.embeddings)
    return all_vectors
def save_store(records: list[dict]) -> None:
    with open(VECTOR_STORE_PATH, "w", encoding="utf-8") as f:
        json.dump(records, f)



def read_file_text(filepath: str) -> str:
    if filepath.lower().endswith(".pdf"):
        reader = PdfReader(filepath)
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
        return f.read()


def sync_folder_documents(client: genai.Client) -> None:
    """Automatically indexes any new or updated PDFs/TXT files placed in college_docs/."""
    os.makedirs(DOCS_FOLDER, exist_ok=True)
    store = load_store()

    # Track already-indexed files by filename + modified timestamp
    indexed_files = {
        item["title"]: item.get("mtime")
        for item in store
    }

    disk_files = [
        f for f in os.listdir(DOCS_FOLDER)
        if f.lower().endswith((".pdf", ".txt"))
    ]

    # Remove deleted files from vector store
    store = [item for item in store if item["title"] in disk_files]
    updated = False

    for filename in disk_files:
        filepath = os.path.join(DOCS_FOLDER, filename)
        mtime = os.path.getmtime(filepath)

        if indexed_files.get(filename) == mtime:
            continue  # Already up to date

        raw_text = read_file_text(filepath)
        chunks = chunk_text(raw_text)
        if not chunks:
            print(f"[RAG] Warning: No readable text found in '{filename}' (is it a scanned image PDF?).")
            continue

        print(f"[RAG] Indexing '{filename}' ({len(chunks)} chunks)...")
        vectors = embed_texts(client, chunks)

        store = [item for item in store if item["title"] != filename]
        for idx, (chunk, vec) in enumerate(zip(chunks, vectors)):
            store.append({
                "title": filename,
                "mtime": mtime,
                "chunk_index": idx,
                "text": chunk,
                "embedding": vec,
            })
        updated = True

    if updated or len(store) != len(load_store()):
        save_store(store)
        print(f"[RAG] Synced {len(disk_files)} document(s) into {VECTOR_STORE_PATH}.")
    else:
        print(f"[RAG] Ready ({len(store)} indexed chunks from {len(disk_files)} file(s)).")


def retrieve_top_chunks(
    client: genai.Client,
    question: str,
    top_k: int = 3,
) -> list[dict]:
    store = load_store()
    if not store:
        return []

    q_vec = np.array(embed_texts(client, [question])[0], dtype=np.float32)
    q_norm = np.linalg.norm(q_vec)
    if q_norm == 0:
        return []

    scored = []
    for item in store:
        doc_vec = np.array(item["embedding"], dtype=np.float32)
        doc_norm = np.linalg.norm(doc_vec)
        if doc_norm == 0:
            continue
        similarity = float(np.dot(q_vec, doc_vec) / (q_norm * doc_norm))
        scored.append((similarity, item))

    scored.sort(key=lambda x: x[0], reverse=True)
    if scored:
        print(f"[RAG] Top match: '{scored[0][1]['title']}' (score: {scored[0][0]:.3f})")

    return [
        {
            "title": item["title"],
            "text": item["text"],
            "score": round(score, 3),
        }
        for score, item in scored[:top_k]
        if score > 0.15
    ]