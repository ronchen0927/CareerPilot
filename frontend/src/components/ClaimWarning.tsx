export default function ClaimWarning({ claims }: { claims?: string[] }) {
  if (!claims?.length) return null

  return (
    <div className="claim-warning" role="alert">
      <strong>送出前請核對這些數字</strong>
      <p>{claims.join('、')}</p>
      原始履歷中找不到相同的數字或單位，請確認內容符合實際經歷。
    </div>
  )
}
