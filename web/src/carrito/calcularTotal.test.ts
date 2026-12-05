import { describe, expect, it } from "vitest";
import { calcularTotal, type ItemCarrito } from "./calcularTotal";

describe("calcularTotal", () => {
  it("devuelve 0 cuando el carrito está vacío", () => {
    expect(calcularTotal([])).toBe(0);
  });

  it("calcula el total de un producto con descuento", () => {
    const items: ItemCarrito[] = [
      { precio: 100, cantidad: 2, descuento: 0.25 },
    ];

    expect(calcularTotal(items)).toBe(150);
  });

  it("lanza un error cuando alguna cantidad es negativa", () => {
    const items: ItemCarrito[] = [
      { precio: 50, cantidad: 1 },
      { precio: 30, cantidad: -2 },
    ];

    expect(() => calcularTotal(items)).toThrowError("Cantidad inválida");
  });

  it("redondea el total a 2 decimales en múltiples productos", () => {
    const items: ItemCarrito[] = [
      { precio: 19.99, cantidad: 1, descuento: 0.15 },
      { precio: 0.1, cantidad: 1 },
      { precio: 0.2, cantidad: 1 },
    ];

    expect(calcularTotal(items)).toBe(17.29);
  });

  it("maneja cantidad 0 y descuentos extremos (0 y 1)", () => {
    const items: ItemCarrito[] = [
      { precio: 100, cantidad: 0, descuento: 0.5 },
      { precio: 50, cantidad: 3, descuento: 1 },
      { precio: 25.5, cantidad: 2, descuento: 0 },
    ];

    expect(calcularTotal(items)).toBe(51);
  });

  it("lanza un error cuando la cantidad no es finita", () => {
    expect(() =>
      calcularTotal([{ precio: 10, cantidad: Number.NaN }]),
    ).toThrowError("Cantidad inválida");
  });

  it("lanza un error cuando el precio es negativo o inválido", () => {
    expect(() =>
      calcularTotal([{ precio: -10, cantidad: 1 }]),
    ).toThrowError("Precio inválido");
  });

  it("lanza un error cuando el descuento está fuera del rango de 0 a 1", () => {
    expect(() =>
      calcularTotal([{ precio: 100, cantidad: 1, descuento: 1.2 }]),
    ).toThrowError("Descuento inválido");

    expect(() =>
      calcularTotal([{ precio: 100, cantidad: 1, descuento: -0.1 }]),
    ).toThrowError("Descuento inválido");
  });
});
