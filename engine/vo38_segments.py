# Satzgrenzen (Wort-Zeitstempel aus der Transkription)
C = [0.0, 4.75, 9.4, 14.6, 19.5, 24.72, 31.7, 35.72, 38.82, 43.15, 47.9, 52.4, 53.3, 57.17, 61.75, 65.3, 69.35, 74.35, 81.57, 86.48]
SEGS = [(C[i], C[i + 1]) for i in range(11)] + [(C[i + 1], C[i + 2]) for i in range(11, 18)]
