"use client";
import { useState } from "react";
import { Award, RotateCcw, CheckCircle2, XCircle } from "lucide-react";
import { useLocale } from "@/lib/i18n/client";
import type { QuizQuestion } from "@/lib/content";

export default function ThangBinhQuiz({ questions }: { questions: QuizQuestion[] }) {
  const en = useLocale() === "en";
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const cur = questions[idx];

  if (!cur) return null;

  function choose(i: number) {
    if (selected !== null) return;
    setSelected(i);
    if (i === cur.answer) setScore((s) => s + 1);
  }

  function next() {
    if (idx + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIdx((v) => v + 1);
      setSelected(null);
    }
  }

  function reset() {
    setIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }

  const rank =
    score === questions.length
      ? en ? "A true Thăng Bình local!" : "Thổ địa Thăng Bình chính hiệu!"
      : score >= 4
        ? en ? "You know your homeland well" : "Người rất hiểu quê mình"
        : en ? "A curious visitor — keep exploring!" : "Du khách tò mò — khám phá thêm nhé!";

  return (
    <section className="tb-quiz" aria-label={en ? "Thăng Bình quiz" : "Đố vui tìm hiểu Thăng Bình"}>
      <div className="tb-quiz-head">
        <div>
          <p className="sb-eyebrow">{en ? "Quick interaction" : "Tương tác nhanh"}</p>
          <h2>{en ? "How well do you know Thăng Bình?" : "Bạn hiểu Thăng Bình bao nhiêu?"}</h2>
        </div>
        {!finished && (
          <span className="tb-quiz-step">
            {en ? "Question" : "Câu"} {idx + 1}/{questions.length}
          </span>
        )}
      </div>

      {finished ? (
        <div className="tb-quiz-result">
          <Award size={36} />
          <h3>
            {score}/{questions.length} {en ? "points" : "điểm"} — {rank}
          </h3>
          <p>
            {en
              ? "Browse the places and stories of all 6 communes to discover more interesting things about Thăng Bình."
              : "Bạn có thể xem thêm các địa điểm và câu chuyện ở cả 6 xã để biết thêm nhiều điều thú vị về Thăng Bình."}
          </p>
          <button type="button" className="btn" onClick={reset}>
            <RotateCcw size={15} /> {en ? "Play again" : "Chơi lại"}
          </button>
        </div>
      ) : (
        <div className="tb-quiz-body">
          <h3>{cur.q}</h3>
          <div className="tb-quiz-options">
            {cur.options.map((opt, i) => {
              const isPicked = selected === i;
              const isCorrect = i === cur.answer;
              const cls =
                selected === null
                  ? ""
                  : isCorrect
                    ? " is-correct"
                    : isPicked
                      ? " is-wrong"
                      : "";
              return (
                <button
                  key={opt}
                  type="button"
                  className={`tb-quiz-opt${cls}`}
                  disabled={selected !== null}
                  onClick={() => choose(i)}
                >
                  <span>{opt}</span>
                  {selected !== null && isCorrect && <CheckCircle2 size={16} />}
                  {selected !== null && isPicked && !isCorrect && (
                    <XCircle size={16} />
                  )}
                </button>
              );
            })}
          </div>
          {selected !== null && (
            <div className="tb-quiz-feedback">
              <p>{cur.note}</p>
              <button type="button" className="btn" onClick={next}>
                {idx + 1 >= questions.length
                  ? en ? "See results" : "Xem kết quả"
                  : en ? "Next question →" : "Câu tiếp theo →"}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
