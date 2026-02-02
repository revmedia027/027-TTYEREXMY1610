"use client";

import { useState, useEffect } from "react";

type Step = 1 | 2 | 3 | "loading" | "result";

const SOCIAL_PROOF_MESSAGES = [
  { icon: "👥", text: "全马已有 146,563 人在线测算自己的偏财运" },
  { icon: "🍀", text: "1/3 测验的人做了推荐的行动都有明显的变好运" },
  { icon: "✨", text: "100% 免费测验，没有任何隐藏收费" },
];

interface AnalyzeResult {
  title: string;
  level: string;
  explain: string;
  suggestedAmount: string;
  games: string[];
  disclaimer: string;
}

const MONEY_USE_OPTIONS = [
  "A. 终于可以去旅行、环游世界了！",
  "B. 把屋期、车期或卡债清干净，整个人轻松掉。",
  "C. 买份大礼送给爸爸妈妈或家人，给他们惊喜。",
  "D. 先存进银行或者投资，利滚利。",
];

export default function Home() {
  const [step, setStep] = useState<Step>(1);
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [moneyUse, setMoneyUse] = useState("");
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [error, setError] = useState("");
  const [proofIndex, setProofIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProofIndex((prev) => (prev + 1) % SOCIAL_PROOF_MESSAGES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const canProceed = () => {
    if (step === 1) return birthDate !== "";
    if (step === 2) return gender !== "";
    if (step === 3) return moneyUse !== "";
    return false;
  };

  const handleNext = async () => {
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else if (step === 3) {
      setStep("loading");
      setError("");
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ birthDate, gender, moneyUse }),
        });
        const data = await res.json();
        setResult(data);
        setStep("result");
      } catch {
        setError("分析失败，请稍后再试");
        setStep(3);
      }
    }
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  };

  const getProgress = () => {
    if (step === 1) return 33;
    if (step === 2) return 66;
    return 100;
  };

  return (
    <div className="cny-background">
      {/* Lantern Decorations */}
      <div className="lantern lantern-left">
        <div className="lantern-tassel" />
      </div>
      <div className="lantern lantern-right">
        <div className="lantern-tassel" />
      </div>

      <div className="card">
        {/* Header */}
        <div className="header">
          <h1 className="header-title">🧧 2026 新年偏财运测算</h1>
          <p className="header-subtitle">测一测你今年的偏财运势</p>
        </div>

        {/* Question Steps */}
        {(step === 1 || step === 2 || step === 3) && (
          <>
            {/* Progress */}
            <div className="progress-container">
              <div className="progress-text">
                第 {step} 题 / 共 3 题
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${getProgress()}%` }}
                />
              </div>
            </div>

            {/* Step 1: Birth Date */}
            {step === 1 && (
              <div className="step-content">
                <h2 className="step-title">请选择你的出生日期</h2>
                <p className="step-desc">生辰八字是推算偏财运的重要依据</p>
                <input
                  type="date"
                  className="date-input"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  max={new Date().toISOString().split("T")[0]}
                />
              </div>
            )}

            {/* Step 2: Gender */}
            {step === 2 && (
              <div className="step-content">
                <h2 className="step-title">请选择你的性别</h2>
                <p className="step-desc">阴阳调和，男女运势各有不同</p>
                <div className="gender-group">
                  <button
                    className={`gender-btn ${gender === "男" ? "selected" : ""}`}
                    onClick={() => setGender("男")}
                  >
                    👨 男
                  </button>
                  <button
                    className={`gender-btn ${gender === "女" ? "selected" : ""}`}
                    onClick={() => setGender("女")}
                  >
                    👩 女
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Money Use */}
            {step === 3 && (
              <div className="step-content">
                <h2 className="step-title">如果中奖，你会怎么用这笔钱？</h2>
                <p className="step-desc">选择最符合你心意的一项</p>
                <div className="option-group">
                  {MONEY_USE_OPTIONS.map((option) => (
                    <button
                      key={option}
                      className={`option-btn ${moneyUse === option ? "selected" : ""}`}
                      onClick={() => setMoneyUse(option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <p style={{ color: "#ff6b6b", textAlign: "center", marginBottom: 16 }}>
                {error}
              </p>
            )}

            {/* Navigation */}
            <div className="nav-buttons">
              {step !== 1 && (
                <button className="btn-back" onClick={handleBack}>
                  ← 上一步
                </button>
              )}
              <button
                className="btn-next"
                disabled={!canProceed()}
                onClick={handleNext}
              >
                {step === 3 ? "开始推演 ✨" : "下一步 →"}
              </button>
            </div>
          </>
        )}

        {/* Loading State */}
        {step === "loading" && (
          <div className="loading-container">
            <h2 className="loading-title">正在推演你今年的偏财运…</h2>
            <div className="loading-spinner" />
            
            <div className="loading-review">
              <div className="loading-review-title">你的信息</div>
              <div className="loading-review-item">
                <span className="loading-review-label">出生日期</span>
                <span className="loading-review-value">{birthDate}</span>
              </div>
              <div className="loading-review-item">
                <span className="loading-review-label">性别</span>
                <span className="loading-review-value">{gender}</span>
              </div>
              <div className="loading-review-item">
                <span className="loading-review-label">用钱方式</span>
                <span className="loading-review-value">
                  {moneyUse.charAt(0)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Result State */}
        {step === "result" && result && (
          <div className="result-container">
            <h2 className="result-title">{result.title}</h2>
            <span className="result-level">{result.level}</span>
            
            <div className="result-explain">{result.explain}</div>
            
            <div className="result-section">
              <div className="result-section-title">最旺你的投入金额</div>
              <div className="result-amount">{result.suggestedAmount}</div>
            </div>
            
            <div className="result-section">
              <div className="result-section-title">最旺你的游戏（高几率赢）</div>
              <div className="result-games">
                {result.games.map((game) => (
                  <span key={game} className="result-game-tag">
                    {game}
                  </span>
                ))}
              </div>
            </div>
            
            <a href="https://rativelypormailer.com/3c068610-8c91-4a00-80fa-6b436c687116" className="result-cta">
              🎁 现在注册，就送195次免费旋转
            </a>
            
            <p className="result-disclaimer">{result.disclaimer}</p>
          </div>
        )}
      </div>

      {/* Social Proof Banner */}
      <div className="social-proof">
        <div className="social-proof-content" key={proofIndex}>
          <span className="social-proof-icon">
            {SOCIAL_PROOF_MESSAGES[proofIndex].icon}
          </span>
          <span className="social-proof-text">
            {SOCIAL_PROOF_MESSAGES[proofIndex].text}
          </span>
        </div>
      </div>
    </div>
  );
}
