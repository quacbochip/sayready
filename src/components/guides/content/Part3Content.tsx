import type { ReactElement } from "react";
import Link from "next/link";

import { GuideSampleVoice } from "@/components/guides/GuideSampleVoice";

const EXAMPLE_QUESTION =
  "Do you think people rely too much on technology in their daily lives?";
const EXAMPLE_ANSWER =
  "I think many people do, yes, especially in big cities. Technology saves time, so it is easy to depend on it. For example, most of my friends cannot go to a new place without a map app, even when the route is quite simple. However, I would not say everyone relies on it too much. Some people still cook, read paper books and keep paper notes because they enjoy it. So I'd say the problem is not technology itself, but how much we use it without thinking.";

export function Part3Content(): ReactElement {
  return (
    <>
      <section>
        <h2>IELTS Speaking Part 3 là gì?</h2>
        <p>
          Part 3 là phần thảo luận. Giám khảo đặt câu hỏi mở rộng về chủ đề
          bạn vừa nói ở Part 2. Phần này kéo dài khoảng 4–5 phút. Câu hỏi
          thường trừu tượng hơn Part 1: so sánh, nguyên nhân, dự đoán, ý kiến
          và đánh giá.
        </p>
        <p>
          Giám khảo không chỉ muốn nghe câu trả lời đúng hay sai. Giám khảo
          muốn xem bạn có thể giải thích, đưa lý do, dùng ví dụ và nói trôi chảy
          không.
        </p>
      </section>

      <section>
        <h2>Các dạng câu hỏi thường gặp</h2>
        <ul>
          <li>
            <strong>Ý kiến:</strong> Do you think…?
          </li>
          <li>
            <strong>So sánh:</strong> How has… changed in recent years?
          </li>
          <li>
            <strong>Nguyên nhân:</strong> Why do people…?
          </li>
          <li>
            <strong>Dự đoán:</strong> Will people… in the future?
          </li>
          <li>
            <strong>Đánh giá:</strong> Is it important to…?
          </li>
        </ul>
      </section>

      <section>
        <h2>Khung phát triển ý</h2>
        <p>
          Một câu trả lời tốt có 4 bước. Bạn không cần nói quá dài. 3–5 câu có ý
          rõ ràng là đủ.
        </p>
        <ol>
          <li>
            <strong>Nêu ý chính (Point).</strong> Trả lời trực tiếp câu hỏi.
          </li>
          <li>
            <strong>Giải thích (Explain).</strong> Nói lý do vì sao bạn nghĩ
            vậy.
          </li>
          <li>
            <strong>Ví dụ (Example).</strong> Đưa một ví dụ ngắn từ đời sống
            hoặc trải nghiệm của bạn.
          </li>
          <li>
            <strong>Mở rộng hoặc kết luận.</strong> So sánh với quá khứ, nhìn
            sang tương lai hoặc tóm lại ý chính.
          </li>
        </ol>
      </section>

      <section>
        <h2>Ví dụ câu trả lời</h2>
        <div className="rounded-2xl border border-line bg-cream p-5">
          <p>
            <strong>Câu hỏi: {EXAMPLE_QUESTION}</strong>
          </p>
          <p className="mt-2">
            <em>{EXAMPLE_ANSWER}</em>
          </p>
          <GuideSampleVoice
            id="part-3-example"
            question={EXAMPLE_QUESTION}
            answer={EXAMPLE_ANSWER}
          />
          <p className="mt-3 text-sm text-muted">
            Nhận xét: câu trả lời nêu ý kiến rõ ràng, có lý do, ví dụ cụ thể, ý
            ngược lại và kết luận. Từ nối (<em>For example</em>,{" "}
            <em>However</em>, <em>So</em>) giúp các ý liên kết chặt chẽ.
          </p>
        </div>
      </section>

      <section>
        <h2>Cụm từ hữu ích</h2>
        <p>
          Hãy học cách dùng, đừng học thuộc từng câu. Bạn cần nghe tự nhiên, không
          cần câu dài.
        </p>
        <ul>
          <li>
            <strong>Mở đầu:</strong> I’d say…, Well, it depends on…
          </li>
          <li>
            <strong>Đưa lý do:</strong> One reason is that…, The main thing is…
          </li>
          <li>
            <strong>Ví dụ:</strong> For example…, Take my hometown as an example…
          </li>
          <li>
            <strong>So sánh:</strong> Compared with the past…, On the other hand…
          </li>
          <li>
            <strong>Khi chưa chắc:</strong> I’m not sure, but I think…, It’s
            hard to say, but…
          </li>
        </ul>
      </section>

      <section>
        <h2>Lỗi thường gặp</h2>
        <ul>
          <li>
            <strong>Trả lời có hoặc không.</strong> Câu hỏi “Why…?” cần lý do,
            không chỉ một từ.
          </li>
          <li>
            <strong>Lặp lại một ý.</strong> Nói lại cùng một ý bằng nhiều cách
            khác nhau sẽ làm giảm điểm Fluency.
          </li>
          <li>
            <strong>Im lặng quá lâu.</strong> Hãy nói chậm, dùng câu dẫn ngắn để
            có thêm thời gian nghĩ.
          </li>
          <li>
            <strong>Cố nói từ quá khó.</strong> Dùng từ đơn giản đúng nghĩa tốt
            hơn từ cao siêu nhưng sai.
          </li>
        </ul>
      </section>

      <section>
        <h2>Luyện tập trên SayThi</h2>
        <p>
          Trong bài thi thử trên SayThi, Part 3 có 3 câu hỏi, mỗi câu 45 giây.
          Hãy tập trả lời theo khung 4 bước và ghi âm để nghe lại. Bạn có thể
          bắt đầu tại <Link href="/test">trang luyện tập</Link>.
        </p>
      </section>
    </>
  );
}
