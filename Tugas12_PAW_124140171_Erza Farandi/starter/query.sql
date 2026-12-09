INSERT INTO mahasiswa (nim, nama)
VALUES ('124140171', 'Erza Farandi');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
VALUES (4, 1, 3), (4, 2, 3), (4, 3, 3);

SELECT m.nim, m.nama, mk.kode, mk.nama AS mata_kuliah, mk.sks, k.semester
FROM krs k
JOIN mahasiswa m ON k.mahasiswa_id = m.id
JOIN matkul mk ON k.matkul_id = mk.id
WHERE k.semester = 3
ORDER BY m.nim, mk.kode;

SELECT m.nim, m.nama, SUM(mk.sks) AS total_sks
FROM krs k
JOIN mahasiswa m ON k.mahasiswa_id = m.id
JOIN matkul mk ON k.matkul_id = mk.id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(mk.sks) > 6
ORDER BY total_sks DESC;
