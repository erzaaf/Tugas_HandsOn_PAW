from typing import Annotated, Literal
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from .database import get_db
from .models import Kategori, Resep

app = FastAPI(title="API Koleksi Resep Masakan Nusantara")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB = Annotated[Session, Depends(get_db)]

class KategoriOut(BaseModel):
    id: int
    nama: str

class ResepIn(BaseModel):
    judul: str = Field(min_length=3, max_length=100)
    kategori: str | None = Field(default=None, min_length=1, max_length=50)
    kategori_id: int | None = None
    daerahAsal: str = Field(min_length=1, max_length=60)
    waktuMasak: str = Field(min_length=1, max_length=30)
    tingkatKesulitan: Literal["Mudah", "Sedang", "Sulit"] = "Mudah"

    @field_validator("tingkatKesulitan", mode="before")
    @classmethod
    def rapikan_tingkat(cls, v):
        if v is None or str(v).strip() == "":
            return "Mudah"
        return str(v).strip().capitalize()

class ResepOut(BaseModel):
    id: int
    judul: str
    kategori: str
    kategori_id: int
    daerahAsal: str
    waktuMasak: str
    tingkatKesulitan: str

def ke_output(item: Resep) -> ResepOut:
    return ResepOut(
        id=item.id,
        judul=item.judul,
        kategori=item.kategori_obj.nama,
        kategori_id=item.kategori_id,
        daerahAsal=item.daerah_asal,
        waktuMasak=item.waktu_masak,
        tingkatKesulitan=item.tingkat_kesulitan,
    )

def cari_atau_buat_kategori(db: Session, data: ResepIn) -> Kategori:
    if data.kategori_id is not None:
        kat = db.get(Kategori, data.kategori_id)
        if not kat:
            raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")
        return kat
    if not data.kategori:
        raise HTTPException(status_code=422, detail="kategori atau kategori_id wajib diisi")
    kat = db.scalar(select(Kategori).where(Kategori.nama == data.kategori))
    if not kat:
        kat = Kategori(nama=data.kategori)
        db.add(kat)
        db.flush()
    return kat

@app.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: DB):
    return [KategoriOut(id=k.id, nama=k.nama) for k in db.scalars(select(Kategori).order_by(Kategori.id)).all()]

@app.get("/resep", response_model=list[ResepOut])
def daftar_resep(db: DB):
    rows = db.scalars(select(Resep).options(joinedload(Resep.kategori_obj)).order_by(Resep.id)).all()
    return [ke_output(r) for r in rows]

@app.get("/resep/{id}", response_model=ResepOut)
def detail_resep(id: int, db: DB):
    item = db.scalar(select(Resep).options(joinedload(Resep.kategori_obj)).where(Resep.id == id))
    if not item:
        raise HTTPException(status_code=404, detail="Resep tidak ditemukan")
    return ke_output(item)

@app.post("/resep", response_model=ResepOut, status_code=201)
def tambah_resep(data: ResepIn, db: DB):
    kat = cari_atau_buat_kategori(db, data)
    baru = Resep(
        judul=data.judul.strip(),
        daerah_asal=data.daerahAsal.strip(),
        waktu_masak=data.waktuMasak.strip(),
        tingkat_kesulitan=data.tingkatKesulitan,
        kategori_id=kat.id,
    )
    db.add(baru)
    db.commit()
    db.refresh(baru)
    baru.kategori_obj = kat
    return ke_output(baru)

@app.put("/resep/{id}", response_model=ResepOut)
def ubah_resep(id: int, data: ResepIn, db: DB):
    item = db.get(Resep, id)
    if not item:
        raise HTTPException(status_code=404, detail="Resep tidak ditemukan")
    kat = cari_atau_buat_kategori(db, data)
    item.judul = data.judul.strip()
    item.daerah_asal = data.daerahAsal.strip()
    item.waktu_masak = data.waktuMasak.strip()
    item.tingkat_kesulitan = data.tingkatKesulitan
    item.kategori_id = kat.id
    db.commit()
    db.refresh(item)
    item.kategori_obj = kat
    return ke_output(item)

@app.delete("/resep/{id}", status_code=204)
def hapus_resep(id: int, db: DB):
    item = db.get(Resep, id)
    if not item:
        raise HTTPException(status_code=404, detail="Resep tidak ditemukan")
    db.delete(item)
    db.commit()
