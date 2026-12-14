import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ErrorBoundary, PageLoader } from './components/ui';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminLayout from './components/AdminLayout';

// Halaman Publik (Code Splitting & Lazy Loading)
const Beranda = lazy(() => import('./pages/publik/Beranda'));
const ProfilPkk = lazy(() => import('./pages/publik/ProfilPkk'));
const Kegiatan = lazy(() => import('./pages/publik/Kegiatan'));
const DetailKegiatan = lazy(() => import('./pages/publik/DetailKegiatan'));
const Produk = lazy(() => import('./pages/publik/Produk'));
const Jadwal = lazy(() => import('./pages/publik/Jadwal'));
const Pengumuman = lazy(() => import('./pages/publik/Pengumuman'));
const Statistik = lazy(() => import('./pages/publik/Statistik'));
const Kontak = lazy(() => import('./pages/publik/Kontak'));

// Halaman Auth
const Login = lazy(() => import('./pages/auth/Login'));

// Halaman Dashboard Pengurus Pokja (Privat Ibu PKK)
const DashboardPokja = lazy(() => import('./pages/dashboard/DashboardPokja'));
const FormKegiatan = lazy(() => import('./pages/dashboard/FormKegiatan'));
const KelolaProduk = lazy(() => import('./pages/dashboard/KelolaProduk'));
const KelolaJadwal = lazy(() => import('./pages/dashboard/KelolaJadwal'));
const KelolaProker = lazy(() => import('./pages/dashboard/KelolaProker'));

// Halaman Admin
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminPengguna = lazy(() => import('./pages/admin/AdminPengguna'));
const AdminKegiatan = lazy(() => import('./pages/admin/AdminKegiatan'));
const AdminPengumuman = lazy(() => import('./pages/admin/AdminPengumuman'));
const AdminPesan = lazy(() => import('./pages/admin/AdminPesan'));
const AdminLog = lazy(() => import('./pages/admin/AdminLog'));
const AdminPengurus = lazy(() => import('./pages/admin/AdminPengurus'));

// Layout Utama (dengan Navbar & Footer)
function MainLayout() {
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return <Outlet />;
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// Pelindung Hak Akses Berdasarkan Peran
function RequireRole({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <PageLoader label="Memeriksa sesi login..." />;
  }

  if (!user) {
    return <Navigate to="/masuk" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.peran)) {
    return <Navigate to={user.peran === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route element={<MainLayout />}>
                  {/* Rute Publik (Program Kerja sengaja TIDAK dipublikasikan) */}
                  <Route path="/" element={<Beranda />} />
                  <Route path="/profil-pengurus" element={<ProfilPkk />} />
                  <Route path="/kegiatan" element={<Kegiatan />} />
                  <Route path="/kegiatan/:id" element={<DetailKegiatan />} />
                  <Route path="/produk" element={<Produk />} />
                  <Route path="/jadwal" element={<Jadwal />} />
                  <Route path="/pengumuman" element={<Pengumuman />} />
                  <Route path="/statistik" element={<Statistik />} />
                  <Route path="/kontak" element={<Kontak />} />

                  {/* Rute Auth */}
                  <Route path="/masuk" element={<Login />} />

                  {/* Rute Dashboard Pengurus Pokja & Admin */}
                  <Route
                    path="/dashboard"
                    element={
                      <RequireRole allowedRoles={['pengurus_pokja', 'admin']}>
                        <DashboardPokja />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/dashboard/kegiatan/baru"
                    element={
                      <RequireRole allowedRoles={['pengurus_pokja', 'admin']}>
                        <FormKegiatan />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/dashboard/kegiatan/:id/ubah"
                    element={
                      <RequireRole allowedRoles={['pengurus_pokja', 'admin']}>
                        <FormKegiatan />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/dashboard/produk"
                    element={
                      <RequireRole allowedRoles={['pengurus_pokja', 'admin']}>
                        <KelolaProduk />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/dashboard/jadwal"
                    element={
                      <RequireRole allowedRoles={['pengurus_pokja', 'admin']}>
                        <KelolaJadwal />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/dashboard/proker"
                    element={
                      <RequireRole allowedRoles={['pengurus_pokja', 'admin']}>
                        <KelolaProker />
                      </RequireRole>
                    }
                  />

                  {/* Rute Khusus Admin Kelurahan */}
                  <Route element={<AdminLayout />}>
                    <Route
                      path="/admin"
                      element={
                        <RequireRole allowedRoles={['admin']}>
                          <AdminDashboard />
                        </RequireRole>
                      }
                    />
                    <Route
                      path="/admin/pengguna"
                      element={
                        <RequireRole allowedRoles={['admin']}>
                          <AdminPengguna />
                        </RequireRole>
                      }
                    />
                    <Route
                      path="/admin/kegiatan"
                      element={
                        <RequireRole allowedRoles={['admin']}>
                          <AdminKegiatan />
                        </RequireRole>
                      }
                    />
                    <Route
                      path="/admin/proker"
                      element={
                        <RequireRole allowedRoles={['admin']}>
                          <KelolaProker />
                        </RequireRole>
                      }
                    />
                    <Route
                      path="/admin/produk"
                      element={
                        <RequireRole allowedRoles={['admin']}>
                          <KelolaProduk />
                        </RequireRole>
                      }
                    />
                    <Route
                      path="/admin/jadwal"
                      element={
                        <RequireRole allowedRoles={['admin']}>
                          <KelolaJadwal />
                        </RequireRole>
                      }
                    />
                    <Route
                      path="/admin/pengurus"
                      element={
                        <RequireRole allowedRoles={['admin']}>
                          <AdminPengurus />
                        </RequireRole>
                      }
                    />
                    <Route
                      path="/admin/pengumuman"
                      element={
                        <RequireRole allowedRoles={['admin']}>
                          <AdminPengumuman />
                        </RequireRole>
                      }
                    />
                    <Route
                      path="/admin/pesan"
                      element={
                        <RequireRole allowedRoles={['admin']}>
                          <AdminPesan />
                        </RequireRole>
                      }
                    />
                    <Route
                      path="/admin/log"
                      element={
                        <RequireRole allowedRoles={['admin']}>
                          <AdminLog />
                        </RequireRole>
                      }
                    />
                  </Route>

                  {/* Catch-all 404 */}
                  <Route
                    path="*"
                    element={
                      <div className="max-w-md mx-auto my-24 p-8 bg-white rounded-3xl border border-gray-200 text-center space-y-4">
                        <h2 className="text-3xl font-extrabold text-neutral-500">404</h2>
                        <p className="text-neutral-400 text-base">Halaman yang Anda tuju tidak ditemukan.</p>
                        <a
                          href="/"
                          className="inline-block px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm"
                        >
                          Kembali ke Beranda
                        </a>
                      </div>
                    }
                  />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
