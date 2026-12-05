/**
 * Representa un ítem dentro del carrito de compras.
 */
export interface ItemCarrito {
  precio: number;
  cantidad: number;
  descuento?: number;
}

/**
 * Valida que los valores numéricos del ítem cumplan las reglas del dominio.
 */
function validarItem(item: ItemCarrito): void {
  if (!Number.isFinite(item.cantidad) || item.cantidad < 0) {
    throw new Error("Cantidad inválida");
  }

  if (!Number.isFinite(item.precio) || item.precio < 0) {
    throw new Error("Precio inválido");
  }

  const descuento = item.descuento ?? 0;
  if (!Number.isFinite(descuento) || descuento < 0 || descuento > 1) {
    throw new Error("Descuento inválido");
  }
}

/**
 * Calcula el subtotal de un ítem aplicando su descuento.
 */
function calcularSubtotalItem(item: ItemCarrito): number {
  const descuento = item.descuento ?? 0;
  return item.precio * item.cantidad * (1 - descuento);
}

/**
 * Redondea un número a 2 decimales evitando imprecisiones binarias comunes.
 */
function redondearADosDecimales(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/**
 * Calcula el total del carrito redondeado a 2 decimales.
 */
export function calcularTotal(items: readonly ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    validarItem(item);
    total += calcularSubtotalItem(item);
  }

  return redondearADosDecimales(total);
}
