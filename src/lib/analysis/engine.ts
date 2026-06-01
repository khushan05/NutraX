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

export interface AnalysisResult {
  overall_score: number
  safety_score: number
  synergy_score: number
  balance_score: number
  grade: string
  conflicts: ConflictResult[]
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

export async function runAnalysis(
  userId: string,
  stackId: string,
  stackItems: StackItem[]
): Promise<AnalysisResult> {
  try {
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
      // Check DB first direction
      const { data: existing } = await supabase
        .from('interactions_db')
        .select('*')
        .eq('supp_a_id', pair.idA)
        .eq('supp_b_id', pair.idB)
        .maybeSingle()

      // Check DB reverse direction if not found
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

    // 4. Separate conflicts from synergies
    const conflicts = allInteractions.filter(i => 
      ['major', 'moderate', 'minor'].includes(i.severity.toLowerCase())
    )
    const synergies = allInteractions.filter(i => 
      i.severity.toLowerCase() === 'synergy'
    )

    // 5. Calculate SAFETY SCORE
    const majorCount = conflicts.filter(c => c.severity === 'major').length
    const moderateCount = conflicts.filter(c => c.severity === 'moderate').length
    const minorCount = conflicts.filter(c => c.severity === 'minor').length
    
    const safetyDeduction = (majorCount * 30) + (moderateCount * 15) + (minorCount * 5)
    const safety_score = Math.max(0, 100 - safetyDeduction)

    // 6. Calculate SYNERGY SCORE
    const n = stackItems.length
    const totalPairs = n > 1 ? (n * (n - 1)) / 2 : 1
    const synergyPairs = synergies.length

    let synergy_score: number
    if (n <= 1) {
      synergy_score = 50 // neutral for single supplement
    } else if (totalPairs === 0) {
      synergy_score = 50
    } else {
      const synergyRatio = synergyPairs / totalPairs
      synergy_score = Math.min(100, Math.round(synergyRatio * 100))
      // Bonus base 30 so 0 synergies = 30 not 0
      synergy_score = Math.min(100, synergy_score + 30)
    }

    // 7. Calculate BALANCE SCORE
    const categories = [...new Set(stackItems.map(i => i.supplements_master.category))]
    const uniqueCategories = categories.length
    let balance_score = Math.min(100, uniqueCategories * 20 + 20)

    // Penalize if any supplement exceeds max safe dose
    const overdosedCount = stackItems.filter(item => 
      item.dosage_mg > item.supplements_master.max_safe_dose_mg
    ).length
    balance_score = Math.max(0, balance_score - (overdosedCount * 15))
    balance_score = Math.round(balance_score)

    // 8. Calculate OVERALL SCORE
    const overall_score = Math.round(
      (safety_score * 0.50) + 
      (synergy_score * 0.30) + 
      (balance_score * 0.20)
    )

    // 9. Calculate GRADE
    const getGrade = (score: number): string => {
      if (score >= 90) return 'A+'
      if (score >= 80) return 'A'
      if (score >= 70) return 'B'
      if (score >= 60) return 'C'
      if (score >= 50) return 'D'
      return 'F'
    }
    const grade = getGrade(overall_score)

    // 10. Save analysis to Supabase
    const { data: savedAnalysis, error: analysisError } = await supabase
      .from('analyses')
      .insert({
        user_id: userId,
        stack_id: stackId,
        overall_score,
        safety_score: Math.round(safety_score),
        synergy_score: Math.round(synergy_score),
        balance_score: Math.round(balance_score),
        grade,
        is_public: false
      })
      .select()
      .single()

    if (analysisError) throw new Error('Failed to save analysis')

    // 11. Save all interactions to Supabase
    if (allInteractions.length > 0) {
      await supabase
        .from('analysis_conflicts')
        .insert(
          allInteractions.map(c => ({
            analysis_id: savedAnalysis.id,
            supp_a_id: c.supp_a_id,
            supp_b_id: c.supp_b_id,
            severity: c.severity,
            ai_explanation: c.explanation,
            what_to_do: c.whatToDo
          }))
        )
    }

    return {
      overall_score,
      safety_score: Math.round(safety_score),
      synergy_score: Math.round(synergy_score),
      balance_score: Math.round(balance_score),
      grade,
      conflicts: allInteractions
    }
  } catch (error) {
    console.error('Analysis Engine Error:', error)
    throw error
  }
}

