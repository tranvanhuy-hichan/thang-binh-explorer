"use client";
import { useState } from "react";
import { Award, RotateCcw, CheckCircle2, XCircle } from "lucide-react";

type Question = {
  q: string;
  options: string[];
  answer: number;
  note: string;
};

const QUESTIONS: Question[] = [
  {
    q: "Từ tháng 7/2025, vùng đất Thăng Bình cũ được sắp xếp thành bao nhiêu xã mới?",
    options: ["4 xã", "6 xã", "8 xã", "10 xã"],
    answer: 1,
    note: "Gồm 6 xã: Thăng Bình, Thăng An, Thăng Trường, Thăng Điền, Thăng Phú và Đồng Dương.",
  },
  {
    q: "Phật viện Đồng Dương (xây dựng năm 875) nằm ở xã mới nào?",
    options: ["Thăng Bình", "Thăng Điền", "Đồng Dương", "Thăng Phú"],
    answer: 2,
    note: "Phật viện Đồng Dương là di tích quốc gia đặc biệt của vương quốc Chăm Pa, thuộc xã Đồng Dương.",
  },
  {
    q: "Thắng cảnh thác nước tự nhiên Hố Thác thuộc địa bàn xã nào?",
    options: ["Thăng Phú", "Thăng An", "Thăng Trường", "Thăng Bình"],
    answer: 0,
    note: "Hố Thác nằm ở thôn Linh Cang, vùng Bình Phú cũ, nay thuộc xã Thăng Phú.",
  },
  {
    q: "Bối cảnh quay chợ Đo Đo trong phim Mắt Biếc thực tế được quay ở ngôi chợ nào tại Thăng Bình?",
    options: ["Chợ Hà Lam", "Chợ Tây Giang", "Chợ Được", "Chợ Cá Bình Minh"],
    answer: 1,
    note: "Nguyên mẫu chợ Đo Đo ở Bình Quế (Thăng Phú), còn bối cảnh trong phim quay tại chợ Tây Giang (Bình Sa cũ, nay thuộc Thăng Trường).",
  },
  {
    q: "Lễ hội rước cộ Bà Chợ Được diễn ra vào ngày nào âm lịch hằng năm?",
    options: ["Mùng 5 – 6 tháng Giêng", "10 – 11 tháng Giêng", "15 tháng Hai", "10 tháng Ba"],
    answer: 1,
    note: "Lễ hội diễn ra vào ngày 10 và 11 tháng Giêng âm lịch tại vùng Bình Triều cũ (xã Thăng An).",
  },
  {
    q: "Đặc sản mì Quảng gà vườn nức tiếng ở vùng xã Thăng Điền là gì?",
    options: ["Mì gà Bình Tú", "Mì cá Bình Minh", "Mì lươn Bình Định", "Mì tôm Bình Hải"],
    answer: 0,
    note: "Mì gà Bình Tú nổi tiếng với sợi mì gạo mới thơm dẻo và phần nhưn gà vườn đậm đà.",
  },
];

export default function ThangBinhQuiz() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const cur = QUESTIONS[idx];

  function choose(i: number) {
    if (selected !== null) return;
    setSelected(i);
    if (i === cur.answer) setScore((s) => s + 1);
  }

  function next() {
    if (idx + 1 >= QUESTIONS.length) {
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
    score === QUESTIONS.length
      ? "Thổ địa Thăng Bình chính hiệu!"
      : score >= 4
        ? "Người rất hiểu quê mình"
        : "Du khách tò mò — khám phá thêm nhé!";

  return (
    <section className="tb-quiz" aria-label="Đố vui tìm hiểu Thăng Bình">
      <div className="tb-quiz-head">
        <div>
          <p className="sb-eyebrow">Tương tác nhanh</p>
          <h2>Bạn hiểu Thăng Bình bao nhiêu?</h2>
        </div>
        {!finished && (
          <span className="tb-quiz-step">
            Câu {idx + 1}/{QUESTIONS.length}
          </span>
        )}
      </div>

      {finished ? (
        <div className="tb-quiz-result">
          <Award size={36} />
          <h3>
            {score}/{QUESTIONS.length} điểm — {rank}
          </h3>
          <p>
            Bạn có thể xem thêm các địa điểm và câu chuyện ở cả 6 xã để biết
            thêm nhiều điều thú vị về Thăng Bình.
          </p>
          <button type="button" className="btn" onClick={reset}>
            <RotateCcw size={15} /> Chơi lại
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
                {idx + 1 >= QUESTIONS.length ? "Xem kết quả" : "Câu tiếp theo →"}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
