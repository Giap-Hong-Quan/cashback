export const VIETNAM_BANKS = [
  { code: 'VCB', name: 'Vietcombank — Ngân hàng TMCP Ngoại thương Việt Nam' },
  { code: 'TCB', name: 'Techcombank — Ngân hàng TMCP Kỹ thương Việt Nam' },
  { code: 'MB', name: 'MB Bank — Ngân hàng TMCP Quân đội' },
  { code: 'BIDV', name: 'BIDV — Ngân hàng TMCP Đầu tư và Phát triển Việt Nam' },
  { code: 'CTG', name: 'VietinBank — Ngân hàng TMCP Công thương Việt Nam' },
  { code: 'ACB', name: 'ACB — Ngân hàng TMCP Á Châu' },
  { code: 'TPB', name: 'TPBank — Ngân hàng TMCP Tiên Phong' },
  { code: 'VPB', name: 'VPBank — Ngân hàng TMCP Việt Nam Thịnh Vượng' },
  { code: 'STB', name: 'Sacombank — Ngân hàng TMCP Sài Gòn Thương Tín' },
  { code: 'AGR', name: 'Agribank — Ngân hàng Nông nghiệp và Phát triển Nông thôn' },
  { code: 'VIB', name: 'VIB — Ngân hàng TMCP Quốc tế Việt Nam' },
  { code: 'HDB', name: 'HDBank — Ngân hàng TMCP Phát triển TP.HCM' },
  { code: 'SHB', name: 'SHB — Ngân hàng TMCP Sài Gòn - Hà Nội' },
  { code: 'MSB', name: 'MSB — Ngân hàng TMCP Hàng Hải Việt Nam' },
  { code: 'OCB', name: 'OCB — Ngân hàng TMCP Phương Đông' },
  { code: 'LPB', name: 'LPBank — Ngân hàng TMCP Lộc Phát Việt Nam' },
  { code: 'EIB', name: 'Eximbank — Ngân hàng TMCP Xuất Nhập Khẩu Việt Nam' },
  { code: 'CAKE', name: 'CAKE by VPBank' },
  { code: 'TIMO', name: 'Timo by BVBank' },
];

export const BANK_BY_CODE = new Map(VIETNAM_BANKS.map((b) => [b.code, b]));
