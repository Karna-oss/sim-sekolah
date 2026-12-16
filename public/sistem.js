/* Inti sistem: penyimpanan, akun, masuk, halaman publik, area siswa dan guru. Data fiktif.
   Catatan: ini demo statis. Penyimpanan memakai localStorage peramban ini, bukan database bersama. */
(window.SWMOD=window.SWMOD||[]).push(function(SW){
'use strict';
const D=SW.D,$=SW.$,esc=SW.esc,rp=SW.rp,tgl=SW.tgl,av=SW.av,head=SW.head,tbl=SW.tbl,kv=SW.kv,hash=SW.hash,pct=SW.pct;
const KEY='swaspana.demo.v1';
let ST={};try{ST=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){ST={}}
const save=()=>{if(SRV){if(TOKEN){clearTimeout(pushT);pushT=setTimeout(push,250)}return}try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}};
let SESS=null;try{SESS=sessionStorage.getItem('swaspana.sess')}catch(e){}
const setSess=k=>{SESS=k;try{k?sessionStorage.setItem('swaspana.sess',k):sessionStorage.removeItem('swaspana.sess')}catch(e){}};
let FLASH='';
/* ---------- default state ---------- */
const MR=['Pendidikan Agama Islam','Pendidikan Pancasila','Bahasa Indonesia','Matematika','Bahasa Inggris','Fisika','Kimia','Biologi','Sejarah','Geografi','Ekonomi','Sosiologi','PJOK','Informatika','Seni Budaya','Prakarya','Bahasa Jawa'];
const d0=()=>({pins:{},off:{},newAcc:[],extraSiswa:[],extraGuru:[],nilai:{},bayar:{},hasil:{},log:[],surveiResp:{},
 rapor:{publish:{},catatan:{}},
 keu:{tarif:150000,bulan:'Desember 2026',updated:'9 Desember 2026',tampil:{spp:true,anggaran:true,sumber:true},
  anggaran:[['Honorarium guru dan tenaga kependidikan',1350000000,1080000000],['Kegiatan pembelajaran dan projek',420000000,310000000],['Sarana dan pemeliharaan',380000000,260000000],['Kesiswaan dan ekstrakurikuler',210000000,150000000],['Listrik, air, dan internet',96000000,78000000],['Administrasi dan ATK',64000000,52000000],['Pengembangan guru',72000000,45000000]],
  sumber:[['Dana BOS',1260000000],['Komite Sekolah',210000000],['Yayasan',300000000],['Hibah alumni',45000000]]},
 ujian:[
  {id:'u1',bank:'mtk',judul:'PAS Ganjil Matematika',tingkat:'Semua',tgl:'2026-12-09',jam:'07:30',dur:60,status:'buka',hasil:true},
  {id:'u2',bank:'bin',judul:'PAS Ganjil Bahasa Indonesia',tingkat:'Semua',tgl:'2026-12-10',jam:'07:30',dur:60,status:'jadwal',hasil:true},
  {id:'u3',bank:'big',judul:'PAS Ganjil Bahasa Inggris',tingkat:'Semua',tgl:'2026-12-11',jam:'07:30',dur:60,status:'jadwal',hasil:true},
  {id:'u4',bank:'ipa',judul:'PAS Ganjil IPA',tingkat:'Semua',tgl:'2026-12-14',jam:'07:30',dur:60,status:'jadwal',hasil:true},
  {id:'u5',bank:'sej',judul:'PAS Ganjil Sejarah',tingkat:'Semua',tgl:'2026-12-15',jam:'07:30',dur:45,status:'jadwal',hasil:true}],
 survei:{judul:'Survei Kepuasan Layanan Sekolah 2026',desc:'Pendapat Anda dipakai untuk memperbaiki layanan sekolah semester genap. Jawaban bersifat rahasia dan hanya satu kali per siswa.',buka:true,
  q:[{id:'q1',t:'rating',q:'Kebersihan dan kenyamanan ruang kelas'},{id:'q2',t:'rating',q:'Kualitas penjelasan guru di kelas'},{id:'q3',t:'rating',q:'Layanan perpustakaan'},{id:'q4',t:'rating',q:'Kecepatan layanan tata usaha'},{id:'q5',t:'pilih',q:'Layanan yang paling perlu ditingkatkan',o:['Perpustakaan','Kantin','Wi-Fi','Laboratorium','Ekstrakurikuler']},{id:'q6',t:'teks',q:'Saran untuk sekolah'}],
  base:{n:410,avg:{q1:4.1,q2:4.3,q3:3.9,q4:4.0},pilih:{q5:{Perpustakaan:62,Kantin:88,'Wi-Fi':140,Laboratorium:70,Ekstrakurikuler:50}}}},
 osis:{buka:true,umumkan:false,base:{1:214,2:187,3:133},votes:{},kandidat:[
  {no:1,visi:'OSIS yang aktif, terbuka, dan dekat dengan siswa.',misi:['Kotak aspirasi digital tiap bulan.','Pekan karya siswa tiap semester.','Kerja sama dengan alumni untuk mentoring.']},
  {no:2,visi:'Sekolah ramah lingkungan dengan prestasi berkelanjutan.',misi:['Bank sampah dan kebun sekolah diperluas.','Turnamen olahraga antar kelas rutin.','Pelatihan kepemimpinan untuk semua kelas.']},
  {no:3,visi:'Kreatif, melek teknologi, dan peduli sesama.',misi:['Kelas coding dan desain gratis.','Bakti sosial bulanan.','Festival seni dan budaya Trenggalek.']}]},
 news:[['Peringatan Hari Guru dan upacara bersama','Kegiatan','#1d4ed8'],['Lomba kebersihan antar kelas dimulai','Kesiswaan','#0f766e'],['Jadwal penilaian akhir semester ganjil','Akademik','#7c3aed'],['Pembayaran SPP kini bisa lewat QRIS','Layanan','#b45309']]});
{const b=d0();for(const k in b)if(ST[k]===undefined)ST[k]=b[k]}
/* gabungkan akun baru (siswa/guru tambahan) */
D.siswa.push(...ST.extraSiswa);D.guru.push(...ST.extraGuru);
/* ---------- akun ---------- */
let SESSACC=null;try{SESSACC=JSON.parse(sessionStorage.getItem('swaspana.acc')||'null')}catch(e){}
const setAcc=a=>{SESSACC=a;try{a?sessionStorage.setItem('swaspana.acc',JSON.stringify(a)):sessionStorage.removeItem('swaspana.acc')}catch(e){}};
const accs=()=>D.akun.concat(ST.newAcc);
const ak=a=>a.r+':'+a.u;
let IDX={},AK={};
const reindex=()=>{IDX={};AK={};for(const a of accs()){AK[ak(a)]=a;IDX[a.u.toLowerCase()]=a;const n=a.n.toLowerCase();IDX[n]=a;if(a.r==='guru')IDX[n.split(',')[0].trim()]=a}if(SESSACC)AK[ak(SESSACC)]=SESSACC};
reindex();
function c53(s,seed){let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=0;i<s.length;i++){const ch=s.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507);h1^=Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507);h2^=Math.imul(h1^(h1>>>13),3266489909);return 4294967296*(2097151&h2)+(h1>>>0)}
const H=(u,pin)=>c53(u.toLowerCase()+'|'+pin,7).toString(16);
const pinOf=a=>ST.pins[ak(a)]||a.h;
const cur=()=>AK[SESS]||null;
/* ---------- mode server (api.php) ---------- */
const API=window.SIM_API||'api.php';let SRV=false,TOKEN=null,SYNC=null,LASTSIG='',lastPull=0,pushT=null,pushing=Promise.resolve();
try{TOKEN=sessionStorage.getItem('swaspana.tok')}catch(e){}
const setTok=t=>{TOKEN=t;try{t?sessionStorage.setItem('swaspana.tok',t):sessionStorage.removeItem('swaspana.tok')}catch(e){}};
const jx=(a,body,q)=>fetch(API+'?a='+a+(q||''),body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(r=>r.json().catch(()=>({ok:false,error:'Respons server tidak valid'}))).catch(()=>({ok:false,error:'Server tidak dapat dihubungi'}));
const isO=v=>v&&typeof v==='object'&&!Array.isArray(v);
const cl=o=>JSON.parse(JSON.stringify(o));
const dm=(a,b)=>{for(const k in b){if(isO(b[k])&&isO(a[k]))dm(a[k],b[k]);else a[k]=b[k]}return a};
const SKIP=new Set(['pins','off','newAcc']);
function diff(a,b){let out;for(const k in b){if(isO(b[k])){const d=diff(isO(a[k])?a[k]:{},b[k]);if(d!==undefined)(out=out||{})[k]=d}else if(JSON.stringify(a[k])!==JSON.stringify(b[k]))(out=out||{})[k]=b[k]}
 for(const k in a)if(!(k in b))(out=out||{})[k]=null;return out}
function mkPatch(){const p={};for(const k of Object.keys(ST)){if(SKIP.has(k))continue;
 if(k==='log'){const have=new Set(((SYNC&&SYNC.log)||[]).map(e=>e.t+'|'+e.m)),nw=ST.log.filter(e=>!have.has(e.t+'|'+e.m));if(nw.length)p.log=nw;continue}
 const o=SYNC&&SYNC[k];let d;
 if(isO(ST[k]))d=diff(isO(o)?o:{},ST[k]);else if(JSON.stringify(ST[k])!==JSON.stringify(o))d=ST[k];
 if(d!==undefined)p[k]=d}
 return Object.keys(p).length?p:null}
function push(){pushing=pushing.then(()=>{if(!SRV||!TOKEN||!SYNC)return;const p=mkPatch();if(!p)return;SYNC=cl(ST);
 return jx('save',{t:TOKEN,patch:p}).then(j=>{if(j&&j.ok===false&&/Sesi/.test(j.error||'')){setSess(null);setTok(null);setAcc(null);SW.route()}})});return pushing}
function applyState(j){
 const oS=new Set((ST.extraSiswa||[]).map(x=>x.nis)),oG=new Set((ST.extraGuru||[]).map(x=>x.id));
 const base=dm(d0(),j.state||{});
 if(j.me&&j.me.k&&SESS){const nis=SESS.split(':')[1];[base.osis.votes,base.surveiResp].forEach(b=>{if(b[j.me.k]!==undefined){b[nis]=b[j.me.k];delete b[j.me.k]}})}
 for(const k of Object.keys(ST))delete ST[k];Object.assign(ST,base);
 for(let i=D.siswa.length-1;i>=0;i--)if(oS.has(D.siswa[i].nis))D.siswa.splice(i,1);
 for(let i=D.guru.length-1;i>=0;i--)if(oG.has(D.guru[i].id))D.guru.splice(i,1);
 D.siswa.push(...ST.extraSiswa);D.guru.push(...ST.extraGuru);
 reindex();SYNC=cl(ST)}
function pull(){if(!SRV)return Promise.resolve(false);
 return jx('state',undefined,TOKEN?'&t='+encodeURIComponent(TOKEN):'').then(j=>{if(!j||!j.ok)return false;
  let ch=false;if(TOKEN&&!j.auth){setSess(null);setTok(null);setAcc(null);ch=true}
  const sig=JSON.stringify(j.state)+JSON.stringify(j.me)+(j.auth?1:0);if(sig===LASTSIG&&!ch)return false;LASTSIG=sig;applyState(j);return true})}
function refreshSoon(){if(!SRV||Date.now()-lastPull<3000)return;lastPull=Date.now();clearTimeout(pushT);push().then(pull).then(ch=>{if(ch)SW.route()})}
const READY=fetch(API+'?a=ping').then(r=>r.ok?r.json():null).then(j=>{SRV=!!(j&&j.server)}).catch(()=>{SRV=false});
READY.then(()=>{if(!SRV)return;if(SESS&&!TOKEN){setSess(null);setAcc(null)}lastPull=Date.now();return pull()}).then(()=>{if(SRV)SW.route()});
const ROLE_HOME={admin:'admin',pengelola:'pengelola',inventaris:'petugas',guru:'area-guru',siswa:'area-siswa'};
const ROLE_LBL={admin:'Admin',pengelola:'Pengelola',inventaris:'Petugas inventaris',guru:'Guru',siswa:'Siswa'};
const BAGIAN={akademik:'Akademik dan E-Rapor',keuangan:'Keuangan',ujian:'Ujian, Survei, dan OSIS',konten:'Konten dan Humas'};
const PERM={admin:['akun','erapor','keuangan','ujian','survei','inventaris','pengumuman','log'],inventaris:['inventaris']};
const perms=a=>a.r==='pengelola'?({akademik:['erapor'],keuangan:['keuangan'],ujian:['ujian','survei'],konten:['pengumuman']}[a.b]||[]):(PERM[a.r]||[]);
const log=m=>{const u=cur();ST.log.unshift({t:Date.now(),u:u?u.n:'-',m});ST.log=ST.log.slice(0,300);save()};
const toast=m=>{const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)};
const randPin=n=>Array.from({length:n},()=>Math.floor(Math.random()*10)).join('');
const AL='abcdefghjkmnpqrstuvwxyz23456789';const randCode=n=>Array.from({length:n},()=>AL[Math.floor(Math.random()*AL.length)]).join('');
const siswaOf=a=>D.siswa.find(s=>s.nis===a.u);
const guruOf=a=>D.guru.find(g=>g.id===a.u);
const nowFmt=t=>new Date(t).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'});
/* ---------- hook ke app.js ---------- */
window.SWH={
 bills:(s,rows)=>{rows.forEach((x,i)=>{if(i<12)x.a=ST.keu.tarif;const o=(ST.bayar[s.nis]||{})[i];if(o!==undefined)x.paid=o});return rows},
 news:()=>ST.news,
 guard:r=>{
  if(r==='masuk')return 'login';
  const P={admin:['admin'],pengelola:['pengelola'],petugas:['inventaris'],'area-guru':['guru'],'area-siswa':['siswa']};
  const u=cur();
  if(P[r]){if(!u){FLASH='Masuk dulu untuk membuka halaman tersebut.';return 'login'}if(!P[r].includes(u.r))return ROLE_HOME[u.r]}
  if(r==='login'&&u)return ROLE_HOME[u.r];
  return null},
 leave:()=>{if(window.__tm){clearInterval(window.__tm);window.__tm=null}},
 after:()=>{refreshSoon();const u=cur(),a=$('#acct');if(!a)return;
  a.innerHTML=u?`<a href="#${ROLE_HOME[u.r]}">${esc(u.n.split(',')[0].split(' ').slice(0,2).join(' '))} (${ROLE_LBL[u.r]})</a> &middot; <a href="#login" id="lo">Keluar</a>`:'<a href="#login">Masuk SIM</a>';
  const lo=$('#lo');if(lo)lo.onclick=e=>{e.preventDefault();log('Keluar');const t=TOKEN;(SRV&&t?push().then(()=>jx('logout',{t})):Promise.resolve()).then(()=>{setSess(null);setTok(null);setAcc(null);if(SRV)LASTSIG='';location.hash='login';return pull()}).then(()=>SW.route())}}};
SW.S={ST,save,log,toast,cur,perms,ak,H,pinOf,reindex,randPin,randCode,siswaOf,guruOf,nowFmt,MR,BAGIAN,ROLE_LBL,ROLE_HOME,accs,srv:()=>SRV,acct:(op,o)=>jx('acct',Object.assign({t:TOKEN,op},o))};
const field=(id,l,v='',t='text',x='')=>`<label>${l}<input id="${id}" type="${t}" value="${esc(v)}" ${x}></label>`;
const opt=(a,sel)=>a.map(o=>Array.isArray(o)?`<option value="${esc(o[0])}"${o[0]==sel?' selected':''}>${esc(o[1])}</option>`:`<option${o==sel?' selected':''}>${esc(o)}</option>`).join('');
SW.S.field=field;SW.S.opt=opt;
/* ---------- rapor ---------- */
const nilai=(s,m)=>{const o=(ST.nilai[s.nis]||{})[m];return o!==undefined?o:70+hash(s.nis+m)%27};
const avg=s=>Math.round(MR.reduce((a,m)=>a+nilai(s,m),0)/MR.length*10)/10;
const pred=n=>n>=90?'A':n>=80?'B':n>=70?'C':'D';
const desk=n=>n>=90?'Menunjukkan penguasaan sangat baik pada seluruh capaian.':n>=80?'Menguasai sebagian besar capaian dengan baik.':n>=70?'Cukup menguasai capaian, perlu penguatan pada materi tertentu.':'Perlu pendampingan pada capaian dasar.';
const mapelLbl=(m,s)=>m==='Pendidikan Agama Islam'?`Pendidikan Agama ${s.agama==='Islam'?'Islam':s.agama} dan Budi Pekerti`:m;
const raporPub=k=>ST.rapor.publish[k]!==false;
const catatan=s=>ST.rapor.catatan[s.nis]||(avg(s)>=85?'Pertahankan prestasi dan bantu teman yang membutuhkan.':avg(s)>=78?'Terus tingkatkan ketekunan belajar dan kehadiran.':'Perbanyak latihan soal dan konsultasi dengan guru mapel.');
const raporHTML=s=>{const k=D.kelas.find(c=>c.kelas===s.kelas),w=SW.gById(k.wali),a=avg(s),h=SW.hadir(s);
 const teman=D.siswa.filter(x=>x.kelas===s.kelas).map(avg).sort((x,y)=>y-x);
 return `<div class="prose" style="max-width:none"><div class="top" style="display:flex;gap:16px;align-items:center;margin-bottom:12px">${av(64)}<div><h3 style="margin:0">${esc(s.nama)}</h3><span class="mini">NIS ${s.nis} &middot; NISN ${s.nisn} &middot; Kelas ${s.kelas}</span></div></div>
 ${kv([['Semester','Ganjil 2026/2027'],['Wali kelas',esc(w.nama)],['Kehadiran',h+'%'],['Rata-rata',a.toFixed(1)+' (peringkat '+(teman.indexOf(a)+1)+' dari '+teman.length+')']])}</div>
 <div class="tblw" style="margin-top:14px"><table style="min-width:520px"><thead><tr><th>Mata pelajaran</th><th class="num">Nilai</th><th>Predikat</th><th>Deskripsi capaian</th></tr></thead><tbody>${MR.map(m=>{const n=nilai(s,m);return `<tr style="cursor:default"><td>${mapelLbl(m,s)}</td><td class="num"><b>${n}</b></td><td><span class="pill ${n>=80?'ok':n>=70?'':'warn'}">${pred(n)}</span></td><td>${desk(n)}</td></tr>`}).join('')}</tbody></table></div>
 <p class="prose" style="max-width:none;margin-top:14px"><b>Catatan wali kelas:</b> ${esc(catatan(s))}</p>`};
SW.S.nilai=nilai;SW.S.avg=avg;SW.S.pred=pred;SW.S.raporPub=raporPub;SW.S.raporHTML=raporHTML;
/* ---------- bank soal ---------- */
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const HW={
bin:[['Ide pokok paragraf terletak pada ...',['Kalimat utama','Kalimat penjelas','Kalimat penutup','Judul']],['Sinonim kata "gigih" adalah ...',['Tekun','Malas','Ragu','Cepat']],['Kalimat efektif ditandai dengan ...',['Kata yang hemat dan tepat','Pengulangan kata','Kalimat sangat panjang','Banyak kata asing']],['Teks yang berisi urutan langkah membuat sesuatu disebut teks ...',['Prosedur','Eksposisi','Narasi','Deskripsi']],['Majas "Hatinya sekeras batu" termasuk ...',['Simile','Hiperbola','Personifikasi','Ironi']],['Kata baku yang benar adalah ...',['Analisis','Analisa','Analises','Analisys']],['Tokoh yang wataknya berubah sepanjang cerita disebut tokoh ...',['Dinamis','Statis','Antagonis','Figuran']],['Unsur intrinsik yang menjelaskan tempat dan waktu adalah ...',['Latar','Alur','Tema','Amanat']]],
big:[['She ___ to school every day.',['goes','go','going','gone']],['They ___ playing football now.',['are','is','was','be']],['The opposite of "ancient" is ...',['modern','old','historic','antique']],['I have lived here ___ 2020.',['since','for','during','at']],['If it rains, we ___ at home.',['will stay','stayed','would stayed','staying']],['Passive voice of "The teacher explains the lesson."',['The lesson is explained by the teacher.','The lesson explained the teacher.','The lesson was explain by the teacher.','The teacher is explained by the lesson.']],['Synonym of "big" is ...',['large','tiny','thin','short']],['He is taller ___ his brother.',['than','then','as','that']]],
ipa:[['Satuan SI untuk gaya adalah ...',['Newton','Joule','Watt','Pascal']],['Rumus kecepatan adalah ...',['jarak dibagi waktu','waktu dibagi jarak','jarak dikali waktu','massa dikali percepatan']],['Unsur dengan nomor atom 8 adalah ...',['Oksigen','Nitrogen','Karbon','Hidrogen']],['Ikatan Na dan Cl pada garam dapur adalah ikatan ...',['Ion','Kovalen','Logam','Hidrogen']],['Organel penghasil energi pada sel adalah ...',['Mitokondria','Ribosom','Lisosom','Badan Golgi']],['Fotosintesis menghasilkan ...',['Glukosa dan oksigen','Karbon dioksida dan air','Protein','Lemak']],['Hukum Newton II dirumuskan ...',['F = m x a','F = m / a','F = a / m','F = m + a']],['pH larutan asam bernilai ...',['kurang dari 7','tepat 7','lebih dari 7','selalu 14']]],
sej:[['Proklamasi kemerdekaan Indonesia dibacakan pada ...',['17 Agustus 1945','1 Juni 1945','28 Oktober 1928','10 November 1945']],['Sumpah Pemuda dicetuskan pada tahun ...',['1928','1945','1908','1966']],['Kerajaan Hindu tertua di Indonesia adalah ...',['Kutai','Majapahit','Sriwijaya','Mataram']],['BPUPKI dibentuk untuk ...',['Menyelidiki usaha persiapan kemerdekaan','Menyusun APBN','Mengatur pemilu','Mengadili penjajah']],['Tokoh yang dijuluki Bapak Pendidikan Nasional adalah ...',['Ki Hajar Dewantara','Soekarno','Mohammad Hatta','R.A. Kartini']],['Perang Diponegoro terjadi pada tahun ...',['1825-1830','1945-1949','1908-1912','1596-1602']]]};
const BANK_NAMA={mtk:'Matematika',bin:'Bahasa Indonesia',big:'Bahasa Inggris',ipa:'IPA',sej:'Sejarah'};
function soal(bank){const r=rng(hash('bank'+bank));let L=[];
 if(bank==='mtk'){const T=[()=>{const a=2+Math.floor(r()*12),b=2+Math.floor(r()*9),c=Math.floor(r()*20);return [`Hasil dari ${a} x ${b} + ${c} adalah ...`,a*b+c]},()=>{const x=2+Math.floor(r()*12),p=2+Math.floor(r()*5),q=Math.floor(r()*15);return [`Jika ${p}x + ${q} = ${p*x+q}, nilai x adalah ...`,x]},()=>{const p=[10,20,25,50][Math.floor(r()*4)],n=[40,80,120,200][Math.floor(r()*4)];return [`${p}% dari ${n} adalah ...`,p*n/100]},()=>{const k=3+Math.floor(r()*12);return [`Akar kuadrat dari ${k*k} adalah ...`,k]},()=>{const a=3+Math.floor(r()*8),d=2+Math.floor(r()*5),n=6+Math.floor(r()*5);return [`Barisan aritmetika dengan suku pertama ${a} dan beda ${d}. Suku ke-${n} adalah ...`,a+(n-1)*d]},()=>{const p=4+Math.floor(r()*12),l=2+Math.floor(r()*8);return [`Luas persegi panjang dengan panjang ${p} cm dan lebar ${l} cm adalah ... cm2`,p*l]},()=>{const a=2+Math.floor(r()*6);return [`Nilai dari ${a}^3 adalah ...`,a**3]},()=>{const a=[10,12,14,16,18],b=Math.floor(r()*5);const v=[a[b],a[(b+1)%5],a[(b+2)%5]];return [`Rata-rata dari ${v[0]}, ${v[1]}, dan ${v[2]} dikali 3 adalah ...`,v[0]+v[1]+v[2]]},()=>{const k=2+Math.floor(r()*8);return [`Keliling persegi dengan sisi ${k} cm adalah ... cm`,4*k]},()=>{const x=3+Math.floor(r()*9);return [`Jika f(x) = 2x + 1, maka f(${x}) adalah ...`,2*x+1]}];
  L=T.map(f=>{const [q,a]=f();const ds=new Set();while(ds.size<3){const d=a+[-3,-2,-1,1,2,3,5][Math.floor(r()*7)];if(d!==a&&d>0)ds.add(d)}return{q,o:[a,...ds].map(String),a:0}})}
 else L=(HW[bank]||[]).map(([q,o])=>({q,o:o.slice(),a:0}));
 return L.map(x=>{const ans=x.o[x.a],o=x.o.slice();for(let i=o.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return{q:x.q,o,a:o.indexOf(ans)}})}
SW.S.soal=soal;SW.S.BANK_NAMA=BANK_NAMA;
const uTime=e=>new Date(`${e.tgl}T${e.jam}:00+07:00`).getTime();
const uState=e=>{if(e.status==='buka')return 'buka';if(e.status==='tutup')return 'tutup';const n=Date.now(),s=uTime(e);return n<s?'belum':n<=s+e.dur*60000?'buka':'selesai'};
const uPill=e=>{const s=uState(e);return `<span class="pill ${s==='buka'?'ok':s==='belum'?'':'warn'}">${{buka:'Dibuka',belum:'Belum dimulai',tutup:'Ditutup',selesai:'Selesai'}[s]}</span>`};
const uTgl=e=>`${tgl(e.tgl)}, ${e.jam} WIB`;
SW.S.uState=uState;SW.S.uPill=uPill;SW.S.uTgl=uTgl;
/* ---------- OSIS & survei ---------- */
const osisK=()=>{const c=D.siswa.filter(s=>s.angkatan===2025),idx=[[10,60],[110,160],[210,260]];return ST.osis.kandidat.map((k,i)=>({...k,ketua:c[idx[i][0]],wakil:c[idx[i][1]]}))};
const osisHasil=()=>{const o=ST.osis,r={...o.base};for(const n of Object.values(o.votes))r[n]=(r[n]||0)+1;return r};
const sTotal=()=>{const b=ST.survei.base,n=Object.keys(ST.surveiResp).length;return b.n+n};
const sHasil=()=>{const S=ST.survei,b=S.base,res=Object.values(ST.surveiResp),out={};
 for(const q of S.q){if(q.t==='rating'){const loc=res.map(r=>+r[q.id]).filter(x=>x),bn=b.avg[q.id]===undefined?0:b.n;out[q.id]={avg:((b.avg[q.id]||0)*bn+loc.reduce((a,x)=>a+x,0))/Math.max(1,bn+loc.length),n:bn+loc.length}}
  else if(q.t==='pilih'){const c={...(b.pilih[q.id]||{})};res.forEach(r=>{if(r[q.id])c[r[q.id]]=(c[r[q.id]]||0)+1});out[q.id]=c}
  else out[q.id]=res.map(r=>r[q.id]).filter(Boolean)}return out};
SW.S.osisK=osisK;SW.S.osisHasil=osisHasil;SW.S.sHasil=sHasil;SW.S.sTotal=sTotal;
const barRow=(l,n,t,cls='')=>`<div style="display:grid;grid-template-columns:minmax(120px,200px) 1fr 70px;gap:10px;align-items:center;margin:6px 0"><span>${l}</span><div class="bar ${cls}"><i style="width:${pct(n,Math.max(1,t))}%"></i></div><b class="num">${n} (${pct(n,Math.max(1,t))}%)</b></div>`;
SW.S.barRow=barRow;
/* ---------- gerbang PIN (nama + PIN) ---------- */
function gate(judul,desc,cb){const u=cur();
 SW.modal(`<div class="top"><div><h3>${esc(judul)}</h3><span class="mini">${esc(desc)}</span></div><button class="x" aria-label="Tutup">&times;</button></div><div class="frm" style="grid-template-columns:1fr">${field('gn','Nama lengkap (kode)','', 'text','autocomplete="off"')}${field('gp','PIN','','password','inputmode="numeric" autocomplete="off"')}</div><p id="ge" style="color:var(--bad);margin:10px 0 0"></p><p style="margin:14px 0 0"><button class="btn alt" id="gok">Verifikasi dan mulai</button></p>`);
 const go=()=>{const n=$('#gn').value.trim().toLowerCase(),p=$('#gp').value.trim();
  if(SRV){jx('verify',{t:TOKEN,name:n,pin:p}).then(j=>{if(!j.ok){$('#ge').textContent=j.error||'Nama atau PIN tidak cocok.';return}$('#modal').innerHTML='';cb()});return}
  if(n!==u.n.toLowerCase()||H(u.u,p)!==pinOf(u)){$('#ge').textContent='Nama atau PIN tidak cocok dengan akun yang sedang masuk.';return}
  $('#modal').innerHTML='';cb()};
 $('#gok').onclick=go;$('#gp').onkeydown=e=>{if(e.key==='Enter')go()};$('#gn').focus()}
SW.S.gate=gate;
/* ---------- login ---------- */
SW.R.login=()=>{const f=FLASH;FLASH='';
 return head('Masuk SIM','Satu pintu untuk siswa, guru, petugas inventaris, pengelola, dan admin.','Masuk')+`<div class="two"><div class="card"><h3>Masuk</h3>${f?`<div class="notice">${esc(f)}</div>`:''}<form id="lf" class="frm" style="grid-template-columns:1fr">${field('lu','Nama lengkap atau username','','text','autocomplete="username"')}${field('lp','PIN atau kata sandi','','password','autocomplete="current-password"')}<button class="btn alt" style="align-self:auto">Masuk</button></form><p id="le" style="color:var(--bad)"></p></div>
 <div class="prose"><h3>Petunjuk masuk</h3><ul>${SRV?'<li><b>Siswa:</b> nama lengkap (atau NIS). Kata sandi = nama depan, huruf kecil (contoh: Alvin Nugroho, sandi alvin).</li><li><b>Guru:</b> nama (atau ID seperti GR-001). Kata sandi = nama depan, huruf kecil.</li><li><b>Petugas inventaris, pengelola, dan admin:</b> username. Kata sandi sama dengan username.</li>':'<li><b>Siswa:</b> nama lengkap (atau NIS) dan PIN 6 angka. Akun tersedia untuk 840 siswa tahun ajaran 2026/2027.</li><li><b>Guru:</b> nama (atau ID seperti GR-001) dan PIN 8 angka.</li><li><b>Petugas inventaris:</b> username dan PIN 8 angka.</li><li><b>Pengelola dan admin:</b> username dan kata sandi.</li>'}</ul><p>Setelah masuk, Anda diarahkan ke halaman sesuai peran. Halaman informasi sekolah tetap terbuka untuk umum.</p>${SRV?'<div class="notice">Mode server: akun, nilai, pembayaran, dan pengaturan admin tersimpan di server dan terlihat oleh semua pengguna. Data pada situs ini tetap data contoh rekaan.</div>':'<div class="notice">Ini demo statis. Siapa pun yang membuka berkas situs dapat membaca kodenya, jadi jangan pakai untuk data sungguhan. Keamanan sebenarnya dibangun di server.</div>'}</div></div>`};
SW.INIT.login=()=>{$('#lf').onsubmit=e=>{e.preventDefault();const q=$('#lu').value.trim().toLowerCase(),p=$('#lp').value.trim(),a=IDX[q],er=$('#le');
 if(SRV){er.textContent='Memeriksa...';jx('login',{id:q,pin:p}).then(j=>{if(!j.ok){er.textContent=j.error||'Gagal masuk.';return}
  setTok(j.t);setAcc(j.acc);setSess(ak(j.acc));reindex();pull().then(()=>{log('Masuk');location.hash=ROLE_HOME[j.acc.r];SW.route()})});return}
 if(!a||H(a.u,p)!==pinOf(a)){er.textContent='Nama/username atau PIN salah.';return}
 if(ST.off[ak(a)]){er.textContent='Akun ini dinonaktifkan. Hubungi admin.';return}
 setSess(ak(a));log('Masuk');location.hash=ROLE_HOME[a.r];SW.route()}};
/* ---------- halaman publik baru ---------- */
SW.R.akademik=()=>{const pub=D.kelas.filter(k=>raporPub(k.kelas)).length;
 return head('Akademik dan E-Rapor','Nilai, rapor, dan jadwal ujian dalam satu sistem.','Layanan')+`<section class="prose" style="max-width:none;margin-bottom:16px"><h3>Tentang layanan akademik</h3><p>Guru memasukkan nilai tiap mata pelajaran melalui akun masing-masing. Wali kelas memantau kehadiran dan catatan siswa, sedangkan pengelola akademik menetapkan kapan e-rapor dibuka. Siswa melihat e-rapor, rata-rata, peringkat kelas, dan deskripsi capaian setelah masuk dengan akun pribadi. Data nilai bersifat pribadi, jadi tidak ditampilkan di halaman umum.</p><p>Saat ini e-rapor semester ganjil 2026/2027 dibuka untuk ${pub} dari ${D.kelas.length} kelas.</p><p><a class="btn alt" href="#login">Masuk untuk melihat e-rapor</a></p></section><div class="cols3">${[['Siswa','Lihat e-rapor, jadwal ujian, tagihan, dan ikut ujian online.'],['Guru','Isi nilai per kelas, pantau kelas wali, dan lihat jadwal ujian.'],['Pengelola akademik','Buka atau tutup e-rapor per kelas dan koreksi nilai.']].map(x=>`<div class="card"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div>`+SW.secs([['Komponen e-rapor','Setiap rapor memuat 17 mata pelajaran, nilai angka, predikat A sampai D, deskripsi capaian, kehadiran, peringkat kelas, dan catatan wali kelas.'],['Skala predikat',['A: 90 sampai 100','B: 80 sampai 89','C: 70 sampai 79','D: di bawah 70']]])};
const sppStat=i=>{const per={},tot={l:0,n:0};D.siswa.forEach(s=>{const p=SW.bills(s)[i].paid,k=per[s.kelas]=per[s.kelas]||{l:0,n:0};k.n++;tot.n++;if(p){k.l++;tot.l++}});return{per,tot}};
SW.S.sppStat=sppStat;
let KB=5;
SW.R.keuangan=()=>{const K=ST.keu,i=KB,st=sppStat(i),bl=['Juli 2026','Agustus 2026','September 2026','Oktober 2026','November 2026','Desember 2026','Januari 2027','Februari 2027','Maret 2027','April 2027','Mei 2027','Juni 2027'];
 const rowsK=D.kelas.map(k=>{const x=st.per[k.kelas]||{l:0,n:35},p=pct(x.l,Math.max(1,x.n));return `<tr style="cursor:default"><td>${k.kelas}</td><td class="num">${x.l}/${x.n}</td><td style="min-width:160px"><div class="bar ${p>=80?'ok':'warn'}"><i style="width:${p}%"></i></div></td><td class="num">${p}%</td></tr>`}).join('');
 const bil=SW.bills(D.siswa[0]).map((x,j)=>[x.n,j,x.due]).filter(x=>x[2]!==false).map(([n,j])=>{let l=0;D.siswa.forEach(s=>{if(SW.bills(s)[j].paid)l++});return [n,l,D.siswa.length]});
 const tg=D.siswa.length*K.tarif,pn=st.tot.l*K.tarif;
 const ang=K.anggaran.reduce((a,x)=>[a[0]+x[1],a[1]+x[2]],[0,0]);
 return head('Keuangan Sekolah','Laporan terbuka: tingkat pembayaran SPP, anggaran, dan sumber dana.','Layanan')+`<section class="prose" style="max-width:none;margin-bottom:16px"><h3>Tentang laporan keuangan</h3><p>Halaman ini menampilkan ringkasan keuangan SMA Swaspana yang diperbarui pengelola keuangan. Angka tingkat pembayaran dihitung langsung dari catatan pembayaran siswa, tanpa menampilkan nama siswa. Laporan terakhir diperbarui ${esc(K.updated)}, dengan periode ${esc(K.bulan)}. Anggaran dan sumber dana mengikuti rencana kegiatan dan anggaran sekolah yang disetujui rapat komite. Seluruh angka adalah contoh fiktif.</p></section>
 ${K.tampil.spp?`<div class="tools"><label for="kb"><b>Bulan SPP:</b></label><select id="kb">${bl.map((b,j)=>`<option value="${j}"${j===i?' selected':''}>${b}</option>`).join('')}</select></div>
 <div class="kpi"><div class="stat"><div><b>${pct(st.tot.l,st.tot.n)}%</b><span>siswa sudah bayar SPP ${bl[i]}</span></div></div><div class="stat"><div><b>${st.tot.l}</b><span>siswa lunas dari ${st.tot.n}</span></div></div><div class="stat"><div><b>${rp(pn)}</b><span>diterima dari target ${rp(tg)}</span></div></div><div class="stat"><div><b>${rp(K.tarif)}</b><span>tarif SPP per bulan</span></div></div></div>
 <div class="two"><div><h3 style="margin-bottom:8px">Tingkat pembayaran per kelas</h3><div class="tblw" style="max-height:460px;overflow:auto"><table style="min-width:0"><thead><tr><th>Kelas</th><th class="num">Lunas</th><th>Progres</th><th class="num">%</th></tr></thead><tbody>${rowsK}</tbody></table></div></div><div><h3 style="margin-bottom:8px">Semua jenis tagihan</h3><div class="card">${bil.map(b=>barRow(b[0],b[1],b[2],'ok')).join('')}</div></div></div>`:'<div class="notice">Bagian pembayaran SPP sedang tidak ditampilkan.</div>'}
 ${K.tampil.anggaran?`<div class="sec"><h2>Anggaran dan realisasi</h2><div class="tblw"><table style="min-width:520px"><thead><tr><th>Pos</th><th class="num">Pagu</th><th class="num">Realisasi</th><th>Serapan</th></tr></thead><tbody>${K.anggaran.map(a=>`<tr style="cursor:default"><td>${esc(a[0])}</td><td class="num">${rp(+a[1])}</td><td class="num">${rp(+a[2])}</td><td style="min-width:140px"><div class="bar"><i style="width:${Math.min(100,pct(a[2],Math.max(1,a[1])))}%"></i></div></td></tr>`).join('')}<tr style="cursor:default"><td><b>Total</b></td><td class="num"><b>${rp(ang[0])}</b></td><td class="num"><b>${rp(ang[1])}</b></td><td><b>${pct(ang[1],Math.max(1,ang[0]))}%</b></td></tr></tbody></table></div></div>`:''}
 ${K.tampil.sumber?`<div class="sec"><h2>Sumber dana</h2><div class="card">${(()=>{const L=K.sumber.concat([['SPP dan iuran siswa',tg*12]]),t=L.reduce((a,x)=>a+ +x[1],0);return L.map(x=>barRow(esc(x[0])+' '+rp(+x[1]),+x[1],t)).join('')})()}</div></div>`:''}`};
SW.INIT.keuangan=()=>{const s=$('#kb');if(s)s.onchange=()=>{KB=+s.value;SW.route()}};
SW.R.ujian=()=>head('Ujian Online','Jadwal ujian dan cara mengikuti ujian berbasis komputer.','Layanan')+`<section class="prose" style="max-width:none;margin-bottom:16px"><h3>Tentang ujian online</h3><p>Penilaian akhir semester ganjil 2026/2027 dilaksanakan secara daring. Siswa masuk dengan akun pribadi, lalu sebelum ujian dimulai memasukkan <b>nama lengkap sebagai kode</b> dan <b>PIN</b> untuk verifikasi. Soal dan pilihan jawaban diacak, waktu berjalan otomatis, dan nilai langsung tersimpan. Jadwal diatur oleh pengelola ujian dan dapat dibuka atau ditutup manual. Hanya siswa yang bersekolah di SMA Swaspana tahun ini yang memiliki akun.</p><p><a class="btn alt" href="#login">Masuk untuk mengikuti ujian</a></p></section><div class="tblw"><table><thead><tr><th>Ujian</th><th>Tingkat</th><th>Waktu</th><th class="num">Durasi</th><th>Status</th></tr></thead><tbody>${ST.ujian.map(e=>`<tr style="cursor:default"><td><b>${esc(e.judul)}</b></td><td>${esc(e.tingkat)}</td><td>${uTgl(e)}</td><td class="num">${e.dur} menit</td><td>${uPill(e)}</td></tr>`).join('')}</tbody></table></div>`+SW.secs(SW.PG.cbt.s);
SW.R.cbt=SW.R.ujian;
SW.R.survei=()=>{const S=ST.survei,O=ST.osis,K=osisK();
 return head('Survei dan Pemilihan OSIS','Suara siswa untuk sekolah yang lebih baik.','Layanan')+`<section class="prose" style="max-width:none;margin-bottom:16px"><h3>Tentang survei dan pemilihan</h3><p>Survei dan pemilihan ketua OSIS dilakukan secara daring dan rahasia. Setiap siswa aktif hanya dapat mengisi satu kali. Sebelum mengisi, siswa memasukkan nama lengkap sebagai kode dan PIN akun. Pengelola ujian dan kesiswaan membuka atau menutup kegiatan dan menentukan kapan hasil diumumkan.</p><p>Status survei: <span class="pill ${S.buka?'ok':'warn'}">${S.buka?'Dibuka':'Ditutup'}</span> &nbsp; Status pemilihan OSIS: <span class="pill ${O.buka?'ok':'warn'}">${O.buka?'Dibuka':'Ditutup'}</span></p><p><a class="btn alt" href="#login">Masuk untuk mengisi atau memilih</a></p></section>
 <div class="sec"><h2>Calon Ketua dan Wakil OSIS 2027</h2><div class="cols3">${K.map(k=>`<div class="card"><span class="pill">Nomor urut ${k.no}</span><div style="display:flex;gap:10px;margin:12px 0">${av(54)}${av(54)}</div><h3 style="font-size:16px">${esc(k.ketua.nama)}<br><small style="color:var(--muted);font-weight:600">dan ${esc(k.wakil.nama)}</small></h3><p><b>Visi:</b> ${esc(k.visi)}</p><ul style="margin:0;padding-left:20px">${k.misi.map(m=>`<li>${esc(m)}</li>`).join('')}</ul></div>`).join('')}</div></div>
 ${O.umumkan?`<div class="sec"><h2>Hasil pemilihan</h2><div class="card">${(()=>{const r=osisHasil(),t=Object.values(r).reduce((a,x)=>a+x,0);return K.map(k=>barRow('No. '+k.no+' '+esc(k.ketua.nama.split(' ')[0]),r[k.no]||0,t,'ok')).join('')+`<p class="mini">Partisipasi ${pct(t,D.siswa.length)}% dari ${D.siswa.length} siswa.</p>`})()}</div></div>`:'<div class="notice">Hasil pemilihan belum diumumkan.</div>'}`};
/* ---------- inventaris publik ---------- */
SW.R.inventaris=()=>{const I=(ST.inv||D.inventaris),it=I.item,sum=f=>it.reduce((a,x)=>a+f(x),0),tot=sum(x=>x.qty),baik=sum(x=>x.baik),rr=sum(x=>x.rr),rb=sum(x=>x.rb);
 const kat={};it.forEach(x=>kat[x.kat]=(kat[x.kat]||0)+x.qty);
 return head('Inventaris dan Aset','Ringkasan aset sekolah per kategori dan kondisi.','Layanan')+`<section class="prose" style="max-width:none;margin-bottom:16px"><h3>Tentang pengelolaan aset</h3><p>Setiap barang sekolah memiliki kode aset, lokasi ruangan, kondisi, tahun perolehan, sumber dana, dan <b>penanggung jawab ruangan</b>. Petugas inventaris memperbarui kondisi, memindahkan barang antar ruangan (mutasi), mencatat peminjaman, dan mencatat pemeliharaan. Halaman umum hanya menampilkan ringkasan. Daftar rinci barang hanya dapat dibuka petugas inventaris dan admin.</p><p><a class="btn alt" href="#login">Masuk sebagai petugas inventaris</a></p></section><div class="kpi"><div class="stat"><div><b>${it.length}</b><span>jenis barang tercatat</span></div></div><div class="stat"><div><b>${tot.toLocaleString('id-ID')}</b><span>total unit</span></div></div><div class="stat"><div><b>${pct(baik,tot)}%</b><span>dalam kondisi baik</span></div></div><div class="stat"><div><b>${I.ruang.length}</b><span>ruangan dengan penanggung jawab</span></div></div></div><div class="two"><div class="card"><h3>Per kategori</h3>${Object.entries(kat).sort((a,b)=>b[1]-a[1]).map(([k,v])=>barRow(k,v,tot)).join('')}</div><div class="card"><h3>Per kondisi</h3>${barRow('Baik',baik,tot,'ok')}${barRow('Rusak ringan',rr,tot,'warn')}${barRow('Rusak berat',rb,tot,'warn')}</div></div>`};
/* ---------- area siswa ---------- */
let STAB='home';
function panelShell(title,lead,cat,tabs,keyName){return head(title,lead,cat)+`<div class="ptabs" id="pt">${tabs.map(t=>`<button data-t="${t[0]}">${t[1]}</button>`).join('')}</div><div id="pc"></div>`}
function bindTabs(tabs,get,set){const show=()=>{document.querySelectorAll('#pt button').forEach(b=>b.classList.toggle('on',b.dataset.t===get()));const t=tabs.find(x=>x[0]===get())||tabs[0];t[2]($('#pc'))};document.querySelectorAll('#pt button').forEach(b=>b.onclick=()=>{set(b.dataset.t);show()});show();return show}
const myUjian=s=>ST.ujian;
const TABS_S=[
['home','Beranda',h=>{const u=cur(),s=siswaOf(u),k=D.kelas.find(c=>c.kelas===s.kelas),w=SW.gById(k.wali),b=SW.bills(s).filter(x=>!x.paid&&x.due!==false).reduce((a,x)=>a+x.a,0),ex=ST.ujian.filter(e=>uState(e)==='buka').length;
 h.innerHTML=`<div class="two"><div class="prose" style="max-width:none"><div style="display:flex;gap:14px;align-items:center;margin-bottom:12px">${av(64)}<div><h3 style="margin:0">${esc(s.nama)}</h3><span class="mini">NIS ${s.nis} &middot; Kelas ${s.kelas}</span></div></div>${kv([['Wali kelas',esc(w.nama)],['Kehadiran',SW.hadir(s)+'%'],['Rata-rata nilai',avg(s).toFixed(1)],['Tagihan belum dibayar',rp(b)],['Ujian dibuka sekarang',ex+' ujian']])}</div><div class="card"><h3>Pengumuman</h3>${ST.news.map(n=>`<p style="margin:0 0 8px"><span class="pill">${esc(n[1])}</span> ${esc(n[0])}</p>`).join('')}</div></div>`}],
['rapor','E-Rapor',h=>{const s=siswaOf(cur());h.innerHTML=raporPub(s.kelas)?raporHTML(s):'<div class="notice">E-rapor kelas Anda belum dibuka oleh pengelola akademik.</div>'}],
['tagihan','Tagihan',h=>{const s=siswaOf(cur()),b=SW.bills(s);h.innerHTML=`<div class="tblw"><table style="min-width:0"><thead><tr><th>Tagihan</th><th class="num">Jumlah</th><th>Status</th></tr></thead><tbody>${b.map(x=>`<tr style="cursor:default"><td>${x.n}</td><td class="num">${rp(x.a)}</td><td><span class="pill ${x.paid?'ok':x.due===false?'':'warn'}">${x.paid?'Lunas':x.due===false?'Belum jatuh tempo':'Belum'}</span></td></tr>`).join('')}</tbody></table></div><p><a class="btn alt" href="#pembayaran">Bayar lewat Pembayaran Digital</a></p>`}],
['ujian','Ujian',h=>{const s=siswaOf(cur());
 h.innerHTML=`<div class="tblw"><table><thead><tr><th>Ujian</th><th>Waktu</th><th class="num">Durasi</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${ST.ujian.map(e=>{const r=ST.hasil[s.nis+'|'+e.id],st=uState(e);return `<tr style="cursor:default"><td><b>${esc(e.judul)}</b></td><td>${uTgl(e)}</td><td class="num">${e.dur} menit</td><td>${uPill(e)}</td><td>${r?`<span class="pill ok">Selesai${e.hasil?': '+r.skor:''}</span>`:st==='buka'?`<button class="btn sm" data-u="${e.id}">Mulai ujian</button>`:'-'}</td></tr>`}).join('')}</tbody></table></div><p class="mini">Sebelum mulai, Anda diminta memasukkan nama lengkap dan PIN.</p>`;
 h.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const e=ST.ujian.find(x=>x.id===b.dataset.u);gate(e.judul,'Masukkan nama lengkap dan PIN untuk memulai.',()=>runUjian(e,h))})}],
['survei','Survei dan OSIS',h=>surveiOsis(h)],
['akun','Akun',h=>akunSaya(h)]];
function runUjian(e,h){const s=siswaOf(cur()),Q=soal(e.bank),end=Date.now()+e.dur*60000;
 h.innerHTML=`<div class="timer" id="tm">--:--</div> <b>${esc(e.judul)}</b> <span class="mini">${Q.length} soal. Jangan tutup halaman.</span><form id="uf">${Q.map((q,i)=>`<div class="q"><b>${i+1}. ${esc(q.q)}</b>${q.o.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"> ${esc(o)}</label>`).join('')}</div>`).join('')}<button class="btn alt" type="submit">Kirim jawaban</button></form>`;
 let done=false;const fin=()=>{if(done)return;done=true;clearInterval(window.__tm);window.__tm=null;let b=0;Q.forEach((q,i)=>{const v=document.querySelector(`input[name=q${i}]:checked`);if(v&&+v.value===q.a)b++});const sk=Math.round(b*100/Q.length);ST.hasil[s.nis+'|'+e.id]={skor:sk,benar:b,total:Q.length,t:Date.now()};save();log('Selesai ujian '+e.judul);h.innerHTML=`<div class="prose"><h3>Jawaban terkirim</h3><p>${e.hasil?`Nilai Anda <b style="font-size:28px">${sk}</b> (${b} benar dari ${Q.length} soal).`:'Hasil ujian akan diumumkan oleh guru.'}</p></div>`};
 window.__tm=setInterval(()=>{const L=Math.max(0,end-Date.now());$('#tm')&&($('#tm').textContent=String(Math.floor(L/60000)).padStart(2,'0')+':'+String(Math.floor(L%60000/1000)).padStart(2,'0'));if(L<=0)fin()},500);
 $('#uf').onsubmit=ev=>{ev.preventDefault();fin()}}
function surveiOsis(h){const u=cur(),s=siswaOf(u),S=ST.survei,O=ST.osis,done=ST.surveiResp[s.nis],voted=O.votes[s.nis],K=osisK();
 h.innerHTML=`<div class="two"><div class="card"><h3>${esc(S.judul)}</h3><p>${esc(S.desc)}</p>${done?'<div class="notice" style="background:var(--ok-bg);color:var(--ok)">Anda sudah mengisi survei. Terima kasih.</div>':!S.buka?'<div class="notice">Survei sedang ditutup.</div>':`<button class="btn alt" id="sv">Isi survei</button>`}</div>
 <div class="card"><h3>Pemilihan Ketua OSIS 2027</h3>${voted?`<div class="notice" style="background:var(--ok-bg);color:var(--ok)">Suara Anda untuk nomor urut ${voted} sudah tercatat.</div>`:!O.buka?'<div class="notice">Pemilihan sedang ditutup.</div>':`<div class="picks">${K.map(k=>`<button data-k="${k.no}">${av(36)}<span><b>No. ${k.no}: ${esc(k.ketua.nama)}</b><small>dan ${esc(k.wakil.nama)}</small></span></button>`).join('')}</div>`}</div></div><div id="sf"></div>`;
 const sv=$('#sv');if(sv)sv.onclick=()=>gate('Survei','Masukkan nama lengkap dan PIN.',()=>{$('#sf').innerHTML=`<form id="svf" class="prose" style="max-width:none;margin-top:16px"><h3>${esc(S.judul)}</h3>${S.q.map(q=>`<div class="q"><b>${esc(q.q)}</b>${q.t==='rating'?[1,2,3,4,5].map(n=>`<label style="display:inline-flex;margin-right:12px"><input type="radio" name="${q.id}" value="${n}"> ${n}</label>`).join('')+'<div class="mini">1 = sangat kurang, 5 = sangat baik</div>':q.t==='pilih'?q.o.map(o=>`<label><input type="radio" name="${q.id}" value="${esc(o)}"> ${esc(o)}</label>`).join(''):`<textarea class="cell" name="${q.id}" rows="3"></textarea>`}</div>`).join('')}<button class="btn alt">Kirim survei</button></form>`;
  $('#svf').onsubmit=e=>{e.preventDefault();const r={};S.q.forEach(q=>{const el=$('#svf [name='+q.id+']');if(q.t==='teks')r[q.id]=el.value.trim();else{const c=document.querySelector(`#svf [name=${q.id}]:checked`);if(c)r[q.id]=q.t==='rating'?+c.value:c.value}});ST.surveiResp[s.nis]=r;save();log('Mengisi survei');toast('Survei terkirim');surveiOsis(h)}});
 h.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>gate('Pemilihan OSIS','Suara Anda rahasia. Masukkan nama lengkap dan PIN.',()=>{O.votes[s.nis]=+b.dataset.k;save();log('Memilih OSIS');toast('Suara tercatat');surveiOsis(h)}))}
function akunSaya(h){const u=cur();
 h.innerHTML=`<div class="two"><div class="card"><h3>Ubah PIN</h3><div class="frm" style="grid-template-columns:1fr">${field('pl','PIN lama','','password')}${field('pb','PIN baru (6 sampai 12 karakter)','','password')}<button class="btn alt" id="ps" style="align-self:auto">Simpan PIN</button></div><p id="pm" class="mini"></p></div><div class="card"><h3>Akun</h3>${kv([['Peran',ROLE_LBL[u.r]],['Username',u.u],['Nama',esc(u.n)]])}</div></div>`;
 $('#ps').onclick=()=>{const l=$('#pl').value,b=$('#pb').value;if(SRV){jx('chpin',{t:TOKEN,old:l,new:b}).then(j=>{if(!j.ok){$('#pm').textContent=j.error;return}log('Mengubah PIN');toast('PIN diperbarui');$('#pl').value=$('#pb').value=''});return}if(H(u.u,l)!==pinOf(u)){$('#pm').textContent='PIN lama salah.';return}if(b.length<6||b.length>12){$('#pm').textContent='PIN baru 6 sampai 12 karakter.';return}ST.pins[ak(u)]=H(u.u,b);save();log('Mengubah PIN');toast('PIN diperbarui');$('#pl').value=$('#pb').value=''}}
SW.S.akunSaya=akunSaya;
SW.R['area-siswa']=()=>panelShell('Area Siswa','Rapor, tagihan, ujian, survei, dan pemilihan OSIS Anda.','Siswa',TABS_S);
SW.INIT['area-siswa']=()=>bindTabs(TABS_S,()=>STAB,v=>STAB=v);
/* ---------- area guru ---------- */
let GTAB='home',GK='',GM='';
const diampu=g=>{const ks=D.kelas.map(k=>k.kelas),h=hash(g.id),r=[];for(let i=0;i<3;i++){const k=ks[(h+i*7)%ks.length];if(!r.includes(k))r.push(k)}const w=D.kelas.find(c=>c.wali===g.id);if(w&&!r.includes(w.kelas))r.unshift(w.kelas);return r};
SW.S.diampu=diampu;
const TABS_G=[
['home','Beranda',h=>{const g=guruOf(cur()),ks=diampu(g),w=D.kelas.find(c=>c.wali===g.id),DAYS=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
 h.innerHTML=`<div class="two"><div class="prose" style="max-width:none"><div style="display:flex;gap:14px;align-items:center;margin-bottom:12px">${av(64)}<div><h3 style="margin:0">${esc(g.nama)}</h3><span class="mini">${g.id} &middot; ${g.mapel}</span></div></div>${kv([['Status',g.status],['Kelas diampu',ks.join(', ')],['Wali kelas',w?w.kelas:'-'],['Jam mengajar',g.jam+' jam/minggu']])}</div><div class="card"><h3>Jadwal mengajar pekan ini</h3>${tbl([['Hari','Jam','Kelas']].concat(ks.flatMap((k,i)=>[[DAYS[(hash(g.id)+i)%6],'07:30 - 09:00',k],[DAYS[(hash(g.id)+i+2)%6],'09:15 - 10:45',k]])))}</div></div>`}],
['nilai','Input nilai',h=>{const g=guruOf(cur()),ks=diampu(g);GK=GK||ks[0];GM=g.mapel;const MP=MR.includes(g.mapel)?g.mapel:null;
 if(!MP){h.innerHTML='<div class="notice">Mata pelajaran Anda tidak memiliki nilai rapor di sistem ini.</div>';return}
 const sw=D.siswa.filter(s=>s.kelas===GK);
 h.innerHTML=`<div class="tools"><label>Kelas <select id="gk" class="cell" style="width:auto">${opt(ks,GK)}</select></label><span class="mini">Mapel: <b>${MP}</b>. Nilai tersimpan di peramban ini.</span></div><div class="tblw"><table style="min-width:420px"><thead><tr><th>NIS</th><th>Nama</th><th class="num">Nilai (0-100)</th><th>Predikat</th></tr></thead><tbody>${sw.map(s=>`<tr style="cursor:default"><td>${s.nis}</td><td>${esc(s.nama)}</td><td class="num"><input class="cell" style="width:90px" type="number" min="0" max="100" data-n="${s.nis}" value="${nilai(s,MP)}"></td><td>${pred(nilai(s,MP))}</td></tr>`).join('')}</tbody></table></div><p><button class="btn alt" id="gs">Simpan semua nilai</button></p>`;
 $('#gk').onchange=e=>{GK=e.target.value;TABS_G[1][2](h)};
 $('#gs').onclick=()=>{h.querySelectorAll('[data-n]').forEach(i=>{const v=Math.max(0,Math.min(100,Math.round(+i.value)));(ST.nilai[i.dataset.n]=ST.nilai[i.dataset.n]||{})[MP]=v});save();log(`Input nilai ${MP} kelas ${GK}`);toast('Nilai tersimpan');TABS_G[1][2](h)}}],
['wali','Wali kelas',h=>{const g=guruOf(cur()),w=D.kelas.find(c=>c.wali===g.id);
 if(!w){h.innerHTML='<div class="notice">Anda bukan wali kelas.</div>';return}
 h.innerHTML=`<h3>Kelas ${w.kelas} (${w.ruang})</h3><div class="tblw"><table><thead><tr><th>NIS</th><th>Nama</th><th class="num">Hadir</th><th class="num">Rata-rata</th><th>SPP Des</th></tr></thead><tbody>${D.siswa.filter(s=>s.kelas===w.kelas).map(s=>`<tr style="cursor:default"><td>${s.nis}</td><td>${esc(s.nama)}</td><td class="num">${SW.hadir(s)}%</td><td class="num">${avg(s).toFixed(1)}</td><td><span class="pill ${SW.bills(s)[5].paid?'ok':'warn'}">${SW.bills(s)[5].paid?'Lunas':'Belum'}</span></td></tr>`).join('')}</tbody></table></div>`}],
['ujian','Jadwal ujian',h=>{h.innerHTML=`<div class="tblw"><table><thead><tr><th>Ujian</th><th>Waktu</th><th>Status</th><th class="num">Peserta selesai</th></tr></thead><tbody>${ST.ujian.map(e=>`<tr style="cursor:default"><td><b>${esc(e.judul)}</b></td><td>${uTgl(e)}</td><td>${uPill(e)}</td><td class="num">${Object.keys(ST.hasil).filter(k=>k.endsWith('|'+e.id)).length}</td></tr>`).join('')}</tbody></table></div>`}],
['akun','Akun',h=>akunSaya(h)]];
SW.R['area-guru']=()=>panelShell('Area Guru','Kelas, nilai, wali kelas, dan jadwal ujian.','Guru',TABS_G);
SW.INIT['area-guru']=()=>bindTabs(TABS_G,()=>GTAB,v=>GTAB=v);
/* login lama (masuk) */
SW.R.masuk=SW.R.login;
});
