# Glosario — Finance Web (Gestor de Gastos Personales)

Este glosario define el **lenguaje común** del proyecto: los términos que se usan en la interfaz, en el código, en la base de datos y en la documentación. Su objetivo es que el equipo (y el usuario final) entiendan lo mismo cuando se habla de cada concepto.

> **Propósito de la aplicación:** ayudar al usuario a **controlar**, **visualizar** y **dar seguimiento** a hacia dónde se dirige su dinero.

**Convención:** cada término indica su nombre en español (usado en la UI), su equivalente en inglés (sugerido para el código) y, cuando aplica, reglas de negocio o ejemplos.

---

## Índice

1. [Conceptos principales](#1-conceptos-principales)
2. [Movimientos de dinero](#2-movimientos-de-dinero)
3. [Organización y clasificación](#3-organización-y-clasificación)
4. [Planificación y control](#4-planificación-y-control)
5. [Seguimiento y análisis](#5-seguimiento-y-análisis)
6. [Indicadores y métricas](#6-indicadores-y-métricas)
7. [Tiempo y periodicidad](#7-tiempo-y-periodicidad)
8. [Usuario y configuración](#8-usuario-y-configuración)
9. [Términos técnicos del sistema](#9-términos-técnicos-del-sistema)
10. [Estados](#10-estados)

---

## 1. Conceptos principales

### Usuario
**Código:** `User`
Persona registrada que gestiona sus finanzas en la aplicación. Toda la información (cuentas, transacciones, presupuestos) pertenece a un usuario y solo él puede verla.

### Cuenta
**Código:** `Account`
Lugar donde el usuario guarda o tiene dinero. Cada transacción ocurre en una cuenta.
Tipos sugeridos:
| Tipo | Código | Ejemplo |
|---|---|---|
| Efectivo | `cash` | Billetera, dinero en casa |
| Cuenta bancaria | `bank` | Cuenta de débito, nómina |
| Tarjeta de crédito | `credit_card` | Visa, Mastercard |
| Ahorro | `savings` | Cuenta de ahorro, apartado |
| Inversión | `investment` | Fondos, CETES (solo registro informativo) |
| Monedero digital | `digital_wallet` | PayPal, Mercado Pago |

### Saldo
**Código:** `balance`
Cantidad de dinero disponible en una cuenta en un momento dado.
`Saldo actual = Saldo inicial + Ingresos − Gastos ± Transferencias`

### Saldo inicial
**Código:** `initialBalance`
Monto con el que se crea una cuenta en la aplicación. Es el punto de partida para calcular el saldo.

### Patrimonio neto
**Código:** `netWorth`
Suma de los saldos de todas las cuentas menos las deudas.
`Patrimonio neto = Activos − Pasivos`

### Activo
**Código:** `asset`
Todo lo que el usuario tiene y suma valor: efectivo, cuentas bancarias, ahorros, inversiones.

### Pasivo / Deuda
**Código:** `liability` / `debt`
Dinero que el usuario debe: saldo de tarjetas de crédito, préstamos, créditos.

### Moneda
**Código:** `currency`
Unidad monetaria en la que se expresa un monto (MXN, USD, EUR…). Se recomienda usar el código ISO 4217.

### Moneda principal
**Código:** `baseCurrency`
Moneda en la que el usuario ve sus reportes y totales. Los montos en otras monedas se convierten a esta.

---

## 2. Movimientos de dinero

### Transacción / Movimiento
**Código:** `Transaction`
Registro de dinero que entra, sale o se mueve entre cuentas. Es la unidad básica de información de la aplicación.
Campos mínimos: monto, tipo, fecha, cuenta, categoría y descripción.

### Ingreso
**Código:** `income` (tipo de transacción)
Dinero que **entra** a una cuenta. Ejemplos: salario, venta, reembolso, regalo.
Aumenta el saldo.

### Gasto / Egreso
**Código:** `expense` (tipo de transacción)
Dinero que **sale** de una cuenta para pagar algo. Ejemplos: comida, renta, transporte.
Disminuye el saldo.

### Transferencia
**Código:** `transfer` (tipo de transacción)
Movimiento de dinero **entre dos cuentas del mismo usuario** (p. ej. del banco al efectivo).
**Regla:** no cuenta como ingreso ni como gasto; no afecta el patrimonio neto.

### Monto / Importe
**Código:** `amount`
Cantidad de dinero de una transacción. Se guarda siempre como **valor positivo**; el tipo de transacción indica si suma o resta.
**Recomendación técnica:** almacenar en centavos (entero) o como decimal exacto, nunca como `float`.

### Descripción / Concepto
**Código:** `description`
Texto breve que explica la transacción (p. ej. "Súper semanal", "Pago Netflix").

### Comercio / Beneficiario
**Código:** `payee` / `merchant`
Persona o negocio que recibe el pago o de quien se recibe el dinero.

### Nota
**Código:** `note`
Información adicional opcional que el usuario agrega a una transacción.

### Comprobante / Adjunto
**Código:** `attachment` / `receipt`
Imagen o archivo (ticket, factura) asociado a una transacción.

### Gasto fijo
**Código:** `fixedExpense`
Gasto que se repite con el mismo monto aproximado cada periodo: renta, internet, colegiaturas, suscripciones.

### Gasto variable
**Código:** `variableExpense`
Gasto cuyo monto cambia de un periodo a otro: comida, gasolina, entretenimiento.

### Gasto hormiga
**Código:** `smallRecurringExpense`
Gasto pequeño y frecuente que, sumado, representa una cantidad importante (café diario, snacks, propinas de apps). La aplicación puede detectarlos y destacarlos.

### Transacción recurrente
**Código:** `RecurringTransaction`
Plantilla que genera transacciones automáticamente cada cierto periodo (p. ej. "Salario cada quincena", "Spotify cada mes").

### Suscripción
**Código:** `Subscription`
Tipo de transacción recurrente asociada a un servicio (streaming, gimnasio, software). Se muestra aparte para que el usuario vea cuánto paga en total por suscripciones.

### Transacción dividida
**Código:** `splitTransaction`
Una sola transacción repartida en varias categorías (p. ej. una compra de $1,000 en el súper: $700 Comida y $300 Hogar).

### Reembolso
**Código:** `refund`
Dinero devuelto por una compra. Se registra como ingreso vinculado a la categoría del gasto original para no inflar los ingresos reales.

---

## 3. Organización y clasificación

### Categoría
**Código:** `Category`
Grupo que clasifica las transacciones según su propósito. Es la base para saber **a dónde se va el dinero**.
Cada categoría pertenece a un tipo: ingreso o gasto.
Ejemplos de gasto: Alimentación, Vivienda, Transporte, Salud, Entretenimiento, Educación, Servicios, Ropa, Deudas, Otros.
Ejemplos de ingreso: Salario, Freelance, Ventas, Inversiones, Regalos, Otros.

### Subcategoría
**Código:** `subcategory` (categoría con `parentId`)
Categoría dentro de otra para dar más detalle.
Ejemplo: *Alimentación* → Supermercado, Restaurantes, Comida a domicilio.

### Categoría predeterminada
**Código:** `defaultCategory`
Categorías que la aplicación crea automáticamente al registrarse el usuario. Puede editarlas o eliminarlas.

### Etiqueta
**Código:** `Tag`
Marca libre que se puede poner a varias transacciones, independiente de la categoría (p. ej. `#viaje-cancun`, `#boda`, `#trabajo`). Una transacción puede tener varias etiquetas pero una sola categoría.

### Sin categorizar
**Código:** `uncategorized`
Transacción a la que aún no se le asignó categoría. Debe destacarse para que el usuario la clasifique.

### Regla de categorización
**Código:** `CategorizationRule`
Regla que asigna automáticamente una categoría según la descripción o el comercio (p. ej. si la descripción contiene "Uber" → Transporte).

### Necesidad vs. Deseo
**Código:** `need` / `want`
Clasificación opcional de un gasto:
- **Necesidad:** gasto indispensable (renta, comida básica, servicios).
- **Deseo:** gasto prescindible (salidas, compras por gusto).

---

## 4. Planificación y control

### Presupuesto
**Código:** `Budget`
Límite de dinero que el usuario decide gastar en una categoría (o en total) durante un periodo.
Ejemplo: "Restaurantes: $2,000 al mes".

### Monto presupuestado
**Código:** `budgetedAmount`
Cantidad máxima definida para el presupuesto.

### Monto gastado / ejecutado
**Código:** `spentAmount`
Suma de los gastos reales registrados en la categoría durante el periodo del presupuesto.

### Disponible / Restante
**Código:** `remainingAmount`
`Restante = Monto presupuestado − Monto gastado`

### Sobregasto / Excedido
**Código:** `overspent`
Cuando el monto gastado supera el presupuestado. Debe mostrarse en rojo y generar alerta.

### Umbral de alerta
**Código:** `alertThreshold`
Porcentaje del presupuesto a partir del cual se avisa al usuario (p. ej. al llegar al 80 %).

### Arrastre / Remanente
**Código:** `rollover`
Opción para que el dinero no gastado (o el sobregasto) de un periodo pase al siguiente.

### Regla 50/30/20
Método de presupuesto sugerido: 50 % necesidades, 30 % deseos, 20 % ahorro/deudas. La app puede usarlo como plantilla.

### Meta de ahorro
**Código:** `SavingsGoal`
Objetivo de dinero que el usuario quiere juntar, con monto objetivo y fecha límite opcional (p. ej. "Fondo para viaje: $15,000 para julio").

### Aportación
**Código:** `contribution`
Dinero que se asigna a una meta de ahorro.

### Progreso de meta
**Código:** `goalProgress`
`Progreso (%) = Ahorrado / Monto objetivo × 100`

### Fondo de emergencia
**Código:** `emergencyFund`
Meta de ahorro especial para imprevistos; suele recomendarse de 3 a 6 meses de gastos.

### Recordatorio de pago
**Código:** `PaymentReminder`
Aviso de un pago próximo (tarjeta, renta, servicios) con fecha de vencimiento.

### Fecha de corte
**Código:** `statementDate`
Día en que la tarjeta de crédito cierra su periodo de facturación.

### Fecha límite de pago
**Código:** `dueDate`
Último día para pagar una tarjeta o servicio sin recargos.

---

## 5. Seguimiento y análisis

### Panel / Dashboard
**Código:** `Dashboard`
Pantalla principal con el resumen financiero: saldo total, ingresos vs. gastos del periodo, gastos por categoría, presupuestos y movimientos recientes.

### Resumen
**Código:** `summary`
Vista compacta de los totales de un periodo (ingresos, gastos, balance).

### Historial de movimientos
**Código:** `transactionHistory`
Lista cronológica de todas las transacciones, con filtros y búsqueda.

### Filtro
**Código:** `filter`
Criterio para acotar la información mostrada: por fecha, cuenta, categoría, etiqueta, tipo o monto.

### Reporte
**Código:** `Report`
Análisis de las finanzas en un periodo, presentado con tablas y gráficas.
Tipos sugeridos: gastos por categoría, ingresos vs. gastos, evolución del saldo, comparativo mensual, top de comercios.

### Gráfica de distribución
Gráfica (dona o barras) que muestra el porcentaje de gasto por categoría; responde **"¿a dónde se va mi dinero?"**.

### Tendencia
**Código:** `trend`
Evolución de un valor (gastos, ingresos, saldo) a lo largo del tiempo.

### Comparativo
**Código:** `comparison`
Comparación entre periodos (este mes vs. mes anterior, mismo mes del año pasado).

### Flujo de efectivo
**Código:** `cashFlow`
Movimiento de dinero que entra y sale en un periodo.
`Flujo neto = Ingresos − Gastos`

### Proyección
**Código:** `forecast`
Estimación del saldo futuro con base en ingresos y gastos recurrentes y en el comportamiento histórico.

### Alerta / Notificación
**Código:** `Alert` / `Notification`
Mensaje al usuario por un evento relevante: presupuesto excedido, pago próximo, gasto inusual, meta alcanzada.

### Gasto inusual
**Código:** `anomaly`
Gasto que se sale del patrón habitual del usuario (monto mucho mayor al promedio de la categoría).

### Exportar
**Código:** `export`
Descargar los datos en un archivo (CSV, Excel, PDF).

### Importar
**Código:** `import`
Cargar transacciones desde un archivo (p. ej. estado de cuenta en CSV).

### Conciliación
**Código:** `reconciliation`
Proceso de comparar el saldo de la aplicación con el saldo real del banco y ajustar diferencias.

### Ajuste de saldo
**Código:** `balanceAdjustment`
Transacción especial para corregir el saldo de una cuenta cuando no coincide con el real. No se cuenta como ingreso ni gasto en los reportes.

---

## 6. Indicadores y métricas

| Indicador | Código | Fórmula / Descripción |
|---|---|---|
| Total de ingresos | `totalIncome` | Suma de ingresos del periodo |
| Total de gastos | `totalExpenses` | Suma de gastos del periodo |
| Balance del periodo | `netBalance` | Ingresos − Gastos |
| Tasa de ahorro | `savingsRate` | (Ingresos − Gastos) / Ingresos × 100 |
| Gasto promedio diario | `avgDailyExpense` | Total de gastos / días del periodo |
| Gasto promedio por categoría | `avgCategoryExpense` | Promedio de los últimos N periodos |
| Porcentaje por categoría | `categoryShare` | Gasto de la categoría / Total de gastos × 100 |
| Uso del presupuesto | `budgetUsage` | Gastado / Presupuestado × 100 |
| Ratio de endeudamiento | `debtRatio` | Pagos de deuda / Ingresos × 100 |
| Meses de cobertura | `runwayMonths` | Ahorro disponible / Gasto mensual promedio |

---

## 7. Tiempo y periodicidad

### Periodo
**Código:** `period`
Intervalo de tiempo usado para presupuestos y reportes: diario, semanal, quincenal, mensual, anual o personalizado.

### Frecuencia
**Código:** `frequency`
Cada cuánto se repite una transacción recurrente: `daily`, `weekly`, `biweekly`, `monthly`, `yearly`.

### Fecha de transacción
**Código:** `date`
Día en que ocurrió el movimiento (no necesariamente el día en que se registró).

### Fecha de registro
**Código:** `createdAt`
Momento en que la transacción se capturó en el sistema.

### Mes en curso
**Código:** `currentMonth`
Periodo por defecto que muestran el dashboard y los presupuestos.

### Inicio de mes financiero
**Código:** `monthStartDay`
Día en que el usuario considera que empieza su mes (p. ej. el día de pago, 15 o 30), para alinear reportes y presupuestos con su salario.

---

## 8. Usuario y configuración

### Perfil
**Código:** `Profile`
Datos del usuario: nombre, correo, moneda principal, zona horaria e idioma.

### Preferencias
**Código:** `Settings` / `Preferences`
Opciones de la aplicación: tema claro/oscuro, formato de fecha y moneda, notificaciones, día de inicio del mes.

### Autenticación
**Código:** `auth`
Proceso de inicio de sesión del usuario (correo y contraseña, o proveedor externo).

### Sesión
**Código:** `session`
Periodo en que el usuario permanece autenticado en la aplicación.

### Privacidad de montos
**Código:** `hideAmounts`
Opción para ocultar los montos en pantalla (mostrar `****`) cuando el usuario está en un lugar público.

---

## 9. Términos técnicos del sistema

| Término | Descripción |
|---|---|
| **Entidad** | Objeto principal del modelo de datos: `User`, `Account`, `Transaction`, `Category`, `Tag`, `Budget`, `SavingsGoal`, `RecurringTransaction`. |
| **CRUD** | Crear, leer, actualizar y eliminar registros. |
| **API** | Interfaz que expone los datos al frontend (p. ej. `GET /api/transactions`). |
| **Borrado lógico** (`soft delete`) | Marcar un registro como eliminado (`deletedAt`) en lugar de borrarlo físicamente, para poder recuperarlo. |
| **Paginación** | Cargar las transacciones por bloques en lugar de todas a la vez. |
| **Validación** | Reglas que garantizan datos correctos (monto > 0, fecha válida, cuenta existente). |
| **Tipo de cambio** (`exchangeRate`) | Valor para convertir montos entre monedas. |
| **Redondeo** | Los montos se muestran con 2 decimales y se calculan con precisión exacta. |
| **Zona horaria** (`timezone`) | Se usa para que las fechas de las transacciones correspondan al día local del usuario. |

---

## 10. Estados

### Estado de una transacción
| Estado | Código | Significado |
|---|---|---|
| Pendiente | `pending` | Programada o aún no reflejada en la cuenta |
| Confirmada | `cleared` | Ya ocurrió y afecta el saldo |
| Conciliada | `reconciled` | Verificada contra el estado de cuenta del banco |

### Estado de un presupuesto
| Estado | Código | Significado |
|---|---|---|
| En control | `on_track` | Uso menor al umbral de alerta |
| En riesgo | `warning` | Uso entre el umbral y el 100 % |
| Excedido | `exceeded` | Uso mayor al 100 % |

### Estado de una meta de ahorro
| Estado | Código | Significado |
|---|---|---|
| Activa | `active` | En progreso |
| Completada | `completed` | Se alcanzó el monto objetivo |
| Pausada | `paused` | El usuario detuvo las aportaciones |
| Vencida | `overdue` | Pasó la fecha límite sin completarse |

---

## Reglas de uso del glosario

1. **Usar siempre el mismo término** para el mismo concepto en UI, código y documentación (p. ej. siempre "Gasto", no alternar con "Egreso" o "Cargo" en la interfaz).
2. **UI en español, código en inglés**, usando el equivalente indicado en cada término.
3. Si se agrega una funcionalidad con un concepto nuevo, **añadir primero su definición aquí**.
4. Las fórmulas de este documento son la **fuente de verdad** para los cálculos de la aplicación.
