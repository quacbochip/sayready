import type { ReactElement } from "react";
import Link from "next/link";

import { GuideSampleVoice } from "@/components/guides/GuideSampleVoice";

const EXAMPLE_QUESTION = "Do you prefer studying at home or at a library?";
const EXAMPLE_GOOD_ANSWER =
  "I usually study at home because my desk is quiet, and I can make tea whenever I need a short break. But when I have an important exam, I go to the library, since seeing other people work helps me stay focused.";

export function Part1Content(): ReactElement {
  return (
    <>
      <section>
        <h2>IELTS Speaking Part 1 là gì?</h2>
        <p>
          Part 1 là phần mở đầu của bài thi IELTS Speaking. Giám khảo hỏi bạn
          về những chủ đề quen thuộc như nhà ở, gia đình, công việc hoặc việc
          học, quê hương, thói quen hằng ngày, sở thích, đồ ăn, du lịch và công
          nghệ. Phần này kéo dài khoảng 4–5 phút. Cả bài thi Speaking gồm 3
          phần và kéo dài khoảng 11–14 phút.
        </p>
        <p>
          Part 1 không đòi hỏi bạn nói về chủ đề khó. Giám khảo muốn nghe bạn
          trả lời tự nhiên về bản thân và những điều gần gũi. Đây là phần dễ
          ghi điểm nhất nếu bạn chuẩn bị tốt.
        </p>
      </section>

      <section>
        <h2>Cấu trúc thường gặp</h2>
        <ul>
          <li>
            Giám khảo giới thiệu bản thân, hỏi tên và giấy tờ tùy thân. Bạn chỉ
            cần trả lời ngắn gọn, lịch sự.
          </li>
          <li>
            Giám khảo hỏi lần lượt 3–5 nhóm chủ đề quen thuộc. Mỗi nhóm có
            khoảng 3–4 câu hỏi ngắn.
          </li>
          <li>
            Câu hỏi thường bắt đầu bằng: <em>Do you…?</em>, <em>What kind of…?</em>,{" "}
            <em>How often do you…?</em>, <em>Did you… when you were a child?</em>
          </li>
        </ul>
        <p>
          Bạn hãy chuẩn bị ý cho các chủ đề hay gặp nhất: nơi bạn sống, công
          việc hoặc trường học, gia đình, bạn bè, thời gian rảnh, món ăn yêu
          thích và cách bạn di chuyển hằng ngày.
        </p>
      </section>

      <section>
        <h2>Cách trả lời để ghi điểm</h2>
        <p>
          Mục tiêu là trả lời từ 2 đến 3 câu cho mỗi câu hỏi. Bạn trả lời trực
          tiếp trước, sau đó thêm lý do hoặc một ví dụ ngắn. Cách này giúp bạn
          thể hiện điểm Fluency and Coherence và Lexical Resource.
        </p>
        <ol>
          <li>
            <strong>Trả lời trực tiếp.</strong> Nói ngay câu trả lời, đừng vòng
            vo.
          </li>
          <li>
            <strong>Thêm lý do.</strong> Dùng <em>because</em>, <em>so</em>,{" "}
            <em>since</em> để giải thích.
          </li>
          <li>
            <strong>Thêm ví dụ hoặc chi tiết.</strong> Một chi tiết nhỏ cụ thể
            tốt hơn một câu chung chung.
          </li>
          <li>
            <strong>Dùng thì đúng.</strong> Hiện tại đơn cho thói quen, hiện tại
            hoàn thành cho trải nghiệm, quá khứ đơn khi kể chuyện cũ.
          </li>
        </ol>

        <div className="rounded-2xl border border-line bg-cream p-5">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-accent">
            Ví dụ
          </p>
          <p className="mt-2">
            <strong>Câu hỏi:</strong> {EXAMPLE_QUESTION}
          </p>
          <p className="mt-2">
            <strong>Trả lời yếu:</strong> At home.
          </p>
          <p className="mt-2">
            <strong>Trả lời tốt hơn:</strong> {EXAMPLE_GOOD_ANSWER}
          </p>
          <GuideSampleVoice
            id="part-1-example"
            question={EXAMPLE_QUESTION}
            answer={EXAMPLE_GOOD_ANSWER}
          />
          <p className="mt-3 text-sm text-muted">
            Nhận xét: câu trả lời có ý kiến rõ ràng, lý do, so sánh hai nơi và
            từ vựng tự nhiên. Ba câu là đủ cho một câu hỏi Part 1.
          </p>
        </div>
      </section>

      <section>
        <h2>Lỗi thường gặp</h2>
        <ul>
          <li>
            <strong>Trả lời quá ngắn.</strong> Một từ hoặc một câu ngắn không
            cho giám khảo đủ thông tin để chấm.
          </li>
          <li>
            <strong>Nói như văn viết.</strong> Trong Part 1, bạn đang trò chuyện.
            Đừng dùng câu quá trang trọng hoặc học thuộc lòng.
          </li>
          <li>
            <strong>Lan man.</strong> Trả lời 2–3 câu là đủ. Nói quá dài dễ
            mất ý và mắc lỗi.
          </li>
          <li>
            <strong>Sợ im lặng.</strong> Nếu chưa nghĩ ra ý, hãy nói chậm lại
            hoặc dùng câu như <em>That’s an interesting question…</em> rồi trả
            lời.
          </li>
        </ul>
      </section>

      <section>
        <h2>Luyện tập trên SayThi</h2>
        <p>
          Bài thi thử trên SayThi mô phỏng Part 1 với 3 câu hỏi, mỗi câu có
          30 giây để trả lời. Thời gian ngắn giúp bạn luyện phản xạ nhanh. Hãy
          nghe lại bản ghi âm và đọc lại bản chép lời để thấy câu trả lời của
          mình đã đủ ý chưa.
        </p>
        <p>
          Bạn có thể xem toàn bộ bài thi thử tại{" "}
          <Link href="/test">trang luyện tập</Link>. Điểm trong báo cáo là ước lượng để
          luyện tập, không phải kết quả chính thức.
        </p>
      </section>
    </>
  );
}
