CREATE TABLE kategori (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE resep (
  id SERIAL PRIMARY KEY,
  judul VARCHAR(100) NOT NULL,
  daerah_asal VARCHAR(60) NOT NULL,
  waktu_masak VARCHAR(30) NOT NULL,
  tingkat_kesulitan VARCHAR(10) NOT NULL CHECK (tingkat_kesulitan IN ('Mudah', 'Sedang', 'Sulit')),
  kategori_id INT NOT NULL REFERENCES kategori(id) ON DELETE RESTRICT
);
