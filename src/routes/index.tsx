import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDownUp,
  ArrowUpRight,
  Boxes,
  Check,
  ChevronDown,
  CircleHelp,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Package,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tags,
  TrendingUp,
  X,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { validateBarang, type Barang, type BarangForm, type BarangFormErrors } from "@/lib/inventory";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "InventoriKu — Kelola Barang" },
      { name: "description", content: "Kelola data barang, stok, dan harga dalam satu tampilan sederhana." },
      { property: "og:title", content: "InventoriKu — Kelola Barang" },
      { property: "og:description", content: "Kelola data barang, stok, dan harga dalam satu tampilan sederhana." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InventoryPage,
});

const demoBarang: Barang[] = [
  { id: 1, kode: "BR01", nama: "Laptop", stok: 12, harga: 20_000_000 },
];

const emptyForm: BarangForm = { kode: "", nama: "", stok: "", harga: "" };

const rupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

function InventoryPage() {
  const [barang, setBarang] = useState(demoBarang);
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<BarangForm>(emptyForm);
  const [errors, setErrors] = useState<BarangFormErrors>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<Barang | null>(null);
  const [notice, setNotice] = useState("");

  const visibleBarang = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("id-ID");
    return [...barang]
      .filter((item) => `${item.kode} ${item.nama}`.toLocaleLowerCase("id-ID").includes(needle))
      .sort((a, b) => b.id - a.id);
  }, [barang, query]);

  const totalUnits = barang.reduce((total, item) => total + item.stok, 0);
  const lowStock = barang.filter((item) => item.stok > 0 && item.stok < 5).length;
  const totalValue = barang.reduce((total, item) => total + item.stok * item.harga, 0);

  function openForm(item?: Barang) {
    setEditingId(item?.id ?? null);
    setForm(item
      ? { kode: item.kode, nama: item.nama, stok: String(item.stok), harga: String(item.harga) }
      : emptyForm);
    setErrors({});
    setDialogOpen(true);
  }

  function saveBarang(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateBarang(form, barang, editingId ?? undefined);
    if (!result.success) {
      setErrors(result.errors);
      return;
    }

    if (editingId === null) {
      setBarang((items) => [...items, { id: Math.max(0, ...items.map((item) => item.id)) + 1, ...result.data }]);
      setNotice("Barang berhasil ditambahkan.");
    } else {
      setBarang((items) => items.map((item) => item.id === editingId ? { id: item.id, ...result.data } : item));
      setNotice("Perubahan berhasil disimpan.");
    }
    setDialogOpen(false);
  }

  function deleteBarang() {
    if (!deleting) return;
    setBarang((items) => items.filter((item) => item.id !== deleting.id));
    setNotice(`${deleting.nama} berhasil dihapus.`);
    setDeleting(null);
  }

  return (
    <main className="inventory-shell">
      <aside className="inventory-sidebar">
        <a className="brand-lockup" href="#inventaris" aria-label="InventoriKu, beranda">
          <span className="brand-symbol"><Boxes size={21} strokeWidth={2.2} /></span>
          <span className="brand-name">inventori<span>ku</span></span>
        </a>

        <div className="workspace-chip">
          <span className="workspace-avatar">A</span>
          <span className="workspace-copy"><b>Area kerja</b><small>Praktikum CRUD</small></span>
          <ChevronDown size={16} aria-hidden="true" />
        </div>

        <p className="nav-caption">MENU UTAMA</p>
        <nav className="main-nav" aria-label="Menu utama">
          <a className="nav-link" href="#ringkasan"><LayoutDashboard size={18} /><span>Ringkasan</span></a>
          <a className="nav-link active" href="#inventaris" aria-current="page"><Package size={18} /><span>Data barang</span><span className="nav-count">{barang.length}</span></a>
          <a className="nav-link" href="#inventaris"><Tags size={18} /><span>Kategori</span></a>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon"><CircleHelp size={17} /></span>
            <b>Butuh bantuan?</b>
            <span>Pelajari alur CRUD di modul praktikum.</span>
            <a href="#petunjuk">Lihat petunjuk <ArrowUpRight size={14} /></a>
          </div>
          <div className="sidebar-user">
            <div className="profile-avatar">AP</div>
            <div className="profile-copy"><b>Akun praktikum</b><small>Mahasiswa</small></div>
            <MoreHorizontal size={19} aria-hidden="true" />
          </div>
        </div>
      </aside>

      <section className="inventory-main" id="inventaris">
        <header className="topbar">
          <Button className="mobile-menu" variant="ghost" size="icon" aria-label="Buka menu"><Menu size={19} /></Button>
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><b>Data barang</b></div>
          <div className="topbar-right"><span className="save-indicator"><span /> Data tersimpan</span><button className="icon-button" type="button" aria-label="Informasi"><CircleHelp size={19} /></button></div>
        </header>

        <div className="page-content">
          <section className="page-heading" id="ringkasan">
            <div>
              <div className="eyebrow"><Sparkles size={14} /> PENGELOLAAN PERSEDIAAN</div>
              <h1>Data barang</h1>
              <p>Kelola barang, pantau stok, dan perbarui informasi persediaan Anda.</p>
            </div>
            <Button className="add-button" onClick={() => openForm()}><Plus size={18} /> Tambah barang</Button>
          </section>

          {notice && <div className="notice" role="status"><Check size={16} /> {notice}<button type="button" aria-label="Tutup pemberitahuan" onClick={() => setNotice("")}><X size={15} /></button></div>}

          <section className="stats-grid" aria-label="Ringkasan inventaris">
            <article className="stat-card">
              <div className="stat-topline"><span className="stat-icon lavender"><Package size={18} /></span><span className="stat-caption">SEMUA BARANG</span></div>
              <div className="stat-value">{barang.length}<span> jenis</span></div>
              <div className="stat-foot">Barang tercatat dalam inventaris</div>
            </article>
            <article className="stat-card">
              <div className="stat-topline"><span className="stat-icon mint"><Boxes size={18} /></span><span className="stat-caption">TOTAL STOK</span></div>
              <div className="stat-value">{totalUnits}<span> unit</span></div>
              <div className="stat-foot">Jumlah unit seluruh barang</div>
            </article>
            <article className="stat-card">
              <div className="stat-topline"><span className="stat-icon amber"><ArrowDownUp size={18} /></span><span className="stat-caption">STOK MENIPIS</span></div>
              <div className="stat-value">{lowStock}<span> barang</span></div>
              <div className="stat-foot">Perlu diperiksa segera</div>
            </article>
            <article className="stat-card featured-stat">
              <div className="stat-topline"><span className="stat-icon white-icon"><TrendingUp size={18} /></span><span className="stat-caption">NILAI PERSEDIAAN</span></div>
              <div className="stat-value">{rupiah(totalValue)}</div>
              <div className="stat-foot">Berdasarkan stok × harga satuan</div>
            </article>
          </section>

          <section className="inventory-panel" aria-labelledby="inventory-title">
            <div className="panel-heading">
              <div><h2 id="inventory-title">Daftar barang</h2><p>Lihat dan atur barang yang ada dalam inventaris.</p></div>
              <Button variant="outline" className="filter-button" onClick={() => setQuery("")}><SlidersHorizontal size={16} /> Filter <span className="filter-badge">{query ? 1 : 0}</span></Button>
            </div>
            <div className="table-toolbar">
              <label className="search-box"><Search size={17} /><Input aria-label="Cari barang" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari kode atau nama barang..." /></label>
              <div className="sort-label"><ArrowDownUp size={15} /><span>Terbaru</span></div>
            </div>

            <div className="table-wrap">
              <table className="inventory-table">
                <thead><tr><th>BARANG</th><th>KODE</th><th>STOK</th><th>HARGA / UNIT</th><th>STATUS</th><th><span className="sr-only">Aksi</span></th></tr></thead>
                <tbody>
                  {visibleBarang.map((item) => (
                    <tr key={item.id}>
                      <td><div className="product-cell"><span className="product-art"><Package size={19} /></span><span className="product-name"><b>{item.nama}</b><small>Barang inventaris</small></span></div></td>
                      <td><span className="code-badge">{item.kode}</span></td>
                      <td><b className="stock-number">{item.stok}</b> <span className="stock-unit">unit</span></td>
                      <td><span className="price-cell">{rupiah(item.harga)}</span></td>
                      <td><span className={`status-pill ${item.stok === 0 ? "out" : item.stok < 5 ? "low" : "good"}`}><span />{item.stok === 0 ? "Habis" : item.stok < 5 ? "Menipis" : "Tersedia"}</span></td>
                      <td><div className="row-actions"><Button variant="ghost" size="sm" onClick={() => openForm(item)}>Edit</Button><Button className="delete-action" variant="ghost" size="icon-sm" onClick={() => setDeleting(item)} aria-label={`Hapus ${item.nama}`}><X size={16} /></Button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {visibleBarang.length === 0 && <div className="empty-results"><span className="empty-art"><Package size={24} /></span><b>{barang.length ? "Barang tidak ditemukan" : "Belum ada barang"}</b><p>{barang.length ? "Coba kata kunci lain." : "Tambahkan barang pertama untuk mulai mencatat persediaan."}</p>{!barang.length && <Button className="add-button" onClick={() => openForm()}><Plus size={17} /> Tambah barang</Button>}</div>}
            </div>
            <div className="table-footer"><span>Menampilkan <b>{visibleBarang.length}</b> dari <b>{barang.length}</b> barang</span><span className="footer-hint"><Check size={14} /> Perubahan tersimpan otomatis</span></div>
          </section>

          <section className="module-note" id="petunjuk"><div className="module-icon"><Sparkles size={17} /></div><div><b>Praktikum CRUD</b><p>Gunakan tombol Tambah, Edit, dan Hapus untuk mencoba operasi pada data barang.</p></div><span className="module-tag">CREATE · READ · UPDATE · DELETE</span></section>
        </div>
      </section>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="product-dialog">
          <DialogHeader>
            <span className="dialog-kicker">FORM BARANG</span>
            <DialogTitle>{editingId === null ? "Tambah barang" : "Edit barang"}</DialogTitle>
            <DialogDescription>Isi informasi barang dengan benar. Semua kolom wajib diisi.</DialogDescription>
          </DialogHeader>
          <form id="barang-form" onSubmit={saveBarang} noValidate>
            <div className="form-grid">
              <label className="form-field"><span>Kode barang</span><Input autoFocus maxLength={20} value={form.kode} onChange={(event) => setForm((value) => ({ ...value, kode: event.target.value }))} placeholder="Contoh: BR01" aria-invalid={Boolean(errors.kode)} />{errors.kode && <small className="field-error">{errors.kode}</small>}</label>
              <label className="form-field"><span>Nama barang</span><Input maxLength={100} value={form.nama} onChange={(event) => setForm((value) => ({ ...value, nama: event.target.value }))} placeholder="Contoh: Laptop" aria-invalid={Boolean(errors.nama)} />{errors.nama && <small className="field-error">{errors.nama}</small>}</label>
              <label className="form-field"><span>Stok <small>(unit)</small></span><Input type="number" min="0" step="1" inputMode="numeric" value={form.stok} onChange={(event) => setForm((value) => ({ ...value, stok: event.target.value }))} placeholder="0" aria-invalid={Boolean(errors.stok)} />{errors.stok && <small className="field-error">{errors.stok}</small>}</label>
              <label className="form-field"><span>Harga satuan <small>(rupiah)</small></span><div className="currency-input"><span>Rp</span><Input type="number" min="0" step="1" inputMode="numeric" value={form.harga} onChange={(event) => setForm((value) => ({ ...value, harga: event.target.value }))} placeholder="0" aria-invalid={Boolean(errors.harga)} /></div>{errors.harga && <small className="field-error">{errors.harga}</small>}</label>
            </div>
          </form>
          <DialogFooter className="dialog-actions"><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button><Button form="barang-form" type="submit" className="add-button"><Check size={16} /> Simpan barang</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent className="delete-dialog">
          <AlertDialogHeader><DialogTitle>Hapus barang?</DialogTitle><AlertDialogDescription>Barang <b>{deleting?.nama}</b> akan dihapus dari daftar inventaris. Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction className="confirm-delete" onClick={(event) => { event.preventDefault(); deleteBarang(); }}>Ya, hapus barang</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
