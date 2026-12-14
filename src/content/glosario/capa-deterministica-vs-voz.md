---
term: "Capa determinística vs. capa de voz"
shortDefinition: "Separación metodológica entre lo que se calcula con código reproducible sobre datos reales (ingresos, capacidad de pago, restricciones del hogar) y lo que se simula con un modelo de lenguaje (razonamiento abierto, objeciones y preferencias)."
category: "Arquitectura"
colombiaExample: "En vivienda en Bogotá, la capa determinística de Muestral calcula en código el embudo financiero con tasas, salario mínimo y estadísticas oficiales de hogares; solo después la capa de voz genera las objeciones cualitativas de esos hogares."
relatedTerms:
  - "calibracion-muestral"
  - "sesgo-de-complacencia"
  - "diseno-backward"
---

Mezclar ambas capas dentro de un solo prompt vuelve imposible auditar por qué un perfil sintético dijo sí o no. Separarlas permite ejecutar corridas determinísticas reproducibles y aislar exactamente dónde aparece el error.
