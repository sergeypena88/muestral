---
title: "¿Qué tan precisas son las audiencias sintéticas? Cómo leer métricas de validación (2026)"
description: "Guía técnica para evaluar precisión en audiencias sintéticas: MAE, TVD, Spearman, techo humano y compresión de varianza. Comparativa real de qué publica cada proveedor en Colombia, LatAm y el mundo."
summary: "Un porcentaje suelto de '90 % de precisión' no dice casi nada sin especificar qué métrica se usa, frente a qué dato real se contrastó y cuánto varía una encuesta humana repetida. En 2026 la evidencia muestra que los paneles sintéticos suelen capturar bien el ordenamiento de atributos y actitudes generales, pero sufren compresión de varianza y errores altos al predecir comportamiento real de compra o sensibilidad a precio sin restricciones económicas en código."
category: "Metodología"
publishedAt: "2026-12-25"
readingTime: "8 min"
author: "Equipo de Metodología · Muestral"
sources:
  - "Pew Research Center (sep. 2026) — Methodology: Silicon Samples."
  - "Paper Técnico #1 Muestral × Zonario (dic. 2026) — muestral.co/estudios/demanda-sintetica-vivienda-bogota-2026/."
  - "Páginas públicas de validación de Voxlabco, Claviata, Andrea, Minds (forecasts.getminds.ai), Electric Twin y Aaru (revisadas dic. 2026)."
  - "Literatura 2025–2026 sobre Prediction-Powered Inference (PPI++) y colapso de varianza en paneles LLM."
---

## Por qué "90 % de precisión" no significa lo mismo en todos los proveedores

Cuando una plataforma de investigación sintética anuncia un número de precisión en su portada, casi siempre está midiendo una de cinco cosas distintas — y no se pueden comparar entre sí:

| Métrica | Qué mide realmente | Qué tan exigente es | Trampa habitual |
| :--- | :--- | :--- | :--- |
| **MAE / 1-MAE** (*Error Absoluto Medio*) | Distancia promedio en puntos porcentuales (pp) entre el % sintético y el % humano. | **Media–alta** (con pocas categorías). | Con muchas opciones de respuesta, `1 - MAE` parece inflada (95 %+) aunque el modelo falle la categoría ganadora. |
| **TVD / 1-TVD** (*Total Variation Distance*) | Traslape real de la distribución completa entre el panel sintético y el real. | **Alta** para distribuciones poblacionales. | Puede lucir excelente en actitudes generales y fallar en subgrupos o en comportamiento real. |
| **Correlación de Spearman (ρ)** | Si el modelo ordena bien las opciones de mayor a menor (ranking). | **Media–alta** para priorizar conceptos o atributos. | Mide orden, no nivel: puede lograr ρ = 0,90 y equivocarse por 18 pp en el porcentaje absoluto. |
| **Recuperación de temas (cualitativo)** | Qué proporción de objeciones o temas humanos aparecen en las entrevistas sintéticas. | **Media** (solo cualitativo). | No indica si una objeción frena al 10 % o al 60 % del mercado. |
| **Compresión de varianza (ratio de entropía)** | Si el LLM colapsa todas las respuestas en 1–2 opciones homogéneas frente a la diversidad humana. | **Crítica** (literatura 2026). | Casi nadie la publica; un modelo puede acertar la media mientras borra los extremos reales. |

**Regla práctica antes de contratar:** pregunta siempre cuál es el **techo humano (*test-retest*)**. Si dos encuestas humanas idénticas varían 4–6 puntos entre sí, exigir 0 puntos de error a un modelo no es realista; pero aceptar un "92 %" sin método, sin tamaño de muestra ni desglose de fallos tampoco.

## Actitud vs. comportamiento real: la brecha que muestran los datos de 2026

La evidencia empírica publicada en 2026 —desde *Pew Research* (desviación media de 11,4 pp frente a encuestas humanas) hasta *ledgers* públicos pre-registrados— coincide en una división clara:

| Tipo de pregunta | Desempeño típico de un LLM puro | Qué se necesita para que sea útil en negocio |
| :--- | :--- | :--- |
| **Actitudes y ranking de atributos** *(ej. qué valoras o qué claim suena más creíble)* | Buena señal direccional: suele recuperar el Top-3 y las principales objeciones cualitativas. | Control anti-sesgo de complacencia, opción explícita de rechazo y reporte en rangos. |
| **Precio y comportamiento real de compra** *(ej. ¿pagarías $X hoy?)* | Alto sesgo: hiper-racionalidad, consenso artificial o rechazo masivo sin referencia real. | **Cálculo determinístico de capacidad de pago en código** + **calibración híbrida con muestra humana (PPI)**. |

Tres pruebas concretas publicadas en 2026 confirman esta brecha:

1. **En el *ledger* pre-registrado de Minds (`forecasts.getminds.ai`, dic. 2026):** su error distribucional en intención declarada (`TVD 0,026`) y actitudes (`TVD 0,048`) es bajo, pero en **comportamiento real (`Behaviour`) se multiplica por 7 (`TVD 0,186`)**.
2. **En la metodología de Claviata (Colombia):** el propio producto advierte con transparencia que en pruebas de oferta los modelos tienden a ponerse de acuerdo y a rechazar casi cualquier precio, por lo que un rechazo alto no descarta un precio por sí solo.
3. **En nuestro [Paper Técnico #1 en Bogotá](/estudios/demanda-sintetica-vivienda-bogota-2026/):** la intención bruta declarada sin restricción de bolsillo correlacionó **negativamente** con la oferta real de 421 proyectos por UPL (**ρ = −0,352**), y solo al activar el filtro financiero determinístico pasó a correlacionar **positivamente** (**ρ = +0,569, p = 0,001**).

## Qué publica realmente cada proveedor (Colombia, LatAm y globales)

Resumen basado en páginas públicas y documentación revisada a diciembre de 2026:

| Proveedor | Foco geográfico | Qué validación publica | Límites declarados / observaciones |
| :--- | :--- | :--- | :--- |
| **[Muestral](/validacion/)** | Colombia (65 ciudades · 32 capitales; backtest publicado en Bogotá) | **Backtest vivienda:** MAE 4,7–5,5 pp (perfil comprador), 4/5 zonas top; **Paper #1:** ρ = +0,569 en 30 UPL × 421 proyectos; **Voz (810 resp.):** 3/3 Top-3 y MAE 17,5–19,3 pp en niveles cerrados; **[Ledger pre-registrado](/validacion/#ledger-preregistrado)** abierto. | 103.600 hogares DANE activos en 65 ciudades; backtesting publicado centrado en vivienda Bogotá; separa dato oficial, cálculo en código y voz exploratoria. |
| **Voxlabco** | Colombia (nacional) | **Postura explícita de no publicar un % único** (*"sería un espejismo de precisión"*). Contrasta distribuciones con encuestas de opinión, audita muestras mensuales y cruza con focus groups humanos de clientes. | Enfoque cualitativo/exploratorio (5.000 perfiles, 9 dialectos). Declara límites en precio fino, sensorial y validación final. |
| **Claviata** | Colombia | Caso público frente al **ICC de Fedesarrollo** (jun. 2026: +21,5 predicho vs. +24,3 real = 2,8 pts; pruebas controladas con error medio de 2,02–2,95 pts). | Indicador macro de confianza del consumidor; advierte límites en diferencias entre subgrupos y sesgo de rechazo en pruebas de precio. |
| **Andrea** | Chile (LatAm en desarrollo) | Backtest de *Society Twin* frente a campaña de vacunación **MINSAL 2024**: MAE 5,16 pp, RMSE 6,58 pp en 19 segmentos (muestra también regiones de mayor error como Maule: 16,5 pp). | Una sola categoría (salud pública, Chile). Aclara que sus intervalos miden variación sintética, no error frente al mercado. |
| **Minds (`getminds.ai`)** | Global (Berlín / EE. UU., interfaz en ES) | *Ledger* pre-registrado con *OpenTimestamps* (`forecasts.getminds.ai`): 93,6 % traslape (`1 - TVD`, MAE 2,07 pp en 114 encuestas). | Sin panel fijo de microdatos en Colombia; su propio *ledger* muestra 7× más error en comportamiento real (`TVD 0,186`). |
| **Electric Twin** | Global (UK / EE. UU.) | 96 % `1-MAE` y 93 % `NDAM` (techo humano 94 %) en 280 bases; estudio prerregistrado en SSRN (mar. 2026). | Orientado a grandes corporativos con encuestas propias del cliente; sin operación local en Colombia. |
| **Aaru** | Global (EE. UU.) | Réplica a ciegas de estudio global de EY (ρ = 0,90) y `TVD` medio de 7,62 % en 2.993 preguntas. | Enfoque *enterprise* global sin microdatos locales de Colombia. |

## Cómo cerrar la brecha: calibración híbrida (PPI)

El estándar científico que consolidó la literatura 2025–2026 (*Prediction-Powered Inference*, PPI++) no busca reemplazar al consumidor real, sino combinar **un panel sintético masivo ponderado + una micro-muestra humana pequeña (n = 30–100)** para:

1. **Medir y restar el sesgo sistemático de nivel del LLM** sobre la pregunta exacta que te importa.
2. **Construir intervalos de confianza estadísticamente válidos frente al mercado** (no solo variación interna entre corridas de IA).
3. **Reducir el costo de campo** manteniendo trazabilidad auditable ante junta o cliente.

Puedes revisar nuestras tablas completas, brechas abiertas y el protocolo de pre-registro en la [página de validación de Muestral](/validacion/) o descargar el [Paper Técnico #1](/estudios/demanda-sintetica-vivienda-bogota-2026/).
