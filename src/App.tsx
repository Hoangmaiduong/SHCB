/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Users, 
  Plus, 
  ChevronRight, 
  ChevronLeft, 
  Wand2, 
  Copy, 
  Check, 
  Download,
  Calendar,
  Clock,
  Briefcase,
  User,
  Layout,
  RefreshCw
} from 'lucide-react';
import { ReportType, ReportData } from './types.ts';
import { OFFICIAL_TEMPLATE, WORKGROUP_TEMPLATE, THEMATIC_TEMPLATE, REGULAR_TEMPLATE } from './constants.ts';
import { generateReportContent } from './services/geminiService.ts';

const initialData: ReportData = {
  toCongTac: '',
  ngay: new Date().getDate().toString(),
  thang: (new Date().getMonth() + 1).toString(),
  nam: new Date().getFullYear().toString(),
  tenChiBo: '',
  hinhThucSinhHoat: 'Sinh hoạt định kỳ',
  tongSoDV: '',
  soDVCoMat: '',
  tyLe: '',
  
  thangSH: (new Date().getMonth() + 1).toString(),
  namSH: new Date().getFullYear().toString(),
  tenCBCC: '',
  coQuan: '',
  gioSH: '08',
  phutSH: '00',
  dvMienSH: '0',

  thangBaoCao: (new Date().getMonth() + 1).toString(),
  namBaoCao: new Date().getFullYear().toString(),
  hoTenNguoiBaoCao: '',
  chucVuDonVi: '',
  tenBiThu: '',
  tenDUVDu: '',
  vangCoLD: '0',
  vangKhongLD: '0',

  // Template 3/4
  tenChuyen_De: '',
  xepLoaiChiBo: 'Tốt',
  thangTruoc: (new Date().getMonth()).toString(),
  thangToi: (new Date().getMonth() + 2).toString(),
  quyetDinhNghiQuyet: 'Có',
  gioBatDau: '08',
  phutBatDau: '00',
  gioKetThuc: '10',
  phutKetThuc: '00',
  ngaySinhHoat: ''
};

export default function App() {
  const [step, setStep] = useState(1);
  const [reportType, setReportType] = useState<ReportType | null>(null);
  const [formData, setFormData] = useState<ReportData>(initialData);
  const [isGenerating, setIsGenerating] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const updateField = (field: keyof ReportData, value: string) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      
      // Auto calculate percentage for Template 1/2 if possible
      if (field === 'soDVCoMat' || field === 'tongSoDV') {
        const mat = field === 'soDVCoMat' ? parseInt(value) : parseInt(prev.soDVCoMat);
        const tong = field === 'tongSoDV' ? parseInt(value) : parseInt(prev.tongSoDV);
        if (mat && tong) {
          newData.tyLe = ((mat / tong) * 100).toFixed(1);
        }
      }
      
      return newData;
    });
  };

  const handleGenerateAI = async (field: keyof ReportData, bulletPoints: string) => {
    if (!bulletPoints) return;
    setIsGenerating(prev => ({ ...prev, [field]: true }));
    try {
      const result = await generateReportContent(field, bulletPoints, formData);
      setFormData(prev => ({ ...prev, [field]: result }));
    } finally {
      setIsGenerating(prev => ({ ...prev, [field]: false }));
    }
  };

  const getFinalReport = () => {
    let template = OFFICIAL_TEMPLATE;
    if (reportType === ReportType.WORKGROUP) template = WORKGROUP_TEMPLATE;
    else if (reportType === ReportType.THEMATIC) template = THEMATIC_TEMPLATE;
    else if (reportType === ReportType.REGULAR) template = REGULAR_TEMPLATE;
    
    let report = template;
    Object.entries(formData).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      report = report.replace(new RegExp(placeholder, 'g'), (value as string) || '...');
    });
    return report;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(getFinalReport());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadAsDoc = () => {
    const reportTypeLabel = reportType === ReportType.OFFICIAL ? 'CBCC' : 
                          reportType === ReportType.WORKGROUP ? 'To_Cong_Tac' :
                          reportType === ReportType.THEMATIC ? 'Chuyen_De' : 'Thuong_Ky';
    
    const fileName = `Bao_cao_${reportTypeLabel}_${formData.tenChiBo || 'Tan_Tien'}_T${formData.thangSH || formData.thang}.doc`;
    
    // Header section logic
    const unitName = (reportType === ReportType.REGULAR) ? 'ĐẢNG ỦY PHƯỜNG TÂN TIẾN' : 'ĐẢNG BỘ PHƯỜNG TÂN TIẾN';
    const subUnit = reportType === ReportType.OFFICIAL ? `${formData.toCongTac}` : 
                   reportType === ReportType.WORKGROUP ? `TỔ CÔNG TÁC SỐ ${formData.toCongTac}` :
                   (reportType === ReportType.THEMATIC || reportType === ReportType.REGULAR) ? `CHI BỘ ${formData.tenChiBo}` : '';

    const reportTitle = reportType === ReportType.OFFICIAL ? `BÁO CÁO\nKết quả dự sinh hoạt chi bộ tháng ${formData.thangSH} năm ${formData.namSH}\ncủa cán bộ, công chức các cơ quan tham mưu, giúp việc, MTTQ và các tổ chức chính trị xã hội phường` :
                       reportType === ReportType.WORKGROUP ? `BÁO CÁO \nKết quả dự sinh hoạt với chi bộ cơ sở và chi bộ tổ dân phố, doanh nghiệp\nTháng ${formData.thangBaoCao}/${formData.namBaoCao}` :
                       reportType === ReportType.THEMATIC ? `BÁO CÁO KẾT QUẢ SINH HOẠT CHUYÊN ĐỀ\nTháng ${formData.thangSH}/ ${formData.namSH}` :
                       `BÁO CÁO KẾT QUẢ SINH HOẠT CHI BỘ THƯỜNG KỲ\nTháng ${formData.thangSH}/${formData.namSH}`;

    const dateStr = `Tân Tiến, ngày ${formData.ngay} tháng ${formData.thangSH || formData.thang} năm ${formData.namSH || formData.nam}`;
    const signerTitle = (reportType === ReportType.THEMATIC || reportType === ReportType.REGULAR) ? 'T/M CHI BỘ' : 'NGƯỜI BÁO CÁO';
    const signerName = formData.tenCBCC || formData.hoTenNguoiBaoCao || formData.tenBiThu || 'Đỗ Huy Hoàng';

    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Báo cáo</title>
      <style>
        @page { size: A4; margin: 2cm 2cm 2cm 3cm; }
        body { font-family: 'Times New Roman', Times, serif; font-size: 14pt; line-height: 1.25; }
        .header-table { width: 100%; border-collapse: collapse; margin-bottom: 5px; }
        .header-table td { vertical-align: top; text-align: center; width: 50%; }
        .unit-name { font-weight: normal; text-transform: uppercase; font-size: 13pt; }
        .motto { font-weight: bold; font-size: 13pt; line-height: 1; }
        .date { text-align: right; font-style: italic; font-size: 13pt; margin-top: 10px; padding-right: 10px; }
        .title { text-align: center; font-weight: bold; font-size: 14pt; margin: 20px 0 10px 0; text-transform: uppercase; }
        .subtitle { font-size: 12pt; font-weight: bold; text-transform: none; display: block; margin-top: 5px; }
        .divider { text-align: center; margin-bottom: 20px; font-weight: normal; }
        .content { white-space: pre-wrap; margin-bottom: 40px; text-align: justify; }
        .signature-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        .signature-table td { width: 45%; text-align: center; vertical-align: top; }
        .signer-title { font-weight: bold; text-transform: uppercase; }
        .signer-note { font-weight: normal; font-style: italic; font-size: 12pt; }
        b { font-weight: bold; }
      </style>
      </head>
      <body>
        <table class="header-table">
          <tr>
            <td>
              <div class="unit-name">${unitName}</div>
              <div class="unit-name">${subUnit}</div>
              <div style="margin-top:2px; border-bottom: 1px solid black; width: 40%; margin-left: auto; margin-right: auto;"></div>
            </td>
            <td>
              <div class="motto">ĐẢNG CỘNG SẢN VIỆT NAM</div>
              <div style="margin-top:5px; border-bottom: 1px solid black; width: 50%; margin-left: auto; margin-right: auto;"></div>
            </td>
          </tr>
        </table>
        <div class="date">${dateStr}</div>

        <div class="title">
          ${reportTitle.split('\n').map((line, i) => i === 0 ? `<div>${line}</div>` : `<div class="subtitle">${line}</div>`).join('')}
        </div>
        <div class="divider">-----</div>

        <div class="content">
          ${getFinalReport()
            .split('\n')
            .map(line => {
              if (/^(I|II|III|IV|V)-/.test(line) || /^\d+\./.test(line) || /^\d+\.\d+\./.test(line)) {
                return `<b>${line}</b>`;
              }
              return line;
            })
            .join('<br/>')
          }
        </div>

        <table class="signature-table">
          <tr>
            <td></td>
            <td>
              <div class="signer-title">${signerTitle}</div>
              <div class="signer-note">(Ký, ghi rõ họ tên)</div>
              <div style="height: 100px"></div>
              <div style="font-weight: bold">${signerName}</div>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
    
    const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-950 font-sans selection:bg-red-100 italic-style">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-red-200">
              <FileText size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">AutoReport</h1>
              <p className="text-xs text-neutral-500 font-medium uppercase tracking-wider">Tân Tiến Automation</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map(s => (
              <div 
                key={s}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${step >= s ? 'bg-red-600 w-6' : 'bg-neutral-200'}`}
              />
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 pb-32">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold text-neutral-900 leading-tight">Chào bạn, hôm nay bạn viết báo cáo nào?</h2>
                <p className="text-neutral-500">Chọn mẫu báo cáo phù hợp để bắt đầu quy trình tự động hóa.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button 
                  onClick={() => { setReportType(ReportType.OFFICIAL); nextStep(); }}
                  className="group relative bg-white p-8 rounded-2xl border-2 border-neutral-100 hover:border-red-500 transition-all duration-300 text-left shadow-sm hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="w-14 h-14 bg-red-50 rounded-xl flex items-center justify-center text-red-600 mb-6 group-hover:scale-110 transition-transform">
                    <User size={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Báo cáo của CBCC</h3>
                  <p className="text-sm text-neutral-500 mb-6 leading-relaxed">Dành cho cán bộ, công chức các cơ quan tham mưu, giúp việc, MTTQ và các tổ chức CT-XH phường.</p>
                  <div className="flex items-center text-red-600 font-semibold text-sm">
                    Bắt đầu ngay <ChevronRight size={16} className="ml-1" />
                  </div>
                </button>

                <button 
                  onClick={() => { setReportType(ReportType.WORKGROUP); nextStep(); }}
                  className="group relative bg-white p-8 rounded-2xl border-2 border-neutral-100 hover:border-red-500 transition-all duration-300 text-left shadow-sm hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
                    <Users size={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Báo cáo của Đảng ủy viên</h3>
                  <p className="text-sm text-neutral-500 mb-6 leading-relaxed">Kết quả dự sinh hoạt với chi bộ cơ sở, tổ dân phố và doanh nghiệp của Đảng ủy viên.</p>
                  <div className="flex items-center text-blue-600 font-semibold text-sm">
                    Bắt đầu ngay <ChevronRight size={16} className="ml-1" />
                  </div>
                </button>

                <button 
                  onClick={() => { setReportType(ReportType.THEMATIC); nextStep(); }}
                  className="group relative bg-white p-8 rounded-2xl border-2 border-neutral-100 hover:border-red-500 transition-all duration-300 text-left shadow-sm hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="w-14 h-14 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 mb-6 group-hover:scale-110 transition-transform">
                    <FileText size={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Sinh hoạt Chuyên đề</h3>
                  <p className="text-sm text-neutral-500 mb-6 leading-relaxed">Dùng cho chi bộ trực thuộc đảng ủy cơ sở sinh hoạt chuyên đề hàng quý/tháng.</p>
                  <div className="flex items-center text-purple-600 font-semibold text-sm">
                    Bắt đầu ngay <ChevronRight size={16} className="ml-1" />
                  </div>
                </button>

                <button 
                  onClick={() => { setReportType(ReportType.REGULAR); nextStep(); }}
                  className="group relative bg-white p-8 rounded-2xl border-2 border-neutral-100 hover:border-red-500 transition-all duration-300 text-left shadow-sm hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center text-green-600 mb-6 group-hover:scale-110 transition-transform">
                    <RefreshCw size={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Sinh hoạt Thường kỳ</h3>
                  <p className="text-sm text-neutral-500 mb-6 leading-relaxed">Dùng cho chi bộ trực thuộc Đảng ủy cơ sở sinh hoạt định kỳ hàng tháng.</p>
                  <div className="flex items-center text-green-600 font-semibold text-sm">
                    Bắt đầu ngay <ChevronRight size={16} className="ml-1" />
                  </div>
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-4">
                <button onClick={prevStep} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                  <ChevronLeft size={24} />
                </button>
                <h2 className="text-2xl font-bold">Thông tin chung</h2>
              </div>

              <div className="bg-white p-8 rounded-2xl border border-neutral-200 shadow-sm space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                      <Plus size={16} className="text-neutral-400" /> Tên Chi bộ
                    </label>
                    <input 
                      type="text" 
                      value={formData.tenChiBo} 
                      onChange={e => updateField('tenChiBo', e.target.value)}
                      placeholder="VD: TDP số 5"
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-red-500 focus:ring-4 focus:ring-red-50 outline-none transition-all"
                    />
                  </div>
                  {(reportType === ReportType.OFFICIAL || reportType === ReportType.WORKGROUP) && (
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                        <Layout size={16} className="text-neutral-400" /> Tổ công tác số
                      </label>
                      <input 
                        type="text" 
                        value={formData.toCongTac} 
                        onChange={e => updateField('toCongTac', e.target.value)}
                        placeholder="VD: 01"
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-red-500 focus:ring-4 focus:ring-red-50 outline-none transition-all"
                      />
                    </div>
                  )}
                  {reportType === ReportType.THEMATIC && (
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-neutral-700">Tên chuyên đề</label>
                      <input 
                        type="text" 
                        value={formData.tenChuyen_De} 
                        onChange={e => updateField('tenChuyen_De', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200"
                      />
                    </div>
                  )}
                </div>

                {reportType === ReportType.OFFICIAL && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                        <User size={16} className="text-neutral-400" /> Tên cán bộ, công chức
                      </label>
                      <input 
                        type="text" 
                        value={formData.tenCBCC} 
                        onChange={e => updateField('tenCBCC', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-red-500 focus:ring-4 focus:ring-red-50 outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                        <Briefcase size={16} className="text-neutral-400" /> Cơ quan, đơn vị
                      </label>
                      <input 
                        type="text" 
                        value={formData.coQuan} 
                        onChange={e => updateField('coQuan', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-red-500 focus:ring-4 focus:ring-red-50 outline-none transition-all"
                      />
                    </div>
                  </div>
                )}
                {reportType === ReportType.WORKGROUP && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                        <User size={16} className="text-neutral-400" /> Họ tên người báo cáo
                      </label>
                      <input 
                        type="text" 
                        value={formData.hoTenNguoiBaoCao} 
                        onChange={e => updateField('hoTenNguoiBaoCao', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-red-500 focus:ring-4 focus:ring-red-50 outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                        <Briefcase size={16} className="text-neutral-400" /> Chức vụ, đơn vị công tác
                      </label>
                      <input 
                        type="text" 
                        value={formData.chucVuDonVi} 
                        onChange={e => updateField('chucVuDonVi', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-red-500 focus:ring-4 focus:ring-red-50 outline-none transition-all"
                      />
                    </div>
                  </div>
                )}
                {(reportType === ReportType.THEMATIC || reportType === ReportType.REGULAR) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-neutral-700">Người ký (Bí thư)</label>
                      <input 
                        type="text" 
                        value={formData.tenBiThu} 
                        onChange={e => updateField('tenBiThu', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-neutral-700">Xếp loại chất lượng sinh hoạt</label>
                      <select 
                        value={formData.xepLoaiChiBo} 
                        onChange={e => updateField('xepLoaiChiBo', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-white"
                      >
                        <option>Tốt</option>
                        <option>Khá</option>
                        <option>Trung bình</option>
                        <option>Kém</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                      <Calendar size={16} className="text-neutral-400" /> Ngày báo cáo
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <input type="text" value={formData.ngay} onChange={e => updateField('ngay', e.target.value)} placeholder="Ngày" className="w-full px-3 py-2 rounded-lg border border-neutral-200 outline-none focus:border-red-500" />
                      <input type="text" value={(reportType === ReportType.OFFICIAL || reportType === ReportType.THEMATIC || reportType === ReportType.REGULAR) ? formData.thangSH : formData.thang} onChange={e => updateField((reportType === ReportType.OFFICIAL || reportType === ReportType.THEMATIC || reportType === ReportType.REGULAR) ? 'thangSH' : 'thang', e.target.value)} placeholder="Tháng" className="w-full px-3 py-2 rounded-lg border border-neutral-200 outline-none focus:border-red-500" />
                      <input type="text" value={(reportType === ReportType.OFFICIAL || reportType === ReportType.THEMATIC || reportType === ReportType.REGULAR) ? formData.namSH : formData.nam} onChange={e => updateField((reportType === ReportType.OFFICIAL || reportType === ReportType.THEMATIC || reportType === ReportType.REGULAR) ? 'namSH' : 'nam', e.target.value)} placeholder="Năm" className="w-full px-3 py-2 rounded-lg border border-neutral-200 outline-none focus:border-red-500" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                      <Calendar size={16} className="text-neutral-400" /> {reportType === ReportType.OFFICIAL ? "Tháng sinh hoạt" : reportType === ReportType.WORKGROUP ? "Hệ báo cáo tháng" : "Báo cáo cho tháng"}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" value={reportType === ReportType.OFFICIAL ? formData.thang : reportType === ReportType.WORKGROUP ? formData.thangBaoCao : formData.thangSH} onChange={e => updateField(reportType === ReportType.OFFICIAL ? 'thang' : reportType === ReportType.WORKGROUP ? 'thangBaoCao' : 'thangSH', e.target.value)} placeholder="Tháng" className="w-full px-3 py-2 rounded-lg border border-neutral-200 outline-none focus:border-red-500" />
                      <input type="text" value={reportType === ReportType.OFFICIAL ? formData.nam : reportType === ReportType.WORKGROUP ? formData.namBaoCao : formData.namSH} onChange={e => updateField(reportType === ReportType.OFFICIAL ? 'nam' : reportType === ReportType.WORKGROUP ? 'namBaoCao' : 'namSH', e.target.value)} placeholder="Năm" className="w-full px-3 py-2 rounded-lg border border-neutral-200 outline-none focus:border-red-500" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                      {(reportType === ReportType.OFFICIAL || reportType === ReportType.THEMATIC || reportType === ReportType.REGULAR) ? <><Clock size={16} className="text-neutral-400" /> Thời gian sinh hoạt</> : <><Calendar size={16} className="text-neutral-400" /> Ngày sinh hoạt</>}
                    </label>
                    {(reportType === ReportType.OFFICIAL) ? (
                      <div className="grid grid-cols-2 gap-2">
                        <input type="text" value={formData.gioSH} onChange={e => updateField('gioSH', e.target.value)} placeholder="Giờ" className="w-full px-3 py-2 rounded-lg border border-neutral-200 outline-none focus:border-red-500" />
                        <input type="text" value={formData.phutSH} onChange={e => updateField('phutSH', e.target.value)} placeholder="Phút" className="w-full px-3 py-2 rounded-lg border border-neutral-200 outline-none focus:border-red-500" />
                      </div>
                    ) : (reportType === ReportType.THEMATIC || reportType === ReportType.REGULAR) ? (
                       <div className="grid grid-cols-1 gap-2">
                         <div className="grid grid-cols-4 gap-1">
                            <input type="text" value={formData.gioBatDau} onChange={e => updateField('gioBatDau', e.target.value)} placeholder="Từ" className="px-2 py-1.5 rounded border border-neutral-200" />
                            <input type="text" value={formData.phutBatDau} onChange={e => updateField('phutBatDau', e.target.value)} placeholder="Phút" className="px-2 py-1.5 rounded border border-neutral-200" />
                            <input type="text" value={formData.gioKetThuc} onChange={e => updateField('gioKetThuc', e.target.value)} placeholder="Đến" className="px-2 py-1.5 rounded border border-neutral-200" />
                            <input type="text" value={formData.phutKetThuc} onChange={e => updateField('phutKetThuc', e.target.value)} placeholder="Phút" className="px-2 py-1.5 rounded border border-neutral-200" />
                         </div>
                         <input type="text" value={formData.ngaySinhHoat} onChange={e => updateField('ngaySinhHoat', e.target.value)} placeholder="Ngày diễn ra (VD: 03/05/2026)" className="w-full px-3 py-2 rounded-lg border border-neutral-200 outline-none focus:border-red-500" />
                       </div>
                    ) : (
                      <input type="text" value={formData.ngaySinhHoat} onChange={e => updateField('ngaySinhHoat', e.target.value)} placeholder="VD: 03/05/2026" className="w-full px-4 py-2 rounded-xl border border-neutral-200 outline-none focus:border-red-500" />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(reportType === ReportType.OFFICIAL || reportType === ReportType.WORKGROUP) && (
                    <div className="space-y-2">
                    <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                      <Layout size={16} className="text-neutral-400" /> Hình thức sinh hoạt
                    </label>
                    <select 
                      value={formData.hinhThucSinhHoat} 
                      onChange={e => updateField('hinhThucSinhHoat', e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-red-500 outline-none bg-white font-medium"
                    >
                      <option>Sinh hoạt định kỳ</option>
                      <option>Sinh hoạt chuyên đề</option>
                      <option>Sinh hoạt đột xuất</option>
                    </select>
                  </div>
                  )}
                  {reportType === ReportType.REGULAR && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-neutral-700">Ban hành Nghị quyết?</label>
                        <select 
                          value={formData.quyetDinhNghiQuyet} 
                          onChange={e => updateField('quyetDinhNghiQuyet', e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-white"
                        >
                          <option>Có</option>
                          <option>Không</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-neutral-700">Người ký (Bí thư)</label>
                        <input type="text" value={formData.tenBiThu} onChange={e => updateField('tenBiThu', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-neutral-200" />
                      </div>
                    </div>
                  )}
                  {reportType === ReportType.WORKGROUP && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-neutral-700">Tên Bí thư</label>
                        <input type="text" value={formData.tenBiThu} onChange={e => updateField('tenBiThu', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-neutral-200" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-neutral-700">Đảng ủy viên dự</label>
                        <input type="text" value={formData.tenDUVDu} onChange={e => updateField('tenDUVDu', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-neutral-200" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                      <Plus size={16} className="text-neutral-400" /> Tổng số ĐV
                    </label>
                    <input 
                      type="number" 
                      value={formData.tongSoDV} 
                      onChange={e => updateField('tongSoDV', e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-red-500 focus:ring-4 focus:ring-red-50 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                      <Check size={16} className="text-neutral-400" /> ĐV có mặt
                    </label>
                    <input 
                      type="number" 
                      value={formData.soDVCoMat} 
                      onChange={e => updateField('soDVCoMat', e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-red-500 focus:ring-4 focus:ring-red-50 outline-none transition-all"
                    />
                  </div>
                  <div className="group space-y-2">
                    <label className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
                      Tỷ lệ (%)
                    </label>
                    <div className="px-4 py-2.5 rounded-xl border border-neutral-100 bg-neutral-50 text-neutral-500 font-bold">
                      {formData.tyLe || '0'}%
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-neutral-700">
                      {reportType === ReportType.OFFICIAL ? 'Miễn sinh hoạt' : 'Vắng có LD / Không LD'}
                    </label>
                    {reportType === ReportType.OFFICIAL ? (
                      <input 
                        type="number" 
                        value={formData.dvMienSH} 
                        onChange={e => updateField('dvMienSH', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 outline-none focus:border-red-500"
                      />
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <input type="number" value={formData.vangCoLD} onChange={e => updateField('vangCoLD', e.target.value)} placeholder="Có LD" className="w-full px-2 py-2.5 rounded-xl border border-neutral-200 outline-none focus:border-red-500" />
                        <input type="number" value={formData.vangKhongLD} onChange={e => updateField('vangKhongLD', e.target.value)} placeholder="Không LD" className="w-full px-2 py-2.5 rounded-xl border border-neutral-200 outline-none focus:border-red-500" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-6 border-t border-neutral-100 flex justify-end">
                  <button 
                    onClick={nextStep}
                    className="flex items-center gap-2 bg-red-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-200"
                  >
                    Tiếp tục <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-4">
                <button onClick={prevStep} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                  <ChevronLeft size={24} />
                </button>
                <div>
                  <h2 className="text-2xl font-bold">Nội dung báo cáo</h2>
                  <p className="text-sm text-neutral-500">Nhập các ý chính dạng gạch đầu dòng, AI sẽ viết thành văn bản chuyên nghiệp.</p>
                </div>
              </div>

              <div className="space-y-6">
                {(reportType === ReportType.OFFICIAL ? [
                  { id: 'aiCongTacChuanBi', label: '1. Công tác chuẩn bị của chi ủy' },
                  { id: 'aiDanhGiaThangTruoc', label: '2. Đánh giá thực hiện nhiệm vụ tháng trước' },
                  { id: 'aiTrienKhaiThangToi', label: '3. Triển khai nhiệm vụ tháng tới' },
                  { id: 'aiYKienThaoLuan', label: '4. Ý kiến phát biểu, thảo luận' },
                  { id: 'aiDanhGiaDieuHanh', label: '5. Đánh giá điều hành của Bí thư' },
                  { id: 'aiUuDiem', label: 'Nhận xét: Ưu điểm' },
                  { id: 'aiHanCheNguyenNhan', label: 'Nhận xét: Hạn chế & Nguyên nhân' },
                  { id: 'aiKhoKhan', label: 'Nhận xét: Khó khăn, vướng mắc' },
                  { id: 'aiYKienCaNhan', label: 'Ý kiến cá nhân nâng cao chất lượng SH' },
                  { id: 'aiKNChiBo', label: 'Kiến nghị đối với chi bộ' },
                  { id: 'aiKNDangUy', label: 'Kiến nghị đối với Đảng ủy phường' },
                ] : reportType === ReportType.WORKGROUP ? [
                  { id: 'noiDungNhanXet', label: '1. Nhận xét nội dung sinh hoạt' },
                  { id: 'danhGiaChatLuong', label: '2. Đánh giá chất lượng sinh hoạt' },
                  { id: 'kienNghiCuaChiBo', label: '3. Đề xuất kiến nghị của chi bộ' },
                  { id: 'kienNghiCuaDUV', label: '4. Đề xuất kiến nghị của Đảng ủy viên' },
                ] : reportType === ReportType.THEMATIC ? [
                  { id: 'aiCongTacChuanBi', label: '1. Tóm tắt chuẩn bị nội dung' },
                  { id: 'aiNoiDungChuyenDe', label: '2. Tóm tắt nội dung chuyên đề' },
                  { id: 'aiThaoLuan', label: '3. Các ý kiến thảo luận' },
                  { id: 'aiKetLuan', label: '4. Kết luận của Bí thư' },
                ] : [
                  { id: 'aiThongTinThoiSu', label: '1. Thông tin thời sự, phổ biến văn bản' },
                  { id: 'aiDanhGiaTuTuong', label: '2. Đánh giá tình hình tư tưởng' },
                  { id: 'aiKQThangTruoc', label: '3. Kết quả thực hiện nhiệm vụ tháng trước' },
                  { id: 'aiPhuongHuongThangToi', label: '4. Phương hướng nhiệm vụ tháng tới' },
                  { id: 'aiKiemDiemPheBinh', label: '5. Kiểm điểm phê bình & tự phê bình' },
                  { id: 'aiThaoLuan', label: '6. Các ý kiến thảo luận' },
                  { id: 'aiKetLuanBiThu', label: '7. Kết luận của Bí thư' },
                  { id: 'aiDeXuatKienNghi', label: '8. Đề xuất kiến nghị của chi bộ' },
                ]).map((item) => (
                  <div key={item.id} className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-bold text-neutral-900">{item.label}</label>
                      <button 
                        onClick={() => handleGenerateAI(item.id as keyof ReportData, formData[item.id as keyof ReportData] || '')}
                        disabled={isGenerating[item.id] || !formData[item.id as keyof ReportData]}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          isGenerating[item.id] 
                            ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed' 
                            : 'bg-red-50 text-red-600 hover:bg-red-100'
                        }`}
                      >
                        {isGenerating[item.id] ? <RefreshCw size={14} className="animate-spin" /> : <Wand2 size={14} />}
                        {isGenerating[item.id] ? 'Đang viết...' : 'AI Viết lại chuyên nghiệp'}
                      </button>
                    </div>
                    <textarea 
                      value={formData[item.id as keyof ReportData] || ''}
                      onChange={e => updateField(item.id as keyof ReportData, e.target.value)}
                      placeholder="Nhập các ý chính tại đây..."
                      className="w-full min-h-[120px] px-4 py-3 rounded-xl border border-neutral-200 focus:border-red-500 focus:ring-4 focus:ring-red-50 outline-none transition-all text-sm leading-relaxed"
                    />
                  </div>
                ))}

                <div className="pt-6 flex justify-end">
                  <button 
                    onClick={nextStep}
                    className="flex items-center gap-2 bg-neutral-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-neutral-800 transition-all shadow-lg shadow-neutral-200"
                  >
                    Xem trước báo cáo <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-4">
                <button onClick={prevStep} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                  <ChevronLeft size={24} />
                </button>
                <h2 className="text-2xl font-bold">Bản xem trước cuối cùng</h2>
              </div>

              <div className="bg-white border border-neutral-200 rounded-2xl shadow-xl overflow-hidden">
                <div className="bg-neutral-50 px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={copyToClipboard}
                      className="flex items-center gap-2 text-sm font-bold text-neutral-600 hover:text-red-600 transition-colors"
                    >
                      {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                      {copied ? 'Đã sao chép' : 'Sao chép văn bản'}
                    </button>
                  </div>
                </div>
                <div className="p-10 font-serif leading-relaxed whitespace-pre-wrap text-sm max-h-[60vh] overflow-y-auto custom-scrollbar italic-style">
                  {getFinalReport()}
                </div>
              </div>

              <div className="flex flex-col items-center gap-6">
                <button 
                  onClick={downloadAsDoc}
                  className="w-full md:w-auto flex items-center justify-center gap-3 bg-red-600 text-white px-12 py-5 rounded-2xl font-bold text-xl hover:bg-red-700 transition-all shadow-xl shadow-red-200"
                >
                  <FileText size={28} /> Tải báo cáo Word (.doc)
                </button>
                <p className="text-center text-sm text-neutral-500 max-w-md italic">
                  Lưu ý: Sau khi tải về, vui lòng mở bằng Microsoft Word và chọn "Save as .docx" để căn chỉnh lề theo đúng quy chuẩn 2-2-2-3 cm.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-4xl mx-auto px-4 py-12 border-t border-neutral-200">
        <div className="text-center space-y-1">
          <p className="text-sm font-semibold text-neutral-600">Đỗ Huy Hoàng - HĐND phường Tân Tiến, tỉnh Bắc Ninh</p>
          <p className="text-xs text-neutral-400 italic">Hệ thống hỗ trợ công tác Đảng & Chính quyền phường Tân Tiến</p>
        </div>
      </footer>

      {/* Floating Indicators */}
      {step > 1 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white/80 backdrop-blur px-4 py-2 rounded-full border border-neutral-200 shadow-lg">
          {[1, 2, 3, 4].map(s => (
            <button 
              key={s}
              onClick={() => { if (s < step) setStep(s); }}
              className={`w-2.5 h-2.5 rounded-full transition-all ${step === s ? 'bg-red-600 scale-125' : s < step ? 'bg-red-300' : 'bg-neutral-200'}`}
            />
          ))}
          <span className="text-[10px] font-bold text-neutral-400 ml-2">BƯỚC {step}/4</span>
        </div>
      )}
    </div>
  );
}
