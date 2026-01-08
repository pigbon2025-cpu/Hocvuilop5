
import { Subject, QuizData } from "../types";

/**
 * Hàm hỗ trợ gọi API serverless nội bộ
 */
const callGeminiProxy = async (prompt: any, config: any = {}) => {
  const response = await fetch('/api/gemini', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt, config }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to call Gemini API');
  }

  return await response.json();
};

export const generateQuiz = async (subject: Subject, topic: string): Promise<QuizData> => {
  const prompt = `Hãy tạo một bộ câu hỏi trắc nghiệm gồm ĐÚNG 20 câu hỏi cho học sinh lớp 5 về môn ${subject}, chủ đề: ${topic}. 
    Yêu cầu:
    1. Câu hỏi phải bám sát chương trình học lớp 5.
    2. Độ khó phân hóa (Dễ, Trung bình, Khó).
    3. Ngôn ngữ vui nhộn, gần gũi với trẻ em.
    4. Giải thích đáp án rõ ràng, dễ hiểu.`;

  const config = {
    responseMimeType: "application/json",
    responseSchema: {
      type: "OBJECT",
      properties: {
        title: { type: "STRING" },
        questions: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              question: { type: "STRING" },
              options: {
                type: "ARRAY",
                items: { type: "STRING" }
              },
              correctAnswer: { type: "INTEGER", description: "Index of the correct option (0-3)" },
              explanation: { type: "STRING" }
            },
            required: ["question", "options", "correctAnswer", "explanation"]
          }
        }
      },
      required: ["title", "questions"]
    }
  };

  const result = await callGeminiProxy(prompt, config);
  return JSON.parse(result.text || '{}');
};

export const chatWithTutor = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
  // Gộp lịch sử và tin nhắn mới thành nội dung prompt
  const prompt = [...history, { role: 'user', parts: [{ text: message }] }];
  
  const config = {
    systemInstruction: "Bạn là 'Gia sư Học Vui' - một giáo viên tiểu học vui vẻ, kiên nhẫn và thông thái dành cho học sinh lớp 5 tại Việt Nam. Hãy giải thích mọi thứ đơn giản, dùng ví dụ thực tế và luôn khuyến khích học sinh. Nếu học sinh hỏi bài tập, hãy gợi ý cách làm thay vì cho ngay đáp án.",
  };

  const result = await callGeminiProxy(prompt, config);
  return result.text || '';
};
