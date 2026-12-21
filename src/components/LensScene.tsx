import type { Feature } from "@/data/roles";

/**
 * Ilustrasi pandangan lewat lensa untuk setiap skenario. Garis putih = benda di depan pengguna,
 * warna `hl` = sorotan AI. Area gambar 360 x 300.
 */
const line = { fill: "none", stroke: "#fff", strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Kardus isometrik; (x, y) adalah pojok atas tengah. */
function Box({ x, y, s = 1, children }: { x: number; y: number; s?: number; children?: React.ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 60 26 0 52-60 26Z" fill="#c99a63" />
      <path d="M-60 26 0 52V122L-60 94Z" fill="#b08148" />
      <path d="M60 26 0 52V122L60 94Z" fill="#96693a" />
      <path d="M-32 12 28 39V60L16 55V45L-44 18Z" fill="#e2c79b" opacity=".75" />
      {children}
    </g>
  );
}

/** Label resi di sisi kiri kardus. */
const Label = () => (
  <g>
    <path d="M-50 44-14 60V92L-50 76Z" fill="#fff" />
    <path d="M-45 53-19 64.500M-45 59-28 66.500" stroke="#374151" strokeWidth="2.500" />
    <path d="M-45 66v9M-41 68v9M-38 69v9M-33 71v9M-30 73v9M-25 75v9M-21 77v9" stroke="#111827" strokeWidth="1.800" />
  </g>
);

function Tag({ x, y, hl, children, w = 64 }: { x: number; y: number; hl: string; children: React.ReactNode; w?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y="-12" width={w} height="24" rx="12" fill={hl} />
      <text textAnchor="middle" y="4.500" fontSize="12" fontWeight="700" fill="#06141b">{children}</text>
    </g>
  );
}

export default function LensScene({ scene, hl }: { scene: Feature["scene"]; hl: string }) {
  const mark = { fill: "none", stroke: hl, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return (
    <svg viewBox="0 0 360 300" className="h-full w-full" aria-hidden="true" fontFamily="inherit">
      {scene === "sorting" && (
        <>
          {/* tiga jalur konveyor, B disorot */}
          <g {...line} opacity=".4">
            <path d="M20 300 96 70h44L118 300M242 300 220 70h44l76 230" />
          </g>
          <path d="M122 300 150 70h60l28 230Z" fill={hl} opacity=".22" />
          <path d="M122 300 150 70M238 300 210 70" {...mark} />
          <path d="m168 106 12-12 12 12M166 130l14-14 14 14" {...mark} />
          <text x="112" y="58" textAnchor="middle" fontSize="16" fontWeight="600" fill="#fff" opacity=".6">A</text>
          <text x="248" y="58" textAnchor="middle" fontSize="16" fontWeight="600" fill="#fff" opacity=".6">C</text>
          <Tag x={180} y={52} hl={hl} w={72}>Jalur B</Tag>
          <Box x={180} y={158}><Label /></Box>
        </>
      )}
      {scene === "verify" && (
        <>
          <path d="M30 262h300" {...line} opacity=".3" />
          <Box x={180} y={84} s={1.45}><Label /></Box>
          <path d="M100 152v-12h14M166 140h0M100 206v16h14M152 232h14v-14M152 148h14v12" {...mark} />
          <path d="M96 186h74" {...mark} strokeWidth={2} opacity=".8" />
          <Tag x={133} y={116} hl={hl} w={128}>Tidak di manifest</Tag>
        </>
      )}
      {scene === "damage" && (
        <>
          <path d="M30 262h300" {...line} opacity=".3" />
          <Box x={170} y={84} s={1.45}>
            <Label />
            {/* sudut penyok */}
            <path d="M60 26 60 48 46 44 50 34 38 35Z" fill="#4f3316" />
            <path d="m46 44-10 8M50 34l-14-4M46 44l2 14" stroke="#4f3316" strokeWidth="1.800" fill="none" />
          </Box>
          <circle cx="246" cy="136" r="32" {...mark} strokeDasharray="8 7" />
          <Tag x={258} y={84} hl={hl} w={112}>Sudut penyok</Tag>
        </>
      )}
      {scene === "loading" && (
        <>
          {/* bak truk dari pintu belakang */}
          <path d="M40 40h280v212H40ZM110 88h140v104H110ZM40 40l70 48M320 40l-70 48M40 252l70-60M320 252l-70-60" {...line} opacity=".4" />
          <Box x={150} y={110} s={0.55} />
          <Box x={212} y={110} s={0.55} />
          <Box x={96} y={150} s={0.75} />
          <path d="m252 138 46 20v54l-46 22-46-22v-54Z" fill={hl} opacity=".2" />
          <path d="m252 138 46 20v54l-46 22-46-22v-54ZM206 158l46 20 46-20M252 178v56" {...mark} strokeDasharray="7 6" />
          <Tag x={252} y={120} hl={hl} w={104}>Dekat pintu</Tag>
        </>
      )}
      {scene === "picking" && (
        <>
          <path d="M40 40h280v220H40ZM40 113h280M40 187h280M133 40v220M227 40v220" {...line} opacity=".4" />
          {[[86, 54], [180, 54], [274, 54], [86, 127], [274, 127], [86, 200], [180, 200]].map(([x, y]) => (
            <Box key={`${x}-${y}`} x={x} y={y} s={0.44} />
          ))}
          <rect x="133" y="113" width="94" height="74" fill={hl} opacity=".22" />
          <rect x="133" y="113" width="94" height="74" {...mark} />
          <Box x={180} y={125} s={0.46} />
          <Tag x={180} y={102} hl={hl} w={112}>B3 · 2 · 14</Tag>
        </>
      )}
      {scene === "handover" && (
        <>
          {/* pintu rumah */}
          <path d="M214 262V64h96v198M228 262V80h68v182" {...line} opacity=".4" />
          <circle cx="284" cy="176" r="4" fill="#fff" opacity=".5" />
          <path d="M30 262h300" {...line} opacity=".3" />
          <Box x={128} y={112} s={1.15}><Label /></Box>
          <path d="M52 124v-22h22M182 102h22v22M204 240v20h-22M74 260H52v-20" {...mark} />
          <Tag x={128} y={84} hl={hl} w={120}>Alamat cocok</Tag>
        </>
      )}
      {scene === "inspect" && (
        <>
          <path d="M20 262h320M60 262l50-120h130l60 120" {...line} opacity=".35" />
          <Box x={110} y={156} s={0.6} />
          <Box x={158} y={156} s={0.6} />
          <Box x={134} y={118} s={0.6} />
          <rect x="66" y="108" width="136" height="130" rx="10" {...mark} />
          <Tag x={134} y={94} hl={hl} w={112}>1 · Menumpuk</Tag>
          {/* troli */}
          <path d="M250 168v58h56M250 168h-10M262 226v-30h38v30" {...line} />
          <circle cx="262" cy="236" r="6" {...line} /><circle cx="298" cy="236" r="6" {...line} />
          <rect x="230" y="156" width="88" height="94" rx="10" {...mark} />
          <Tag x={274} y={142} hl={hl} w={100}>2 · Troli</Tag>
        </>
      )}
      {scene === "sop" && (
        <>
          {/* mesin press dari depan, langkah SOP disorot */}
          <path d="M20 266h320M96 266V74h168v192M96 74h168" {...line} opacity=".4" />
          <path d="M124 100h112v42H124ZM112 216h136v26H112" {...line} opacity=".5" />
          <path d="M180 142v26" {...line} opacity=".35" strokeDasharray="6 6" />
          <rect x="150" y="180" width="60" height="36" rx="4" fill={hl} opacity=".25" />
          <rect x="150" y="180" width="60" height="36" rx="4" {...mark} />
          <path d="M180 150v18m-9-9 9 9 9-9" {...mark} />
          <Tag x={180} y={46} hl={hl} w={140}>Langkah 3 dari 7</Tag>
        </>
      )}
      {scene === "defect" && (
        <>
          {/* pelat logam di meja inspeksi, retak las disorot */}
          <path d="M30 258h300" {...line} opacity=".3" />
          <path d="M84 118h192v104H84Z" fill="#9aa6b2" opacity=".3" />
          <path d="M84 118h192v104H84Z" {...line} opacity=".55" />
          {[[116, 148], [244, 148], [116, 192], [244, 192]].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="9" {...line} opacity=".45" />
          ))}
          <path d="m152 210 10-26 12 14 10-30 12 20 10-24" {...mark} />
          <circle cx="178" cy="184" r="42" {...mark} strokeDasharray="8 7" />
          <Tag x={178} y={92} hl={hl} w={136}>Retak las 4 mm</Tag>
        </>
      )}
      {scene === "repair" && (
        <>
          {/* unit hidrolik dan manometer, titik rembesan disorot */}
          <path d="M30 258h300" {...line} opacity=".3" />
          <path d="M100 130h116v92H100ZM88 222h144v14H88M86 152h14v48H86" {...line} opacity=".5" />
          <path d="M122 130v92M144 130v92M166 130v92M188 130v92" {...line} opacity=".22" />
          <circle cx="258" cy="168" r="26" {...line} opacity=".5" />
          <path d="m258 168 14-12" {...line} opacity=".7" />
          <circle cx="216" cy="206" r="22" fill={hl} opacity=".2" />
          <circle cx="216" cy="206" r="22" {...mark} strokeDasharray="8 7" />
          <Tag x={258} y={116} hl={hl} w={96}>142 bar</Tag>
          <Tag x={140} y={100} hl={hl} w={148}>Seal silinder bocor</Tag>
        </>
      )}
      {scene === "safety" && (
        <>
          {/* lorong area kerja: tumpahan oli dan apar terhalang */}
          <path d="M20 258h320M70 258 110 128h140l40 130" {...line} opacity=".35" />
          <path d="M276 146h22v46h-22ZM287 146v-8" {...line} opacity=".5" />
          <path d="M232 212h72v28h-72ZM248 212v28M272 212v28M296 212v28" {...line} opacity=".5" />
          <rect x="224" y="136" width="92" height="112" rx="10" {...mark} />
          <Tag x={266} y={122} hl={hl} w={140}>2 · Apar terhalang</Tag>
          <ellipse cx="128" cy="228" rx="56" ry="20" fill={hl} opacity=".22" />
          <ellipse cx="128" cy="228" rx="56" ry="20" {...mark} strokeDasharray="8 7" />
          <Tag x={128} y={184} hl={hl} w={136}>1 · Tumpahan oli</Tag>
        </>
      )}
      {scene === "locate" && (
        <>
          {/* lorong gudang, rute ke rak disorot */}
          <path d="M20 268h320" {...line} opacity=".3" />
          <path d="M26 64v180l92-34V96ZM334 64v180l-92-34V96" {...line} opacity=".4" />
          <path d="m26 124 92 20M26 184l92 14M334 124l-92 20M334 184l-92 14" {...line} opacity=".28" />
          <path d="m242 144 92-20v60l-92 14Z" fill={hl} opacity=".22" />
          <path d="m242 144 92-20v60l-92 14Z" {...mark} />
          <path d="M178 268v-28c0-28 24-44 58-52" {...mark} strokeDasharray="8 7" />
          <path d="m224 176 14 10-16 10" {...mark} />
          <Tag x={262} y={102} hl={hl} w={140}>Rak A3 · baris 2</Tag>
        </>
      )}
      {scene === "count" && (
        <>
          {/* rak dihitung: satu kotak disorot karena jumlahnya beda */}
          <path d="M40 60h280v200H40ZM40 128h280M40 196h280M180 60v200" {...line} opacity=".4" />
          {[[110, 70], [250, 70], [110, 138], [110, 206], [250, 206]].map(([x, y]) => (
            <Box key={`${x}-${y}`} x={x} y={y} s={0.4} />
          ))}
          <rect x="180" y="128" width="140" height="68" fill={hl} opacity=".2" />
          <rect x="180" y="128" width="140" height="68" {...mark} />
          <Box x={250} y={138} s={0.4} />
          <Tag x={250} y={112} hl={hl} w={158}>Fisik 46 · Sistem 48</Tag>
        </>
      )}
      {scene === "restock" && (
        <>
          {/* rak hampir kosong, sisa stok disorot */}
          <path d="M40 72h280v180H40ZM40 132h280M40 192h280M180 72v180" {...line} opacity=".4" />
          <Box x={110} y={82} s={0.38} />
          <Box x={250} y={82} s={0.38} />
          <Box x={110} y={142} s={0.38} />
          <Box x={110} y={202} s={0.38} />
          <rect x="180" y="132" width="140" height="60" fill={hl} opacity=".18" />
          <rect x="180" y="132" width="140" height="60" {...mark} strokeDasharray="8 7" />
          <Box x={214} y={152} s={0.3} />
          <Tag x={250} y={118} hl={hl} w={162}>Sisa 9, minimal 20</Tag>
        </>
      )}
      {scene === "tower" && (
        <>
          {/* menara SST dengan antena sektoral, sambungan flange disorot */}
          <path d="M20 268h320" {...line} opacity=".3" />
          <path d="M118 268 158 44h44l40 224M128 212h104M138 156h84M146 100h68" {...line} opacity=".45" />
          <path d="m128 212 104-56M232 212l-104-56M138 156l84-40M222 156l-84-40" {...line} opacity=".22" />
          <path d="M150 68h-20v34h20ZM210 68h20v34h-20Z" {...line} opacity=".5" />
          <circle cx="180" cy="156" r="32" fill={hl} opacity=".18" />
          <circle cx="180" cy="156" r="32" {...mark} strokeDasharray="8 7" />
          <Tag x={180} y={246} hl={hl} w={172}>Baut flange kendor</Tag>
        </>
      )}
      {scene === "cabinet" && (
        <>
          {/* kabinet perangkat BTS, modul yang mati disorot */}
          <path d="M30 266h300" {...line} opacity=".3" />
          <path d="M96 56h168v200H96Z" {...line} opacity=".45" />
          <path d="M112 76h136v36H112ZM112 124h136v36H112ZM112 172h136v30H112ZM112 212h136v30H112Z" {...line} opacity=".3" />
          <path d="M228 90h12M228 186h12M228 226h12" {...line} opacity=".55" />
          <rect x="112" y="124" width="136" height="36" fill={hl} opacity=".25" />
          <rect x="112" y="124" width="136" height="36" {...mark} />
          <Tag x={180} y={38} hl={hl} w={168}>RRU sektor 2 mati</Tag>
        </>
      )}
      {scene === "power" && (
        <>
          {/* rak baterai dan rectifier, baterai lemah disorot */}
          <path d="M30 266h300" {...line} opacity=".3" />
          <path d="M60 112h240v126H60ZM60 175h240M180 112v126" {...line} opacity=".45" />
          {[[70, 124], [190, 124], [70, 187]].map(([x, y]) => (
            <g key={`${x}-${y}`} {...line} opacity=".35">
              <rect x={x} y={y} width="100" height="40" rx="4" />
              <path d={`M${x + 16} ${y + 20}h22M${x + 62} ${y + 20}h22M${x + 73} ${y + 9}v22`} />
            </g>
          ))}
          <rect x="190" y="187" width="100" height="40" rx="4" fill={hl} opacity=".22" />
          <rect x="190" y="187" width="100" height="40" rx="4" {...mark} />
          <path d="M206 207h22M252 207h22M263 196v22" {...mark} />
          <Tag x={240} y={92} hl={hl} w={150}>Baterai 2 · 46%</Tag>
        </>
      )}
      {scene === "climb" && (
        <>
          {/* rangka menara dari dekat, titik jangkar disorot */}
          <path d="M118 268V40M242 268V40M118 92h124M118 150h124M118 208h124" {...line} opacity=".4" />
          <path d="m118 92 124 58M242 92l-124 58M118 150l124 58M242 150l-124 58" {...line} opacity=".22" />
          <circle cx="242" cy="92" r="22" fill={hl} opacity=".2" />
          <circle cx="242" cy="92" r="22" {...mark} />
          <path d="M242 114v94" {...mark} strokeDasharray="7 6" />
          <Tag x={234} y={50} hl={hl} w={164}>Titik jangkar aman</Tag>
        </>
      )}
    </svg>
  );
}
