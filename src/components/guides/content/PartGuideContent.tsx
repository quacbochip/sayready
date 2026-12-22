import type { ReactElement } from "react";

import { GuideSampleVoice } from "@/components/guides/GuideSampleVoice";
import type { PartGuideData } from "@/lib/part-guides";

interface PartGuideContentProps {
  data: PartGuideData;
}

/** Renders one short Vietnamese guide page for Part 1, 2 or 3. */
export function PartGuideContent({ data }: PartGuideContentProps): ReactElement {
  return (
    <>
      <section>
        <h2>{data.partLabel} có cấu trúc thế nào?</h2>
        {data.intro.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <ul>
          {data.format.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Thời gian</h2>
        <div className="not-prose mt-4 grid gap-3 sm:grid-cols-3">
          {data.timing.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-line bg-cream p-4"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-accent">
                {item.label}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/80">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Cách trả lời để ghi điểm</h2>
        <ol>
          {data.strategy.map((step) => (
            <li key={step.title}>
              <strong>{step.title}.</strong> {step.detail}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>3 câu hỏi và câu trả lời mẫu</h2>
        <div className="space-y-4">
          {data.samples.map((sample, index) => (
            <div
              key={sample.question}
              className="rounded-2xl border border-line bg-cream p-5"
            >
              <p className="font-semibold text-ink">
                Câu hỏi: {sample.question}
              </p>
              <p className="mt-2">
                <em>{sample.answer}</em>
              </p>
              <GuideSampleVoice
                id={`${data.slug}-${index}`}
                question={sample.question}
                answer={sample.answer}
              />
              <p className="mt-3 text-sm text-muted">Nhận xét: {sample.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">
          Các câu trả lời trên là ví dụ để học cách làm. Đừng học thuộc lòng.
          Hãy dùng ý của riêng bạn.
        </p>
      </section>

      <section>
        <h2>Lỗi thường gặp của người học Việt Nam</h2>
        <ul>
          {data.mistakes.map((item) => (
            <li key={item.title}>
              <strong>{item.title}.</strong> {item.detail}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
