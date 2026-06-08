import { createBrowserClient } from '@supabase/ssr'

export interface StackItem {
  id: string
  supplement_id: string
  dosage_mg: number
  timing: string
  supplements_master: {
    id: string
    name: string
    category: string
    max_safe_dose_mg: number
  }
}

export interface StackSnapshotItem {
  supplement_id: string
  dosage_mg: number
}

export interface AnalysisResult {
  overall_score: number
  safety_score: number
  synergy_score: number
  balance_score: number
  grade: string
  conflicts: ConflictResult[]
  stack_items: StackSnapshotItem[]
  stack_snapshot?: string
}

export interface ConflictResult {
  supp_a_id: string
  supp_b_id: string
  supp_a_name: string
  supp_b_name: string
  severity: string
  interaction_type: string
  explanation: string
  whatToDo: string
}

export async function calculateAnalysis(
  stackItems: StackItem[]
): Promise<AnalysisResult> {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  // 1. Get all supplement IDs in stack
  const stackItems_with_ids = stackItems.map(i => ({
    supplement_id: i.supplement_id,
    name: i.supplements_master.name,
    category: i.supplements_master.category,
    max_safe_dose_mg: i.supplements_master.max_safe_dose_mg,
    dosage: i.dosage_mg,
    timing: i.timing
  }))

  // 2. Generate all unique pairs
  const pairs: Array<{
    idA: string, idB: string,
    nameA: string, nameB: string,
    timingA: string, timingB: string,
    dosageA: number, dosageB: number
  }> = []

  for (let i = 0; i < stackItems_with_ids.length; i++) {
    for (let j = i + 1; j < stackItems_with_ids.length; j++) {
      const itemA = stackItems_with_ids[i]
      const itemB = stackItems_with_ids[j]
      
      const [first, second] = [
        { ...itemA, id: itemA.supplement_id },
        { ...itemB, id: itemB.supplement_id }
      ].sort((a, b) => a.id.localeCompare(b.id))
      
      pairs.push({
        idA: first.id,
        idB: second.id,
        nameA: first.name,
        nameB: second.name,
        timingA: first.timing,
        timingB: second.timing,
        dosageA: first.dosage,
        dosageB: second.dosage
      })
    }
  }

  // 3. For each pair: check DB
  const allInteractions: ConflictResult[] = []

  for (const pair of pairs) {
    const { data: existing } = await supabase
      .from('interactions_db')
      .select('*')
      .eq('supp_a_id', pair.idA)
      .eq('supp_b_id', pair.idB)
      .maybeSingle()

    const { data: existingReverse } = !existing
      ? await supabase
          .from('interactions_db')
          .select('*')
          .eq('supp_a_id', pair.idB)
          .eq('supp_b_id', pair.idA)
          .maybeSingle()
      : { data: null }

    const found = existing || existingReverse

    if (found && found.severity !== 'none') {
      allInteractions.push({
        supp_a_id: pair.idA,
        supp_b_id: pair.idB,
        supp_a_name: pair.nameA,
        supp_b_name: pair.nameB,
        severity: found.severity,
        interaction_type: found.interaction_type || '',
        explanation: found.explanation || '',
        whatToDo: found.what_to_do || ''
      })
    }
  }

  // 4. Calculate Scores
  const conflicts = allInteractions.filter(i => ['major', 'moderate', 'minor'].includes(i.severity.toLowerCase()))
  const synergies = allInteractions.filter(i => i.severity.toLowerCase() === 'synergy')

  const safetyDeduction = (conflicts.filter(c => c.severity === 'major').length * 30) + 
                         (conflicts.filter(c => c.severity === 'moderate').length * 15) + 
                         (conflicts.filter(c => c.severity === 'minor').length * 5)
  const safety_score = Math.max(0, 100 - safetyDeduction)

  const n = stackItems.length
  const totalPairs = n > 1 ? (n * (n - 1)) / 2 : 1
  const synergy_score = Math.min(100, (synergies.length / totalPairs * 100) + 30)

  const uniqueCategories = [...new Set(stackItems.map(i => i.supplements_master.category))].length
  const balance_score = Math.max(0, Math.min(100, (uniqueCategories * 20 + 20) - (stackItems.filter(i => i.dosage_mg > i.supplements_master.max_safe_dose_mg).length * 15)))

  const overall_score = Math.round((safety_score * 0.50) + (synergy_score * 0.30) + (balance_score * 0.20))
  
  const getGrade = (score: number): string => score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B' : score >= 60 ? 'C' : score >= 50 ? 'D' : 'F'
  
  return {
    overall_score,
    safety_score: Math.round(safety_score),
    synergy_score: Math.round(synergy_score),
    balance_score: Math.round(balance_score),
    grade: getGrade(overall_score),
    conflicts: allInteractions,
    stack_items: stackItems.map(i => ({
      supplement_id: i.supplement_id,
      dosage_mg: i.dosage_mg
    })).sort((a, b) => a.supplement_id.localeCompare(b.supplement_id)),
    stack_snapshot: stackItems.map(i => i.supplement_id).sort().join(',')
  }
}

export async function persistAnalysis(
  userId: string,
  stackId: string,
  result: AnalysisResult
): Promise<string> {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { data, error } = await supabase
    .from('analyses')
    .insert({
      user_id: userId,
      stack_id: stackId,
      overall_score: result.overall_score,
      safety_score: result.safety_score,
      synergy_score: result.synergy_score,
      balance_score: result.balance_score,
      grade: result.grade,
      is_public: false
    })
    .select()
    .single()

  if (error) throw new Error('Failed to save analysis')

  if (result.conflicts.length > 0) {
    await supabase
      .from('analysis_conflicts')
      .insert(result.conflicts.map(c => ({
        analysis_id: data.id,
        supp_a_id: c.supp_a_id,
        supp_b_id: c.supp_b_id,
        severity: c.severity,
        ai_explanation: c.explanation,
        what_to_do: c.whatToDo
      })))
  }

  return data.id
}
