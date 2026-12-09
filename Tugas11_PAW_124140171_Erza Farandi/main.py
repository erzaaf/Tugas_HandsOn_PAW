from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]

@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}

@app.get("/matkul")
def daftar_matkul(sks: int | None = None, batas: int = 6):
    hasil = DATA
    if sks is not None:
        hasil = [m for m in hasil if m["sks"] == sks]
    return hasil[:batas]

@app.get("/matkul/{kode}")
def detail_matkul(kode: str):
    for m in DATA:
        if m["kode"] == kode:
            return m
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

@app.get("/halo/{nama}")
def sapa(nama: str):
    return {"pesan": f"Halo, {nama}!"}

class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)

class MatkulOut(MatkulIn):
    pass

@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah(m: MatkulIn):
    if any(x["kode"] == m.kode for x in DATA):
        raise HTTPException(status_code=409, detail="Kode sudah ada")
    baru = m.model_dump()
    DATA.append(baru)
    return baru

@app.put("/matkul/{kode}")
def ubah(kode: str, m: MatkulIn):
    for i, x in enumerate(DATA):
        if x["kode"] == kode:
            DATA[i] = {**x, **m.model_dump()}
            return DATA[i]
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

@app.delete("/matkul/{kode}", status_code=204)
def hapus(kode: str):
    for i, x in enumerate(DATA):
        if x["kode"] == kode:
            DATA.pop(i)
            return
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A)
# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
# TODO 3: model MatkulIn dan POST /matkul (201, 409 bila kode sudah ada)
# TODO 4: PUT /matkul/{kode} dan DELETE /matkul/{kode} (204)
# TODO tingkat 3: CORSMiddleware untuk http://localhost:3000
