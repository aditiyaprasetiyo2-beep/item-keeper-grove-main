import { describe, expect, it } from "vitest";

import { validateBarang, type Barang } from "@/lib/inventory";

const existing: Barang[] = [
  { id: 1, kode: "BR01", nama: "Laptop", stok: 12, harga: 20_000_000 },
];

describe("validasi data barang", () => {
  it("menerima data wajib dengan stok dan harga nonnegatif", () => {
    expect(validateBarang({ kode: "BR02", nama: "Mouse", stok: "0", harga: "250000" }, existing)).toEqual({
      success: true,
      data: { kode: "BR02", nama: "Mouse", stok: 0, harga: 250_000 },
    });
  });

  it("menolak kode yang sama tanpa membedakan huruf besar dan kecil", () => {
    const result = validateBarang({ kode: "br01", nama: "Mouse", stok: "1", harga: "100" }, existing);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.kode).toBe("Kode barang sudah digunakan.");
  });

  it("menolak data wajib kosong dan stok atau harga negatif atau bukan bilangan bulat", () => {
    const result = validateBarang({ kode: " ", nama: " ", stok: "1.5", harga: "-10" }, existing);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors.kode).toBeDefined();
      expect(result.errors.nama).toBeDefined();
      expect(result.errors.stok).toBeDefined();
      expect(result.errors.harga).toBeDefined();
    }
  });

  it("mengizinkan kode barang saat menyimpan perubahan pada barang yang sama", () => {
    expect(validateBarang({ kode: "BR01", nama: "Laptop Gen 2", stok: "15", harga: "20000000" }, existing, 1)).toMatchObject({
      success: true,
      data: { kode: "BR01", nama: "Laptop Gen 2", stok: 15 },
    });
  });
});