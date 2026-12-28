/** A drawing of what version 1 looks like, not a form. */
export function SignUpPreview() {
  return <div className="practice-preview" role="img" aria-label="示意图：一张课程卡片，英语课，周日 10:00，还剩 3 个位子，下面填名字，按报名">
    <strong>英语课</strong>
    <span>周日 10:00</span>
    <span className="practice-preview-seats">还剩 3 个位子</span>
    <span className="practice-preview-label">名字</span>
    <span className="practice-preview-field">小林</span>
    <span className="practice-preview-action">报名</span>
  </div>;
}
