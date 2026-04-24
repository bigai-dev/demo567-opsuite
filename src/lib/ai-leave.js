/**
 * AI Leave Recommendation Engine
 * Analyzes each pending leave request and returns a recommendation.
 * No real AI — just smart rules.
 */

export function getLeaveRecommendation(leave, allLeaves, t) {
  if (leave.status !== 'pending') return null

  const reasons = []
  let verdict = 'approve' // approve | review | caution

  // 1. Scheduling conflict — same dept, overlapping dates
  if (leave.conflict) {
    verdict = 'caution'
    reasons.push(t('ai.leave_r_conflict', { dept: leave.dept }))
  }

  // 2. Low balance — requesting more than 50% of remaining balance
  const balanceAfter = leave.balance - leave.days
  if (balanceAfter <= 2) {
    verdict = verdict === 'caution' ? 'caution' : 'review'
    reasons.push(t('ai.leave_r_low_balance', { remaining: balanceAfter }))
  }

  // 3. Team coverage — check how many from same dept are already approved for overlapping dates
  const sameDeptApproved = allLeaves.filter(l =>
    l.id !== leave.id &&
    l.dept === leave.dept &&
    l.status === 'approved' &&
    l.from <= leave.to &&
    l.to >= leave.from
  )
  if (sameDeptApproved.length >= 1) {
    verdict = verdict === 'caution' ? 'caution' : 'review'
    reasons.push(t('ai.leave_r_coverage', { count: sameDeptApproved.length, dept: leave.dept }))
  }

  // 4. Long leave — more than 3 days
  if (leave.days > 3) {
    if (verdict === 'approve') verdict = 'review'
    reasons.push(t('ai.leave_r_long', { days: leave.days }))
  }

  // 5. Medical leave — generally should approve
  if (leave.type === 'Medical Leave') {
    if (verdict !== 'caution') verdict = 'approve'
    reasons.push(t('ai.leave_r_medical'))
  }

  // 6. Good balance — plenty of days left
  if (balanceAfter >= 8 && !leave.conflict) {
    reasons.push(t('ai.leave_r_good_balance', { remaining: balanceAfter }))
  }

  // If no issues found, default positive
  if (reasons.length === 0) {
    reasons.push(t('ai.leave_r_no_issues'))
  }

  return { verdict, reasons }
}
