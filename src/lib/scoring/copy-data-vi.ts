import type { Part } from "../questions";
import type { CriterionKey } from "../types";
import type { CopyBlock, TierOrNone } from "./types";

/** Vietnamese coaching copy, written in simple words for band 4.5–6.0 learners. */
export const CRITERION_COPY_VI: Record<
  CriterionKey,
  Partial<Record<TierOrNone, CopyBlock>>
> = {
  fluency: {
    low: {
      summary: "Câu trả lời của bạn khá ngắn, nên chưa thấy rõ độ trôi chảy.",
      tip: "Kéo dài mỗi câu trả lời bằng cách thêm lý do và một ví dụ cụ thể.",
      title: "Kéo dài mỗi câu trả lời",
      detail:
        "Dùng công thức: Nêu ý → Giải thích → Ví dụ. Nhắm 3–4 câu ở Part 1 và 6–8 câu ở Part 3.",
      drill:
        "Ghi âm một câu trả lời 60 giây theo mẫu: 'I think ... because ... For example ...'.",
    },
    mid: {
      summary:
        "Bạn nói khá liền mạch và có nối ý, nhưng vài câu còn ngắn hoặc lạc ý.",
      tip: "Thêm một từ nối rõ ràng và một ví dụ cho mỗi câu trả lời.",
      title: "Dùng từ nối để dẫn ý",
      detail:
        "Cho người nghe biết bạn sắp nói gì trước khi giải thích. Mỗi câu trả lời chỉ cần một từ nối.",
      drill:
        "Mở đầu ba câu trả lời bằng 'There are two reasons...', 'For example...' và 'On balance...'.",
    },
    high: {
      summary: "Bạn nói dài và nối ý mượt mà, tự nhiên.",
      tip: "Giữ nhịp nói trôi chảy, và làm cho mỗi câu thêm một ý mới.",
      title: "Mỗi câu đều có ý mới",
      detail:
        "Bạn đã nối ý tốt. Bước tiến tiếp theo là cấu trúc gọn hơn, nhất là ở phần nói dài.",
      drill:
        "Chia Part 2 thành 4 đoạn 25 giây: cái gì, vì sao, làm thế nào, và bạn cảm thấy gì.",
    },
  },
  vocabulary: {
    low: {
      summary: "Bạn dùng từ cơ bản, nên vài ý chưa được nói rõ nghĩa.",
      tip: "Học cụm từ theo chủ đề và thay các từ chung chung như 'good' hay 'thing'.",
      title: "Thay từ chung bằng từ cụ thể",
      detail:
        "Chọn từ chính xác theo chủ đề. 'Rewarding', 'practical skill' và 'time-consuming' rõ nghĩa hơn 'good' hay 'thing'.",
      drill:
        "Chọn 5 từ bạn hay lặp và viết 2 từ chính xác hơn cho mỗi từ. Dùng chúng trong 3 câu trả lời mới.",
    },
    mid: {
      summary: "Bạn diễn đạt rõ ý, nhưng vài từ còn chung chung hoặc bị lặp.",
      tip: "Đổi hai từ chung trong mỗi câu trả lời thành từ chính xác hơn.",
      title: "Dùng từ đúng chủ đề",
      detail:
        "Một từ chính xác hay một cụm tự nhiên đôi khi rõ hơn ba từ chung. Chỉ dùng từ bạn dùng đúng.",
      drill:
        "Với một câu trả lời, thay ba từ chung bằng từ chính xác hơn rồi nói lại.",
    },
    high: {
      summary: "Bạn dùng nhiều từ vựng và dùng đúng chủ đề một cách tự nhiên.",
      tip: "Thêm cụm từ tự nhiên, đừng cố dùng từ hiếm.",
      title: "Tự nhiên thay vì phức tạp",
      detail:
        "Một cụm từ vừa đúng chủ đề vừa tự nhiên nghe tốt hơn một từ lạ dùng sai chỗ.",
      drill:
        "Lấy hai cụm từ tự nhiên từ bài mẫu và đặt câu mới về cuộc sống của bạn.",
    },
  },
  grammar: {
    low: {
      summary:
        "Bạn chủ yếu dùng câu ngắn, và lỗi cơ bản đôi khi làm người nghe khó hiểu.",
      tip: "Thêm một câu phức cho mỗi câu trả lời và sửa một lỗi hay lặp.",
      title: "Mỗi câu trả lời có một câu phức",
      detail:
        "Nối hai câu ngắn bằng 'because', 'although' hoặc 'which'. Đúng ngữ pháp quan trọng hơn câu dài.",
      drill:
        "Nói một ý theo ba cách: với 'because', với 'although', và với 'which'.",
    },
    mid: {
      summary: "Bạn có dùng vài câu phức, nhưng khi gấp thời gian thì dễ mắc lỗi.",
      tip: "Dùng chắc hai mẫu câu phức và chậm lại ở thì.",
      title: "Dùng chắc hai mẫu câu phức",
      detail:
        "Dùng 'Although ..., I ...' và '..., which means ...'. Ngừng một chút trước động từ để kiểm tra thì.",
      drill: "Ghi âm một câu trả lời và dùng mỗi mẫu câu ít nhất hai lần.",
    },
    high: {
      summary: "Bạn dùng đa dạng mẫu câu và chỉ thỉnh thoảng mắc lỗi.",
      tip: "Kiểm tra thì và sự hòa hợp chủ ngữ – động từ trong câu dài.",
      title: "Sửa gọn câu dài",
      detail:
        "Câu dài cho thấy bạn dùng được nhiều mẫu câu. Hãy kiểm tra chủ ngữ – động từ và thì quá khứ ở mệnh đề cuối.",
      drill: "Nghe lại phần nói dài và sửa một câu cho đúng, nói to lên.",
    },
  },
  pronunciation: {
    none: {
      summary: "Chưa chấm. Câu trả lời gõ chữ không cho thấy bạn phát âm thế nào.",
      tip: "Làm lại bài thi bằng micro để nhận ước lượng cách nói.",
      title: "Bật micro lên",
      detail:
        "Một đoạn nói giúp chúng tôi có tốc độ, chỗ ngắt và độ rõ để ước lượng cách nói của bạn.",
      drill:
        "Ghi âm một câu trả lời 30 giây cho câu hỏi Part 1 và nghe lại một lần.",
    },
    low: {
      summary:
        "Cách nói của bạn đôi chỗ khó theo vì tốc độ, chỗ ngắt hoặc âm chưa rõ.",
      tip: "Nói chậm hơn, đọc rõ âm cuối, và ngừng lại thay vì nói từ đệm.",
      title: "Nói chậm lại và đọc rõ âm cuối",
      detail:
        "Nhắm khoảng 110–140 từ mỗi phút. Ngừng ở cuối mỗi ý thay vì nói 'um'.",
      drill:
        "Đọc to một đoạn với tốc độ đều và ghi âm. Kiểm tra âm cuối của mỗi từ.",
    },
    mid: {
      summary:
        "Bạn khá dễ theo dõi, chỉ có vài chỗ ngập ngừng hoặc tốc độ chưa đều.",
      tip: "Ngừng ở chỗ chuyển ý và nhấn từ chính trong mỗi câu.",
      title: "Dùng chỗ ngừng như dấu câu",
      detail:
        "Thay từ đệm bằng một chỗ ngừng ngắn. Nhấn từ quan trọng để người nghe hiểu ý bạn.",
      drill:
        "Ghi âm lại một câu trả lời. Mỗi khi muốn nói 'um', hãy ngừng một giây.",
    },
    high: {
      summary: "Bạn nói rõ và đều, tốc độ dễ theo.",
      tip: "Dùng nhấn giọng và ngữ điệu để truyền đạt ý và giữ người nghe chú ý.",
      title: "Điều khiển giọng nói",
      detail:
        "Dùng giọng để nhấn mạnh và thể hiện cảm xúc, không chỉ để truyền tin. Ngừng một chút trước ý chính sẽ tạo ấn tượng.",
      drill:
        "Ghi âm một câu theo ba cách: trung tính, ngạc nhiên, hào hứng. So sánh nghĩa thay đổi thế nào.",
    },
  },
};

export const STRENGTH_COPY_VI: Record<CriterionKey, Record<TierOrNone, string>> = {
  fluency: {
    none: "Bạn đã hoàn thành đủ các phần của bài thi.",
    low: "Bạn trả lời trọn ý và nói tiếp được, dù ý còn ngắn.",
    mid: "Bạn biết nối ý và giữ cuộc nói tiếp diễn.",
    high: "Câu trả lời của bạn trôi chảy tự nhiên, nối ý rõ ràng.",
  },
  vocabulary: {
    none: "Bạn đã hoàn thành đủ các phần của bài thi.",
    low: "Bạn diễn đạt được ý cơ bản bằng những từ mình biết.",
    mid: "Bạn chọn từ rõ nghĩa và nói đúng chủ đề.",
    high: "Bạn dùng từ đa dạng, đúng chủ đề và diễn đạt chính xác.",
  },
  grammar: {
    none: "Bạn đã hoàn thành đủ các phần của bài thi.",
    low: "Bạn truyền đạt được ý chính, dù câu còn ngắn.",
    mid: "Bạn thử dùng câu phức và vẫn giữ ý rõ ràng.",
    high: "Bạn dùng nhiều mẫu câu và kiểm soát tốt.",
  },
  pronunciation: {
    none: "Bạn đã hoàn thành đủ các phần của bài thi.",
    low: "Bạn làm người nghe hiểu ý, dù cách nói còn chưa đều.",
    mid: "Bạn dễ theo dõi trong phần lớn bài thi.",
    high: "Bạn nói rõ và giữ tốc độ đều.",
  },
};

export const UPGRADE_BY_PART: Record<Part, string> = {
  1: "I usually ... because ..., especially when ...",
  2: "What made it difficult at first was ..., but over time I learned to ...",
  3: "On balance, I think ... because ..., although ...",
};
