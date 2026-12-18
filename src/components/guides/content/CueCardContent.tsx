import type { ReactElement } from "react";
import Link from "next/link";

export function CueCardContent(): ReactElement {
  return (
    <>
      <section>
        <h2>Chủ đề cue card thường gặp</h2>
        <p>
          IELTS Speaking Part 2 yêu cầu bạn nói về một chủ đề trong 1–2 phút,
          sau 1 phút chuẩn bị. Các đề cue card thường thuộc một số nhóm quen
          thuộc. Nếu chuẩn bị ý cho từng nhóm, bạn sẽ không bị bất ngờ khi gặp
          đề mới.
        </p>
        <p>
          Các đề dưới đây là đề mẫu do SayThi viết, không chép từ đề thi công
          bố. Hãy dùng chúng để luyện, đừng học thuộc lòng câu trả lời.
        </p>
      </section>

      <section>
        <h2>1. Người (Person)</h2>
        <div className="rounded-2xl border border-line bg-cream p-5">
          <p className="font-semibold text-ink">
            Describe a family member you look up to.
          </p>
          <p className="mt-2">You should say:</p>
          <ul className="mt-1">
            <li>who this person is</li>
            <li>what they are like</li>
            <li>how often you see them</li>
            <li>and explain why you look up to them.</li>
          </ul>
        </div>
        <p>
          <strong>Từ vựng gợi ý:</strong> patient, hard-working, supportive, sense
          of humour, give advice, look up to, get along with.
        </p>
      </section>

      <section>
        <h2>2. Nơi chốn (Place)</h2>
        <div className="rounded-2xl border border-line bg-cream p-5">
          <p className="font-semibold text-ink">
            Describe a quiet place where you like to spend time.
          </p>
          <p className="mt-2">You should say:</p>
          <ul className="mt-1">
            <li>where it is</li>
            <li>what you do there</li>
            <li>how often you go there</li>
            <li>and explain why you like it.</li>
          </ul>
        </div>
        <p>
          <strong>Từ vựng gợi ý:</strong> peaceful, spacious, crowded, fresh air,
          relax, recharge, a short walk from, a great place to.
        </p>
      </section>

      <section>
        <h2>3. Đồ vật (Object)</h2>
        <div className="rounded-2xl border border-line bg-cream p-5">
          <p className="font-semibold text-ink">
            Describe something you own that you use every day.
          </p>
          <p className="mt-2">You should say:</p>
          <ul className="mt-1">
            <li>what it is</li>
            <li>when and where you got it</li>
            <li>how you use it</li>
            <li>and explain why it is useful to you.</li>
          </ul>
        </div>
        <p>
          <strong>Từ vựng gợi ý:</strong> convenient, practical, lightweight,
          reliable, save time, a gift from, I couldn’t live without it.
        </p>
      </section>

      <section>
        <h2>4. Trải nghiệm hoặc sự kiện (Experience / Event)</h2>
        <div className="rounded-2xl border border-line bg-cream p-5">
          <p className="font-semibold text-ink">
            Describe a time you tried something new.
          </p>
          <p className="mt-2">You should say:</p>
          <ul className="mt-1">
            <li>what you tried</li>
            <li>when and where it happened</li>
            <li>who you were with</li>
            <li>and explain how you felt about it.</li>
          </ul>
        </div>
        <p>
          <strong>Từ vựng gợi ý:</strong> nervous, excited, out of my comfort
          zone, unforgettable, at first, in the end, it turned out to be.
        </p>
      </section>

      <section>
        <h2>5. Hoạt động hoặc kỹ năng (Activity / Skill)</h2>
        <div className="rounded-2xl border border-line bg-cream p-5">
          <p className="font-semibold text-ink">
            Describe a hobby you would like to start in the future.
          </p>
          <p className="mt-2">You should say:</p>
          <ul className="mt-1">
            <li>what the hobby is</li>
            <li>how you first heard about it</li>
            <li>what you need to start</li>
            <li>and explain why you want to try it.</li>
          </ul>
        </div>
        <p>
          <strong>Từ vựng gợi ý:</strong> take up, get into, beginner, equipment,
          free time, challenge, learn at my own pace.
        </p>
      </section>

      <section>
        <h2>6. Kế hoạch, kỹ năng và thay đổi (Plan / Change)</h2>
        <div className="rounded-2xl border border-line bg-cream p-5">
          <p className="font-semibold text-ink">
            Describe a change you would like to make in your daily routine.
          </p>
          <p className="mt-2">You should say:</p>
          <ul className="mt-1">
            <li>what you want to change</li>
            <li>why you want to change it</li>
            <li>how difficult the change might be</li>
            <li>and explain how your life would be different.</li>
          </ul>
        </div>
        <p>
          <strong>Từ vựng gợi ý:</strong> routine, habit, cut down on, wake up
          earlier, stick to a plan, step by step, more productive.
        </p>
      </section>

      <section>
        <h2>Cách chuẩn bị nhanh</h2>
        <ol>
          <li>
            <strong>Chuẩn bị 5–6 ý tưởng linh hoạt.</strong> Một người thân, một
            nơi yên tĩnh, một đồ vật hữu ích, một chuyến đi, một kỹ năng và một
            thay đổi nhỏ. Bạn có thể điều chỉnh các ý này cho nhiều đề khác
            nhau.
          </li>
          <li>
            <strong>Chọn thì theo đề.</strong> Đề kể chuyện dùng quá khứ đơn.
            Đề kế hoạch dùng <em>would like to</em>, <em>will</em> hoặc{" "}
            <em>plan to</em>.
          </li>
          <li>
            <strong>Ghi từ khóa, không viết câu.</strong> Mỗi gạch đầu dòng một
            từ khóa, thêm một từ khóa cho cảm xúc.
          </li>
          <li>
            <strong>Tập nói đủ 2 phút.</strong> Đặt điện thoại bên cạnh và bấm
            giờ. Nếu dừng trước 1 phút, hãy thêm ví dụ hoặc cảm xúc.
          </li>
        </ol>
        <p>
          Để luyện tập có giờ và nghe lại giọng mình, hãy thử một chủ đề trong{" "}
          <Link href="/test">bài thi thử của SayThi</Link>. Bạn cũng có thể đọc{" "}
          <Link href="/guides/ielts-speaking-part-2">
            hướng dẫn chi tiết hơn về Part 2
          </Link>{" "}
          để nắm rõ cách ghi chú trong 1 phút chuẩn bị.
        </p>
      </section>
    </>
  );
}
