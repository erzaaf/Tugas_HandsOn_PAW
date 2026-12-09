from sqlalchemy import CheckConstraint, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base

class Kategori(Base):
    __tablename__ = "kategori"
    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    resep: Mapped[list["Resep"]] = relationship(back_populates="kategori_obj")

class Resep(Base):
    __tablename__ = "resep"
    __table_args__ = (
        CheckConstraint("tingkat_kesulitan IN ('Mudah', 'Sedang', 'Sulit')", name="cek_tingkat_kesulitan"),
    )
    id: Mapped[int] = mapped_column(primary_key=True)
    judul: Mapped[str] = mapped_column(String(100), nullable=False)
    daerah_asal: Mapped[str] = mapped_column(String(60), nullable=False)
    waktu_masak: Mapped[str] = mapped_column(String(30), nullable=False)
    tingkat_kesulitan: Mapped[str] = mapped_column(String(10), nullable=False)
    kategori_id: Mapped[int] = mapped_column(ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False)
    kategori_obj: Mapped[Kategori] = relationship(back_populates="resep")
