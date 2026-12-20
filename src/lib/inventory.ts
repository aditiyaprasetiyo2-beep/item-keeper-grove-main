export interface Barang {
  id: number;
  kode: string;
  nama: string;
  stok: number;
  harga: number;
}

export interface BarangForm {
  kode: string;
  nama: string;
  stok: string;
  harga: string;
}

export type BarangFormErrors = Partial<Record<keyof BarangForm, string>>;

type ValidBarang = Omit<Barang, "id">;

export function validateBarang(
  form: BarangForm,
  existing: Barang[],
  editingId?: number,
): { success: true; data: ValidBarang } | { success: false; errors: BarangFormErrors } {
  const kode = form.kode.trim();
  const nama = form.nama.trim();
  const errors: BarangFormErrors = {};

  if (!kode) errors.kode = "Kode barang wajib diisi.";
  else if (kode.length > 20) errors.kode = "Kode barang maksimal 20 karakter.";
  else if (existing.some((item) => item.id !== editingId && item.kode.toLocaleLowerCase("id-ID") === kode.toLocaleLowerCase("id-ID"))) {
    errors.kode = "Kode barang sudah digunakan.";
  }

  if (!nama) errors.nama = "Nama barang wajib diisi.";
  else if (nama.length > 100) errors.nama = "Nama barang maksimal 100 karakter.";

  const stok = Number(form.stok.trim());
  if (!form.stok.trim() || !Number.isSafeInteger(stok) || stok < 0) {
    errors.stok = "Masukkan stok bilangan bulat nonnegatif.";
  }

  const harga = Number(form.harga.trim());
  if (!form.harga.trim() || !Number.isSafeInteger(harga) || harga < 0) {
    errors.harga = "Masukkan harga rupiah bilangan bulat nonnegatif.";
  }

  if (Object.keys(errors).length > 0) return { success: false, errors };
  return { success: true, data: { kode, nama, stok, harga } };
}