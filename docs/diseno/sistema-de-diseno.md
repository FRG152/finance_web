# Sistema de diseño — Finance Web

**Dueño:** agente `ux-ui` · **Lo implementa:** agente `frontend` · **Versión:** 0.2 (2026-12-08)

Esta guía es la **fuente de verdad visual** de `apps/web`. El frontend construye la UI solo con lo que
está aquí; si algo falta, se pide con una **CONSULTA UX/UI** y `ux-ui` lo agrega a esta guía antes de
responder. Cada cambio de token, componente base o patrón se registra en el [historial](#10-historial).

Referencia de estilo: `docs/diseno/referencia-dashboard.png` (inspiración, no se copia).

> **Estado de implementación:** los tokens de §2 están aplicados en `apps/web/src/app/globals.css`.
> next-themes está instalado (`src/components/theme-provider.tsx`) y shadcn/ui está configurado
> (`components.json`, estilo `base-nova`). Existen los componentes de formulario de §5.1. Faltan los
> demás componentes propios (ver [§9](#9-pendientes)).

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
Gráficas de ingresos vs. gastos usan `--income` y `--expense` en lugar de la paleta categórica.

### 2.5 Tipografía

Fuente: **Geist** (`--font-sans`) para todo; **Geist Mono** solo para código o IDs. Ya está cargada en
`app/layout.tsx`; hay que **quitar** el `font-family: Arial` de `body` en `globals.css`.

Todas las cifras usan `tabular-nums` para que no "bailen" al cambiar.

| Rol | Clases | Uso |
|---|---|---|
| Display | `text-4xl md:text-5xl font-medium tracking-tight tabular-nums` | Cifra principal de una tarjeta de resumen (saldo total, disponible) |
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

- Estado global en un `PrivacyProvider` (Client Component); se alterna con un botón de ojo
  (`Eye` / `EyeOff`, `aria-pressed`) en la barra superior. La preferencia se guarda en el perfil
  (endpoint pendiente) y, mientras tanto, en `localStorage`.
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

**Imports de shadcn en `globals.css`** (`tw-animate-css` y `shadcn/tailwind.css`): **se posponen.**
Ninguno de los dos paquetes está instalado y los componentes actuales no los necesitan. Se agregan en la
misma tarea en la que entre el primer componente de Base UI con animaciones o variantes `data-*`
(p. ej. Dialog o Select), instalando ambos paquetes como dependencias de `apps/web`.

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

---

## 6. Patrones de layout

### 6.1 Estructura de la app

- **Escritorio (≥ lg):** barra superior dentro de una tarjeta `rounded-xl` (logo · navegación
  segmentada · acciones: modo privado, notificaciones, ajustes, avatar). Contenido debajo, ancho máximo
  `max-w-7xl mx-auto`.
  - La navegación principal tiene 5 destinos: **Resumen, Transacciones, Presupuestos, Metas, Reportes**.
    Cuentas, Categorías, Recurrentes y Ajustes van en el menú del avatar / "Más".
- **Tablet (md):** igual, pero la navegación segmentada se reduce a íconos con `aria-label` y tooltip.
- **Móvil (< md):** barra superior mínima (título de la vista + modo privado + avatar) y
  **navegación inferior fija** con 5 elementos: Resumen, Transacciones, **[+] (registrar)**,
  Presupuestos, Más. El botón central es circular `bg-primary`, `size-14`, y abre el registro rápido.
  Respetar `env(safe-area-inset-bottom)`.

### 6.2 Encabezado de vista

Fila 1: título (`h1`, en el Resumen el saludo "Buenos días, {nombre}") + acción primaria a la derecha
(en móvil la acción primaria es el [+] de la barra inferior y no se repite).
Fila 2: filtros en píldoras (periodo "Mes en curso", cuenta, categoría, "Exportar") a la izquierda y
búsqueda `rounded-full` a la derecha; en móvil los filtros hacen scroll horizontal y la búsqueda pasa
a un botón ícono.

### 6.3 Resumen (dashboard)

Cuadrícula `grid gap-4 md:gap-5`: 1 columna en móvil, 2 en md, 3 en lg. Orden de prioridad
(también es el orden en móvil):

1. **Saldo total / Patrimonio neto** con desglose por cuenta (lista con `Money` alineado a la derecha).
2. **Ingresos y gastos del periodo** (`StatCard` ×2 con `Delta`).
3. **¿A dónde se va mi dinero?** — distribución por categoría (dona o barras horizontales) + lista top 5.
4. **Presupuestos** — barras de progreso con `StatusBadge`.
5. **Disponible** (medidor) y **tendencia** (área), y metas de ahorro.

Listas de transacciones: fila con `TransactionTypeIcon` · descripción y categoría (subtítulo, con
fecha) · `<Money type>` a la derecha. En escritorio, `Table` con columnas Fecha, Descripción,
Categoría, Cuenta, Estado, Monto (alineado a la derecha).

### 6.4 Gráficas

- Siempre dentro de `ChartContainer`, con colores de §2.4 vía `var(--chart-n)`.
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
| Instalar Recharts | frontend (con confirmación del usuario) | shadcn/ui, next-themes, lucide-react y sonner ya están instalados |
| Instalar `tw-animate-css` y `shadcn/tailwind.css` e importarlos en `globals.css` | quien agregue el primer componente de Base UI con animaciones | Ver §5 |
| Selector de tema (claro / oscuro) en Ajustes | ux-ui define, frontend implementa | D-008: por ahora siempre claro |
| Crear `Money`, `TransactionTypeIcon`, `StatusBadge`, `EmptyState`, `ErrorState`, `StatCard`, `Delta` | ux-ui | Componentes base propios |
| Nuevo layout (barra superior + navegación inferior móvil) | ux-ui define, frontend implementa | Reemplaza el sidebar actual |
| Guardar preferencias de tema y modo privado en el perfil | backend | `PATCH /users/me/preferences` con `{ theme, hideAmounts }` |

---

## 10. Historial

| Versión | Fecha | Cambio |
|---|---|---|
| 0.1 | 2026-12-08 | Versión inicial: tokens claro/oscuro, dinero, estados del glosario, componentes base, layout y estados |
| 0.1.1 | 2026-12-08 | Tokens aplicados en `globals.css`. La variable cruda de la sombra se llama `--card-shadow` (la clase sigue siendo `shadow-card`). Foco global con `ring` en `:focus-visible` |
| 0.2 | 2026-12-08 | T-102: tema claro por defecto sin seguir al sistema (D-008); librería base Base UI (D-012) y decisión de posponer `tw-animate-css` y `shadcn/tailwind.css`; componentes de formulario (§5.1); sección Autenticación (§6.5) con layout implementado |
