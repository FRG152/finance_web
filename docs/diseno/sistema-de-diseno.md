# Sistema de diseño — Finance Web

**Dueño:** agente `ux-ui` · **Lo implementa:** agente `frontend` · **Versión:** 0.4.1 (2026-12-08)

Esta guía es la **fuente de verdad visual** de `apps/web`. El frontend construye la UI solo con lo que
está aquí; si algo falta, se pide con una **CONSULTA UX/UI** y `ux-ui` lo agrega a esta guía antes de
responder. Cada cambio de token, componente base o patrón se registra en el [historial](#10-historial).

Referencia de estilo: `docs/diseno/referencia-dashboard.png` (inspiración, no se copia).

> **Estado de implementación:** los tokens de §2 están aplicados en `apps/web/src/app/globals.css`.
> next-themes está instalado (`src/components/theme-provider.tsx`) y shadcn/ui está configurado
> (`components.json`, estilo `base-nova`). Existen los componentes de formulario (§5.1) y los del
> Resumen y las gráficas (§5.2). Recharts está instalado. Pendientes en [§9](#9-pendientes).

---

## 1. Principios visuales

1. **El número es el protagonista.** Cada tarjeta responde una pregunta con una cifra grande; el resto
   (etiquetas, variación, gráfica) la acompaña en tono tenue.
2. **Calma y aire.** Fondo gris muy claro, tarjetas blancas sin borde visible, esquinas muy redondeadas
   y espacio generoso entre bloques.
3. **Un solo acento.** La UI es neutra (blanco, grises, casi negro) con **violeta** como acento de marca.
   Los demás colores se reservan para significado (ingreso, gasto, estados) y para datos (gráficas).
4. **Nunca solo color.** Todo significado se comunica además con signo, ícono o texto.
5. **Tokens, no valores.** Los componentes usan clases de Tailwind generadas por los tokens
   (`bg-card`, `text-muted-foreground`, `text-income`…). Prohibido `bg-zinc-100`, `#7c3aed`,
   `text-[13px]` o similares en componentes.

---

## 2. Tokens

Se declaran como variables CSS en `globals.css` (`:root` y `.dark`) y se exponen a Tailwind con
`@theme inline`. Nomenclatura compatible con shadcn/ui. Colores en `oklch`.

**Tema (D-008):** la web abre siempre en **tema claro** y **no** sigue el tema del sistema operativo
(`defaultTheme="light"`, `enableSystem={false}` en `ThemeProvider`). Los tokens de `.dark` ya existen y se
mantienen al día para un **selector de tema futuro** (en Ajustes); mientras no exista, nada pone la clase
`.dark`. Todo componente nuevo debe verse bien en ambos temas usando solo tokens.

### 2.1 Colores de superficie y texto

| Token | Clase Tailwind | Claro | Oscuro | Uso |
|---|---|---|---|---|
| `--background` | `bg-background` | `oklch(0.975 0.002 286)` | `oklch(0.145 0.004 286)` | Fondo de la app (gris muy claro) |
| `--foreground` | `text-foreground` | `oklch(0.21 0.006 286)` | `oklch(0.97 0.002 286)` | Texto principal |
| `--card` | `bg-card` | `oklch(1 0 0)` | `oklch(0.2 0.005 286)` | Tarjetas, popovers, diálogos |
| `--card-foreground` | `text-card-foreground` | = foreground | = foreground | Texto en tarjetas |
| `--popover` / `--popover-foreground` | `bg-popover` | = card | `oklch(0.23 0.006 286)` | Menús, selects, tooltips |
| `--muted` | `bg-muted` | `oklch(0.955 0.003 286)` | `oklch(0.26 0.006 286)` | Zonas internas de una tarjeta, píldoras secundarias, skeleton |
| `--muted-foreground` | `text-muted-foreground` | `oklch(0.52 0.014 286)` | `oklch(0.71 0.013 286)` | Etiquetas, ayudas, decimales y símbolo de moneda |
| `--border` | `border-border` | `oklch(0.92 0.004 286)` | `oklch(1 0 0 / 10%)` | Separadores dentro de tarjetas, tablas |
| `--input` | `border-input` | `oklch(0.9 0.004 286)` | `oklch(1 0 0 / 15%)` | Borde de inputs |
| `--ring` | `ring-ring` | `oklch(0.55 0.24 293)` | `oklch(0.7 0.17 293)` | Anillo de foco (siempre visible, 2 px + offset 2 px) |

### 2.2 Colores de acción

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--primary` / `--primary-foreground` | `oklch(0.21 0.006 286)` / `oklch(0.985 0 0)` | `oklch(0.97 0.002 286)` / `oklch(0.21 0.006 286)` | Botón primario (casi negro en claro, casi blanco en oscuro). Una sola acción primaria por vista |
| `--secondary` / `--secondary-foreground` | = muted / = foreground | = muted / = foreground | Botones y píldoras secundarias |
| `--accent` / `--accent-foreground` | `oklch(0.55 0.24 293)` / `oklch(0.985 0 0)` | `oklch(0.7 0.17 293)` / `oklch(0.18 0.03 293)` | Violeta de marca: elemento activo de navegación, tarjeta destacada, serie principal de gráficas, progreso |
| `--accent-soft` | `oklch(0.95 0.03 293)` | `oklch(0.3 0.08 293)` | Fondo suave de elementos de acento (hover de nav, badge neutro-acento) |
| `--destructive` / `--destructive-foreground` | `oklch(0.577 0.245 27)` / `oklch(0.985 0 0)` | `oklch(0.704 0.191 22)` / `oklch(0.18 0.03 22)` | Eliminar, errores de formulario |

> Nota: shadcn usa `--accent` para hovers neutros. **Aquí `--accent` es el violeta de marca**; para
> hovers neutros usa `bg-muted`. Al instalar componentes de shadcn, revisa que no queden hovers violetas
> no deseados.

### 2.3 Colores semánticos de dinero y estado

Cada color tiene versión para **texto/ícono** (`--x`) y **fondo suave** (`--x-soft`) para badges.
Los valores de texto cumplen 4.5:1 sobre `card` y `background` en ambos modos.

| Token | Claro | Oscuro | Significado |
|---|---|---|---|
| `--income` / `--income-soft` | `oklch(0.52 0.14 152)` / `oklch(0.96 0.04 152)` | `oklch(0.78 0.15 152)` / `oklch(0.3 0.06 152)` | Ingreso, variación positiva, éxito |
| `--expense` / `--expense-soft` | `oklch(0.55 0.2 27)` / `oklch(0.96 0.03 27)` | `oklch(0.72 0.17 25)` / `oklch(0.3 0.07 25)` | Gasto, variación negativa, excedido |
| `--transfer` / `--transfer-soft` | `oklch(0.5 0.13 250)` / `oklch(0.96 0.03 250)` | `oklch(0.75 0.12 250)` / `oklch(0.3 0.06 250)` | Transferencia, información |
| `--warning` / `--warning-soft` | `oklch(0.555 0.15 55)` / `oklch(0.96 0.05 85)` | `oklch(0.8 0.15 80)` / `oklch(0.32 0.06 70)` | En riesgo, pendiente, vencida |
| `--neutral-status` / `--neutral-status-soft` | = muted-foreground / = muted | = muted-foreground / = muted | Pausada, sin datos |

Reglas:
- "Variación positiva" depende del contexto: más **ingreso** es positivo (`income`), más **gasto** es
  negativo (`expense`). La API indica la variación; la UI solo elige el color según la métrica.
- Una cifra de gasto en una tarjeta de resumen **no** se pinta de rojo: se muestra en `foreground`.
  El color semántico va en listas de transacciones, badges y variaciones.

### 2.4 Paleta de gráficas

Categórica, en este orden (la primera serie siempre es el acento). Se asigna por **posición estable**
de la categoría, no por orden de magnitud, para que una categoría conserve su color entre vistas.

| Token | Claro | Oscuro |
|---|---|---|
| `--chart-1` | `oklch(0.55 0.24 293)` violeta | `oklch(0.7 0.17 293)` |
| `--chart-2` | `oklch(0.65 0.2 40)` naranja | `oklch(0.75 0.16 45)` |
| `--chart-3` | `oklch(0.8 0.15 85)` amarillo | `oklch(0.85 0.14 90)` |
| `--chart-4` | `oklch(0.6 0.13 190)` turquesa | `oklch(0.75 0.11 190)` |
| `--chart-5` | `oklch(0.6 0.17 340)` rosa | `oklch(0.75 0.14 340)` |
| `--chart-6` | `oklch(0.7 0.01 286)` gris (Otros / Sin categorizar) | `oklch(0.55 0.01 286)` |

Si hay más de 5 categorías, las menores se agrupan en **"Otros"** con `--chart-6`.

**Asignación de color a categorías (regla vigente):** C-20 entrega `expensesByCategory[].color` en `null`
y ordenado de mayor a menor gasto. La UI asigna `--chart-1` … `--chart-5` **por posición en esa lista**
y `--chart-6` a "Otros", siempre con `groupCategories()` (`src/components/charts/group-categories.ts`).
Como la dona y las barras usan la misma función con los mismos datos, una categoría tiene el mismo color
en todo el Resumen. Entre periodos distintos el color puede cambiar si cambia el orden; se acepta porque el
Resumen solo muestra el mes en curso (D-014). Si en el futuro la API manda un color por categoría,
`ux-ui` definirá cómo mapearlo a la paleta (no se usa un color arbitrario sin pasar por los tokens).
Gráficas de ingresos vs. gastos usan `--income` y `--expense` en lugar de la paleta categórica.

### 2.5 Tipografía

Fuente: **Geist** (`--font-sans`) para todo; **Geist Mono** solo para código o IDs. Ya está cargada en
`app/layout.tsx`; hay que **quitar** el `font-family: Arial` de `body` en `globals.css`.

Todas las cifras usan `tabular-nums` para que no "bailen" al cambiar.

| Rol | Clases | Uso |
|---|---|---|
| Display | `text-3xl sm:text-4xl font-medium tracking-tight tabular-nums` | Cifra principal de una tarjeta de resumen (saldo total, disponible) |
| Cifra | `text-2xl md:text-3xl font-medium tracking-tight tabular-nums` | Cifras de tarjetas secundarias |
| Título de página | `text-2xl md:text-3xl font-medium tracking-tight` | Saludo / `h1` de cada vista |
| Título de tarjeta | `text-base font-medium` | `h2` de cada tarjeta |
| Cuerpo | `text-sm` | Texto general, filas de tablas, inputs |
| Etiqueta / ayuda | `text-xs text-muted-foreground` | Leyendas, fechas, notas de campo |

Pesos permitidos: `font-normal`, `font-medium`, `font-semibold`. No usar `font-bold`.

### 2.6 Espaciado, radios y sombras

- **Espaciado:** escala por defecto de Tailwind. Valores de uso común:
  - Separación entre tarjetas: `gap-4` (móvil) / `gap-5` (≥ md).
  - Padding de tarjeta: `p-4` (móvil) / `p-5` (≥ md).
  - Padding de página: `px-4 py-5` (móvil) / `px-8 py-6` (≥ lg).
  - Entre secciones de una vista: `space-y-6`.
- **Radios** (`--radius: 1rem` como base):

| Token | Valor | Uso |
|---|---|---|
| `rounded-sm` | `calc(var(--radius) - 8px)` = 8 px | Badges, checkboxes |
| `rounded-md` | `calc(var(--radius) - 4px)` = 12 px | Inputs, zonas internas de una tarjeta |
| `rounded-lg` | `var(--radius)` = 16 px | Popovers, diálogos en móvil |
| `rounded-xl` | `calc(var(--radius) + 8px)` = 24 px | Tarjetas |
| `rounded-full` | — | Botones, píldoras, filtros, avatar, búsqueda |

- **Sombras:** mínimas. Tarjetas: `shadow-card` (`--card-shadow: 0 1px 2px oklch(0 0 0 / 4%)`) en
  claro y **sin sombra** en oscuro (se distinguen por el tono de `card`). Popovers y diálogos:
  `shadow-lg`. No usar bordes en tarjetas.

### 2.7 Íconos y movimiento

- Íconos: **lucide-react** (la que usa shadcn/ui). Tamaño `size-4` en texto y botones, `size-5` en
  navegación. Íconos decorativos con `aria-hidden`; botones solo-ícono con `aria-label`.
- Transiciones: `transition-colors duration-150` en elementos interactivos. Animaciones de gráficas
  cortas (≤ 400 ms). Respetar `motion-reduce:` (sin animación).

---

## 3. Representación del dinero

### 3.1 Componente `<Money>`

Todo monto se muestra con **`<Money>`** (`src/components/ui/money.tsx`), nunca formateando a mano.

```tsx
<Money cents={123456} />                         // $1,234.56
<Money cents={123456} type="expense" />          // −$1,234.56 (con color expense)
<Money cents={123456} size="display" />          // cifra grande con "$" y ".56" en muted-foreground
<Money cents={123456} compact />                 // $1.2 k (solo en ejes y etiquetas de gráficas)
```

- Usa `formatMoney` de `@finance/shared` (centavos enteros, `MXN`, `es-MX` o la moneda del usuario).
- Props: `cents: number`, `type?: TransactionType`, `size?: "body" | "figure" | "display"`,
  `compact?: boolean`, `colored?: boolean` (por defecto `true` si hay `type`).
- En `size="figure"` y `"display"`, el símbolo de moneda y los decimales van en `text-muted-foreground`
  y un tamaño menor (como en la referencia); la parte entera en `foreground`.
- Respeta el **modo privado** (§3.3).

### 3.2 Ingreso, gasto y transferencia

Siempre **signo + ícono + color** (y texto alternativo para lectores de pantalla):

| Tipo | Signo | Ícono (lucide) | Color | Texto para lector |
|---|---|---|---|---|
| Ingreso (`income`) | `+` | `ArrowDownLeft` | `text-income`, fondo de ícono `bg-income-soft` | "Ingreso de $X" |
| Gasto (`expense`) | `−` (U+2212) | `ArrowUpRight` | `text-expense`, fondo de ícono `bg-expense-soft` | "Gasto de $X" |
| Transferencia (`transfer`) | sin signo | `ArrowLeftRight` | `text-transfer`, fondo de ícono `bg-transfer-soft` | "Transferencia de $X de {origen} a {destino}" |

Componente: **`<TransactionTypeIcon type>`** (círculo `size-9 rounded-full` con el ícono `size-4`).
Las transferencias muestran "Cuenta origen → Cuenta destino" como subtítulo.

### 3.3 Modo privado (ocultar montos)

- Estado global con el hook `usePrivacy()` (`src/lib/privacy.ts`): no necesita provider; se guarda en
  `localStorage` (`finance:hide-amounts`) y, cuando exista el endpoint, en el perfil. Se alterna con
  `<PrivacyToggle>` (botón de ojo, `aria-pressed`, "Ocultar montos" / "Mostrar montos") en la barra superior.
- `<Money>` muestra `$ ••••` con `aria-label="Monto oculto"`. El signo y el ícono de tipo se mantienen.
- Gráficas: se ocultan los valores de ejes, etiquetas y tooltips (se ven solo formas y porcentajes);
  las tablas alternativas también muestran `••••`.
- Los porcentajes (variación, progreso de presupuesto o meta) **sí** se muestran.

---

## 4. Estados del glosario

Definidos **una sola vez** en `src/components/ui/status-badge.tsx` con un mapa
`estado → { label, icono, tono }`. Ningún componente decide colores de estado por su cuenta.

Badge: `inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-medium`, fondo `*-soft`,
texto e ícono (`size-3.5`) en el color del tono.

### 4.1 Transacción (`TransactionStatus`)

| Estado | Etiqueta | Ícono | Tono |
|---|---|---|---|
| `pending` | Pendiente | `Clock` | warning |
| `cleared` | Confirmada | `Check` | neutral (no se muestra badge en listas: es el caso normal) |
| `reconciled` | Conciliada | `CheckCheck` | income |

### 4.2 Presupuesto (`BudgetStatus`)

| Estado | Etiqueta | Ícono | Tono | Barra de progreso |
|---|---|---|---|---|
| `on_track` | En control | `CircleCheck` | income | `bg-accent` |
| `warning` | En riesgo | `TriangleAlert` | warning | `bg-warning` |
| `exceeded` | Excedido | `CircleAlert` | expense | `bg-expense`, llena al 100 % y muestra "+X % sobre el límite" |

### 4.3 Meta de ahorro (`GoalStatus`)

| Estado | Etiqueta | Ícono | Tono |
|---|---|---|---|
| `active` | Activa | `Target` | accent (`bg-accent-soft text-accent`) |
| `completed` | Completada | `Trophy` | income |
| `paused` | Pausada | `Pause` | neutral |
| `overdue` | Vencida | `CalendarX` | warning |

---

## 5. Componentes base

Viven en `src/components/ui` y usan solo estos tokens. Los marcados *(propio)* no vienen de shadcn.

**Librería base (D-012):** shadcn/ui con **Base UI** (`style: "base-nova"` en `components.json`).
Los componentes interactivos complejos (Dialog, Select, Combobox, DropdownMenu, Tabs, Switch, Checkbox,
Popover, Tooltip) se agregan desde el registro de shadcn en su variante Base UI y después se ajustan
a estos tokens. Los componentes simples (Button, Input, Label, mensajes) se escriben con elementos
nativos: Base UI no les agrega comportamiento que necesitemos hoy.

**Imports de shadcn en `globals.css`** (`tw-animate-css` y `shadcn/tailwind.css`): **importados en T-204**,
con el primer componente de Base UI (`DropdownMenu`). Están instalados como devDependencies de `apps/web`
(`tw-animate-css` y `shadcn`, que trae `shadcn/tailwind.css`) y no definen tokens: solo animaciones
(`animate-in`, `fade-in-0`…) y variantes `data-open`, `data-closed`, etc.

| Componente | Cuándo usarlo | Notas |
|---|---|---|
| `Button` | Acciones | Variantes: `default` (primario oscuro, una por vista, p. ej. "+ Nueva transacción"), `secondary` (píldora `bg-card` sobre fondo o `bg-muted` dentro de tarjetas), `ghost` (acciones de tarjeta como "Ver detalle ›"), `destructive`, `icon` (circular `size-9`). Todos `rounded-full`. Alto `h-9` (`h-11` en el botón primario móvil) |
| `Card` | Todo bloque de contenido | `rounded-xl bg-card shadow-card p-4 md:p-5`. Encabezado: título a la izquierda, acción `ghost` a la derecha. Variante `accent` (*propio*): `bg-accent text-accent-foreground` para **una** tarjeta destacada por vista como máximo |
| `StatCard` *(propio)* | Una métrica con cifra | Título, `<Money size="figure">`, `<Delta>` y opcionalmente una mini gráfica de área |
| `Delta` *(propio)* | Variación porcentual | Ícono `TrendingUp`/`TrendingDown` + `%` + color según la métrica (§2.3). `aria-label="Aumentó 16.4 % respecto al periodo anterior"` |
| `SegmentedControl` *(propio, sobre `Tabs`)* | Elegir vista o periodo dentro de una página | Píldoras dentro de un contenedor `bg-muted rounded-full p-1`; activo `bg-primary text-primary-foreground` |
| `Badge` / `StatusBadge` | Estados del glosario (§4) | No usar badges para decorar |
| `Input`, `Select`, `Combobox`, `DatePicker`, `Textarea`, `Switch`, `Checkbox` | Formularios | `rounded-md h-10`, `label` visible siempre, error debajo en `text-destructive text-xs`. Ver §5.1 |
| `AmountInput` *(propio)* | Captura de montos | `inputMode="decimal"`, prefijo de moneda, convierte a centavos con `toCents`; tipografía `Cifra` en el formulario rápido |
| `Dialog` / `Drawer` | Formularios cortos, confirmaciones | `Dialog` en ≥ md; `Drawer` (hoja inferior) en móvil |
| `DropdownMenu` | Acciones secundarias ("⋯") | Botón `icon` con `MoreHorizontal` |
| `Table` | Listas en escritorio | En móvil se convierte en lista de filas (§6.3) |
| `Skeleton` | Carga | `bg-muted rounded-md animate-pulse` con la forma del contenido real |
| `Sonner` (toast) | Éxito / error breve | Abajo al centro en móvil, abajo a la derecha en escritorio; 4 s |
| `EmptyState` *(propio)* | Vacío | Ícono en círculo `bg-muted`, título, una frase y un botón (§7) |
| `ErrorState` *(propio)* | Error de carga | Ícono `CircleAlert`, mensaje que dice qué hacer y botón "Reintentar" |
| `Money`, `TransactionTypeIcon`, `StatusBadge` *(propios)* | §3 y §4 | |
| `ChartContainer` (charts de shadcn) | Toda gráfica | Ver §6.4 |

### 5.1 Componentes de formulario (implementados)

| Archivo | Exporta | Uso |
|---|---|---|
| `button.tsx` | `Button`, `buttonVariants` | `variant`: `default` · `secondary` · `ghost` · `destructive` · `link`. `size`: `default` (h-9) · `lg` (h-11, botón de envío de formularios) · `icon` · `icon-sm`. `loading` muestra un spinner, desactiva el botón y pone `aria-busy`. `type="button"` por defecto: en formularios pasa `type="submit"` |
| `input.tsx` | `Input` | Campo de texto `h-10 rounded-md`. Con error: `aria-invalid="true"` (borde `destructive`) y `aria-describedby` al id del `FieldError` |
| `label.tsx` | `Label` | Etiqueta visible, siempre con `htmlFor` |
| `password-input.tsx` | `PasswordInput` | `Input` de contraseña con botón de ojo ("Mostrar contraseña" / "Ocultar contraseña", `aria-pressed`). Acepta las mismas props que `Input` salvo `type` |
| `form-message.tsx` | `FieldError`, `FieldHint`, `FormError` | `FieldError`: error bajo un campo (no se pinta si está vacío). `FieldHint`: ayuda bajo un campo. `FormError`: error general arriba de los campos, `role="alert"`, `tabIndex={-1}` para poder enfocarlo |

Estructura de un campo (copiar tal cual):

```tsx
<div className="space-y-1.5">
  <Label htmlFor="email">Correo electrónico</Label>
  <Input id="email" type="email" autoComplete="email" aria-invalid={!!error}
         aria-describedby={error ? "email-error" : undefined} />
  <FieldError id="email-error">{error}</FieldError>
</div>
```

Si el campo tiene ayuda y error, `aria-describedby` lleva los dos ids (`"password-hint password-error"`).
El foco visible lo pone el estilo global de `:focus-visible` (anillo `ring` de 2 px con separación);
no se quita en ningún componente.

### 5.2 Componentes del Resumen y gráficas (implementados)

`src/components/ui`:

| Archivo | Exporta | Uso |
|---|---|---|
| `money.tsx` | `Money` | Todo monto (§3.1). Props: `cents`, `type?`, `size` (`body` · `figure` · `display`), `compact?`, `colored?`, `currency?`. Sin `type` acepta negativos (saldos, balance) y los muestra con `−`. Respeta el modo privado. Client Component |
| `privacy-toggle.tsx` | `PrivacyToggle` | Botón de ojo del modo privado (§3.3) |
| `delta.tsx` | `Delta` | Variación %: `value` (de la API, `null` = "Sin datos del mes anterior") e `increaseIs` (`"good"` para ingresos, `"bad"` para gastos). Signo + ícono + color + texto para lectores |
| `status-badge.tsx` | `StatusBadge`, `getStatusConfig`, `STATUS_TONE`, `STATUS_BAR` | Estados del glosario (§4): `<StatusBadge kind="budget" status="warning" />`. `getStatusConfig({kind, status}).tone` da el tono para `ProgressBar` |
| `progress-bar.tsx` | `ProgressBar` | Barra de presupuestos y metas: `value` (`usage` / `progress` de la API), `tone`, `label` (nombre accesible). Se llena hasta 100 % aunque el valor sea mayor |
| `transaction-type-icon.tsx` | `TransactionTypeIcon` | Círculo con ícono de ingreso / gasto / transferencia (§3.2). Decorativo: el texto lo pone `<Money type>` |
| `card.tsx` | `Card`, `CardHeader`, `CardTitle`, `CardContent` | Tarjeta base (§5). `CardTitle` es un `h2`. `variant="accent"` para una sola tarjeta destacada |
| `stat-card.tsx` | `StatCard` | Tarjeta de métrica: `title`, `cents`, `delta?`, `action?`, `description?`, `size?`, `children?` (desglose o mini gráfica) |
| `empty-state.tsx` | `EmptyState` | `icon`, `title`, `description?`, `action?` (una sola) |
| `error-state.tsx` | `ErrorState` | `message?`, `onRetry?`, `retrying?`. `role="alert"`. Client Component |
| `skeleton.tsx` | `Skeleton` | Bloque de carga decorativo; el contenedor lleva `aria-busy="true"` |

`src/components/charts` (Client Components, Recharts):

| Archivo | Exporta | Uso |
|---|---|---|
| `chart-container.tsx` | `ChartContainer`, `ChartTable`, `ChartTooltipBox` | Envoltura de toda gráfica: `summary` (conclusión, nombre accesible de la gráfica), `table` (mismos datos para "Ver como tabla"), `legend?` y `layoutClassName?`. Tooltip con estilo del sistema |
| `group-categories.ts` | `groupCategories` | Top 5 + "Otros" y color por posición (§2.4) |
| `category-donut-chart.tsx` | `CategoryDonutChart` | Dona + leyenda. Props: `categories` (= `expensesByCategory` de C-20 tal cual), `total` (= `cashFlow.totalExpenses`), `summary?` |
| `category-bar-list.tsx` | `CategoryBarList` | Alternativa en barras horizontales (sin Recharts; ya es texto accesible). Para Reportes o espacios angostos |
| `trend-area-chart.tsx` | `TrendAreaChart` | Área de ingresos (`--income`) y gastos (`--expense`). Props: `points` (= `trend` de C-20), `summary`, `lastDate` (hoy, `YYYY-MM-DD`, en la zona del usuario) |

Utilidades: `src/lib/format.ts` (`formatPercent`, `formatShortDate`, `formatLongDate`, `formatMoneyCompact`
solo para ejes) y `src/lib/use-reduced-motion.ts` (las gráficas no se animan si el usuario lo pidió).

**No leas la hora durante el render** de un Client Component (`new Date()`): Next lo marca como valor
inestable al prerenderizar. Calcula "hoy" o el saludo en un efecto, en el servidor con la zona del usuario,
o recíbelo de la API (`period`).

---

## 6. Patrones de layout

### 6.1 Estructura de la app

Implementación: `src/components/app-shell/` (`nav-items.ts`, `app-header.tsx`, `user-menu.tsx`,
`bottom-nav.tsx`) y `src/app/(dashboard)/layout.tsx`. Los destinos, textos e íconos viven **solo** en
`nav-items.ts`.

**Destinos e íconos** (lucide, `aria-hidden`; el texto siempre está visible o en `aria-label`):

| Destino | Ruta | Ícono | Dónde aparece |
|---|---|---|---|
| Resumen | `/dashboard` | `House` | Navegación principal · barra inferior |
| Transacciones | `/transacciones` | `ArrowLeftRight` | Navegación principal · barra inferior |
| Presupuestos | `/presupuestos` | `PiggyBank` | Navegación principal · barra inferior |
| Metas | `/metas` | `Target` | Navegación principal · "Más" (móvil) |
| Reportes | `/reportes` | `ChartColumn` | Navegación principal · "Más" (móvil) |
| Cuentas | `/cuentas` | `Landmark` | Menú del avatar · "Más" (móvil) |
| Categorías | `/categorias` | `Tags` | Menú del avatar · "Más" (móvil) |
| Recurrentes | `/recurrentes` | `Repeat` | Menú del avatar · "Más" (móvil) |
| Ajustes | `/ajustes` | `Settings` | Menú del avatar · "Más" (móvil) |
| Más | — | `Ellipsis` | Barra inferior (abre menú) |
| Cerrar sesión | C-32 | `LogOut` | Al final del menú del avatar y de "Más", tras un separador |

Un destino está **activo** si la ruta es la suya o una subruta (`isActive`) y lleva `aria-current="page"`.

**Barra superior** (`AppHeader`)
- **md y más:** tarjeta `rounded-xl bg-card shadow-card p-3`, dentro de `max-w-7xl`, con margen exterior
  `px-4 pt-4 lg:px-8 lg:pt-6`. De izquierda a derecha: logo (el de §6.5, enlace a `/dashboard`) ·
  navegación principal centrada · `PrivacyToggle` · avatar.
- **Navegación principal:** píldoras dentro de un contenedor `rounded-full bg-muted p-1`, cada destino
  `h-9 rounded-full`. Activo: `bg-accent text-accent-foreground` (el violeta marca el destino activo,
  §2.2); inactivo: `text-muted-foreground`, hover `bg-accent-soft text-foreground`.
  - **lg:** ícono `size-4` + texto.
  - **md:** solo ícono `size-5`, con `aria-label` y **tooltip** abajo con el nombre (el tooltip no se
    muestra en lg, donde el texto ya es visible).
- **Móvil (< md):** sin tarjeta; título de la vista (`text-base font-medium`, el nombre del destino
  activo; es un `<p>`, el `h1` lo pone cada página) · `PrivacyToggle` · avatar. La navegación va abajo.
- **Avatar:** círculo `bg-accent-soft text-accent` con la inicial del nombre (`text-sm font-medium`),
  `aria-label="Menú de {nombre}"`. Abre un `DropdownMenu` (`w-64`, alineado al final): nombre y correo,
  separador, Cuentas · Categorías · Recurrentes · Ajustes, separador, Cerrar sesión.
- **Tamaños táctiles:** `PrivacyToggle` y avatar miden `size-11` (44 px) en móvil y `size-9` desde md
  (§8). Las filas de los menús miden 44 px en móvil (`min-h-11`) y son compactas desde md.
- **No hay botón de notificaciones ni de ajustes en la barra en esta fase:** no existen notificaciones
  y Ajustes ya está en el menú del avatar. Cuando existan las alertas de presupuesto, `ux-ui` definirá el
  botón de notificaciones (ícono `Bell`, junto a `PrivacyToggle`).

**Navegación inferior** (`BottomNav`, solo < md)
- `nav aria-label="Principal"` fija abajo, `bg-card border-t border-border`, `z-40`, con
  `padding-bottom: env(safe-area-inset-bottom)`. Cuadrícula de 5: Resumen · Transacciones · **[+]** ·
  Presupuestos · Más.
- Cada destino: ícono `size-5` arriba y texto `text-xs` abajo, alto mínimo 56 px (`min-h-14`).
  Activo: `text-accent font-medium`; inactivo: `text-muted-foreground`, hover `text-foreground`.
  "Más" se marca activo cuando la vista actual es uno de sus destinos.
- **[+]:** círculo `size-14 rounded-full bg-primary text-primary-foreground shadow-lg` que sobresale de la
  barra (`-mt-6`), ícono `Plus size-6`, `aria-label="Registrar transacción"`. **Por ahora lleva a
  `/transacciones`**; cuando exista el registro rápido abrirá su `Drawer` (§5).
- **"Más":** `DropdownMenu` hacia arriba (`side="top"`, `align="end"`, `w-56`) con Metas · Reportes ·
  Cuentas · Categorías · Recurrentes · Ajustes, separador y Cerrar sesión.
- El contenido de la página deja espacio para la barra: `pb-28` en móvil (`md:pb-6`).

**Destino activo dentro de los menús** (avatar y "Más"): `text-accent font-medium` + `aria-current="page"`.
El resaltado al pasar el mouse o con el teclado es neutro (`bg-muted`), como define `DropdownMenu`.

**Contenido:** `main` con `max-w-7xl mx-auto px-4 pt-5 lg:px-8 lg:pt-6`.

### 6.2 Encabezado de vista

Fila 1: título (`h1`, en el Resumen el saludo "Buenos días, {nombre}") + acción primaria a la derecha
(en móvil la acción primaria es el [+] de la barra inferior y no se repite).
Fila 2: filtros en píldoras (periodo "Mes en curso", cuenta, categoría, "Exportar") a la izquierda y
búsqueda `rounded-full` a la derecha; en móvil los filtros hacen scroll horizontal y la búsqueda pasa
a un botón ícono.

### 6.3 Resumen (dashboard)

Fuente de datos: **C-20** (`GET /api/dashboard/summary`), una sola petición. Muestra el **mes en curso**
sin selector de periodo (D-014) y solo MXN (D-003). La UI no calcula nada: totales, porcentajes, estados y
restantes vienen de la API.

**Encabezado de la vista**
- `h1` (rol *Título de página*): saludo según la hora local del usuario: "Buenos días, {nombre}"
  (5:00–11:59), "Buenas tardes, {nombre}" (12:00–18:59), "Buenas noches, {nombre}" (19:00–4:59). `{nombre}` es
  el primer nombre de `AuthUser.name`. Mientras no se conozca la hora (prerender) se muestra "Hola, {nombre}".
- Subtítulo `text-sm text-muted-foreground`: "Así va tu dinero en {mes} {año}" con el mes de `period.from`
  ("Así va tu dinero en diciembre 2026").
- Acción primaria (≥ md): `Button` "Nueva transacción" con ícono `Plus`. En móvil no se repite (es el [+] de
  la navegación inferior).

**Cuadrícula** `grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3`. El orden del DOM es el de la tabla
(también es el orden en móvil y el de tabulación):

| # | Tarjeta (título exacto) | Datos de C-20 | Tamaño | Enlace del encabezado |
|---|---|---|---|---|
| 1 | Patrimonio neto | `netWorth` | `md:col-span-2 lg:col-span-1 lg:row-span-2` | "Ver cuentas" → `/cuentas` |
| 2 | Ingresos del mes | `cashFlow.totalIncome`, `incomeChange` | 1 columna | — |
| 3 | Gastos del mes | `cashFlow.totalExpenses`, `expensesChange` | 1 columna | — |
| 4 | ¿A dónde se va tu dinero? | `expensesByCategory`, `cashFlow.totalExpenses` | `md:col-span-2` | "Ver reportes" → `/reportes` |
| 5 | Presupuestos | `budgets` | `md:col-span-2 lg:col-span-1` | "Ver todos" → `/presupuestos` |
| 6 | Tendencia del mes | `trend`, `cashFlow.netBalance`, `cashFlow.savingsRate` | `md:col-span-2` | — |
| 7 | Metas de ahorro | `goals` | `md:col-span-2 lg:col-span-1` | "Ver todas" → `/metas` |
| 8 | Movimientos recientes | `recentTransactions` | `md:col-span-2` | "Ver todas" → `/transacciones` |

En `lg` queda: fila 1 = Patrimonio (alto doble) · Ingresos · Gastos; fila 2 = (Patrimonio) · ¿A dónde se
va? (2 col); fila 3 = Presupuestos · Tendencia (2 col); fila 4 = Metas · Movimientos (2 col).

Enlaces del encabezado: `Button variant="ghost"` `h-8 px-3 text-xs` con `ChevronRight` a la derecha
(ícono `aria-hidden`). Si el texto se repite en la vista ("Ver todos"/"Ver todas"), agrega texto oculto
con el destino: "Ver todos<span class="sr-only"> los presupuestos</span>".

**Contenido de cada tarjeta**

1. **Patrimonio neto** — `StatCard size="display"` con `netWorth.total`. Descripción: "Activos {assets} ·
   Deudas {liabilities}" (`Money`). Debajo, lista de cuentas (`netWorth.accounts`, en el orden de la API):
   nombre a la izquierda y `<Money cents={balance} />` a la derecha (las deudas salen con `−`), máximo 6
   filas; si hay más, última fila "y {n} cuentas más" como enlace a `/cuentas`.
2. **Ingresos del mes** — `StatCard` con `totalIncome` y `<Delta value={incomeChange} increaseIs="good" />`.
3. **Gastos del mes** — `StatCard` con `totalExpenses` y `<Delta value={expensesChange} increaseIs="bad" />`.
   Los totales van en `foreground`, no en rojo/verde (§2.3).
4. **¿A dónde se va tu dinero?** — `<CategoryDonutChart categories={expensesByCategory}
   total={totalExpenses} />`. Conclusión por defecto: "La categoría con más gasto es {nombre}, con {share}
   del total." (no incluye montos, así respeta el modo privado).
5. **Presupuestos** — Máximo 4, primero los `exceeded`, luego `warning`, luego `on_track` (orden de
   presentación; dentro de cada grupo, el de la API). Cada fila:
   - línea 1: `categoryName` + `<StatusBadge kind="budget" status />` a la derecha;
   - `<ProgressBar value={usage} tone={getStatusConfig(...).tone} label="Uso del presupuesto de {categoría}" />`;
   - línea 3 `text-xs text-muted-foreground`: "{spentAmount} de {budgetedAmount}" a la izquierda y, a la
     derecha, "Quedan {remainingAmount}" o, si es negativo, "Te pasaste por {|remainingAmount|}" en
     `text-expense`.
   El estado lo calcula la API con umbral de alerta de 80 % (`on_track` < 80, `warning` 80–100,
   `exceeded` > 100); la UI solo lo muestra.
6. **Tendencia del mes** — Descripción bajo el título: "Balance del mes {netBalance}" (`Money`, con `−` si
   es negativo) · "Tasa de ahorro {savingsRate}" o "Sin ingresos este mes" si es `null`. Después,
   `<TrendAreaChart points={trend} lastDate={hoy} summary />`:
   - **Días futuros:** el eje X muestra el mes completo, pero la línea **se corta en hoy** (`lastDate`,
     fecha local del usuario). Los días posteriores (que C-20 manda en 0) no se dibujan, no tienen tooltip y
     no salen en la tabla. Así no parece que el gasto "cae a cero".
   - Conclusión: "En {mes} llevas {totalIncome} de ingresos y {totalExpenses} de gastos." Con el modo
     privado activo: "Ingresos y gastos de {mes}. Los montos están ocultos."
7. **Metas de ahorro** — Máximo 3, en el orden de la API. Cada fila: `name` + `<StatusBadge kind="goal" />`;
   `<ProgressBar value={progress} tone=… label="Progreso de la meta {nombre}" />`; `text-xs
   text-muted-foreground`: "{savedAmount} de {targetAmount}" y, si hay `deadline`, "Para el {fecha larga}".
8. **Movimientos recientes** — Las 5 de la API, como lista (también en escritorio). Fila: `TransactionTypeIcon`
   · título · subtítulo · `<Money cents={amount} type={type} />` a la derecha.
   - Título: `description`; si es `null`, `categoryName`; si también es `null`, "Sin descripción". Para
     transferencias sin descripción: "Transferencia".
   - Subtítulo `text-xs text-muted-foreground`: transferencia → "{accountName} → {toAccountName}"; otros →
     "{categoryName ?? 'Sin categorizar'} · {fecha corta}".
   - `StatusBadge kind="transaction"` solo si es `pending` (después del monto, en una segunda línea en móvil).

**Estados de la vista**

| Estado | Qué se ve |
|---|---|
| **Carga** | El encabezado con el saludo (el subtítulo "Así va tu dinero en…" como `Skeleton h-5 w-56`, porque el mes sale de `period`) y la cuadrícula completa con `Skeleton` en la forma de cada tarjeta: títulos reales visibles, cifras como `Skeleton h-9 w-40`, listas como 4–5 líneas `h-4`, dona como círculo `size-40 rounded-full`, área como bloque `h-56`. `main` con `aria-busy="true"` y un `sr-only` "Cargando tu resumen…". |
| **Error** (500, red o sin conexión) | Como C-20 es una sola petición, falla todo junto: el encabezado se mantiene y el subtítulo se omite (no hay `period`) y la cuadrícula se reemplaza por una `Card` con `<ErrorState message="No pudimos cargar tu resumen. Revisa tu conexión e inténtalo de nuevo." onRetry />`. 401 → ir a `/login` (no se muestra error). |
| **Usuario nuevo** (listas vacías, totales en 0) | Cada tarjeta muestra su vacío (tabla siguiente); Ingresos y Gastos muestran `$0.00` con "Sin datos del mes anterior". |

Vacíos por tarjeta (`EmptyState` dentro de la tarjeta, con su título visible):

| Tarjeta | Condición | Ícono | Título | Descripción | Acción |
|---|---|---|---|---|---|
| Patrimonio neto | `accounts` vacío | `Landmark` | Aún no tienes cuentas | Agrega tu efectivo, tarjeta o cuenta de banco para ver tu patrimonio. | "Agregar cuenta" → `/cuentas` |
| ¿A dónde se va tu dinero? | `expensesByCategory` vacío | `ChartPie` | Aún no hay gastos este mes | Cuando registres un gasto verás aquí a dónde se va tu dinero. | — |
| Presupuestos | `budgets` vacío | `PiggyBank` | Aún no tienes presupuestos | Ponle un límite a una categoría para saber si vas bien. | "Crear presupuesto" → `/presupuestos` |
| Tendencia del mes | `totalIncome` y `totalExpenses` en 0 | `ChartArea` | Sin movimientos este mes | Tus ingresos y gastos del mes aparecerán aquí. | — |
| Metas de ahorro | `goals` vacío | `Target` | Aún no tienes metas de ahorro | Define cuánto quieres ahorrar y para cuándo. | "Crear meta" → `/metas` |
| Movimientos recientes | `recentTransactions` vacío | `Receipt` | Aún no hay movimientos | Registra tu primer gasto para empezar. | "Registrar gasto" (abre el registro rápido) |

Una tarjeta en vacío **oculta el enlace de su encabezado** ("Ver cuentas", "Ver reportes", "Ver todos",
"Ver todas"): el vacío ya trae su única acción, o no hay nada que ver en el destino.

Las acciones de los vacíos son `Button variant="secondary"`; la única acción primaria de la vista sigue
siendo "Nueva transacción".

Listas de transacciones fuera del Resumen: fila con `TransactionTypeIcon` · descripción y categoría
(subtítulo, con fecha) · `<Money type>` a la derecha. En escritorio, `Table` con columnas Fecha,
Descripción, Categoría, Cuenta, Estado, Monto (alineado a la derecha).

### 6.4 Gráficas

- Siempre dentro de `ChartContainer` (§5.2), con colores de §2.4 vía `var(--chart-n)`, `var(--income)`,
  `var(--expense)` (variables crudas: las `--color-*` de `@theme inline` no existen en tiempo de ejecución).
- Recharts con `accessibilityLayer={false}`: la gráfica es una imagen con nombre (`role="img"` +
  `summary`) y los datos accesibles están en "Ver como tabla" y en la leyenda.
- Animación solo si el usuario no pidió reducir movimiento (`useReducedMotion`).
- Ejes con `text-xs text-muted-foreground`, sin líneas de cuadrícula verticales; horizontales en
  `--border` punteadas. Curvas `type="monotone"`, área con degradado del color al 0 %.
- Tooltip en `bg-popover rounded-md shadow-lg` con `<Money>`.
- Cada gráfica tiene un `<figcaption>` / `aria-label` con la conclusión ("Tus gastos subieron 12 %
  respecto al mes pasado") y un botón "Ver como tabla" que muestra los mismos datos en `Table`.
- Leyendas con punto de color + texto (nunca solo color).

### 6.5 Autenticación: Inicio de sesión y Crear usuario

Nombres (D-009): las pantallas se llaman **"Inicio de sesión"** (`/login`) y **"Crear usuario"**
(`/registro`). Nunca "cuenta": esa palabra es para las cuentas de dinero.

**Layout** (`src/app/(auth)/layout.tsx`, ya implementado; las páginas solo aportan el contenido de la tarjeta):
- **Móvil (< lg):** fondo `background`; arriba, centrada, la marca (círculo `bg-primary` con ícono
  `Wallet` + "Finance Web"); debajo, una tarjeta `rounded-xl bg-card shadow-card p-6 sm:p-8` de ancho
  máximo `max-w-sm`, centrada vertical y horizontalmente.
- **Escritorio (≥ lg):** dos columnas con `gap-5 p-5`. Izquierda: panel de marca `rounded-xl bg-accent
  text-accent-foreground` con la marca, la frase "Controla, visualiza y da seguimiento a tu dinero." y
  tres puntos con ícono (registrar en segundos, a dónde se va tu dinero, presupuestos y metas).
  Derecha: la misma tarjeta del formulario, centrada.

**Contenido de la tarjeta** (lo implementa el Frontend en las páginas), de arriba abajo, con `space-y-6`:
1. Encabezado: `h1` con rol tipográfico *Título de página* (`text-2xl font-medium tracking-tight`) y un
   subtítulo `text-sm text-muted-foreground` (`space-y-1.5`).
2. `FormError` (solo si hay error general).
3. `<form noValidate className="space-y-4">` con los campos (§5.1) y el botón de envío:
   `<Button type="submit" size="lg" className="w-full">`.
4. Enlace a la otra pantalla, centrado, `text-sm text-muted-foreground`, con el enlace en
   `font-medium text-foreground underline-offset-4 hover:underline`.

**Textos exactos**

| Elemento | Inicio de sesión | Crear usuario |
|---|---|---|
| Título (`h1` y `metadata.title`) | Inicio de sesión | Crear usuario |
| Subtítulo | Entra para ver a dónde se va tu dinero. | Empieza a controlar tu dinero en un minuto. |
| Campos (label · `type` · `autoComplete`) | Correo electrónico · `email` · `email`<br>Contraseña · `PasswordInput` · `current-password` | Nombre · `text` · `name`<br>Correo electrónico · `email` · `email`<br>Contraseña · `PasswordInput` · `new-password`<br>Confirmar contraseña · `PasswordInput` · `new-password` |
| Placeholder | Correo: `tu@correo.com`. Los demás campos sin placeholder | Igual |
| Ayuda (`FieldHint`) | — | Bajo Contraseña: "De 8 a 72 caracteres." |
| Botón | Iniciar sesión | Crear usuario |
| Botón cargando | Iniciando sesión… | Creando usuario… |
| Enlace inferior | ¿No tienes usuario? **Crear usuario** → `/registro` | ¿Ya tienes usuario? **Inicia sesión** → `/login` |
| Al terminar bien | Ir a `/dashboard` | Ir a `/dashboard` (D-010), sin pasar por Inicio de sesión |

**Mensajes de error de campo** (`FieldError`; validación local o `fields` de un `VALIDATION_ERROR`):

| Campo | Caso | Mensaje |
|---|---|---|
| Nombre | vacío | Escribe tu nombre. |
| Nombre | más de 60 caracteres | Usa máximo 60 caracteres. |
| Correo | vacío | Escribe tu correo electrónico. |
| Correo | formato inválido | Escribe un correo válido, por ejemplo tu@correo.com. |
| Correo (Crear usuario) | 409 `EMAIL_TAKEN` | Ya existe un usuario con este correo. Inicia sesión o usa otro correo. |
| Contraseña (Inicio de sesión) | vacía | Escribe tu contraseña. |
| Contraseña (Crear usuario) | vacía o menos de 8 | Usa al menos 8 caracteres. |
| Contraseña (Crear usuario) | más de 72 | Usa máximo 72 caracteres. |
| Confirmar contraseña | vacía | Vuelve a escribir tu contraseña. |
| Confirmar contraseña | no coincide | Las contraseñas no coinciden. |

Si un `VALIDATION_ERROR` trae `fields`, se muestra el mensaje de la API bajo cada campo. Si no trae
`fields`, va como `FormError`: "Revisa los datos e inténtalo de nuevo."

**Mensajes de error de formulario** (`FormError`):

| Caso | Mensaje | Además |
|---|---|---|
| 401 `INVALID_CREDENTIALS` (Inicio de sesión) | Correo o contraseña incorrectos. | Vaciar Contraseña; conservar Correo |
| 429 `RATE_LIMITED` | Demasiados intentos. Espera un momento e inténtalo de nuevo. | — |
| Sin conexión (la petición falla o la API no responde) | No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo. | — |
| 500 `INTERNAL_ERROR` u otro código | Algo salió mal de nuestro lado. Inténtalo de nuevo en unos minutos. | — |

**Estado de carga:** al enviar, el botón usa `loading` (spinner, texto de "cargando" de la tabla,
desactivado, `aria-busy`). Los campos siguen habilitados para no perder el foco; los envíos repetidos se
ignoran mientras dure la petición. Al terminar con error, el botón vuelve a su texto normal.

**Foco:**
- Al abrir la pantalla no se enfoca ningún campo automáticamente (en móvil abriría el teclado sin aviso).
- Error de validación: el foco va al **primer campo con error** (comportamiento por defecto de
  React Hook Form, `shouldFocusError`).
- Error de formulario: el foco va al `FormError` (por eso tiene `tabIndex={-1}`), que además se anuncia
  con `role="alert"`.
- Orden de tabulación: campos en orden → botón de ojo de cada contraseña justo después de su campo →
  botón de envío → enlace a la otra pantalla.
- Enter en cualquier campo envía el formulario.

---

## 7. Patrones de estado

Toda vista y toda tarjeta que carga datos implementa los cuatro:

| Estado | Patrón | Texto de ejemplo |
|---|---|---|
| **Carga** | `Skeleton` con la forma final (cifra, líneas, gráfica). Nunca spinners de página completa | — |
| **Vacío** | `EmptyState` dentro de la tarjeta o la vista, con **una** acción útil | "Aún no hay transacciones este mes" · botón "Registra tu primer gasto" |
| **Error** | `ErrorState` en el lugar del contenido; el resto de la página sigue funcionando | "No pudimos cargar tus presupuestos. Revisa tu conexión e inténtalo de nuevo." · "Reintentar" |
| **Éxito** | Toast breve; si se creó algo, ofrece "Deshacer" cuando la API lo permita | "Gasto registrado" |

Errores de formulario: debajo del campo, en `text-destructive text-xs`, diciendo qué hacer
("Escribe un monto mayor a $0"). El foco va al primer campo con error.

---

## 8. Accesibilidad (mínimos)

- Contraste AA (4.5:1 texto, 3:1 elementos gráficos y bordes de inputs).
- Foco visible en todo elemento interactivo: `focus-visible:ring-2 ring-ring ring-offset-2 ring-offset-background`.
- Áreas táctiles de al menos 44 × 44 px en móvil.
- Orden de tabulación = orden visual; la navegación inferior es un `<nav aria-label="Principal">`.
- Cada `input` con `label`; los montos y estados con texto para lectores (§3, §4).

---

## 9. Pendientes

| Pendiente | Responsable | Notas |
|---|---|---|
| ~~Instalar `tw-animate-css` y `shadcn/tailwind.css` e importarlos en `globals.css`~~ | frontend | **Hecho en T-204** (ver §5) |
| Selector de tema (claro / oscuro) en Ajustes | ux-ui define, frontend implementa | D-008: por ahora siempre claro |
| Página `/dashboard` con C-20 según §6.3 | frontend | Componentes listos en §5.2 |
| ~~Colocar `PrivacyToggle` en la barra superior~~ | frontend | **Hecho en T-204** |
| ~~Nuevo layout (barra superior + navegación inferior móvil)~~ | frontend / ux-ui | **Hecho**: implementado en T-204 y revisado en T-206 (§6.1) |
| Registro rápido (el [+] abre un `Drawer`) | ux-ui define, frontend implementa | Mientras tanto el [+] lleva a `/transacciones` |
| Botón de notificaciones en la barra | ux-ui | Cuando existan las alertas de presupuesto |
| Guardar preferencias de tema y modo privado en el perfil | backend | `PATCH /users/me/preferences` con `{ theme, hideAmounts }` |

---

## 10. Historial

| Versión | Fecha | Cambio |
|---|---|---|
| 0.1 | 2026-12-08 | Versión inicial: tokens claro/oscuro, dinero, estados del glosario, componentes base, layout y estados |
| 0.1.1 | 2026-12-08 | Tokens aplicados en `globals.css`. La variable cruda de la sombra se llama `--card-shadow` (la clase sigue siendo `shadow-card`). Foco global con `ring` en `:focus-visible` |
| 0.2 | 2026-12-08 | T-102: tema claro por defecto sin seguir al sistema (D-008); librería base Base UI (D-012) y decisión de posponer `tw-animate-css` y `shadcn/tailwind.css`; componentes de formulario (§5.1); sección Autenticación (§6.5) con layout implementado |
| 0.3 | 2026-12-08 | T-203: componentes del Resumen y gráficas (§5.2), Recharts instalado (con `react-is` 19); modo privado con `usePrivacy` sin provider (§3.3); regla de color de categorías por posición (§2.4); §6.3 ampliada con mapeo de C-20, textos exactos, días futuros de la tendencia y estados de carga, vacío y error; reglas de gráficas (§6.4). Cifra `display` reducida a `text-3xl sm:text-4xl` para que quepan 8 cifras |
| 0.3.1 | 2026-12-08 | T-204 (frontend): `DropdownMenu` y `Tooltip` de Base UI desde el registro de shadcn, ajustados a los tokens (resaltado neutro `bg-muted`, popover `shadow-lg`, sin valores arbitrarios); `tw-animate-css` y `shadcn/tailwind.css` importados en `globals.css` (§5, §9). Layout de la app implementado; pendiente de revisión de ux-ui |
| 0.4 | 2026-12-08 | T-206: revisión del layout de T-204. §6.1 reescrita como quedó implementado (destinos e íconos, barra superior por tamaño, avatar, navegación inferior y [+], estados activos, menús). Sin notificaciones ni ajustes en la barra en esta fase. Corrección: `PrivacyToggle` y avatar a 44 px en móvil (§8) |
| 0.4.1 | 2026-12-08 | §6.3: confirmadas dos decisiones del Frontend en T-205: en vacío se oculta el enlace del encabezado de la tarjeta; el subtítulo es `Skeleton h-5 w-56` mientras carga y se omite con error |
