
export enum ReportType {
  OFFICIAL = 'official', // Template 1: CBCC
  WORKGROUP = 'workgroup', // Template 2: Tổ công tác
  THEMATIC = 'thematic', // Template 3: Chuyên đề
  REGULAR = 'regular' // Template 4: Thường kỳ
}

export interface ReportData {
  // Common
  toCongTac: string;
  ngay: string;
  thang: string;
  nam: string;
  tenChiBo: string;
  hinhThucSinhHoat: string;
  tongSoDV: string;
  soDVCoMat: string;
  tyLe: string;

  // Time fields
  gioBatDau: string;
  phutBatDau: string;
  gioKetThuc: string;
  phutKetThuc: string;
  ngaySinhHoat: string;

  // Template 1 Official specific
  thangSH: string;
  namSH: string;
  tenCBCC: string;
  coQuan: string;
  gioSH: string;
  phutSH: string;
  dvMienSH: string;
  
  // Template 2 Workgroup specific
  thangBaoCao: string;
  namBaoCao: string;
  hoTenNguoiBaoCao: string;
  chucVuDonVi: string;
  tenBiThu: string;
  tenDUVDu: string;
  vangCoLD: string;
  vangKhongLD: string;

  // Template 3/4 specific fields
  tenChuyen_De: string;
  xepLoaiChiBo: string;
  thangTruoc: string;
  thangToi: string;
  quyetDinhNghiQuyet: string;

  // AI Content (Qualitative)
  aiCongTacChuanBi?: string;
  aiDanhGiaThangTruoc?: string;
  aiTrienKhaiThangToi?: string;
  aiYKienThaoLuan?: string;
  aiDanhGiaDieuHanh?: string;
  aiUuDiem?: string;
  aiHanCheNguyenNhan?: string;
  aiKhoKhan?: string;
  aiYKienCaNhan?: string;
  aiKNChiBo?: string;
  aiKNDangUy?: string;
  
  // Template 2 specific qualitative
  noiDungNhanXet?: string;
  danhGiaChatLuong?: string;
  kienNghiCuaChiBo?: string;
  kienNghiCuaDUV?: string;

  // Template 3/4 qualitative
  aiNoiDungChuyenDe?: string;
  aiThaoLuan?: string;
  aiKetLuan?: string;
  aiThongTinThoiSu?: string;
  aiDanhGiaTuTuong?: string;
  aiKQThangTruoc?: string;
  aiPhuongHuongThangToi?: string;
  aiKiemDiemPheBinh?: string;
  aiKetLuanBiThu?: string;
  aiDeXuatKienNghi?: string;
}
