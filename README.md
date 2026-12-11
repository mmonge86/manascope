# Manascope

> Analizador de mazos de **Magic: The Gathering**: curva de maná, balance de colores y probabilidades de robo a partir de una decklist en texto.

![CI](https://github.com/mmonge86/manascope/actions/workflows/ci.yml/badge.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![React](https://img.shields.io/badge/React-19-61dafb)

![Manascope analizando un mazo de Boros Burn](docs/screenshot.png)

## Funcionalidades

- **Parser de decklists**: acepta exportaciones de Arena, MTGO, Moxfield y Archidekt (secciones, `SB:`, códigos de set, marcas de foil, cartas divididas).
- **Datos reales de cartas** desde la API de [Scryfall](https://scryfall.com/docs/api), con lotes de 75 cartas y la pausa entre peticiones que pide su política de uso.
- **Curva de maná** separando criaturas de otros hechizos.
- **Balance de colores**: compara los símbolos de maná que pide cada color con las tierras que lo producen.
- **Mano inicial**: distribución hipergeométrica de tierras en 7 cartas y probabilidad de jugar tierra cada turno, empezando y robando.
- **Calculadora de robo**: probabilidad de tener al menos *k* copias de una carta para el turno *T*.

## Stack

| Capa | Herramienta |
|---|---|
| UI | React 19 + TypeScript (strict) |
| Build | Vite |
| Estilos | Tailwind CSS v4 |
| Estado de servidor | TanStack Query |
| Gráficas | Recharts |
| Tests | Vitest |
| Captura del README | Playwright (script reproducible) |
| Lint / formato | oxlint + Prettier |
| CI | GitHub Actions |

## Arquitectura

```
src/
├── lib/                  # Lógica pura, sin React: 100% testeable
│   ├── decklist.ts       # texto → DeckEntry[]
│   ├── scryfall.ts       # cliente HTTP por lotes + resolución de alias
│   ├── stats.ts          # curva, tipos, demanda/oferta de colores
│   └── hypergeometric.ts # combinatoria y probabilidades
├── hooks/
│   └── useDeckAnalysis.ts  # une parser + Scryfall + stats con TanStack Query
└── components/           # presentación
```

### Decisiones técnicas

- **Separar la lógica de la UI.** Todo lo que se puede calcular vive en `src/lib` como funciones puras. Los componentes solo muestran datos. Por eso los tests son rápidos y no necesitan DOM.
- **El endpoint `/cards/collection` en vez de `/cards/named`.** Un mazo de 60 cartas son unas 25 cartas distintas: una sola petición POST en lugar de 25 GET.
- **Resolución por alias.** Scryfall devuelve el nombre canónico (`Fire // Ice`) aunque se pida una cara (`Fire`). Cada carta se indexa por todos sus nombres posibles y así se mapea de vuelta a la línea original.
- **La clave de la query es el conjunto ordenado de nombres.** Cambiar cantidades o el orden de la lista no vuelve a consultar la API (`staleTime: Infinity`, porque los datos de cartas no cambian).
- **`fetch` inyectable.** `fetchCollection(names, fetchImpl)` permite testear el cliente HTTP sin mocks globales.
- **Coeficiente binomial multiplicativo** para evitar desbordar con factoriales (`60!` ≈ 8·10⁸¹).

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest
npm run typecheck
npm run lint
npm run screenshot # regenera docs/screenshot.png (requiere npm run dev y Chrome)
```

## Roadmap

- [ ] Compartir un mazo por URL
- [ ] Simulador de manos (mulligan de Londres)
- [ ] Soporte para Commander (100 cartas, identidad de color)
- [ ] Precio del mazo (los datos ya vienen de Scryfall)

---

Manascope es contenido de fans no oficial permitido por la [Política de Contenido de Fans](https://company.wizards.com/es/legal/fancontentpolicy). No está aprobado ni respaldado por Wizards. Partes de los materiales usados son propiedad de Wizards of the Coast. © Wizards of the Coast LLC. Datos de cartas e imágenes cortesía de Scryfall.
