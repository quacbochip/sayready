import type { ReactElement } from "react";
import Link from "next/link";

import { GuideSampleVoice } from "@/components/guides/GuideSampleVoice";

const CUE_CARD_QUESTION =
  "Describe a skill you learned that was difficult at first.";
const CUE_CARD_BULLETS = [
  "what the skill was",
  "when and where you learned it",
  "how you practised it",
  "and explain how you felt when you could finally do it well.",
];
const CUE_CARD_SPEECH = `${CUE_CARD_QUESTION} You should say: ${CUE_CARD_BULLETS.join(", ")}`;
const MODEL_ANSWER =
  "I'd like to talk about swimming, which I learned when I was about nine years old at a small pool near my grandparents' house. At first, I was really afraid of putting my head under the water, so the first few lessons were quite frustrating. My instructor asked me to practise blowing bubbles and kicking with a board before I tried to swim on my own. I also went to the pool twice a week with my cousin, and he kept encouraging me. After about two months, something just clicked and I managed to swim across the pool without stopping. I felt so proud of myself that day, because I had almost given up a few times. Looking back, the whole experience taught me that progress takes patience, and that practising a little bit every week is better than trying to learn everything at once.";

export function Part2Content(): ReactElement {
  return (
    <>
      <section>
        <h2>IELTS Speaking Part 2 là gì?</h2>
        <p>
          Part 2 là phần độc thoại. Giám khảo đưa cho bạn một thẻ ghi chủ đề
          (cue card). Bạn có 1 phút để chuẩn bị với giấy bút, sau đó nói trong
          1 đến 2 phút. Giám khảo sẽ dừng bạn khi hết 2 phút.
        </p>
        <p>
          Cue card thường có dòng mở đầu như <em>Describe a person…</em>,{" "}
          <em>Describe a place…</em> hoặc <em>Describe an experience…</em>. Bên
          dưới là 3–4 gạch đầu dòng gợi ý, và câu cuối thường là{" "}
          <em>and explain why…</em>.
        </p>
      </section>

      <section>
        <h2>Ví dụ cue card</h2>
        <div className="rounded-2xl border border-line bg-cream p-5">
          <p className="font-semibold text-ink">{CUE_CARD_QUESTION}</p>
          <p className="mt-2">You should say:</p>
          <ul className="mt-1">
            {CUE_CARD_BULLETS.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          <GuideSampleVoice
            id="part-2-cue-card"
            question={CUE_CARD_SPEECH}
            answer=""
          />
        </div>
      </section>

      <section>
        <h2>Dùng 1 phút chuẩn bị thế nào?</h2>
        <p>
          Đừng viết thành câu. Hãy viết từ khóa và dùng thời gian như sau:
        </p>
        <ol>
          <li>
            <strong>10 giây đầu:</strong> đọc kỹ đề và gạch chân các câu hỏi.
          </li>
          <li>
            <strong>40 giây tiếp theo:</strong> ghi 4–5 từ khóa, mỗi ý một từ
            khóa. Thêm một ý mở đầu và một ý cảm xúc cho câu cuối.
          </li>
          <li>
            <strong>10 giây cuối:</strong> nhìn lại và chọn thì chính (thường là
            quá khứ đơn).
          </li>
        </ol>
      </section>

      <section>
        <h2>Khung nói 4 phần</h2>
        <ol>
          <li>
            <strong>Mở đầu (1–2 câu).</strong> Nói bạn sẽ kể về điều gì.
          </li>
          <li>
            <strong>Thân bài (3–4 ý).</strong> Đi lần lượt theo các gạch đầu
            dòng trên cue card.
          </li>
          <li>
            <strong>Cảm xúc hoặc kết quả.</strong> Trả lời câu{" "}
            <em>explain why</em> ở cuối cue card.
          </li>
          <li>
            <strong>Kết ngắn (1 câu).</strong> Nói bạn học được gì hoặc cảm thấy
            thế nào.
          </li>
        </ol>
        <p>
          Một bài nói tốt dài khoảng 1 phút 30 giây đến 2 phút. Bạn không cần
          nói thật nhanh. Nói rõ ràng, đủ ý và có từ nối tốt hơn là nói nhiều
          nhưng rối.
        </p>
      </section>

      <section>
        <h2>Bài nói mẫu kèm nhận xét</h2>
        <div className="rounded-2xl border border-line bg-cream p-5">
          <p>
            <em>{MODEL_ANSWER}</em>
          </p>
          <GuideSampleVoice
            id="part-2-model"
            question={CUE_CARD_SPEECH}
            answer={MODEL_ANSWER}
          />
        </div>
        <ul>
          <li>
            <strong>Đủ ý:</strong> bài nói trả lời cả 4 gạch đầu dòng theo đúng
            thứ tự.
          </li>
          <li>
            <strong>Thì nhất quán:</strong> dùng quá khứ đơn (was, asked, went,
            managed, felt) và quá khứ hoàn thành (had almost given up).
          </li>
          <li>
            <strong>Từ vựng cụ thể:</strong> instructor, blowing bubbles,
            kicking with a board, something just clicked.
          </li>
          <li>
            <strong>Có cảm xúc và kết luận:</strong> câu cuối trả lời{" "}
            <em>explain why</em> và cho thấy bạn rút ra được bài học gì.
          </li>
          <li>
            <strong>Tự nhiên:</strong> bài nói nghe như một câu chuyện, không
            phải đọc thuộc lòng.
          </li>
        </ul>
      </section>

      <section>
        <h2>Lỗi thường gặp</h2>
        <ul>
          <li>
            <strong>Nói hết giấy rồi dừng.</strong> Nhiều bạn chỉ nói 40 giây.
            Hãy tập thêm chi tiết, ví dụ hoặc cảm xúc cho mỗi ý.
          </li>
          <li>
            <strong>Đọc lại ghi chú.</strong> Từ khóa chỉ để nhắc ý. Đừng đọc
            thành câu.
          </li>
          <li>
            <strong>Quên câu cuối.</strong> Câu <em>explain why</em> là phần
            quan trọng để kết thúc tròn ý.
          </li>
          <li>
            <strong>Dùng từ quá khó.</strong> Một từ khó phát âm sai sẽ làm giảm
            điểm. Hãy dùng từ bạn nói chắc và đúng.
          </li>
        </ul>
      </section>

      <section>
        <h2>Luyện tập trên SayThi</h2>
        <p>
          Trong bài thi thử trên SayThi, Part 2 có 1 phút chuẩn bị và tối đa 2
          phút nói. Bạn ghi âm câu trả lời, nghe lại và sửa bản chép lời trước
          khi lưu. Hãy thử một chủ đề mới mỗi ngày tại{" "}
          <Link href="/test">trang luyện tập</Link>.
        </p>
      </section>
    </>
  );
}
