# Cuadro Comparativo de Rendimiento — Unidad 2 (APE07)

Búsqueda secuencial y binaria sobre arreglos y archivos indexados. Medido con `performance.now()`
(`lab07_busqueda_memoria.js`, `lab07_indice.js`, `lab07_consulta_indexada.js` y `lab07_medicion.js`).
Node.js LTS, registros de 64 bytes, índice disperso de 1 ancla cada 100 registros.

## 1. En memoria (Tarea 1) — 1.000.000 de registros, clave 999.999

| Método | Comparaciones | Tiempo (ms) |
| --- | ---: | ---: |
| Secuencial O(n) | 999.999 | 6,077 |
| Binaria O(log n) | 19 | 0,048 |

## 2. Tamaño del índice (Tarea 2) — 200.000 registros

| Archivo | Tamaño (bytes) | Proporción |
| --- | ---: | ---: |
| `catalogo.dat` | 12.800.000 | 100 % |
| `catalogo.dat.idx` (2.000 anclas) | 77.148 | 0,60 % |

## 3. En disco: recorrido completo vs. índice disperso (Tarea 3) — último registro (peor caso)

| Registros | Método | Comparaciones | Lecturas a disco | Tiempo medio (ms) |
| ---: | --- | ---: | ---: | ---: |
| 10.000 | Secuencial | 10.000 | 10 | 2,0455 |
| 10.000 | Indexada (índice disperso) | 7 | 1 | 0,0076 |
| 100.000 | Secuencial | 100.000 | 98 | 13,4748 |
| 100.000 | Indexada (índice disperso) | 10 | 1 | 0,0026 |
| 1.000.000 | Secuencial | 1.000.000 | 977 | 135,7418 |
| 1.000.000 | Indexada (índice disperso) | 14 | 1 | 0,0029 |

Nota: las lecturas de la secuencial son bloques de 64 KB. Los tiempos dependen del equipo y de la
caché del sistema operativo; las comparaciones y las lecturas no. Vuelva a ejecutar
`node lab07_medicion.js` en su máquina para registrar sus propios valores.

## Conclusión

Con 1.000.000 de registros la consulta indexada hace 14 comparaciones y 1 lectura a disco frente a
1.000.000 de comparaciones y 977 lecturas del recorrido completo. El índice ocupa ~0,6 % del
catálogo, por lo que cabe en RAM. Menos comparaciones, menos E/S y menos tiempo significan menos
energía por consulta (Green Computing).
