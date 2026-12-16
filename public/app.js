(function(){
'use strict';
window.SWMOD=window.SWMOD||[];var D=null,PG=window.PAGES,$=function(s,r){return (r||document).querySelector(s)};
var IC={users:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
 book:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/></svg>',
 star:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 2 3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z"/></svg>'};
function av(n){return '<span class="avatar" style="width:'+n+'px;height:'+n+'px" role="img" aria-label="Foto belum ada"></span>'}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function tgl(s){if(!/^\d{4}-\d\d-\d\d$/.test(s||''))return '-';var m=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],p=s.split('-');return +p[2]+' '+m[p[1]-1]+' '+p[0]}
function rp(n){return 'Rp '+n.toLocaleString('id-ID')}
function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
function pct(a,b){return Math.round(a*100/b)}
var MENU=[['Home','beranda'],
['Profil',[['Visi dan Misi','visi-misi'],['Sejarah','sejarah'],['Izin Pendirian Sekolah','izin'],['Logo, Hymne dan Mars','logo'],['Struktur Organisasi','struktur'],['Daftar Guru dan TU','guru'],['Komite Sekolah','komite'],['Sarana dan Prasarana','sarana'],['Program Kerja','program']]],
['Kurikulum',[['Struktur Kurikulum Merdeka','struktur-kurikulum'],['Peraturan Akademik','peraturan-akademik'],['Profil Lulusan','profil-lulusan'],['Kompetensi Lulusan','kompetensi'],['Kalender Pendidikan','kalender']]],
['Kesiswaan',[['OSIS','osis'],['Ekstrakurikuler','ekskul'],['Prestasi Siswa','prestasi'],['Data Siswa','siswa'],['Peraturan Sekolah','peraturan']]],
['Mapel Pilihan',[['Rumpun Sains dan Teknologi','pilihan-sains'],['Rumpun Sosial','pilihan-sosial'],['Rumpun Bahasa dan Budaya','pilihan-bahasa']]],
['Layanan',[['Pembayaran Digital','pembayaran'],['PPDB Online','ppdb'],['Portal Orang Tua dan E-Rapor','portal'],['Kartu Pelajar dan Kantin Cashless','kantin'],['Perpustakaan Digital','perpustakaan'],['Ujian Online','ujian'],['Akademik dan E-Rapor','akademik'],['Keuangan Sekolah','keuangan'],['Survei dan Pemilihan OSIS','survei'],['Inventaris dan Aset','inventaris'],['Bimbingan Konseling','bk'],['Helpdesk dan Pengaduan','helpdesk']]],
['Tracer Alumni','tracer'],['Peraturan Sekolah','peraturan']];
function buildMenu(){$('#menu').innerHTML=MENU.map(function(m){
 if(typeof m[1]==='string')return '<li data-r="'+m[1]+'"><a href="#'+m[1]+'">'+m[0]+'</a></li>';
 return '<li><button aria-haspopup="true">'+m[0]+' \u25be</button><ul class="sub">'+m[1].map(function(s){return '<li><a href="#'+s[1]+'">'+s[0]+'</a></li>'}).join('')+'</ul></li>'}).join('')}
function head(t,p,c){return '<div class="page-h"><div class="crumb">Beranda / '+(c||'')+'</div><h1>'+t+'</h1>'+(p?'<p>'+p+'</p>':'')+'</div>'}
function secs(a){return a.map(function(x){return '<section class="prose" style="margin-bottom:16px"><h3>'+x[0]+'</h3>'+(Array.isArray(x[1])?'<ul>'+x[1].map(function(i){return '<li>'+i+'</li>'}).join('')+'</ul>':'<p>'+x[1]+'</p>')+'</section>'}).join('')}
function tbl(r){return '<div class="tblw" style="margin-bottom:16px"><table><thead><tr>'+r[0].map(function(h){return '<th>'+h+'</th>'}).join('')+'</tr></thead><tbody>'+r.slice(1).map(function(x){return '<tr style="cursor:default"><td>'+x.join('</td><td>')+'</td></tr>'}).join('')+'</tbody></table></div>'}
function generic(id,extra){var p=PG[id];return head(p.t,p.lead,p.c)+(p.table?tbl(p.table):'')+secs(p.s)+(extra||'')}
function kv(a){return '<dl class="kv">'+a.map(function(x){return '<dt>'+x[0]+'</dt><dd>'+(x[1]==null||x[1]===''?'-':x[1])+'</dd>'}).join('')+'</dl>'}
function grp(t,a){return '<h4 style="margin:18px 0 8px;color:var(--brand)">'+t+'</h4>'+kv(a)}
var gById=function(id){return D.guru.find(function(g){return g.id===id})};
var JK=function(x){return x==='L'?'Laki-laki':'Perempuan'};

/* ---- pencarian: nama, NIK, NIS, NISN, ID ---- */
function find(list,q,fields,lim){q=q.trim().toLowerCase();if(!q)return[];
 var out=list.filter(function(r){return fields.some(function(f){return String(r[f]||'').toLowerCase().indexOf(q)>-1})});return out.slice(0,lim||50)}
var SF=['nama','nik','nis','nisn'];
function lookup(id,label,onPick){
 return '<div class="card" style="margin-bottom:16px"><h3 style="margin-bottom:10px">'+label+'</h3><form class="tools" id="'+id+'f" style="margin:0"><input type="search" id="'+id+'q" placeholder="Ketik nama, NIK, NIS, atau NISN siswa" aria-label="Cari siswa" style="flex:1"><button class="btn alt" style="align-self:auto">Cari</button></form><div id="'+id+'r" style="margin-top:14px"></div></div>'}
function lookupInit(id,render){var f=$('#'+id+'f');if(!f)return;
 f.onsubmit=function(e){e.preventDefault();var q=$('#'+id+'q').value,rs=find(D.siswa,q,SF,12),o=$('#'+id+'r');
  if(!q.trim())return;if(!rs.length){o.innerHTML='<p style="color:var(--bad);margin:0">Tidak ada siswa dengan nama, NIK, NIS, atau NISN tersebut.</p>';return}
  if(rs.length>1){o.innerHTML='<p style="margin:0 0 8px;color:var(--muted)">'+rs.length+(rs.length===12?'+':'')+' hasil. Pilih satu:</p><div class="picks">'+rs.map(function(s,i){return '<button data-i="'+i+'">'+av(32)+'<span><b>'+esc(s.nama)+'</b><small>'+s.nis+' \u00b7 '+s.kelas+' \u00b7 NIK '+s.nik+'</small></span></button>'}).join('')+'</div>';
   o.querySelectorAll('.picks button').forEach(function(b){b.onclick=function(){render(rs[+b.dataset.i],o)}})}
  else render(rs[0],o)}}
function who(s){return '<div class="who">'+av(52)+'<div><b>'+esc(s.nama)+'</b><br><small style="color:var(--muted)">NIS '+s.nis+' \u00b7 NIK '+s.nik+' \u00b7 Kelas '+s.kelas+'</small></div></div>'}


/* ---- ilustrasi fiktif untuk berita (SVG buatan sendiri) ---- */
var NEWSIMG={'Peringatan Hari Guru dan upacara bersama':'hari-guru.jpg'};
function art(cat,title){if(NEWSIMG[title])return '<img src="'+NEWSIMG[title]+'" alt="" style="width:100%;height:100%;object-fit:cover;object-position:55% 40%;display:block">';var h=hash(title||cat),R=function(n){h=(h*1103515245+12345)>>>0;return h%n};
 var o='<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true">'
 +'<circle cx="'+(300+R(60))+'" cy="'+(50+R(20))+'" r="'+(30+R(14))+'" fill="#fff" opacity=".18"/><circle cx="'+(40+R(50))+'" cy="'+(70+R(30))+'" r="22" fill="#fff" opacity=".10"/>'
 +'<rect x="0" y="196" width="400" height="64" fill="#000" opacity=".2"/>';
 var c=cat||'';
 if(c==='Kegiatan'){
  o+='<rect x="296" y="36" width="6" height="168" fill="#e5e7eb"/><rect x="302" y="40" width="64" height="21" fill="#dc2626"/><rect x="302" y="61" width="64" height="21" fill="#fff"/>';
  for(var r=0;r<2;r++)for(var i=0;i<7;i++){var x=34+i*38+(r?19:0),y=r?168:140,k=r?.88:1;
   o+='<g transform="translate('+x+' '+y+') scale('+k+')"><circle cx="0" cy="0" r="9" fill="#fcd9b6"/><rect x="-10" y="10" width="20" height="26" rx="4" fill="#fff"/><rect x="-10" y="36" width="20" height="22" fill="#991b1b"/></g>'}
 }else if(c==='Kesiswaan'){
  o+='<path d="M150 66h100v40a50 50 0 0 1-100 0z" fill="#fbbf24"/><path d="M150 78h-22a20 20 0 0 0 22 36M250 78h22a20 20 0 0 1-22 36" fill="none" stroke="#f59e0b" stroke-width="9"/><rect x="192" y="156" width="16" height="30" fill="#f59e0b"/><rect x="164" y="184" width="72" height="16" rx="4" fill="#92400e"/><path d="M200 82l7 14 15 2-11 10 3 15-14-8-14 8 3-15-11-10 15-2z" fill="#fff" opacity=".9"/>'
  +'<rect x="62" y="150" width="6" height="60" fill="#fde68a" transform="rotate(14 65 180)"/><path d="M48 205l32-4 8 24-44 4z" fill="#a16207"/>';
  for(var i=0;i<16;i++)o+='<rect x="'+R(380)+'" y="'+R(150)+'" width="8" height="12" rx="2" fill="'+['#fff','#fbbf24','#f472b6','#34d399'][i%4]+'" opacity=".85" transform="rotate('+R(90)+' 200 100)"/>';
 }else if(c==='Akademik'){
  o+='<rect x="100" y="34" width="170" height="190" rx="10" fill="#fff" opacity=".96"/><rect x="120" y="58" width="90" height="10" rx="5" fill="#6366f1"/>';
  for(var i=0;i<5;i++)o+='<rect x="120" y="'+(88+i*24)+'" width="'+(110+R(30))+'" height="7" rx="3" fill="#cbd5e1"/><path d="M244 '+(92+i*24)+'l5 5 9-11" fill="none" stroke="#16a34a" stroke-width="4"/>';
  o+='<circle cx="318" cy="92" r="40" fill="#fff"/><circle cx="318" cy="92" r="34" fill="none" stroke="#7c3aed" stroke-width="5"/><path d="M318 92V68M318 92l18 10" stroke="#1e1b4b" stroke-width="5" stroke-linecap="round"/>'
  +'<g transform="rotate(-35 290 190)"><rect x="240" y="182" width="110" height="16" fill="#fbbf24"/><path d="M350 182l24 8-24 8z" fill="#fcd9b6"/><rect x="236" y="182" width="12" height="16" fill="#f472b6"/></g>';
 }else if(c==='Layanan'){
  o+='<rect x="132" y="22" width="112" height="216" rx="18" fill="#0f172a"/><rect x="141" y="40" width="94" height="180" rx="8" fill="#fff"/>';
  var qx=154,qy=56,u=11;for(var a=0;a<7;a++)for(var b=0;b<7;b++){var corner=(a<3&&b<3)||(a<3&&b>3)||(a>3&&b<3);if(corner?((a%2==0&&b%2==0)||a==1&&b==1||false)||(a<3&&b<3&&(a==0||b==0||a==2||b==2))||(a<3&&b>3&&(a==0||b==6||a==2||b==4))||(a>3&&b<3&&(a==4||b==0||a==6||b==2)):R(2))o+='<rect x="'+(qx+b*u)+'" y="'+(qy+a*u)+'" width="'+(u-1)+'" height="'+(u-1)+'" fill="#0f172a"/>'}
  o+='<rect x="154" y="150" width="68" height="10" rx="5" fill="#cbd5e1"/><rect x="154" y="170" width="46" height="10" rx="5" fill="#cbd5e1"/><circle cx="196" cy="198" r="13" fill="#16a34a"/><path d="M190 198l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.5"/>'
  +'<circle cx="300" cy="170" r="38" fill="#fbbf24"/><circle cx="300" cy="170" r="28" fill="none" stroke="#f59e0b" stroke-width="5"/><circle cx="326" cy="204" r="30" fill="#fcd34d"/><circle cx="326" cy="204" r="21" fill="none" stroke="#f59e0b" stroke-width="4"/>';
 }else{
  o+='<rect x="90" y="110" width="220" height="100" fill="#fff" opacity=".95"/><path d="M76 112L200 52l124 60z" fill="#1e293b"/><rect x="184" y="150" width="32" height="60" fill="#475569"/>';
  for(var i=0;i<3;i++)o+='<rect x="'+(108+i*30)+'" y="132" width="20" height="26" fill="#93c5fd"/><rect x="'+(236+i*22)+'" y="132" width="16" height="26" fill="#93c5fd"/>';
  o+='<rect x="198" y="22" width="4" height="34" fill="#e5e7eb"/><rect x="202" y="22" width="26" height="9" fill="#dc2626"/><rect x="202" y="31" width="26" height="9" fill="#fff"/>';
 }
 return o+'</svg>'}

/* ---- beranda ---- */
function home(){
 var items=[['Peringatan Hari Guru dan upacara bersama','Kegiatan','#1d4ed8'],['Lomba kebersihan antar kelas dimulai','Kesiswaan','#0f766e'],['Jadwal penilaian akhir semester ganjil','Akademik','#7c3aed'],['Pembayaran SPP kini bisa lewat QRIS','Layanan','#b45309']];
 if(window.SWH&&SWH.news)items=SWH.news();var slide=function(c,h,p,l,t){return '<div class="slide"><span class="chip">'+c+'</span><h2>'+h+'</h2><p>'+p+'</p><a class="btn" href="#'+l+'">'+t+'</a></div>'};
 return '<div class="hero" id="hero"><div class="slides" id="slides">'+slide('Tahun Ajaran 2026/2027','Belajar nyaman, layanan sekolah serba digital','Presensi, nilai, jadwal, dan tagihan dalam satu sistem untuk guru, siswa, dan orang tua.','portal','Buka Portal')+slide('PPDB 2027','Pendaftaran murid baru dibuka secara online','Isi data dari rumah, pantau status seleksi, dan bayar biaya pendaftaran lewat QRIS atau virtual account.','ppdb','Lihat Alur Pendaftaran')+slide('Pembayaran Digital','Bayar SPP tanpa antre','Transfer, QRIS, e-wallet, dan gerai minimarket. Bukti bayar tercatat otomatis.','pembayaran','Cek Tagihan')+'</div><div class="dots" id="dots"><button class="on" aria-label="Slide 1"></button><button aria-label="Slide 2"></button><button aria-label="Slide 3"></button></div></div>'+
 '<div class="stats">'+[[IC.users,D.siswa.length,'Siswa aktif'],[IC.book,D.kelas.length,'Rombongan belajar'],[IC.users,D.guru.length,'Guru'],[IC.star,D.alumni.length,'Alumni tercatat']].map(function(x){return '<div class="stat"><div class="ic">'+x[0]+'</div><div><b>'+x[1]+'</b><span>'+x[2]+'</span></div></div>'}).join('')+'</div>'+
 '<section class="prose" style="max-width:none"><h3>Tentang SMA Swaspana</h3><p>SMA Swaspana adalah sekolah menengah atas swasta di Jl. P. Sudirman, Ngatru, Trenggalek, yang berdiri sejak 14 Juli 1987 di bawah Yayasan Pendidikan Bina Cendekia. Selama hampir empat dekade sekolah ini melayani anak-anak dari kota Trenggalek dan kecamatan sekitar seperti Pogalan, Durenan, Karangan, Tugu, dan Watulimo. Pada tahun ajaran 2026/2027 sekolah memiliki 840 siswa yang belajar dalam 24 rombongan belajar, dibimbing 211 guru dan dibantu 14 tenaga kependidikan.</p><p>Sekolah menjalankan Kurikulum Merdeka dengan penekanan pada literasi, numerasi, dan projek yang berangkat dari kehidupan di Trenggalek: pertanian, pesisir, kerajinan, dan budaya lokal. Selain pelajaran, siswa dapat mengikuti 14 ekstrakurikuler, organisasi OSIS, dan program karier yang menghubungkan mereka dengan alumni serta perguruan tinggi.</p><p>Seluruh layanan administrasi sekolah dikelola melalui sistem informasi terpadu. Guru mengisi presensi dan nilai secara daring, orang tua memantau perkembangan anak melalui portal, dan pembayaran dapat dilakukan lewat QRIS, virtual account, atau e-wallet. Isi situs ini adalah contoh fiktif untuk pengembangan sistem.</p></section>'+
 '<div class="sec"><h2>Profil Singkat</h2><div class="cols3">'+[['Sejarah','Berdiri 1987 dengan 62 siswa, kini 840 siswa dan 1.200 alumni yang tercatat.','sejarah'],['Visi dan Misi','Peserta didik beriman, berkarakter, berpikir kritis, dan siap melanjutkan pendidikan.','visi-misi'],['Sarana dan Prasarana','24 ruang kelas, 3 laboratorium sains, 2 laboratorium komputer, perpustakaan, dan lapangan.','sarana']].map(function(x){return '<div class="card"><h3>'+x[0]+'</h3><p>'+x[1]+'</p><a href="#'+x[2]+'">Selengkapnya \u2192</a></div>'}).join('')+'</div></div>'+
 '<div class="sec"><h2>Layanan Digital</h2><div class="cols3">'+[['Pembayaran Digital','QRIS, VA, e-wallet, minimarket.','pembayaran'],['Portal Orang Tua','Presensi, nilai, jadwal, izin.','portal'],['Kartu Pelajar Cashless','Presensi dan jajan satu kartu.','kantin'],['PPDB Online','Daftar murid baru dari rumah.','ppdb'],['Tracer Alumni','Cek data alumni lewat nama atau NIK.','tracer'],['Perpustakaan Digital','Cek pinjaman dan katalog.','perpustakaan'],['Keuangan Sekolah','Laporan SPP dan anggaran terbuka.','keuangan'],['Ujian dan Survei','Ujian online dan pemilihan OSIS.','ujian'],['Inventaris dan Aset','Ringkasan aset per ruangan.','inventaris']].map(function(x){return '<a class="card" href="#'+x[2]+'" style="color:inherit"><h3>'+x[0]+'</h3><p style="margin:0">'+x[1]+'</p></a>'}).join('')+'</div></div>'+
 '<div class="sec split"><div><h2>Terbaru</h2><div class="latest">'+items.slice(0,2).map(function(x){return '<div class="card"><div class="thumb" style="background:'+x[2]+'">'+art(x[1],x[0])+'</div><div class="b"><span class="pill">'+x[1]+'</span><h3 style="margin-top:8px;font-size:16px;color:var(--ink)">'+x[0]+'</h3></div></div>'}).join('')+'</div></div><div><h2>Berita</h2><div class="news">'+items.map(function(x){return '<a href="#beranda"><span class="thumb" style="background:'+x[2]+'">'+art(x[1],x[0])+'</span><span><b>'+x[0]+'</b><small>'+x[1]+' \u00b7 Desember 2026</small></span></a>'}).join('')+'</div></div></div>'}
function hero(){var el=$('#slides');if(!el)return;var i=0,d=document.querySelectorAll('#dots button');
 function go(n){i=n;el.style.transform='translateX(-'+(i*100)+'%)';d.forEach(function(b,k){b.classList.toggle('on',k===i)})}
 d.forEach(function(b,k){b.onclick=function(){go(k)}});
 var t=setInterval(function(){if(!document.body.contains(el)){clearInterval(t);return}go((i+1)%3)},5500)}

/* ---- tabel ---- */
function paged(rows,cols,size,host,onrow){var pg=0,pages=Math.max(1,Math.ceil(rows.length/size));
 function draw(){var sl=rows.slice(pg*size,pg*size+size);
  host.innerHTML='<div class="tblw"><table><thead><tr>'+cols.map(function(c){return '<th class="'+(c.n?'num':'')+'">'+c.h+'</th>'}).join('')+'</tr></thead><tbody>'+(sl.length?sl.map(function(r,k){return '<tr data-k="'+k+'" tabindex="0">'+cols.map(function(c){return '<td class="'+(c.n?'num':'')+'">'+c.f(r)+'</td>'}).join('')+'</tr>'}).join(''):'<tr style="cursor:default"><td colspan="'+cols.length+'">Tidak ada data yang cocok.</td></tr>')+'</tbody></table></div><div class="pager"><button data-p="-1"'+(pg?'':' disabled')+'>\u2039</button><span>Halaman '+(pg+1)+' dari '+pages+'</span><button data-p="1"'+(pg<pages-1?'':' disabled')+'>\u203a</button></div>';
  host.querySelectorAll('tbody tr[data-k]').forEach(function(tr){var f=function(){onrow(sl[+tr.dataset.k])};tr.onclick=f;tr.onkeydown=function(e){if(e.key==='Enter')f()}});
  host.querySelectorAll('.pager button').forEach(function(b){b.onclick=function(){pg+=+b.dataset.p;draw();host.scrollIntoView({block:'nearest'})}})}
 draw()}
function modal(html,wide){var m=$('#modal');m.innerHTML='<div class="modal" role="dialog" aria-modal="true"><div class="box'+(wide?' wide':'')+'">'+html+'</div></div>';m.querySelector('.modal').onclick=function(e){if(e.target===this||e.target.classList.contains('x'))m.innerHTML=''}}
document.addEventListener('keydown',function(e){if(e.key==='Escape')$('#modal').innerHTML=''});
function mhead(r,tag){return '<div class="top">'+av(76)+'<div><h3>'+esc(r.nama)+'</h3>'+tag+'</div><button class="x" aria-label="Tutup">\u00d7</button></div>'}
var NOTE='<p style="color:var(--muted);font-size:12.5px;margin:16px 0 0">Seluruh identitas pada halaman ini fiktif dan dibuat untuk uji coba sistem.</p>';

/* ---- guru ---- */
function guruModal(g){var w=D.kelas.find(function(k){return k.wali===g.id});
 modal(mhead(g,'<span class="pill">'+g.id+'</span> <span class="pill ok">'+g.status+'</span>')+
 grp('Identitas',[['NIK',g.nik],['NIP',g.nip],['NUPTK',g.nuptk],['Jenis kelamin',JK(g.jk)],['Tempat, tgl lahir',g.tmp+', '+tgl(g.tgl)],['Agama',g.agama],['Status perkawinan',g.kawin],['Alamat',esc(g.alamat)]])+
 grp('Kepegawaian',[['Status',g.status],['Pangkat/golongan',g.pangkat],['Mulai bertugas',g.mulai],['Mata pelajaran',g.mapel],['Jam mengajar',g.jam+' jam per minggu'],['Sertifikasi pendidik',g.sert],['Tugas tambahan',g.tugas!=='-'?g.tugas:(w?'Wali kelas '+w.kelas:'-')]])+
 grp('Pendidikan dan kontak',[['Pendidikan terakhir',g.pend],['Perguruan tinggi',g.univ],['Email',g.email],['No. ponsel',g.hp]])+NOTE)}
function guruPage(){
 setTimeout(function(){var body=$('#gbody');
  function guru(){var mp=Array.from(new Set(D.guru.map(function(g){return g.mapel}))).sort();
   body.innerHTML='<div class="tools"><input type="search" id="gq" placeholder="Cari nama, NIK, ID, atau NIP..." aria-label="Cari guru"><select id="gm" aria-label="Mata pelajaran"><option value="">Semua mapel</option>'+mp.map(function(m){return '<option>'+m+'</option>'}).join('')+'</select><select id="gs" aria-label="Status"><option value="">Semua status</option><option>PNS</option><option>PPPK</option><option>GTY</option><option>GTT</option></select><span class="cnt" id="gc"></span></div><div id="gt"></div>';
   function run(){var q=$('#gq').value.toLowerCase(),m=$('#gm').value,s=$('#gs').value;
    var r=D.guru.filter(function(g){return (!m||g.mapel===m)&&(!s||g.status===s)&&(!q||(g.nama+g.id+g.nip+g.nik).toLowerCase().indexOf(q)>-1)});$('#gc').textContent=r.length+' guru';
    paged(r,[{h:'Foto',f:function(){return av(40)}},{h:'ID',n:1,f:function(g){return g.id}},{h:'NIK',n:1,f:function(g){return g.nik}},{h:'NIP',n:1,f:function(g){return g.nip}},{h:'Nama lengkap',f:function(g){return '<b>'+esc(g.nama)+'</b>'}},{h:'L/P',f:function(g){return g.jk}},{h:'Mata pelajaran',f:function(g){return g.mapel}},{h:'Status',f:function(g){return '<span class="pill '+(g.status==='PNS'?'ok':g.status==='GTT'?'warn':'')+'">'+g.status+'</span>'}}],20,$('#gt'),guruModal)}
   ['gq','gm','gs'].forEach(function(id){$('#'+id).oninput=run});run()}
  function tu(){body.innerHTML='<div id="tt"></div>';paged(D.tu,[{h:'Foto',f:function(){return av(40)}},{h:'ID',f:function(r){return r.id}},{h:'NIK',n:1,f:function(r){return r.nik}},{h:'Nama lengkap',f:function(r){return '<b>'+esc(r.nama)+'</b>'}},{h:'L/P',f:function(r){return r.jk}},{h:'Jabatan',f:function(r){return r.jabatan}}],20,$('#tt'),function(r){modal(mhead(r,'<span class="pill">'+r.id+'</span>')+grp('Identitas',[['NIK',r.nik],['Jenis kelamin',JK(r.jk)],['Tempat, tgl lahir',r.tmp+', '+tgl(r.tgl)],['Alamat',esc(r.alamat)]])+grp('Kepegawaian',[['Jabatan',r.jabatan],['Mulai bertugas',r.mulai]])+NOTE)})}
  document.querySelectorAll('.tabs button').forEach(function(b){b.onclick=function(){document.querySelectorAll('.tabs button').forEach(function(x){x.classList.toggle('on',x===b)});b.dataset.t==='g'?guru():tu()}});guru()},0);
 return head('Daftar Guru dan TU','211 guru dan 14 tenaga kependidikan dengan identitas fiktif lengkap.','Profil')+'<section class="prose" style="max-width:none;margin-bottom:18px"><h3>Tentang tenaga pendidik</h3><p>Pendidik SMA Swaspana berjumlah 211 orang dengan latar belakang sarjana dan magister dari perguruan tinggi di Jawa Timur dan Yogyakarta. Sekitar empat dari sepuluh guru berstatus PNS, selebihnya PPPK, guru tetap yayasan (GTY), dan guru tidak tetap (GTT). Setiap guru mengisi jurnal mengajar, presensi, dan nilai melalui sistem informasi, serta mengikuti pelatihan kurikulum dan teknologi minimal dua kali setahun. Guru juga bertugas sebagai wali kelas, pembina ekstrakurikuler, atau kepala laboratorium. Klik baris untuk melihat identitas lengkap, atau cari berdasarkan nama, NIK, ID, dan NIP.</p></section><div class="tabs"><button class="on" data-t="g">Guru ('+D.guru.length+')</button><button data-t="t">Tata Usaha ('+D.tu.length+')</button></div><div id="gbody"></div>'}

/* ---- siswa ---- */
var sf={a:'',k:'',q:''};
function siswaCols(){return [{h:'Foto',f:function(){return av(40)}},{h:'NIS',n:1,f:function(s){return s.nis}},{h:'NIK',n:1,f:function(s){return s.nik}},{h:'Nama lengkap',f:function(s){return '<b>'+esc(s.nama)+'</b>'}},{h:'L/P',f:function(s){return s.jk}},{h:'Kelas',f:function(s){return '<span class="pill">'+s.kelas+'</span>'}},{h:'Angkatan',n:1,f:function(s){return s.angkatan}}]}
function siswaModal(s){var k=D.kelas.find(function(c){return c.kelas===s.kelas}),w=gById(k.wali);
 modal(mhead(s,'<span class="pill">'+s.kelas+'</span> <span class="pill ok">Aktif</span>')+
 grp('Identitas',[['NIK',s.nik],['No. KK',s.kk],['NIS / NISN',s.nis+' / '+s.nisn],['Jenis kelamin',JK(s.jk)],['Tempat, tgl lahir',s.tmp+', '+tgl(s.tgl)],['Agama',s.agama],['Alamat',esc(s.alamat)],['Email sekolah',s.email]])+
 grp('Orang tua',[['Nama ayah',esc(s.ayah)],['Pekerjaan ayah',s.kerja],['Pendidikan ayah',s.pendayah],['Nama ibu',esc(s.ibu)],['Pekerjaan ibu',s.kerjaibu],['Pendidikan ibu',s.pendibu],['Penghasilan',s.gaji],['No. ponsel ortu',s.hportu]])+
 grp('Pendidikan',[['Kelas / ruang',s.kelas+' / '+k.ruang],['Angkatan','Masuk '+s.angkatan],['Wali kelas',esc(w.nama)],['Asal sekolah',s.smp+' (lulus '+s.thsmp+')'],['Ekstrakurikuler',s.ekskul]])+
 grp('Keluarga dan kesehatan',[['Anak ke / saudara',s.anak+' dari '+(s.saudara+1)],['Golongan darah',s.gd],['Tinggi / berat',s.tb+' cm / '+s.bb+' kg'],['Penerima KIP',s.kip]])+
 grp('Lainnya',[['Transportasi',s.trans],['Jarak ke sekolah',s.jarak+' km'],['Hobi',s.hobi],['Cita-cita',s.cita]])+NOTE)}
function siswaPage(){
 setTimeout(function(){
  function opts(){var k=D.kelas.filter(function(c){return !sf.a||c.angkatan==sf.a});$('#sk').innerHTML='<option value="">Semua kelas</option>'+k.map(function(c){return '<option'+(sf.k===c.kelas?' selected':'')+'>'+c.kelas+'</option>'}).join('')}
  function run(){var q=sf.q.toLowerCase();
   var r=D.siswa.filter(function(s){return (!sf.a||s.angkatan==sf.a)&&(!sf.k||s.kelas===sf.k)&&(!q||(s.nama+s.nis+s.nisn+s.nik).toLowerCase().indexOf(q)>-1)});
   $('#sc').textContent=r.length+' siswa';
   $('#cls').innerHTML=D.kelas.map(function(c){return '<button class="'+(sf.k===c.kelas?'on':'')+'" data-k="'+c.kelas+'"><b>'+c.kelas+'</b><small>35 siswa \u00b7 Wali: '+esc(gById(c.wali).nama.split(',')[0])+'</small></button>'}).join('');
   $('#cls').querySelectorAll('button').forEach(function(b){b.onclick=function(){sf.k=sf.k===b.dataset.k?'':b.dataset.k;sf.a='';var c=D.kelas.find(function(x){return x.kelas===sf.k});if(c)sf.a=String(c.angkatan);$('#sa').value=sf.a;opts();run()}});
   paged(r,siswaCols(),20,$('#st'),siswaModal)}
  $('#sq').value=sf.q;$('#sa').value=sf.a;opts();
  $('#sq').oninput=function(){sf.q=this.value;run()};$('#sa').onchange=function(){sf.a=this.value;sf.k='';opts();run()};$('#sk').onchange=function(){sf.k=this.value;run()};run()},0);
 return head('Data Siswa','840 siswa: 3 angkatan, 24 kelas, masing-masing 35 siswa.','Kesiswaan')+'<section class="prose" style="max-width:none;margin-bottom:18px"><h3>Tentang data siswa</h3><p>Tahun ajaran 2026/2027 SMA Swaspana memiliki tiga angkatan: angkatan 2026 di kelas X (9 kelas, X-A sampai X-I), angkatan 2025 di kelas XI (8 kelas, XI-A sampai XI-H), dan angkatan 2024 di kelas XII (7 kelas, XII-A sampai XII-G). Setiap kelas berisi 35 siswa dan dipimpin satu wali kelas. Data induk memuat identitas, keluarga, riwayat pendidikan, kesehatan, dan minat. Cari siswa berdasarkan nama, NIK, NIS, atau NISN, lalu klik baris untuk membuka profil lengkap. Seluruh identitas bersifat fiktif.</p></section><div class="classes" id="cls"></div><div class="tools"><input type="search" id="sq" placeholder="Cari nama, NIK, NIS, atau NISN..." aria-label="Cari siswa"><select id="sa" aria-label="Angkatan"><option value="">Semua angkatan</option><option value="2026">Angkatan 2026 (Kelas X)</option><option value="2025">Angkatan 2025 (Kelas XI)</option><option value="2024">Angkatan 2024 (Kelas XII)</option></select><select id="sk" aria-label="Kelas"></select><span class="cnt" id="sc"></span></div><div id="st"></div>'}

/* ---- tracer alumni ---- */
var af={y:'',s:'',q:''};
function alumniModal(a){
 modal(mhead(a,'<span class="pill">Lulus '+a.lulus+'</span> <span class="pill ok">'+a.status+'</span>')+
 grp('Identitas',[['NIK',a.nik],['NIS / NISN',a.nis+' / '+a.nisn],['Jenis kelamin',JK(a.jk)],['Tempat, tgl lahir',a.tmp+', '+tgl(a.tgl)],['Alamat',esc(a.alamat)],['Email',a.email],['No. ponsel',a.hp],['Media sosial',a.ig]])+
 grp('Riwayat sekolah',[['Tahun masuk',a.lulus-3],['Tahun lulus',a.lulus],['Kelas terakhir',a.kelasakhir],['Peminatan',a.peminatan],['Nilai akhir',a.nilai.toFixed(2)],['No. ijazah',a.ijazah]])+
 grp('Kegiatan setelah lulus',[['Status',a.status]].concat(a.status.indexOf('Kuliah')>-1?[['Perguruan tinggi',a.instansi],['Program studi',a.bidang],['Mulai kuliah',a.mulai],['Sesuai minat',a.sesuai]]:[]).concat(a.kerja?[[a.status==='Wirausaha'?'Usaha':'Tempat kerja',a.kerja],['Jabatan',a.jabatan],['Penghasilan',a.gaji]]:[]))+NOTE)}
function tracer(){
 var st={},yr={};D.alumni.forEach(function(a){st[a.status]=(st[a.status]||0)+1;(yr[a.lulus]=yr[a.lulus]||[]).push(a)});
 setTimeout(function(){
  function run(){var q=af.q.toLowerCase();
   var r=D.alumni.filter(function(a){return (!af.y||a.lulus==af.y)&&(!af.s||a.status===af.s)&&(!q||(a.nama+a.nik+a.nis+a.nisn).toLowerCase().indexOf(q)>-1)});$('#ac').textContent=r.length+' alumni';
   paged(r,[{h:'Foto',f:function(){return av(40)}},{h:'NIK',n:1,f:function(a){return a.nik}},{h:'Nama lengkap',f:function(a){return '<b>'+esc(a.nama)+'</b>'}},{h:'L/P',f:function(a){return a.jk}},{h:'Lulus',n:1,f:function(a){return a.lulus}},{h:'Peminatan',f:function(a){return a.peminatan}},{h:'Status',f:function(a){return '<span class="pill '+(a.status==='Belum bekerja'?'warn':'ok')+'">'+a.status+'</span>'}},{h:'Instansi / usaha',f:function(a){return esc(a.instansi!=='-'?a.instansi:(a.kerja||'-'))}}],20,$('#at'),alumniModal)}
  $('#aq').value=af.q;$('#ay').value=af.y;$('#as').value=af.s;
  $('#aq').oninput=function(){af.q=this.value;run()};$('#ay').onchange=function(){af.y=this.value;run()};$('#as').onchange=function(){af.s=this.value;run()};
  $('#af').onsubmit=function(e){e.preventDefault();af.q=$('#aq').value;run()};run()},0);
 var ys=Object.keys(yr).sort();
 return head('Tracer Alumni','1.200 alumni lulusan 2016 sampai 2025. Cek lewat nama atau NIK.','Tracer Alumni')+
 '<section class="prose" style="max-width:none;margin-bottom:18px"><h3>Tentang tracer alumni</h3><p>Tracer alumni adalah pendataan kegiatan lulusan setelah meninggalkan SMA Swaspana. Data dipakai sekolah untuk menilai ketercapaian profil lulusan, memperbaiki bimbingan karier, dan menghubungkan alumni dengan adik kelas. Saat ini tercatat 1.200 alumni dari sepuluh angkatan terakhir (2016 sampai 2025), masing-masing 120 orang. Sekitar empat dari sepuluh alumni melanjutkan kuliah, tiga dari sepuluh bekerja, dan selebihnya berwirausaha, menjalani keduanya, atau belum bekerja. Pencarian dapat dilakukan lewat nama lengkap atau NIK. Seluruh identitas alumni di halaman ini fiktif.</p></section>'+
 '<div class="stats">'+Object.keys(st).map(function(k){return '<div class="stat"><div class="ic">'+IC.users+'</div><div><b>'+st[k]+'</b><span>'+k+' ('+pct(st[k],D.alumni.length)+'%)</span></div></div>'}).join('')+'</div>'+
 '<div class="card" style="margin-bottom:16px"><h3 style="margin-bottom:10px">Cek alumni</h3><form class="tools" id="af" style="margin:0"><input type="search" id="aq" placeholder="Ketik nama lengkap atau NIK alumni" aria-label="Cari alumni"><select id="ay" aria-label="Tahun lulus"><option value="">Semua tahun lulus</option>'+ys.map(function(y){return '<option>'+y+'</option>'}).join('')+'</select><select id="as" aria-label="Status"><option value="">Semua status</option>'+Object.keys(st).map(function(k){return '<option>'+k+'</option>'}).join('')+'</select><span class="cnt" id="ac"></span></form></div><div id="at"></div>'}

/* ---- layanan dengan data siswa ---- */
function hadir(s){return 90+hash(s.nis)%10}
function portalPage(){return generic('portal',lookup('pt','Cek ringkasan siswa'))}
function portalInit(){lookupInit('pt',function(s,o){var h=hash(s.nis),k=D.kelas.find(function(c){return c.kelas===s.kelas});
 o.innerHTML='<div class="bill"><div>'+who(s)+kv([['Wali kelas',esc(gById(k.wali).nama)],['Kehadiran semester ini',hadir(s)+'%'],['Izin / sakit / alpa',(h%4)+' / '+(h%3)+' / '+(h%5===0?1:0)],['Poin pelanggaran',h%7===0?'10':'0'],['Poin prestasi',h%5===0?'25':'0']])+'</div><div><h4 style="margin:0 0 8px">Nilai rata-rata (contoh)</h4>'+tbl([['Mapel','Nilai'],['Matematika',70+h%25],['Bahasa Indonesia',74+(h>>3)%22],['Bahasa Inggris',72+(h>>5)%24],['IPA',71+(h>>7)%25],['IPS',73+(h>>9)%23]])+'<small style="color:var(--muted)">Data simulasi, bukan nilai sebenarnya.</small></div></div>'})}
function kantinPage(){return generic('kantin',lookup('kt','Cek saldo kartu pelajar'))}
function kantinInit(){lookupInit('kt',function(s,o){var h=hash(s.nis);
 o.innerHTML='<div class="bill"><div>'+who(s)+kv([['Saldo kartu',rp(5000*(10+h%60))],['Batas belanja harian',rp(20000)],['Status kartu','Aktif'],['Kode kartu','QR-'+s.nis]])+'</div><div><h4 style="margin:0 0 8px">Transaksi terakhir (contoh)</h4>'+tbl([['Tempat','Jumlah'],['Kantin 2',rp(7000+(h%5)*1000)],['Kantin 4',rp(5000+(h%3)*1000)],['Koperasi',rp(12000)]])+'</div></div>'})}
function perpusPage(){return generic('perpustakaan',lookup('pp','Cek pinjaman buku siswa'))}
var BUKU=['Laskar Pelangi (contoh)','Matematika Kelas X','Atlas Indonesia','Kimia Dasar','Kumpulan Cerpen Pelajar','Sejarah Nusantara','Biologi Sel','Panduan Bahasa Inggris'];
function perpusInit(){lookupInit('pp',function(s,o){var h=hash(s.nis),n=h%3,rows=[['Judul','Jatuh tempo','Status']];
 for(var i=0;i<n;i++)rows.push([BUKU[(h>>i)%8],(10+i*3)+' Desember 2026','<span class="pill ok">Dipinjam</span>']);
 o.innerHTML=who(s)+'<div style="margin-top:12px">'+(n?tbl(rows):'<p style="color:var(--muted)">Tidak ada pinjaman aktif.</p>')+'</div>'})}

/* ---- pembayaran ---- */
function bills(s){var h=hash(s.nis),m=['Juli','Agustus','September','Oktober','November','Desember','Januari','Februari','Maret','April','Mei','Juni'],P=[95,92,88,84,78,58];
 var r=m.map(function(x,i){return {n:'SPP '+x+' '+(i<6?2026:2027),a:150000,due:i<6,paid:i<6&&(hash(s.nis+'-'+i)%100)<P[i]}});
 r.push({n:'Iuran komite 2026/2027',a:250000,due:true,paid:(h&1)===0});r.push({n:'Kegiatan dan study tour (cicilan 2)',a:200000,due:true,paid:(h&2)===0});return window.SWH&&SWH.bills?SWH.bills(s,r):r}
function pembayaran(){
 var M=[['QRIS','Scan satu kode dari aplikasi bank atau e-wallet apa pun.',['QRIS']],['Virtual Account','Nomor tetap per siswa, otomatis terverifikasi.',['BCA','BRI','Mandiri','BNI','BSI']],['E-wallet','Bayar dari saldo ponsel.',['GoPay','OVO','DANA','ShopeePay']],['Transfer bank','Transfer manual, unggah bukti.',['Rekening sekolah']],['Gerai minimarket','Bayar tunai dengan kode pembayaran.',['Indomaret','Alfamart']],['Kartu pelajar','Isi saldo uang saku dan bayar di kantin.',['QR','RFID']]];
 return head('Pembayaran Digital','Cek tagihan dan pilih metode bayar.','Layanan')+'<div class="notice">Halaman ini simulasi. Belum terhubung ke payment gateway, jadi kode di bawah hanya contoh dan tidak bisa dibayar.</div>'+
 '<section class="prose" style="max-width:none;margin-bottom:16px"><h3>Tentang pembayaran sekolah</h3><p>Biaya di SMA Swaspana terdiri dari SPP bulanan sebesar Rp 150.000, iuran komite Rp 250.000 per tahun ajaran, dan biaya kegiatan yang diumumkan sebelum pelaksanaan. Tagihan dibuat otomatis pada tanggal 1 setiap bulan dan jatuh tempo tanggal 10. Pembayaran lewat QRIS, virtual account, e-wallet, transfer, atau minimarket otomatis tercatat di sistem dan bukti bayar dapat diunduh dari portal. Siswa dari keluarga kurang mampu, penerima KIP, atau yatim dapat mengajukan keringanan melalui wali kelas. Tidak ada denda keterlambatan SPP. Cek tagihan memakai nama, NIK, NIS, atau NISN siswa.</p></section>'+
 '<div class="methods">'+M.map(function(m){return '<div class="method"><h3>'+m[0]+'</h3><p>'+m[1]+'</p><div class="tags">'+m[2].map(function(t){return '<span>'+t+'</span>'}).join('')+'</div></div>'}).join('')+'</div>'+
 '<div class="sec">'+lookup('bp','Cek tagihan siswa')+'</div>'}
function pembayaranInit(){lookupInit('bp',function(s,out){var b=bills(s),tot=b.filter(function(x){return !x.paid&&x.due!==false}).reduce(function(a,x){return a+x.a},0);
 out.innerHTML='<div class="bill"><div>'+who(s)+'<div class="tblw" style="margin-top:14px"><table style="min-width:0"><tbody>'+b.map(function(x){return '<tr style="cursor:default"><td>'+x.n+'</td><td class="num">'+rp(x.a)+'</td><td><span class="pill '+(x.paid?'ok':x.due===false?'':'warn')+'">'+(x.paid?'Lunas':x.due===false?'Belum jatuh tempo':'Belum')+'</span></td></tr>'}).join('')+'</tbody></table></div><p><b>Total belum dibayar: '+rp(tot)+'</b></p></div><div><h3 style="font-size:16px">Pilih metode</h3><div class="pay">'+['QRIS','VA BCA','VA BRI','VA Mandiri','GoPay','DANA','Indomaret','Transfer'].map(function(m,i){return '<label><input type="radio" name="pm" value="'+m+'"'+(i?'':' checked')+'>'+m+'</label>'}).join('')+'</div><button class="btn alt" id="pb"'+(tot?'':' disabled')+'>Buat kode pembayaran</button><div id="pr" style="margin-top:14px"></div></div></div>';
 var pb=$('#pb');if(pb)pb.onclick=function(){var m=document.querySelector('input[name=pm]:checked').value,c=(m.indexOf('VA')===0?'8801':'9902')+s.nis.replace(/\D/g,'').padStart(10,'0');
  $('#pr').innerHTML='<p style="margin:0 0 6px;color:var(--muted)">Kode pembayaran ('+m+', contoh)</p><div class="code">'+c+'</div><p style="color:var(--muted);font-size:13px">Jumlah '+rp(tot)+'. Berlaku 24 jam. Status berubah ke Lunas otomatis setelah gateway sungguhan terpasang.</p>'}})}

/* ---- halaman khusus lain ---- */
function struktur(){var n=function(j,i){return '<div class="node"><small>'+j+'</small><b>'+esc(D.guru[i].nama)+'</b></div>'};
 return head('Struktur Organisasi','Susunan pimpinan dan pengelola (nama fiktif).','Profil')+'<section class="prose" style="max-width:none;margin-bottom:18px"><h3>Tentang struktur organisasi</h3><p>Sekolah dipimpin seorang kepala sekolah yang dibantu empat wakil kepala sekolah: kurikulum, kesiswaan, sarana dan prasarana, serta hubungan masyarakat. Kepala tata usaha mengoordinasikan 14 tenaga kependidikan dalam urusan keuangan, kepegawaian, kesiswaan, perpustakaan, laboratorium, dan keamanan. Di bidang akademik terdapat 24 wali kelas dan 211 guru mata pelajaran yang tergabung dalam 18 kelompok mata pelajaran. Guru bimbingan konseling melayani seluruh siswa. Kepala sekolah bertanggung jawab kepada ketua yayasan dan bekerja sama dengan komite sekolah.</p></section><div class="org"><div class="node top"><small>Kepala Sekolah</small><b>'+esc(D.guru[200].nama)+'</b></div><div class="row">'+[['Wakasek Kurikulum',201],['Wakasek Kesiswaan',202],['Wakasek Sarana',203],['Wakasek Humas',204]].map(function(x){return n(x[0],x[1])}).join('')+'</div><div class="row"><div class="node"><small>Kepala Tata Usaha</small><b>'+esc(D.tu[0].nama)+'</b></div><div class="node"><small>Bendahara</small><b>'+esc(D.tu[1].nama)+'</b></div>'+n('Guru BK',205)+'</div><div class="row"><div class="node"><small>Wali Kelas</small><b>24 guru</b></div><div class="node"><small>Guru Mata Pelajaran</small><b>211 guru</b></div></div></div>'}
function ekskul(){var E=[['Pramuka (wajib)','Jumat sore. Kepemimpinan, kemah, dan keterampilan hidup.'],['PMR','Rabu sore. Pertolongan pertama dan donor darah.'],['Paskibra','Sabtu pagi. Baris-berbaris dan petugas upacara.'],['Basket','Selasa dan Kamis sore. Tim putra dan putri.'],['Voli','Senin dan Rabu sore. Tim kabupaten.'],['Futsal','Kamis sore.'],['Karate','Sabtu pagi. Kenaikan sabuk dua kali setahun.'],['Karya Ilmiah Remaja','Rabu siang. Penelitian dan lomba karya tulis.'],['Jurnalistik','Selasa siang. Majalah dinding dan buletin sekolah.'],['Seni Tari','Kamis siang. Tari daerah Jawa Timur.'],['Musik dan Band','Sabtu pagi. Pengisi acara sekolah.'],['Robotika dan Coding','Rabu siang. Pemrograman dan perakitan robot.'],['Rohis','Jumat siang. Kajian dan kegiatan sosial.'],['English Club','Selasa siang. Debat dan pidato bahasa Inggris.']];
 return head('Ekstrakurikuler','14 kegiatan pengembangan minat dan bakat.','Kesiswaan')+'<section class="prose" style="max-width:none;margin-bottom:18px"><h3>Tentang ekstrakurikuler</h3><p>Ekstrakurikuler menjadi ruang siswa mengembangkan minat di luar jam pelajaran. Setiap siswa kelas X wajib mengikuti pramuka dan memilih paling sedikit satu kegiatan lain. Kegiatan dibina oleh guru dan pelatih luar, dilaksanakan sore hari setelah pelajaran, dan hasilnya dinilai sebagai bagian dari rapor. Kegiatan dengan prestasi tertentu mendapat dukungan transportasi dan seragam lomba dari sekolah.</p></section><div class="cols3">'+E.map(function(e){return '<div class="card" style="padding:18px"><h3 style="font-size:16px;margin-bottom:6px">'+e[0]+'</h3><p style="margin:0">'+e[1]+'</p></div>'}).join('')+'</div>'}
function ppdb(){var S=[['Buat akun','Daftar dengan nomor ponsel orang tua atau calon siswa.'],['Isi biodata','Data diri, orang tua, asal sekolah, dan nilai rapor.'],['Unggah berkas','Kartu keluarga, akta kelahiran, rapor, dan pas foto.'],['Bayar biaya pendaftaran','Lewat QRIS, virtual account, atau e-wallet di <a href="#pembayaran">Pembayaran Digital</a>.'],['Seleksi dan pengumuman','Hasil seleksi dilihat di akun pendaftar.'],['Daftar ulang','Aktivasi akun siswa dan pembagian kelas.']];
 return head('PPDB Online 2027','Penerimaan peserta didik baru SMA Swaspana.','Layanan')+'<section class="prose" style="max-width:none;margin-bottom:16px"><h3>Tentang penerimaan murid baru</h3><p>SMA Swaspana menerima sembilan rombongan belajar kelas X dengan kuota 315 siswa. Pendaftaran dibuka dalam dua gelombang: gelombang pertama Januari sampai Maret dan gelombang kedua Mei sampai Juni. Seleksi memakai nilai rapor lima semester, prestasi, dan tes minat. Sekolah juga menyediakan jalur afirmasi untuk keluarga kurang mampu dan jalur mutasi. Biaya pendaftaran Rp 100.000 dan dapat dibayar secara digital.</p></section><ol class="steps">'+S.map(function(x){return '<li><b>'+x[0]+'</b><br><span style="color:var(--muted)">'+x[1]+'</span></li>'}).join('')+'</ol><div style="height:16px"></div>'+secs([['Persyaratan',['Lulus SMP atau sederajat.','Usia maksimal 21 tahun pada 1 Juli 2027.','Fotokopi kartu keluarga dan akta kelahiran.','Rapor semester 1 sampai 5.','Surat keterangan sehat.']],['Jalur penerimaan',['Prestasi akademik dan non-akademik: 40 persen kuota.','Zonasi domisili: 30 persen kuota.','Afirmasi keluarga kurang mampu: 25 persen kuota.','Mutasi orang tua: 5 persen kuota.']],['Jadwal',['Gelombang 1: Januari sampai Maret 2027.','Gelombang 2: Mei sampai Juni 2027.','Pengumuman: dua pekan setelah penutupan tiap gelombang.','Daftar ulang: Juli 2027.']]])}
function cari(){var q=gq,s=find(D.siswa,q,SF,30),g=find(D.guru,q,['nama','nik','nip','id'],30),a=find(D.alumni,q,SF,30);
 setTimeout(function(){paged(s,siswaCols(),8,$('#rs'),siswaModal);paged(g,[{h:'Foto',f:function(){return av(40)}},{h:'ID',f:function(x){return x.id}},{h:'NIK',n:1,f:function(x){return x.nik}},{h:'Nama',f:function(x){return '<b>'+esc(x.nama)+'</b>'}},{h:'Mapel',f:function(x){return x.mapel}}],8,$('#rg'),guruModal);paged(a,[{h:'Foto',f:function(){return av(40)}},{h:'NIK',n:1,f:function(x){return x.nik}},{h:'Nama',f:function(x){return '<b>'+esc(x.nama)+'</b>'}},{h:'Lulus',n:1,f:function(x){return x.lulus}},{h:'Status',f:function(x){return x.status}}],8,$('#ra'),alumniModal)},0);
 return head('Hasil pencarian','"'+esc(gq)+'": '+s.length+' siswa, '+g.length+' guru, '+a.length+' alumni (maks. 30 per jenis)','Cari')+'<h3 style="margin-bottom:10px">Siswa</h3><div id="rs"></div><h3 style="margin:24px 0 10px">Guru</h3><div id="rg"></div><h3 style="margin:24px 0 10px">Alumni</h3><div id="ra"></div>'}
var gq='';
function masuk(){return generic('masuk','<div class="prose" style="max-width:420px"><label for="em">Email</label><br><input id="em" style="width:100%;margin:6px 0 12px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--bg)" placeholder="nama@swaspana.sch.id"><label for="pw">Kata sandi</label><br><input id="pw" type="password" style="width:100%;margin:6px 0 12px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--bg)"><button class="btn alt" type="button" id="fake">Masuk</button><p id="fm" style="color:var(--muted)"></p></div>')}

/* ---- router ---- */
var R={beranda:home,guru:guruPage,siswa:siswaPage,struktur:struktur,ekskul:ekskul,pembayaran:pembayaran,ppdb:ppdb,cari:cari,tracer:tracer,portal:portalPage,kantin:kantinPage,perpustakaan:perpusPage,masuk:masuk};
var INIT={pembayaran:pembayaranInit,portal:portalInit,kantin:kantinInit,perpustakaan:perpusInit,beranda:hero};
function route(){var r=(location.hash||'#beranda').slice(1)||'beranda';if(window.SWH&&SWH.leave)SWH.leave();if(window.SWH&&SWH.guard){var gr=SWH.guard(r);if(gr&&gr!==r){location.hash=gr;return}}
 var f=R[r]||(PG[r]?function(){return generic(r)}:home);if(!R[r]&&!PG[r])r='beranda';
 $('#app').innerHTML=f();$('#modal').innerHTML='';
 document.querySelectorAll('#menu>li').forEach(function(li){var on=li.dataset.r===r;li.querySelectorAll('a').forEach(function(x){if(x.getAttribute('href')==='#'+r)on=true});li.classList.toggle('on',on);li.classList.remove('open')});
 $('#menu').classList.remove('show');if(INIT[r])INIT[r]();
 if(r==='masuk')$('#fake').onclick=function(){$('#fm').textContent='Contoh saja: belum ada autentikasi di halaman ini.'};
 if(window.SWH&&SWH.after)SWH.after(r);window.scrollTo(0,0)}
function start(){var SW=window.SW={D:D,PG:PG,R:R,INIT:INIT,$:$,IC:IC,av:av,esc:esc,tgl:tgl,rp:rp,hash:hash,pct:pct,head:head,secs:secs,tbl:tbl,kv:kv,grp:grp,paged:paged,modal:modal,find:find,SF:SF,siswaModal:siswaModal,alumniModal:alumniModal,guruModal:guruModal,generic:generic,hadir:hadir,who:who,gById:gById,JK:JK,NOTE:NOTE,route:route,MENU:MENU,bills:bills};(window.SWMOD||[]).forEach(function(f){f(SW)});buildMenu();
 $('#burger').onclick=function(){$('#menu').classList.toggle('show')};
 $('#menu').addEventListener('click',function(e){var b=e.target.closest('button');if(b){var li=b.parentNode,o=li.classList.contains('open');document.querySelectorAll('#menu>li.open').forEach(function(x){x.classList.remove('open')});if(!o)li.classList.add('open')}});
 $('#gsearch').onsubmit=function(e){e.preventDefault();gq=$('#q').value.trim();if(!gq)return;if(location.hash==='#cari')route();else location.hash='cari'};
 $('#theme').onclick=function(){var r=document.documentElement,d=r.dataset.theme==='dark'||(!r.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches);r.dataset.theme=d?'light':'dark'};
 window.addEventListener('hashchange',route);route()}
$('#app').innerHTML='<p style="padding:40px;text-align:center;color:var(--muted)">Memuat data sekolah...</p>';
fetch('data.json').then(function(r){return r.json()}).then(function(d){D=d;start()}).catch(function(){$('#app').innerHTML='<p style="padding:40px">Data gagal dimuat. Jalankan lewat server (Herd atau php artisan serve), bukan dengan klik dua kali berkas.</p>'});
})();
