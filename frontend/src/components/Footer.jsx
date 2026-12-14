
import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, ExternalLink, Instagram } from 'lucide-react';

export default function Footer() {
  const mapsEmbedUrl =
    'https://maps.google.com/maps?q=Kelurahan%20Kapasmadya%20Baru%20Jl.%20Kapas%20Madya%20II%20No.%2054%20Tambaksari%20Surabaya&t=&z=16&ie=UTF8&iwloc=&output=embed';

  const mapsDirectUrl =
    'https://www.google.com/maps/search/?api=1&query=Kelurahan+Kapasmadya+Baru+Jl.+Kapas+Madya+II+No.+54+Surabaya';

  return (
    <footer className="print:hidden bg-gray-100 pt-10 pb-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-5">

        {/* Card Biru Utama Footer */}
        <div className="bg-[#0B4A75] text-white rounded-3xl p-7 sm:p-10 lg:p-12 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

            {/* Kolom 1: Logo, Alamat, Kontak & Instagram */}
            <div className="lg:col-span-3 space-y-4">

              {/* Logo KADAYA */}
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-sm flex-shrink-0">
                  <img
                    src="/logo-pkk.png"
                    alt="Logo PKK"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>

                <div>
                  <span className="font-black text-2xl tracking-tight leading-none block">
                    KADAYA
                  </span>
                  <span className="text-xs text-sky-200 font-semibold block mt-0.5">
                    TP PKK Kel. Kapasmadya Baru
                  </span>
                </div>
              </div>

              {/* Alamat dan Kontak */}
              <div className="space-y-2.5 text-sm text-sky-100 leading-relaxed pt-1">

                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-pink-300 flex-shrink-0 mt-1" />
                  <span>
                    Jl. Kapas Madya II No. 54, Kel. Kapasmadya Baru, Kec. Tambaksari, Kota Surabaya, Jawa Timur 60134
                  </span>
                </p>

                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-sky-300 flex-shrink-0" />
                  <span>(031) 5150-1234 / 0896-9964-4162</span>
                </p>

                <p className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-amber-300 flex-shrink-0" />
                  <span className="break-all">
                    pkk.kapasmadyabaru@surabaya.go.id
                  </span>
                </p>

              </div>

              {/* Ikon Media Sosial - Instagram Saja */}
              <div className="flex items-center gap-2.5 pt-2">
                <a
                  href="https://www.instagram.com/pkk_bundapaud_kapasmadyabaru/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram PKK Kapasmadya Baru"
                  title="Kunjungi Instagram PKK Kapasmadya Baru"
                  className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 flex items-center justify-center text-white shadow-md hover:scale-110 hover:-translate-y-1 transition-all duration-200"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              </div>

            </div>

            {/* Kolom 2: Google Maps Interaktif */}
            <div className="lg:col-span-4">
              <div className="relative rounded-2xl overflow-hidden shadow-lg border border-white/20 bg-white h-60 sm:h-64">

                <a
                  href={mapsDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 bg-white hover:bg-blue-50 text-[#0B4A75] font-bold text-xs px-3 py-1.5 rounded-lg shadow-md border border-gray-200 transition-colors"
                >
                  <span>Buka di Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <iframe
                  title="Peta Lokasi Sekretariat PKK Kelurahan Kapasmadya Baru Surabaya"
                  src={mapsEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />

              </div>
            </div>

            {/* Kolom 3: Link Layanan & Halaman */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-sky-200">
                Quick Links:
              </h4>

              <ul className="space-y-2.5 text-sm text-white/90">
                <li>
                  <Link to="/" className="hover:text-sky-200 transition-colors block">
                    Beranda
                  </Link>
                </li>
                <li>
                  <Link to="/profil-pengurus" className="hover:text-sky-200 transition-colors block">
                    Profil PKK
                  </Link>
                </li>
                <li>
                  <Link to="/kegiatan" className="hover:text-sky-200 transition-colors block">
                    Arsip Kegiatan
                  </Link>
                </li>
                <li>
                  <Link to="/produk" className="hover:text-sky-200 transition-colors block">
                    Etalase UMKM
                  </Link>
                </li>
                <li>
                  <Link to="/jadwal" className="hover:text-sky-200 transition-colors block">
                    Jadwal Agenda
                  </Link>
                </li>
                <li>
                  <Link to="/pengumuman" className="hover:text-sky-200 transition-colors block">
                    Pengumuman
                  </Link>
                </li>
                <li>
                  <Link to="/statistik" className="hover:text-sky-200 transition-colors block">
                    Statistik 
                  </Link>
                </li>
              </ul>
            </div>

            {/* Kolom 4: Kelompok Kerja & Portal */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-sky-200">
                KELOMPOK KERJA (POKJA):
              </h4>

              <ul className="space-y-2.5 text-sm text-white/90">
                <li>
                  <Link to="/kegiatan?pokja=1" className="hover:text-sky-200 transition-colors block">
                    Pokja I &bull; Karakter &amp; Gotong Royong
                  </Link>
                </li>

                <li>
                  <Link to="/kegiatan?pokja=2" className="hover:text-sky-200 transition-colors block">
                    Pokja II &bull; Pendidikan &amp; UP2K
                  </Link>
                </li>

                <li>
                  <Link to="/kegiatan?pokja=3" className="hover:text-sky-200 transition-colors block">
                    Pokja III &bull; Ketahanan Pangan
                  </Link>
                </li>

                <li>
                  <Link to="/kegiatan?pokja=4" className="hover:text-sky-200 transition-colors block">
                    Pokja IV &bull; Kesehatan &amp; Posyandu
                  </Link>
                </li>

                <li>
                  <Link to="/kontak" className="hover:text-sky-200 transition-colors block">
                    Hubungi Pengurus 
                  </Link>
                </li>

                <li>
                  <Link to="/masuk" className="hover:text-sky-200 transition-colors block font-semibold text-amber-200">
                    Portal Masuk Pengurus PKK
                  </Link>
                </li>
              </ul>
            </div>

          </div>
        </div>

        {/* Copyright Bottom Bar */}
        <p className="text-center text-xs sm:text-sm text-neutral-400 font-medium">
          TP PKK Kelurahan Kapasmadya Baru Surabaya &copy; {new Date().getFullYear()} &bull; KADAYA (Kapasmadya Berdaya) | All Rights Reserved
        </p>

      </div>
    </footer>
  );
}
