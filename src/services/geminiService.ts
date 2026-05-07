import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function generateReportContent(field: string, bulletPoints: string, context: any) {
  if (!process.env.GEMINI_API_KEY) {
    return bulletPoints; // Fallback
  }

  const prompt = `
    Bạn là một trợ lý ảo chuyên nghiệp giúp viết báo cáo Đảng cho phường Tân Tiến.
    Nhiệm vụ: Chuyển đổi các ý chính (bullet points) thành văn phong chính trị, hành chính, chuyên nghiệp của Đảng Cộng sản Việt Nam.
    Tên chi bộ: ${context.tenChiBo}
    Tháng báo cáo: ${context.thangSH || context.thangBaoCao}/${context.namSH || context.namBaoCao}
    Cần viết cho mục: ${field}
    Ý chính từ người dùng: ${bulletPoints}

    Quy định:
    1. Sử dụng văn phong trang trọng, đúng chuẩn văn bản Đảng.
    2. Không thêm thắt thông tin sai lệch, chỉ trau chuốt câu từ dựa trên ý chính.
    3. Trình bày mạch lạc, có thể chia ý nếu cần.
    4. Độ dài vừa phải, súc tích nhưng đầy đủ ý.
    
    Chỉ trả về nội dung của đoạn văn, không thêm lời dẫn hay kết luận của AI.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || bulletPoints;
  } catch (error) {
    console.error("AI Generation Error:", error);
    return bulletPoints;
  }
}
